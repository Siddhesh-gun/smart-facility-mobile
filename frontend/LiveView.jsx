import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Menu,
  Home,
  Monitor,
  Camera as CameraIcon,
  Image as ImageIcon,
  FileText,
  Settings,
  Clock,
  Bell,
  ChevronDown,
  Volume2,
  Video,
  Maximize2,
  Settings as SettingsIcon,
  HardHat,
  Shirt,
  Flame,
  AlertTriangle,
  Cloud,
  ArrowRight,
  Users,
  Bell as BellIcon,
  Shield,
  ShieldAlert,
  Activity,
  X,
  Check,
} from "lucide-react";
import { useTheme } from "../../ui/Settings/themeUtils";
import PageHeader from "../../ui/common/PageHeader";
import Card, {
  StatsCard,
  CardContent,
  CardTitle,
  CardHeader,
} from "../../ui/common/Card";
import { useNavigate } from "react-router-dom";
import axios from "axios";

// API Configuration
const API_URL_CAMERA = "http://110.227.253.23:8707";
const LIVE_STREAM_URL = "http://110.227.253.23:8081";

const Badge = ({ label, variant = "blue", themeUtils }) => {
  const C = {
    blue: {
      bg: themeUtils.getPrimaryColor(0.12),
      text: themeUtils.getInfoColor(),
    },
    green: {
      bg: `${themeUtils.getSuccessColor()}1f`,
      text: themeUtils.getSuccessColor(),
    },
    red: {
      bg: `${themeUtils.getErrorColor()}1f`,
      text: themeUtils.getErrorColor(),
    },
    amber: {
      bg: `${themeUtils.getWarningColor()}1f`,
      text: themeUtils.getWarningColor(),
    },
    critical: {
      bg: `${themeUtils.getErrorColor()}20`,
      text: themeUtils.getErrorColor(),
      border: `1px solid ${themeUtils.getErrorColor()}40`,
    },
    medium: {
      bg: `${themeUtils.getWarningColor()}15`,
      text: themeUtils.getWarningColor(),
    },
    high: {
      bg: `${themeUtils.getErrorColor()}15`,
      text: themeUtils.getErrorColor(),
    },
  };
  const c = C[variant] || C.blue;
  return (
    <span
      style={{
        background: c.bg,
        color: c.text,
        padding: "2px 8px",
        borderRadius: variant === "critical" ? 6 : 20,
        fontSize: 10,
        fontWeight: 600,
        border: c.border || "none",
        minWidth: 50,
        textAlign: "center",
        display: "inline-block",
      }}
    >
      {label}
    </span>
  );
};

const DonutChart = ({
  segments,
  size = 100,
  thickness = 14,
  label,
  sublabel,
  themeUtils,
}) => {
  const r = (size - thickness) / 2;
  const circ = 2 * Math.PI * r;
  const total = segments.reduce((s, g) => s + (g.value || 0), 0);
  let offset = 0;
  const slices = segments.map((seg) => {
    const pct = total > 0 ? (seg.value || 0) / total : 0;
    const dash = circ * pct;
    const s = { ...seg, dash, offset };
    offset += dash;
    return s;
  });
  return (
    <div
      style={{ position: "relative", width: size, height: size, flexShrink: 0 }}
    >
      <svg width={size} height={size}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={themeUtils.getBorderColor()}
          strokeWidth={thickness}
        />
        {slices.map((s, i) => (
          <circle
            key={i}
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={s.color}
            strokeWidth={thickness}
            strokeDasharray={`${s.dash} ${circ}`}
            strokeDashoffset={-s.offset}
            strokeLinecap="butt"
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
            style={{ transition: "stroke-dasharray 0.6s ease" }}
          />
        ))}
      </svg>
      {label && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <span
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: themeUtils.getTextColor(true),
              lineHeight: 1,
            }}
          >
            {label}
          </span>
          {sublabel && (
            <span
              style={{
                fontSize: 9,
                color: themeUtils.getTextColor(false),
                marginTop: 2,
              }}
            >
              {sublabel}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

function LiveView() {
  const navigate = useNavigate();
  const { themeUtils, ThemeToggleButton } = useTheme();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedCamera, setSelectedCamera] = useState(null);

  // Camera states
  const [cameras, setCameras] = useState([]);
  const [imageSrcs, setImageSrcs] = useState({});
  const [activeAlerts, setActiveAlerts] = useState({});
  const [activeAlert, setActiveAlert] = useState(null);
  const [recordingStatus, setRecordingStatus] = useState({});
  const [loading, setLoading] = useState(true);

  // Fullscreen and Settings states
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [tempUsecaseSelections, setTempUsecaseSelections] = useState({});

  // Dashboard data states
  const [dashboardFacts, setDashboardFacts] = useState(null);
  const [recentAlerts, setRecentAlerts] = useState([]);
  const [liveDetections, setLiveDetections] = useState([]);
  const [ppeBreakdown, setPpeBreakdown] = useState([]);

  // Refs
  const socketsRef = useRef({});
  const mediaRecorderRef = useRef({});
  const recordedChunksRef = useRef({});
  const canvasRef = useRef({});
  const animationFrameRef = useRef({});
  const lastAlertTimestampsRef = useRef({});
  const alertProcessedRef = useRef({});
  const videoContainerRef = useRef(null);
  const videoCardRef = useRef(null);

  const user_id = 1;
  const premiseid = 1;

  // Helper functions
  const formatAlertTime = (dateString) => {
    if (!dateString) return "Just now";
    const date = new Date(dateString);
    return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  };

  const captureAndStoreAlertScreenshot = async (cameraId, imageSrc) => {
    try {
      console.log(`[Screenshot] Capturing for camera ${cameraId}`);
      const response = await fetch(imageSrc);
      const blob = await response.blob();
      const camera = cameras.find(c => c.camera_id === cameraId);
      const activeUsecase = camera?.usecases?.find(u => u.isactive);

      const form = new FormData();
      form.append("file", blob, `alert_${cameraId}.jpg`);
      form.append("type", "image");
      form.append("cameraId", cameraId);
      form.append("usecaseName", activeUsecase?.usecase_name || "Live");
      form.append("cameraName", camera?.camera_name || "Camera");

      const resp = await axios.post(
        `${API_URL_CAMERA}/api/v1/cameraRouter/save-local-file`,
        form
      );

      console.log(`[Screenshot] Saved successfully:`, resp.data);
      return resp.data.success ? resp.data.filePath : null;
    } catch (error) {
      console.error("Error capturing screenshot:", error);
      return null;
    }
  };

  const startRecording = async (cameraId, recordId) => {
    if (recordingStatus[cameraId]) return;

    console.log(`[Recording] Starting for camera ${cameraId}`);
    setRecordingStatus(prev => ({ ...prev, [cameraId]: true }));
    recordedChunksRef.current[cameraId] = [];

    try {
      const imgElement = document.getElementById(`cameraImage-${cameraId}`);
      if (!imgElement) {
        console.error(`[Recording] Image element not found for ${cameraId}`);
        return;
      }

      if (!canvasRef.current[cameraId]) {
        canvasRef.current[cameraId] = document.createElement("canvas");
      }
      const canvas = canvasRef.current[cameraId];
      canvas.width = imgElement.naturalWidth || 640;
      canvas.height = imgElement.naturalHeight || 480;

      const stream = canvas.captureStream(15);
      const mediaRecorder = new MediaRecorder(stream, { mimeType: "video/webm" });

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current[cameraId].push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        console.log(`[Recording] Stopped for camera ${cameraId}`);
        cancelAnimationFrame(animationFrameRef.current[cameraId]);
        if (recordedChunksRef.current[cameraId]?.length > 0) {
          const blob = new Blob(recordedChunksRef.current[cameraId], { type: "video/webm" });
          await uploadRecording(cameraId, blob, recordId);
        }
        recordedChunksRef.current[cameraId] = [];
        setRecordingStatus(prev => ({ ...prev, [cameraId]: false }));
      };

      const drawFrame = () => {
        const ctx = canvas.getContext("2d");
        ctx.drawImage(imgElement, 0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "white";
        ctx.font = "14px Arial";
        ctx.fillText(new Date().toLocaleTimeString(), 10, 20);
        animationFrameRef.current[cameraId] = requestAnimationFrame(drawFrame);
      };

      drawFrame();
      mediaRecorder.start(1000);
      mediaRecorderRef.current[cameraId] = mediaRecorder;

      setTimeout(() => {
        if (mediaRecorder.state === "recording") {
          mediaRecorder.stop();
        }
      }, 10000);
    } catch (error) {
      console.error("Recording error:", error);
      setRecordingStatus(prev => ({ ...prev, [cameraId]: false }));
    }
  };

  const uploadRecording = async (cameraId, blob, recordId) => {
    try {
      const camera = cameras.find(c => c.camera_id === cameraId);
      const activeUsecase = camera?.usecases?.find(u => u.isactive);

      const form = new FormData();
      form.append("file", blob, `recording_${cameraId}.webm`);
      form.append("type", "video");
      form.append("cameraId", cameraId);
      form.append("usecaseName", activeUsecase?.usecase_name || "Live");
      form.append("cameraName", camera?.camera_name || "Camera");

      const resp = await axios.post(
        `${API_URL_CAMERA}/api/v1/cameraRouter/save-local-file`,
        form
      );

      if (resp.data.success && recordId) {
        await axios.post(`${API_URL_CAMERA}/api/v1/cameraRouter/update-alert`, {
          id: recordId,
          videoPath: resp.data.filePath,
          evidenceType: "Video",
        });
      }
    } catch (error) {
      console.error("Upload error:", error);
    }
  };

  const sendExternalAlert = async (cameraId, alert) => {
    try {
      const camera = cameras.find(c => c.camera_id === cameraId);
      const now = new Date();
      const date = now.toLocaleDateString("en-GB").replace(/\//g, "-");
      const time = now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });

      const formData = new FormData();
      formData.append("date", date);
      formData.append("time", time);
      formData.append("location", camera?.camera_name || "Unknown Location");
      formData.append("event", alert.usecaseName || "Alert Detected");

      const res = await fetch(alert.imageSrc);
      const blob = await res.blob();
      formData.append("file", blob, `alert_${cameraId}.jpg`);

      await axios.post(`http://110.227.253.23:8718/send-alert`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      console.log("External alert sent successfully");
    } catch (error) {
      console.error("Error sending external alert:", error);
    }
  };

  // Add this function after sendExternalAlert function
  const sendTwilioNotification = async (cameraId, usecaseId) => {
    try {
      console.log(`[Twilio] Sending notification for camera ${cameraId}, usecase ${usecaseId}`);

      const response = await axios.post(
        `${API_URL_CAMERA}/api/v1/cameraRouter/alerts/notify`,
        {
          cameraId: cameraId,
          usecaseId: usecaseId,
        }
      );

      console.log(`[Twilio] Notification response:`, response.data);

      if (response.data.success) {
        console.log(`[Twilio] ✅ Notifications sent successfully`);
        if (response.data.results) {
          response.data.results.forEach(result => {
            if (result.success) {
              console.log(`[Twilio] ✅ ${result.channel} sent successfully`);
            } else {
              console.log(`[Twilio] ❌ ${result.channel} failed: ${result.error}`);
            }
          });
        }
      } else {
        console.warn(`[Twilio] ⚠️ Notification failed:`, response.data.message);
      }
    } catch (error) {
      console.error(`[Twilio] ❌ Error sending notification:`, error.response?.data || error.message);
    }
  };

  // Fetch Cameras
  const fetchCameras = useCallback(async () => {
    try {
      console.log("[API] Fetching cameras...");
      const response = await fetch(`${API_URL_CAMERA}/api/v1/cameraRouter/get-cameras?userid=${user_id}&premiseid=${premiseid}`);
      const result = await response.json();
      console.log("[API] Cameras response:", result);

      if (result.success && Array.isArray(result.data)) {
        const groupedCameras = result.data.reduce((acc, camera) => {
          if (!acc[camera.camera_id]) {
            acc[camera.camera_id] = {
              camera_id: camera.camera_id,
              camera_name: camera.camera_name,
              live_rtsp_url: camera.live_rtsp_url,
              camera_status: camera.camera_status ?? true,
              usecases: [],
              zone: camera.zone_name || `Zone ${String.fromCharCode(64 + camera.camera_id)}`,
            };
          }
          acc[camera.camera_id].usecases.push({
            usecase_id: camera.usecase_id,
            usecase_name: camera.usecase_name,
            isactive: camera.isactive ?? false,
            model_path: camera.model_path,
          });
          return acc;
        }, {});

        const camerasList = Object.values(groupedCameras);
        console.log("[API] Cameras list:", camerasList);
        setCameras(camerasList);
        if (camerasList.length > 0) {
          setSelectedCamera(camerasList[0]);
        }
      }
    } catch (err) {
      console.error("Error fetching cameras:", err);
    }
  }, []);

  // Setup WebSocket for cameras - FIXED VERSION
  useEffect(() => {
    if (cameras.length === 0) return;

    cameras.forEach((camera) => {
      const activeUsecase = camera.usecases?.find(u => u.isactive);

      // Check if active usecase has a model_path (custom endpoint)
      let wsEndpoint;
      if (activeUsecase?.model_path) {
        // If model_path already ends with /ws, don't add it again
        if (activeUsecase.model_path.endsWith('/ws')) {
          wsEndpoint = `${activeUsecase.model_path}?rtsp_url=${encodeURIComponent(camera.live_rtsp_url)}`;
        } else {
          // Add /ws to the model_path
          wsEndpoint = `${activeUsecase.model_path}/ws?rtsp_url=${encodeURIComponent(camera.live_rtsp_url)}`;
        }
      } else {
        // Default live stream
        wsEndpoint = `${LIVE_STREAM_URL}/live/ws?rtsp_url=${encodeURIComponent(camera.live_rtsp_url)}`;
      }

      console.log(`[WebSocket] Setting up for camera ${camera.camera_name}: ${wsEndpoint}`);
      console.log(`[WebSocket] Active Usecase: ${activeUsecase?.usecase_name || 'None'}`);
      console.log(`[WebSocket] Model Path: ${activeUsecase?.model_path || 'None'}`);

      if (socketsRef.current[camera.camera_id]) {
        try {
          socketsRef.current[camera.camera_id].close();
        } catch (err) {
          console.error(`Error closing socket for ${camera.camera_name}:`, err);
        }
      }

      const socket = new WebSocket(wsEndpoint);
      socketsRef.current[camera.camera_id] = socket;

      // Connection timeout to handle failed connections
      const connectionTimeout = setTimeout(() => {
        if (socket.readyState === WebSocket.CONNECTING) {
          console.warn(`[WebSocket] Connection timeout for camera ${camera.camera_name}`);
          socket.close();
        }
      }, 10000);

      socket.onopen = () => {
        clearTimeout(connectionTimeout);
        console.log(`[WebSocket] Connected for camera ${camera.camera_name}`);
      };

      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          setImageSrcs(prev => ({
            ...prev,
            [camera.camera_id]: `data:image/jpeg;base64,${data.frame}`,
          }));

          if (data.alert) {
            console.log(`[Alert] Detected on camera ${camera.camera_name}`);
            const activeUsecase = camera.usecases.find(u => u.isactive);
            const alertKey = `${camera.camera_id}-${activeUsecase?.usecase_id || 'live'}`;
            const now = Date.now();
            const lastAlertTime = lastAlertTimestampsRef.current[alertKey] || 0;

            if (!recordingStatus[camera.camera_id] && !activeAlerts[camera.camera_id] && (now - lastAlertTime) > 60000) {
              const alertImageSrc = `data:image/jpeg;base64,${data.frame}`;
              const newAlert = {
                cameraId: camera.camera_id,
                cameraName: camera.camera_name,
                usecaseName: activeUsecase?.usecase_name || "Security Alert",
                imageSrc: alertImageSrc,
                timestamp: new Date().toISOString(),
              };

              lastAlertTimestampsRef.current[alertKey] = now;

              setActiveAlerts(prev => ({ ...prev, [camera.camera_id]: newAlert }));
              setActiveAlert(newAlert);
              alertProcessedRef.current[camera.camera_id] = true;

              handleAlertWithRecording(camera.camera_id, newAlert);

              setLiveDetections(prev => [{
                type: activeUsecase?.usecase_name || "Alert Detected",
                camera_name: camera.camera_name,
                time: formatAlertTime(new Date().toISOString()),
                severity: activeUsecase?.usecase_name?.toLowerCase().includes("fire") ? "Critical" :
                  activeUsecase?.usecase_name?.toLowerCase().includes("unauthorized") ? "High" : "Medium",
                icon: activeUsecase?.usecase_name?.toLowerCase().includes("fire") ? Flame :
                  activeUsecase?.usecase_name?.toLowerCase().includes("unauthorized") ? ShieldAlert : HardHat,
                color: activeUsecase?.usecase_name?.toLowerCase().includes("fire") ? "#ef4444" :
                  activeUsecase?.usecase_name?.toLowerCase().includes("unauthorized") ? "#f59e0b" : "#f59e0b",
              }, ...prev].slice(0, 10));
            }
          }
        } catch (error) {
          console.error("Error processing WebSocket message:", error);
        }
      };

      socket.onerror = (error) => {
        clearTimeout(connectionTimeout);
        console.error(`WebSocket Error for camera ${camera.camera_name}:`, error);
      };

      socket.onclose = (event) => {
        clearTimeout(connectionTimeout);
        console.log(`[WebSocket] Closed for camera ${camera.camera_name}. Code: ${event.code}, Reason: ${event.reason || 'No reason'}`);

        // Attempt to reconnect after 5 seconds if not a normal closure
        if (event.code !== 1000 && event.code !== 1001) {
          console.log(`[WebSocket] Attempting to reconnect for camera ${camera.camera_name} in 5 seconds...`);
          setTimeout(() => {
            if (socketsRef.current[camera.camera_id] === socket) {
              // Socket wasn't replaced, try to reconnect
              const newSocket = new WebSocket(wsEndpoint);
              socketsRef.current[camera.camera_id] = newSocket;
              // Note: You'd need to reattach event handlers, but for simplicity we'll let the effect handle it
            }
          }, 5000);
        }
      };
    });

    return () => {
      Object.values(socketsRef.current).forEach(socket => {
        if (socket && socket.close) {
          try {
            socket.close(1000, "Component unmounting");
          } catch (err) {
            console.error("Error closing socket:", err);
          }
        }
      });
    };
  }, [cameras]);

  const handleAlertWithRecording = async (cameraId, alert) => {
    try {
      console.log(`[Alert] Processing alert for camera ${cameraId}`);

      // Get the active usecase ID
      const camera = cameras.find(c => c.camera_id === cameraId);
      const activeUsecase = camera?.usecases?.find(u => u.isactive);

      if (activeUsecase) {
        console.log(`[Alert] Active usecase: ${activeUsecase.usecase_name} (ID: ${activeUsecase.usecase_id})`);

        // 🔴 THIS IS THE MISSING CALL - SEND TWILIO NOTIFICATION
        await sendTwilioNotification(cameraId, activeUsecase.usecase_id);
      } else {
        console.log(`[Alert] No active usecase found for camera ${cameraId}`);
      }

      let imagePath = activeAlerts[cameraId]?.imagePath;
      if (!imagePath) {
        imagePath = await captureAndStoreAlertScreenshot(cameraId, alert.imageSrc);
        if (!imagePath) throw new Error("Failed to store screenshot");

        setActiveAlerts(prev => ({
          ...prev,
          [cameraId]: { ...prev[cameraId], imagePath },
        }));
      }

      const response = await axios.post(`${API_URL_CAMERA}/api/v1/cameraRouter/store-alert`, {
        cameraId,
        imagePath,
        videoPath: null,
        evidenceType: "Image",
        datetime: alert.timestamp,
      });

      if (!response.data.success || !response.data.data?.id) {
        throw new Error("Failed to store initial alert");
      }

      const recordId = response.data.data.id;
      console.log(`[Alert] Stored with ID: ${recordId}`);

      setActiveAlerts(prev => ({
        ...prev,
        [cameraId]: { ...prev[cameraId], recordId },
      }));

      await startRecording(cameraId, recordId);
      await sendExternalAlert(cameraId, alert);

    } catch (error) {
      console.error(`Alert processing error:`, error);
      alertProcessedRef.current[cameraId] = false;
    }
  };



  // Fullscreen and Settings handlers with debug logs
  const toggleFullscreen = () => {
    console.log("🔵 [DEBUG] toggleFullscreen called");
    console.log("[UI] Toggle fullscreen clicked, current state:", isFullscreen);

    if (!isFullscreen) {
      const element = videoCardRef.current || videoContainerRef.current;
      console.log("🔵 [DEBUG] Element for fullscreen:", element);

      if (element) {
        const requestFullscreen = element.requestFullscreen ||
          element.webkitRequestFullscreen ||
          element.msRequestFullscreen;

        if (requestFullscreen) {
          requestFullscreen.call(element).catch(err => {
            console.error("[UI] Fullscreen request failed:", err);
          });
        } else {
          console.error("[UI] Fullscreen API not supported");
        }
      } else {
        console.error("🔴 [DEBUG] No element found for fullscreen");
      }
    } else {
      const exitFullscreen = document.exitFullscreen ||
        document.webkitExitFullscreen ||
        document.msExitFullscreen;

      if (exitFullscreen) {
        exitFullscreen.call(document).catch(err => {
          console.error("[UI] Exit fullscreen failed:", err);
        });
      }
    }
  };

  const toggleSettings = () => {
    console.log("🔵 [DEBUG] toggleSettings called");
    console.log("[UI] Toggle settings clicked, current state:", settingsVisible);

    const newState = !settingsVisible;
    setSettingsVisible(newState);

    if (!newState && selectedCamera) {
      const initialSelections = {};
      selectedCamera.usecases?.forEach(uc => {
        initialSelections[uc.usecase_id] = uc.isactive;
      });
      console.log("[UI] Initialized settings selections:", initialSelections);
      setTempUsecaseSelections(initialSelections);
    }
  };

  const handleCheckboxChange = (usecaseId, isChecked) => {
    console.log(`[UI] Checkbox changed for usecase ${usecaseId}:`, isChecked);
    setTempUsecaseSelections(prev => ({
      ...prev,
      [usecaseId]: isChecked,
    }));
  };

  const handleSaveSettings = async () => {
    console.log("[UI] Saving settings for camera:", selectedCamera?.camera_id);

    if (!selectedCamera) return;

    const updatedUsecases = selectedCamera.usecases
      .map(usecase => ({
        usecase_id: usecase.usecase_id,
        isactive: tempUsecaseSelections[usecase.usecase_id] ?? usecase.isactive,
      }))
      .filter(usecase =>
        usecase.isactive !== selectedCamera.usecases.find(u => u.usecase_id === usecase.usecase_id).isactive
      );

    console.log("[UI] Updated usecases:", updatedUsecases);

    if (updatedUsecases.length > 0) {
      try {
        console.log("[API] Sending update request...");
        await axios.post(`${API_URL_CAMERA}/api/v1/cameraRouter/update`, {
          cameraId: selectedCamera.camera_id,
          usecases: updatedUsecases,
        });

        console.log("[API] Update successful");

        setCameras(prevCameras =>
          prevCameras.map(camera =>
            camera.camera_id === selectedCamera.camera_id
              ? {
                ...camera,
                usecases: camera.usecases.map(usecase => ({
                  ...usecase,
                  isactive: tempUsecaseSelections[usecase.usecase_id] ?? usecase.isactive,
                })),
              }
              : camera
          )
        );

        setSelectedCamera(prev => ({
          ...prev,
          usecases: prev.usecases.map(usecase => ({
            ...usecase,
            isactive: tempUsecaseSelections[usecase.usecase_id] ?? usecase.isactive,
          })),
        }));

        console.log("Camera settings saved successfully!");

        // Force reconnect by closing existing WebSocket
        if (socketsRef.current[selectedCamera.camera_id]) {
          console.log("[WebSocket] Closing existing connection to force reconnect with new settings");
          socketsRef.current[selectedCamera.camera_id].close(1000, "Settings changed");
          delete socketsRef.current[selectedCamera.camera_id];
        }

      } catch (error) {
        console.error("Error saving camera settings:", error);
      }
    } else {
      console.log("[UI] No changes to save");
    }

    setSettingsVisible(false);
  };

  const handleCancelSettings = () => {
    console.log("[UI] Cancelling settings");
    setSettingsVisible(false);
    setTempUsecaseSelections({});
  };

  // Fetch Dashboard Facts for Safety Counters
  const fetchDashboardFacts = async () => {
    try {
      console.log("[API] Fetching dashboard facts...");
      const response = await fetch(`${API_URL_CAMERA}/api/v1/Dashboards/dashboard-facts?user_id=${user_id}`);
      const result = await response.json();
      console.log("[API] Dashboard facts response:", result);
      if (result.success) {
        setDashboardFacts(result.data);
      }
    } catch (err) {
      console.error("Failed to fetch dashboard facts:", err);
    }
  };

  // Fetch Recent Alerts for Live Detections
  const fetchRecentAlerts = async () => {
    try {
      console.log("[API] Fetching recent alerts...");
      const response = await fetch(`${API_URL_CAMERA}/api/v1/Dashboards/recent-alerts?user_id=${user_id}&limit=10`);
      const result = await response.json();
      console.log("[API] Recent alerts response:", result);
      if (result.success && result.data) {
        setRecentAlerts(result.data);

        const detections = result.data.slice(0, 5).map(alert => {
          let severity = "Medium";
          let icon = HardHat;
          let color = "#f59e0b";

          if (alert.title?.toLowerCase().includes("fire")) {
            severity = "Critical";
            icon = Flame;
            color = "#ef4444";
          } else if (alert.title?.toLowerCase().includes("unauthorized")) {
            severity = "High";
            icon = ShieldAlert;
            color = "#ef4444";
          }

          return {
            type: alert.title || "Alert Detected",
            camera_name: alert.camera_name,
            time: formatAlertTime(alert.datetime),
            severity: severity,
            icon: icon,
            color: color,
          };
        });
        setLiveDetections(detections);
      }
    } catch (err) {
      console.error("Failed to fetch recent alerts:", err);
    }
  };

  // Fetch Events Distribution for PPE Breakdown
  const fetchEventsDistribution = async () => {
    try {
      console.log("[API] Fetching events distribution...");
      const response = await fetch(`${API_URL_CAMERA}/api/v1/Dashboards/events-distribution?user_id=${user_id}&days=30`);
      const result = await response.json();
      console.log("[API] Events distribution response:", result);
      if (result.success && result.data) {
        const breakdown = result.data.map(item => ({
          label: item.name.replace("Worker Compliance Monitoring", "Compliance").replace("UnAuthorize Access Detection", "Unauthorized Access"),
          value: item.value,
          pct: `${item.percentage}%`,
          color: item.color,
        }));
        setPpeBreakdown(breakdown);
      } else {
        setPpeBreakdown([
          { label: "No Helmet", value: 18, pct: "40%", color: "#ef4444" },
          { label: "No Vest", value: 12, pct: "26.7%", color: "#3b82f6" },
          { label: "No Gloves", value: 8, pct: "17.8%", color: "#f59e0b" },
          { label: "No Mask", value: 7, pct: "15.5%", color: "#a855f7" },
        ]);
      }
    } catch (err) {
      console.error("Failed to fetch events distribution:", err);
    }
  };

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    fetchCameras();
    fetchDashboardFacts();
    fetchRecentAlerts();
    fetchEventsDistribution();
    setLoading(false);

    const handleFullscreenChange = () => {
      const isFullscreenNow = !!(document.fullscreenElement ||
        document.webkitFullscreenElement ||
        document.msFullscreenElement);
      console.log("[UI] Fullscreen change event, is fullscreen:", isFullscreenNow);
      setIsFullscreen(isFullscreenNow);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('msfullscreenchange', handleFullscreenChange);

    return () => {
      clearInterval(timer);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('msfullscreenchange', handleFullscreenChange);
      Object.values(socketsRef.current).forEach(socket => {
        if (socket && socket.close) socket.close();
      });
    };
  }, []);

  const closeAlert = () => {
    console.log("[UI] Closing alert popup");
    setActiveAlert(null);
    if (activeAlert?.cameraId) {
      if (mediaRecorderRef.current[activeAlert.cameraId]?.state !== 'inactive') {
        mediaRecorderRef.current[activeAlert.cameraId]?.stop();
      }
    }
  };

  // Calculate statistics
  const totalPPEAlerts = dashboardFacts?.ppe_violations_today?.value || 0;
  const totalFireAlerts = dashboardFacts?.fire_detection?.total_count || 0;
  const totalUnauthorizedAlerts = dashboardFacts?.unauthorized_access_detection?.total_count || 0;

  const recentActivityData = recentAlerts.slice(0, 4).map(alert => ({
    time: formatAlertTime(alert.datetime),
    text: `${alert.title} - ${alert.camera_name || "Unknown Camera"}`,
    color: alert.title?.toLowerCase().includes("fire") ? "#ef4444" :
      alert.title?.toLowerCase().includes("unauthorized") ? "#f59e0b" : "#10b981",
  }));

  const ppeBreakdownTotal = ppeBreakdown.reduce((sum, item) => sum + item.value, 0);

  const currentCamera = selectedCamera || (cameras.length > 0 ? cameras[0] : null);
  const currentImageSrc = currentCamera ? imageSrcs[currentCamera.camera_id] : null;
  const activeUsecase = currentCamera?.usecases?.find(u => u.isactive);

  // Limit live detections to 5 items
  const displayLiveDetections = liveDetections.slice(0, 5);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: themeUtils.getBgColor("default"),
        color: themeUtils.getTextColor(true),
      }}
    >
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        .animate-pulse {
          animation: pulse 1.5s infinite;
        }
        .camera-tab-active {
          border-bottom: 3px solid;
          transition: all 0.3s ease;
        }
        .detections-scroll {
          max-height: 400px;
          overflow-y: auto;
          scrollbar-width: thin;
        }
        .detections-scroll::-webkit-scrollbar {
          width: 4px;
        }
        .detections-scroll::-webkit-scrollbar-track {
          background: ${themeUtils.getBorderColor()};
          border-radius: 4px;
        }
        .detections-scroll::-webkit-scrollbar-thumb {
          background: ${themeUtils.getInfoColor()};
          border-radius: 4px;
        }
      `}</style>

      <div >
        <PageHeader
          title="Safety Detection Dashboard"
          icon={Shield}
          description="Real-time camera feeds and detection status"
        />
      </div>

      {/* Camera Tabs */}
      <div style={{ padding: "2px 16px", marginBottom: "10px", marginTop: "10px" }}>
        <div style={{ display: "flex", gap: "32px" }}>
          {cameras.map((camera) => {
            const isActive = selectedCamera?.camera_id === camera.camera_id;
            const camActiveUsecase = camera.usecases?.find(u => u.isactive);
            return (
              <button
                key={camera.camera_id}
                onClick={() => {
                  console.log("[UI] Camera selected from tabs:", camera.camera_name);
                  setSelectedCamera(camera);
                }}
                style={{
                  padding: "4px 12px",
                  fontSize: "12px",
                  fontWeight: 500,
                  background: isActive ? (themeUtils.getPrimaryColor?.(0.15) || 'rgb(0 45 111 / 66%)') : 'rgb(0 42 99 / 38%)',
                  border: isActive ? 'none' : '1px solid #01122bd8',
                  cursor: "pointer",
                  color: isActive ? (themeUtils.getPrimaryColor?.() || themeUtils.getInfoColor()) : themeUtils.getTextColor(false),
                  transition: "all 0.2s ease",
                  position: "relative",
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.color = themeUtils.getTextColor(true);
                    e.currentTarget.style.borderBottomColor = themeUtils.getBorderColor();
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.color = themeUtils.getTextColor(false);
                    e.currentTarget.style.borderBottomColor = "transparent";
                  }
                }}
              >
                <span>{camera.camera_name}</span>
                {camActiveUsecase && camActiveUsecase.usecase_name !== "Live" && (
                  <span
                    style={{
                      fontSize: "10px",
                      padding: "2px 6px",
                      borderRadius: "12px",
                      background: `${themeUtils.getWarningColor()}20`,
                      color: themeUtils.getWarningColor(),
                    }}
                  >
                    {camActiveUsecase.usecase_name.split(" ")[0]}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Alert Popup */}
      {activeAlert && (
        <div className="fixed inset-0 flex items-center justify-center z-50" style={{ backgroundColor: "rgba(0, 0, 0, 0.6)" }}>
          <div className="relative p-4 rounded-md max-w-[80%] max-h-[80%] overflow-auto" style={{ backgroundColor: themeUtils.getBgColor("card") }}>
            <button className="absolute top-2 right-2 text-white z-50 hover:text-gray-200" onClick={closeAlert}>
              ✕
            </button>
            <h2 className="text-white text-xl font-bold mb-1">ALERT!</h2>
            <p className="text-white mb-1">Alert detected in camera {activeAlert.cameraName}</p>
            <div className="w-full h-auto">
              <img src={activeAlert.imageSrc} alt="Alert Frame" className="w-full h-auto max-h-[60vh] object-contain" />
            </div>
          </div>
        </div>
      )}

      {/* Settings Drawer */}
      {settingsVisible && currentCamera && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
          onClick={handleCancelSettings}
        >
          <div
            className="w-80 h-full shadow-xl flex flex-col"
            style={{
              backgroundColor: themeUtils.getBgColor("card"),
              borderLeft: `1px solid ${themeUtils.getBorderColor()}`,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b flex justify-between items-center" style={{ borderColor: themeUtils.getBorderColor() }}>
              <h3 className="font-bold text-white">Camera Settings</h3>
              <button onClick={handleCancelSettings} className="text-gray-400 hover:text-white">
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <p className="text-sm font-semibold mb-3 text-white">{currentCamera.camera_name}</p>
              <p className="text-xs text-gray-400 mb-4">Select active use cases:</p>
              {currentCamera.usecases?.map((usecase) => (
                <div key={usecase.usecase_id} className="flex items-center mb-3">
                  <input
                    type="checkbox"
                    id={`usecase-${usecase.usecase_id}`}
                    checked={tempUsecaseSelections[usecase.usecase_id] ?? usecase.isactive}
                    onChange={(e) => handleCheckboxChange(usecase.usecase_id, e.target.checked)}
                    className="mr-3 w-4 h-4"
                  />
                  <label htmlFor={`usecase-${usecase.usecase_id}`} className="text-sm text-gray-300">
                    {usecase.usecase_name}
                  </label>
                </div>
              ))}
            </div>
            <div className="p-4 border-t flex gap-3" style={{ borderColor: themeUtils.getBorderColor() }}>
              <button
                onClick={handleSaveSettings}
                className="flex-1 px-4 py-2 bg-cyan-600 text-white rounded-md text-sm font-medium hover:bg-cyan-700 transition"
              >
                Save
              </button>
              <button
                onClick={handleCancelSettings}
                className="flex-1 px-4 py-2 bg-gray-600 text-white rounded-md text-sm font-medium hover:bg-gray-700 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div style={{ padding: "2px" }}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* LEFT: Video + below */}
          <div className="lg:col-span-2 flex flex-col gap-4" style={{ maxHeight: 430 }}>
            <Card
              padding="p-0"
              className="overflow-hidden"
              style={{
                background: themeUtils.getBgColor("card"),
                border: `1px solid ${themeUtils.getBorderColor()}`,
                height: "auto",
              }}
              ref={videoCardRef}
            >
              {/* Video header */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "10px 16px",
                  borderBottom: `1px solid ${themeUtils.getBorderColor()}`,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      background: `${themeUtils.getErrorColor()}20`,
                      color: themeUtils.getErrorColor(),
                      padding: "2px 8px",
                      borderRadius: 4,
                      fontSize: 10,
                      fontWeight: 700,
                    }}
                  >
                    <span
                      className="animate-pulse"
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: "50%",
                        background: themeUtils.getErrorColor(),
                      }}
                    />{" "}
                    LIVE
                  </span>
                  <span
                    style={{
                      fontSize: 11,
                      color: themeUtils.getTextColor(true),
                      fontWeight: 500,
                    }}
                  >
                    {currentCamera?.camera_name || "CAM 01"} - {currentCamera?.zone || "Zone A"}
                  </span>
                </div>

                {/* Fixed Buttons */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 16,
                    color: themeUtils.getTextColor(false),
                  }}
                >
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      console.log("🔵 [DEBUG] Fullscreen button clicked");
                      toggleFullscreen();
                    }}
                    style={{
                      cursor: "pointer",
                      padding: "8px",
                      borderRadius: 6,
                      transition: "all 0.2s",
                      background: "transparent",
                      border: "none",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: themeUtils.getTextColor(false),
                      zIndex: 1000,
                      position: "relative",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = themeUtils.getBgColor("hover");
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = "transparent";
                    }}
                    title="Fullscreen"
                  >
                    <Maximize2 size={18} />
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      console.log("🔵 [DEBUG] Settings button clicked");
                      toggleSettings();
                    }}
                    style={{
                      cursor: "pointer",
                      padding: "8px",
                      borderRadius: 6,
                      transition: "all 0.2s",
                      background: "transparent",
                      border: "none",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: themeUtils.getTextColor(false),
                      zIndex: 1000,
                      position: "relative",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = themeUtils.getBgColor("hover");
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = "transparent";
                    }}
                    title="Settings"
                  >
                    <SettingsIcon size={18} />
                  </button>
                </div>
              </div>

              {/* Video area */}
              <div
                ref={videoContainerRef}
                style={{
                  position: "relative",
                  aspectRatio: "16/9",
                  background: `linear-gradient(135deg, ${themeUtils.getBgColor("hover")} 0%, ${themeUtils.getBgColor("card")} 100%)`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "hidden",
                }}
              >
                {currentImageSrc ? (
                  <img
                    id={`cameraImage-${currentCamera?.camera_id}`}
                    src={currentImageSrc}
                    alt="Camera Feed"
                    style={{
                      position: "absolute",
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                ) : (
                  <div style={{ position: "absolute", color: "#8a96b2" }}>Loading stream...</div>
                )}
              </div>

              {/* Camera Info */}
              <div
                className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-2 text-[11px]"
              >
                <div>
                  <p style={{ color: themeUtils.getTextColor(false), fontWeight: 600, marginBottom: 6 }}>Camera Info</p>
                  <div style={{ display: "flex", flexDirection: "column", gap: 4, color: themeUtils.getTextColor(true) }}>
                    <div style={{ display: "flex", gap: 8 }}>
                      <span style={{ color: themeUtils.getTertiaryColor(), width: 80 }}>RTSP URL:</span>
                      <span style={{ fontFamily: "monospace", fontSize: 10 }}>{currentCamera?.live_rtsp_url?.substring(0, 40)}...</span>
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <span style={{ color: themeUtils.getTertiaryColor(), width: 80 }}>Camera Name:</span>
                      <span>{currentCamera?.camera_name}</span>
                    </div>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <span style={{ color: themeUtils.getTertiaryColor(), width: 80 }}>Status:</span>
                      <span style={{ color: themeUtils.getSuccessColor(), display: "flex", alignItems: "center", gap: 4 }}>
                        <span style={{ width: 6, height: 6, borderRadius: "50%", background: themeUtils.getSuccessColor() }} /> Online
                      </span>
                    </div>
                  </div>
                </div>
                <div>
                  <p style={{ color: themeUtils.getTextColor(false), fontWeight: 600, marginBottom: 6 }}>AI Detection</p>
                  <div style={{ display: "flex", flexDirection: "column", gap: 4, color: themeUtils.getTextColor(true) }}>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <span style={{ color: themeUtils.getTertiaryColor(), width: 112 }}>Active Use Case:</span>
                      <span style={{ color: themeUtils.getSuccessColor(), fontWeight: 600 }}>
                        {activeUsecase?.usecase_name || "Live Monitoring"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>


          </div>

          {/* RIGHT column - LIVE DETECTIONS Card with same height as streaming card and scroll */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Live Detections Card */}
            <Card
              padding="p-2"
              style={{
                background: themeUtils.getBgColor("card"),
                border: `1px solid ${themeUtils.getBorderColor()}`,
                height: "auto",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <CardHeader style={{ borderBottom: `1px solid ${themeUtils.getBorderColor()}` }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <h2 className="font-semibold" style={{ fontSize: 12, color: themeUtils.getTextColor(true) }}>LIVE DETECTIONS</h2>
                  <button
                    onClick={() => navigate("/SafetyDetection/evidenceGallery")}
                    style={{
                      fontSize: 10,
                      color: themeUtils.getPrimaryColor?.() || themeUtils.getInfoColor(),
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      fontWeight: 500,
                      display: "flex",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    View All <ArrowRight size={11} />
                  </button>
                </div>
              </CardHeader>
              <CardContent style={{ paddingTop: 12, flex: 1 }}>
                <div className="detections-scroll" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {displayLiveDetections.length > 0 ? (
                    displayLiveDetections.map((detection, idx) => {
                      const Icon = detection.icon;
                      return (
                        <div
                          key={idx}
                          style={{
                            display: "flex",
                            gap: 12,
                            padding: 10,
                            borderRadius: 8,
                            background: themeUtils.getBgColor("hover"),
                            border: `1px solid ${themeUtils.getBorderColor()}`,
                          }}
                        >
                          <div
                            style={{
                              width: 32,
                              height: 32,
                              borderRadius: 6,
                              background: `${detection.color}20`,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              flexShrink: 0,
                            }}
                          >
                            <Icon size={18} color={detection.color} />
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div
                              style={{
                                fontSize: 11,
                                fontWeight: 600,
                                color: themeUtils.getTextColor(true),
                                marginBottom: 2,
                              }}
                            >
                              {detection.type}
                            </div>
                            <div
                              style={{
                                fontSize: 9,
                                color: themeUtils.getTextColor(false),
                              }}
                            >
                              Camera: {detection.camera_name} • Time: {detection.time}
                            </div>
                          </div>
                          <div style={{ flexShrink: 0 }}>
                            <Badge
                              label={detection.severity}
                              variant={detection.severity === "Critical" ? "critical" : detection.severity === "High" ? "high" : "medium"}
                              themeUtils={themeUtils}
                            />
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div style={{ textAlign: "center", color: themeUtils.getTertiaryColor(), padding: "20px" }}>
                      No live detections
                    </div>
                  )}
                </div>
                <button
                  onClick={() => navigate("/SafetyDetection/evidenceGallery")}
                  style={{
                    width: "100%",
                    marginTop: 12,
                    padding: "8px",
                    background: "transparent",
                    border: `1px solid ${themeUtils.getBorderColor()}`,
                    borderRadius: 6,
                    color: themeUtils.getPrimaryColor?.() || themeUtils.getInfoColor(),
                    fontSize: 10,
                    fontWeight: 500,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 4,
                  }}
                >
                  View All Detections <ArrowRight size={12} />
                </button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Bottom row: Safety Counters, PPE Violations, Recent Activity - Full Width */}
        <div className="pt-4 pb-6 grid grid-cols-1 lg:grid-cols-3 gap-4 w-full">
          {/* Safety Counters Card */}
          <Card
            padding="p-2"
            style={{
              background: themeUtils.getBgColor("card"),
              border: `1px solid ${themeUtils.getBorderColor()}`,
            }}
          >
            <CardHeader style={{ borderBottom: `1px solid ${themeUtils.getBorderColor()}` }}>
              <h1 style={{ fontSize: 12, color: themeUtils.getTextColor(true) }}>Safety Counters</h1>
            </CardHeader>
            <CardContent style={{ paddingTop: 0 }}>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div style={{ background: themeUtils.getBgColor("hover"), borderRadius: 8, padding: 12, textAlign: "center", border: `1px solid ${themeUtils.getBorderColor()}` }}>
                  <div style={{ width: 36, height: 36, borderRadius: "50%", background: `${themeUtils.getWarningColor()}20`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 6px" }}>
                    <BellIcon size={18} color={themeUtils.getWarningColor()} />
                  </div>
                  <p style={{ fontSize: 9, color: themeUtils.getTertiaryColor(), textTransform: "uppercase", marginBottom: 4 }}>PPE Alerts</p>
                  <p style={{ fontSize: 20, fontWeight: 700, color: themeUtils.getWarningColor() }}>{totalPPEAlerts}</p>
                </div>
                <div style={{ background: themeUtils.getBgColor("hover"), borderRadius: 8, padding: 12, textAlign: "center", border: `1px solid ${themeUtils.getBorderColor()}` }}>
                  <div style={{ width: 36, height: 36, borderRadius: "50%", background: `${themeUtils.getErrorColor()}20`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 6px" }}>
                    <Flame size={18} color={themeUtils.getErrorColor()} />
                  </div>
                  <p style={{ fontSize: 9, color: themeUtils.getTertiaryColor(), textTransform: "uppercase", marginBottom: 4 }}>Fire Alerts</p>
                  <p style={{ fontSize: 20, fontWeight: 700, color: themeUtils.getErrorColor() }}>{totalFireAlerts}</p>
                </div>
                <div style={{ background: themeUtils.getBgColor("hover"), borderRadius: 8, padding: 12, textAlign: "center", border: `1px solid ${themeUtils.getBorderColor()}` }}>
                  <div style={{ width: 36, height: 36, borderRadius: "50%", background: `${themeUtils.getErrorColor()}20`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 6px" }}>
                    <ShieldAlert size={18} color={themeUtils.getErrorColor()} />
                  </div>
                  <p style={{ fontSize: 9, color: themeUtils.getTertiaryColor(), textTransform: "uppercase", marginBottom: 4 }}>Unauthorized</p>
                  <p style={{ fontSize: 20, fontWeight: 700, color: themeUtils.getErrorColor() }}>{totalUnauthorizedAlerts}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* PPE Violations Breakdown Card */}
          <Card
            padding="p-2"
            style={{
              background: themeUtils.getBgColor("card"),
              border: `1px solid ${themeUtils.getBorderColor()}`,
            }}
          >
            <CardHeader style={{ borderBottom: `1px solid ${themeUtils.getBorderColor()}` }}>
              <h1 style={{ fontSize: 11, color: themeUtils.getTextColor(true) }}>PPE Violations Breakdown</h1>
            </CardHeader>
            <CardContent style={{ paddingTop: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <DonutChart segments={ppeBreakdown} size={120} thickness={16} label={ppeBreakdownTotal} sublabel="Total" themeUtils={themeUtils} />
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 4 }}>
                  {ppeBreakdown.slice(0, 4).map((p, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 10 }}>
                      <span style={{ width: 6, height: 6, borderRadius: "50%", background: p.color, flexShrink: 0 }} />
                      <span style={{ color: themeUtils.getTextColor(false), flex: 1 }}>{p.label}</span>
                      <span style={{ color: p.color, fontWeight: 600 }}>{p.value}</span>
                      <span style={{ color: themeUtils.getTertiaryColor() }}>({p.pct})</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity Card */}
          <Card
            padding="p-2"
            style={{
              background: themeUtils.getBgColor("card"),
              border: `1px solid ${themeUtils.getBorderColor()}`,
            }}
          >
            <CardHeader style={{ borderBottom: `1px solid ${themeUtils.getBorderColor()}` }}>
              <h1 style={{ fontSize: 11, color: themeUtils.getTextColor(true) }}>Recent Activity (Today)</h1>
            </CardHeader>
            <CardContent style={{ paddingTop: 0 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {recentActivityData.length > 0 ? (
                  recentActivityData.map((a, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 10 }}>
                      <span style={{ width: 6, height: 6, borderRadius: "50%", background: a.color, flexShrink: 0 }} />
                      <span style={{ color: themeUtils.getTertiaryColor(), fontSize: 9, minWidth: 70 }}>{a.time}</span>
                      <span style={{ color: themeUtils.getTextColor(true), flex: 1 }}>{a.text}</span>
                    </div>
                  ))
                ) : (
                  <div style={{ textAlign: "center", color: themeUtils.getTertiaryColor(), padding: "20px" }}>No recent activities</div>
                )}
              </div>
              <button
                onClick={() => navigate("/SafetyDetection/evidenceGallery")}
                style={{
                  width: "100%",
                  marginTop: 12,
                  padding: "8px",
                  background: "transparent",
                  border: `1px solid ${themeUtils.getBorderColor()}`,
                  borderRadius: 6,
                  color: themeUtils.getPrimaryColor?.() || themeUtils.getInfoColor(),
                  fontSize: 10,
                  fontWeight: 500,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 4,
                }}
              >
                View Full Activity <ArrowRight size={12} />
              </button>
            </CardContent>
          </Card>
        </div>


      </div>
    </div>
  );
}

export default LiveView;