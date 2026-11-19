import { API_URLS } from './config.js';
import { sendMobileSystemNotification } from './notifications.js';
import { getStorageItem, setStorageItem } from './storage.js';

const SEEN_ALERTS_STORAGE_KEY = 'rios_seen_alert_ids_v2';
const MAX_SEEN_IDS = 800;

// In-memory set of already seen/notified alert IDs
let seenAlertIds = new Set();
let isInitialized = false;
let isPolling = false;
let pollingTimer = null;

/**
 * Safe fetch with controller timeout
 */
const fetchWithTimeout = async (url, timeoutMs = 4500) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    return res;
  } catch (e) {
    clearTimeout(timer);
    return null;
  }
};

/**
 * Loads stored seen alert IDs to avoid re-notifying on app restarts
 */
export async function loadSeenAlertIds() {
  try {
    const stored = await getStorageItem(SEEN_ALERTS_STORAGE_KEY);
    if (stored) {
      const parsed = typeof stored === 'string' ? JSON.parse(stored) : stored;
      if (Array.isArray(parsed)) {
        seenAlertIds = new Set(parsed);
        return true;
      }
    }
  } catch (e) {
    console.log('[alertWatcher] Error loading seen IDs:', e?.message);
  }
  return false;
}

/**
 * Persists seen alert IDs (capped to prevent memory growth)
 */
async function saveSeenAlertIds() {
  try {
    const array = Array.from(seenAlertIds);
    const capped = array.length > MAX_SEEN_IDS ? array.slice(array.length - MAX_SEEN_IDS) : array;
    await setStorageItem(SEEN_ALERTS_STORAGE_KEY, capped);
  } catch (e) {
    console.log('[alertWatcher] Error saving seen IDs:', e?.message);
  }
}

/**
 * Dispatches an instant mobile system notification for a newly detected event
 */
async function notifyNewEvent({ title, subtitle, body, isCritical = false, route, params = {} }) {
  try {
    await sendMobileSystemNotification({
      title,
      subtitle,
      body,
      isCritical,
      delaySeconds: 0,
      data: {
        route,
        params,
        timestamp: Date.now(),
      },
    });
  } catch (err) {
    console.log('[alertWatcher] Notification dispatch error:', err?.message);
  }
}

/**
 * Polls all modules for new incoming events and alerts.
 * @param {boolean} isFirstRun - If true, seeds existing items without spamming notifications.
 */
export async function checkAllModuleAlerts(isFirstRun = false) {
  if (isPolling) return;
  isPolling = true;

  try {
    const todayDate = new Date().toISOString().split('T')[0];

    // Fetch all module alert feeds in parallel
    const [cctvRes, safetyRes, vehiclePassRes, driverPassRes, visitorRes, assemblyRes] = await Promise.all([
      fetchWithTimeout(`${API_URLS.CCTV}/api/v1/cameraRouter/alert-evidence?userid=1`),
      fetchWithTimeout(`${API_URLS.SAFETY}/api/v1/cameraRouter/alert-evidence?userid=1`),
      fetchWithTimeout(`${API_URLS.TRANSPORT}/api/transport/vehicle-passes`),
      fetchWithTimeout(`${API_URLS.TRANSPORT}/api/transport/driver-passes`),
      fetchWithTimeout(`${API_URLS.VISITOR}/api/visitors`),
      fetchWithTimeout(`${API_URLS.ASSEMBLY}/api/v1/assembly-dashboard/dashboard-data`),
    ]);

    let newEventsFound = 0;

    // 1. CCTV Module Alerts (Fire, Weapon, Tamper, Compliance, Intrusions)
    if (cctvRes && cctvRes.ok) {
      try {
        const cctvJson = await cctvRes.json();
        const list = cctvJson.data || cctvJson;
        if (Array.isArray(list)) {
          for (const item of list) {
            const rawId = item.id || item.alerttransactionid;
            if (!rawId) continue;
            const uniqueId = `cctv_${rawId}`;

            if (!seenAlertIds.has(uniqueId)) {
              seenAlertIds.add(uniqueId);
              newEventsFound++;

              if (!isFirstRun) {
                const feat = (item.feature_name || item.featurename || 'CCTV Event').toLowerCase();
                const cam = item.camera_name || item.cameraname || 'Camera';
                const isFire = feat.includes('fire') || feat.includes('smoke');
                const isWeapon = feat.includes('weapon');
                const isTamper = feat.includes('tamper') || feat.includes('unauthoriz') || feat.includes('suspicious');
                const isCompliance = feat.includes('compliance') || feat.includes('worker');

                let title = `📷 CCTV Alert: ${item.feature_name || 'Detection'}`;
                let body = `Activity detected on camera "${cam}". Tap to view evidence.`;

                if (isFire) {
                  title = `🔥 CCTV Fire Detection Alert!`;
                  body = `Fire or smoke hazard detected on camera "${cam}". Tap to view live clip!`;
                } else if (isWeapon) {
                  title = `🚨 CCTV Weapon Alert!`;
                  body = `Weapon detected on camera "${cam}". Urgent security inspection needed!`;
                } else if (isTamper) {
                  title = `🛡️ CCTV Security Alert: ${item.feature_name}`;
                  body = `${item.feature_name} detected on camera "${cam}". Tap to inspect.`;
                } else if (isCompliance) {
                  title = `👷 CCTV Compliance Alert`;
                  body = `Worker violation detected on camera "${cam}". Tap to review.`;
                }

                await notifyNewEvent({
                  title,
                  subtitle: `Camera: ${cam} • CCTV`,
                  body,
                  isCritical: isFire || isWeapon,
                  route: '/(solutions)/cctv',
                  params: { alertId: String(rawId), camera: cam },
                });
              }
            }
          }
        }
      } catch (e) { }
    }

    // 2. Safety Module Alerts (PPE Violations, Hazard zones)
    if (safetyRes && safetyRes.ok) {
      try {
        const safetyJson = await safetyRes.json();
        const sList = safetyJson.data || safetyJson;
        if (Array.isArray(sList)) {
          for (const item of sList) {
            const rawId = item.id || item.alerttransactionid;
            if (!rawId) continue;
            const uniqueId = `safety_${rawId}`;

            if (!seenAlertIds.has(uniqueId) && !seenAlertIds.has(`cctv_${rawId}`)) {
              seenAlertIds.add(uniqueId);
              newEventsFound++;

              if (!isFirstRun) {
                const rawTitle = item.feature_name || item.title || item.alert_type || 'Safety Alert';
                const lower = rawTitle.toLowerCase();
                const cam = item.camera_name || 'Plant Area';
                const isPpe = lower.includes('ppe') || lower.includes('helmet') || lower.includes('vest');
                const isFire = lower.includes('fire') || lower.includes('smoke');

                let title = `⚠️ Safety Alert: ${rawTitle}`;
                if (isPpe) title = `🦺 PPE Violation Detected`;
                else if (isFire) title = `🔥 Safety Fire Alert`;

                await notifyNewEvent({
                  title,
                  subtitle: `Zone: ${cam} • Safety`,
                  body: item.description || `Violation detected on ${cam}. Tap to inspect.`,
                  isCritical: isPpe || isFire,
                  route: '/(solutions)/safety',
                  params: { category: isFire ? 'FIRE DETECTION' : 'PPE VIOLATIONS' },
                });
              }
            }
          }
        }
      } catch (e) { }
    }

    // 3. Visitor Management (New Pass Requests, Approvals, Gate Check-Ins)
    if (visitorRes && visitorRes.ok) {
      try {
        const visJson = await visitorRes.json();
        const visList = visJson.data || visJson;
        if (Array.isArray(visList)) {
          for (const v of visList) {
            const vId = v.id || v.pass_id || v.visitor_id;
            if (!vId) continue;

            const vName = v.visitor_name || v.name || 'Visitor';
            const host = v.person_to_meet || 'Host';
            const purpose = v.purpose_of_visit || 'Visit';
            const rawStatus = (v.status || '').toLowerCase();
            const passStatus = (v.pass_status || '').toLowerCase();
            const isPending = passStatus.includes('pending') || rawStatus.includes('pending');
            const isCheckIn = rawStatus === 'inside' || rawStatus === 'in' || passStatus === 'approved';

            const statusTag = isPending ? 'pending' : (isCheckIn ? 'inside' : rawStatus);
            const uniqueId = `vis_${vId}_${statusTag}`;

            if (!seenAlertIds.has(uniqueId)) {
              seenAlertIds.add(uniqueId);
              newEventsFound++;

              if (!isFirstRun) {
                if (isPending) {
                  await notifyNewEvent({
                    title: `⏳ Visitor Pass Approval Needed`,
                    subtitle: `Visitor: ${vName}`,
                    body: `${vName} requested visitor pass to meet ${host} (${purpose}). Tap to approve/reject.`,
                    isCritical: true,
                    route: '/(solutions)/visitor',
                    params: { tab: 'requests', visitorId: String(vId) },
                  });
                } else if (isCheckIn) {
                  await notifyNewEvent({
                    title: `👤 Visitor Gate Check-In`,
                    subtitle: `Visitor: ${vName}`,
                    body: `${vName} checked in at security gate for ${purpose} with ${host}.`,
                    isCritical: false,
                    route: '/(solutions)/visitor',
                    params: { tab: 'today', visitorId: String(vId) },
                  });
                }
              }
            }
          }
        }
      } catch (e) { }
    }

    // 4. Transport Module (Vehicle & Driver Passes)
    if (vehiclePassRes && vehiclePassRes.ok) {
      try {
        const vJson = await vehiclePassRes.json();
        const vList = vJson.data || vJson;
        if (Array.isArray(vList)) {
          for (const v of vList) {
            const entryId = v.entry_id || v.entry_no;
            if (!entryId) continue;

            const vehNum = v.vehicle_number || 'Vehicle';
            const driver = v.driver_name || 'Driver';
            const approval = (v.approval_status || '').toUpperCase();
            const status = (v.status || '').toUpperCase();
            const isPending = approval !== 'APPROVED';

            const uniqueId = `tms_veh_${entryId}_${approval}_${status}`;

            if (!seenAlertIds.has(uniqueId)) {
              seenAlertIds.add(uniqueId);
              newEventsFound++;

              if (!isFirstRun) {
                if (isPending) {
                  await notifyNewEvent({
                    title: `🚛 Vehicle Pass Approval Required`,
                    subtitle: `Vehicle: ${vehNum}`,
                    body: `Vehicle ${vehNum} (${driver}) arrived at gate and requires pass clearance.`,
                    isCritical: true,
                    route: '/(solutions)/transport',
                    params: { tab: 'vehicle', recordId: String(entryId) },
                  });
                } else if (status === 'IN' || status === 'INSIDE') {
                  await notifyNewEvent({
                    title: `🚚 Vehicle Gate-In: ${vehNum}`,
                    subtitle: `Transporter: ${v.transporter_name || v.vendor_name || 'Logistics'}`,
                    body: `Vehicle ${vehNum} entered facility with driver ${driver}.`,
                    isCritical: false,
                    route: '/(solutions)/transport',
                    params: { tab: 'vehicle', recordId: String(entryId) },
                  });
                }
              }
            }
          }
        }
      } catch (e) { }
    }

    if (driverPassRes && driverPassRes.ok) {
      try {
        const dJson = await driverPassRes.json();
        const dList = dJson.data || dJson;
        if (Array.isArray(dList)) {
          for (const d of dList) {
            const passId = d.pass_id || d.pass_number;
            if (!passId) continue;

            const driverName = d.driver_name || 'Driver';
            const approval = (d.approval_status || '').toUpperCase();
            const isPending = approval !== 'APPROVED';
            const uniqueId = `tms_drv_${passId}_${approval}`;

            if (!seenAlertIds.has(uniqueId)) {
              seenAlertIds.add(uniqueId);
              newEventsFound++;

              if (!isFirstRun && isPending) {
                await notifyNewEvent({
                  title: `📋 Driver Pass Approval Required`,
                  subtitle: `Driver: ${driverName}`,
                  body: `Driver pass authorization needed for ${driverName} (${d.vehicle_number || 'Vehicle'}).`,
                  isCritical: true,
                  route: '/(solutions)/transport',
                  params: { tab: 'driver', recordId: String(passId) },
                });
              }
            }
          }
        }
      } catch (e) { }
    }

    // 5. Assembly Module (Missing Station Labour)
    if (assemblyRes && assemblyRes.ok) {
      try {
        const aJson = await assemblyRes.json();
        const aData = aJson.data || aJson;
        if (aData && aData.missingLabour > 0) {
          const hourKey = new Date().toISOString().slice(0, 13);
          const uniqueId = `assembly_missing_${aData.missingLabour}_${hourKey}`;

          if (!seenAlertIds.has(uniqueId)) {
            seenAlertIds.add(uniqueId);
            newEventsFound++;

            if (!isFirstRun) {
              await notifyNewEvent({
                title: `⚙️ Assembly Station Alert`,
                subtitle: `Missing Labour Detection`,
                body: `${aData.missingLabour} worker(s) missing from active assembly workstations.`,
                isCritical: false,
                route: '/(solutions)/assembly',
                params: {},
              });
            }
          }
        }
      } catch (e) { }
    }

    // Persist seen IDs if any new items were discovered
    if (newEventsFound > 0) {
      await saveSeenAlertIds();
    }
  } catch (err) {
    console.log('[alertWatcher] checkAllModuleAlerts error:', err?.message);
  } finally {
    isPolling = false;
  }
}

/**
 * Starts the global recurring alert monitor.
 * Polls every 6 seconds across all modules.
 */
export async function startAlertWatcher() {
  if (pollingTimer) return;

  const hadStoredIds = await loadSeenAlertIds();
  // If no stored IDs exist yet, treat first run as seed run so historical alerts are not spammed
  const isSeedRun = !hadStoredIds || seenAlertIds.size === 0;

  await checkAllModuleAlerts(isSeedRun);

  pollingTimer = setInterval(() => {
    checkAllModuleAlerts(false);
  }, 6000);
}

/**
 * Stops the alert watcher
 */
export function stopAlertWatcher() {
  if (pollingTimer) {
    clearInterval(pollingTimer);
    pollingTimer = null;
  }
}

/**
 * Convenience helper to manually trigger a test notification for any module
 */
export async function triggerManualTestAlert(moduleType = 'cctv_fire') {
  switch (moduleType) {
    case 'cctv_fire':
      return notifyNewEvent({
        title: '🔥 CCTV Fire Detection Alert!',
        subtitle: 'Camera: outside • CCTV',
        body: 'Simulated Fire Detection alert on Camera "outside". Tap to view live clip!',
        isCritical: true,
        route: '/(solutions)/cctv',
        params: { alertId: '19', camera: 'outside' },
      });
    case 'safety_ppe':
      return notifyNewEvent({
        title: '🦺 PPE Violation Detected',
        subtitle: 'Zone: Assembly Line 3 • Safety',
        body: 'Worker detected without mandatory safety helmet at Zone B.',
        isCritical: true,
        route: '/(solutions)/safety',
        params: { category: 'PPE VIOLATIONS' },
      });
    case 'visitor_pass':
      return notifyNewEvent({
        title: '⏳ Visitor Pass Approval Needed',
        subtitle: 'Visitor: Sidd Gunwant',
        body: 'Sidd Gunwant requested pass for Vendor Meeting with Nilesh Jare.',
        isCritical: true,
        route: '/(solutions)/visitor',
        params: { tab: 'requests' },
      });
    case 'transport_pass':
      return notifyNewEvent({
        title: '🚛 Vehicle Pass Approval Required',
        subtitle: 'Vehicle: MH24SU7777',
        body: 'Vehicle MH24SU7777 awaiting gate entry pass approval.',
        isCritical: true,
        route: '/(solutions)/transport',
        params: { tab: 'vehicle' },
      });
    case 'assembly_labour':
      return notifyNewEvent({
        title: '⚙️ Assembly Station Alert',
        subtitle: 'Line Monitoring • Station 2',
        body: 'Worker absence detected at Station 2 assembly line.',
        isCritical: false,
        route: '/(solutions)/assembly',
        params: {},
      });
    default:
      return notifyNewEvent({
        title: '🔔 RIOS System Notification',
        subtitle: 'Central Alert Feed',
        body: 'Instant mobile alert test successful.',
        isCritical: false,
        route: '/(tabs)/alerts',
        params: {},
      });
  }
}
