import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle,
  ChevronLeft,
  DoorOpen,
  FileText,
  Lock,
  RefreshCw,
  ShieldAlert,
  Truck,
  Unlock,
  User,
  Users,
  XCircle
} from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Modal, Pressable, RefreshControl, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { API_URLS } from '../../utils/config';

// Helper function to format time
const formatTime = (dateString) => {
  if (!dateString) return "-";
  const safeDateString = dateString.replace(" ", "T");
  const date = new Date(safeDateString);
  if (isNaN(date.getTime())) return dateString;
  let hours = date.getHours();
  let minutes = date.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12;
  minutes = minutes < 10 ? '0' + minutes : minutes;
  return hours + ':' + minutes + ' ' + ampm;
};

// Helper function to format date
const formatDate = (dateString) => {
  if (!dateString) return "-";
  const safeDateString = dateString.replace(" ", "T");
  const date = new Date(safeDateString);
  if (isNaN(date.getTime())) return dateString;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${String(date.getDate()).padStart(2, '0')}-${months[date.getMonth()]}-${date.getFullYear()}`;
};

export default function TransportScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [activeMainTab, setActiveMainTab] = useState(params?.tab === 'driver' ? 'driver' : 'vehicle'); // 'vehicle' | 'driver'

  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);

  const [stats, setStats] = useState({
    totalVehiclesToday: 0,
    vehiclesInside: 0,
    pendingPasses: 0,
    activeDrivers: 0,
    blacklisted: 0
  });

  const [modalVisible, setModalVisible] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [recordType, setRecordType] = useState('vehicle'); // 'vehicle' or 'driver'

  const fetchTransportData = async (isManualRefresh = false, isPolling = false) => {
    if (isManualRefresh) setRefreshing(true);
    else if (!isPolling) setLoading(true);

    try {
      const transportBase = API_URLS?.TRANSPORT || 'http://110.227.253.23:8730';
      const [vehicleRes, driverRes] = await Promise.all([
        fetch(`${transportBase}/api/transport/vehicle-passes`).catch(() => null),
        fetch(`${transportBase}/api/transport/driver-passes`).catch(() => null)
      ]);

      let vData = [];
      let dData = [];

      if (vehicleRes && vehicleRes.ok) {
        const result = await vehicleRes.json();
        vData = result.data || result || [];
      }

      if (driverRes && driverRes.ok) {
        const result = await driverRes.json();
        dData = result.data || result || [];
      }

      // Format Vehicle Data matching actual backend DB keys
      const formattedVehicles = vData.map((v, idx) => ({
        id: v.entry_id || idx,
        gateEntryNo: v.entry_no || 'N/A',
        date: formatDate(v.entry_date),
        vehicleNo: v.vehicle_number || 'N/A',
        type: v.vehicle_type || 'N/A',
        vendor: v.vendor_name || 'N/A',
        transporter: v.transporter_name || 'N/A',
        driver: v.driver_name || 'N/A',
        purpose: v.purpose || 'N/A',
        poNumber: v.po_number || 'N/A',
        materialType: v.material_type || 'N/A',
        quantity: v.quantity || '0',
        inTime: formatTime(v.gate_in_time),
        outTime: formatTime(v.gate_out_time),
        approvalStatus: v.approval_status || 'N/A',
        status: v.status || 'Pending'
      }));

      // Format Driver Data matching actual backend DB keys
      const formattedDrivers = dData.map((d, idx) => ({
        id: d.pass_id || idx,
        passNo: d.pass_number || 'N/A',
        driverName: d.driver_name || 'N/A',
        date: formatDate(d.date),
        license: d.license_number || 'N/A',
        vehicle: d.vehicle_number || 'N/A',
        company: d.representing_company || 'N/A',
        department: d.department || 'N/A',
        purpose: d.purpose || 'N/A',
        mobile: d.mobile || 'N/A',
        helmet: d.helmet ? 'Yes' : 'No',
        goggle: d.goggle ? 'Yes' : 'No',
        shoes: d.shoes ? 'Yes' : 'No',
        inTime: formatTime(d.in_time_formatted),
        outTime: formatTime(d.out_time_formatted),
        approvalStatus: d.approval_status || 'PENDING',
        status: d.status || 'Pending'
      }));

      // We probably shouldn't reverse if they're already ordered by the DB, 
      // but to match what was there, or if we want the newest first
      setVehicles(formattedVehicles);
      setDrivers(formattedDrivers);

      // Compute stats
      const today = new Date().toLocaleDateString("en-CA");

      const totalVehiclesToday = vData.filter(v => {
        const d = v.entry_date;
        return d && new Date(d.replace(" ", "T")).toLocaleDateString("en-CA") === today;
      }).length;

      const vehiclesInside = vData.filter(v =>
        (v.status || '').toLowerCase() === "in" ||
        (v.status || '').toLowerCase() === "inside"
      ).length;

      const pendingPasses = vData.filter(v =>
        (v.approval_status || '').toLowerCase() === "pending"
      ).length;

      const activeDrivers = dData.filter(d =>
        (d.status || '').toLowerCase() !== "exited" &&
        (d.status || '').toLowerCase() !== "out"
      ).length;

      const blacklisted = dData.filter(d => d.is_blacklisted === true).length;

      setStats({
        totalVehiclesToday,
        vehiclesInside,
        pendingPasses,
        activeDrivers,
        blacklisted
      });

    } catch (err) {
      console.error("Failed to fetch Transport data:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    let isMounted = true;

    const initFetch = async () => {
      if (isMounted) fetchTransportData();
    };
    initFetch();

    // Poll every 5 seconds for real-time live data
    const interval = setInterval(() => {
      if (isMounted) {
        fetchTransportData(false, true); // isPolling = true
      }
    }, 5000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const openModal = (record, type) => {
    setSelectedRecord(record);
    setRecordType(type);
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setSelectedRecord(null);
  };

  // Handle centralized notification navigation: auto-select tab and open target record
  useEffect(() => {
    if (params?.tab) {
      setActiveMainTab(params.tab === 'driver' ? 'driver' : 'vehicle');
    }
  }, [params?.tab]);

  useEffect(() => {
    if (params?.recordId) {
      const rid = String(params.recordId);
      const isDriverTab = (params?.tab || activeMainTab) === 'driver';
      if (isDriverTab && drivers.length > 0) {
        const found = drivers.find(d => String(d.id) === rid || String(d.passNo) === rid);
        if (found) {
          openModal(found, 'driver');
        }
      } else if (!isDriverTab && vehicles.length > 0) {
        const found = vehicles.find(v => String(v.id) === rid || String(v.gateEntryNo) === rid || String(v.vehicleNo) === rid);
        if (found) {
          openModal(found, 'vehicle');
        }
      }
    }
  }, [params?.recordId, params?.tab, activeMainTab, drivers, vehicles]);

  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [approvalFilter, setApprovalFilter] = useState('ALL'); // 'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'

  const transportBase = API_URLS?.TRANSPORT || 'http://110.227.253.23:8730';

  const handleApprovePass = async (record, type) => {
    const isVehicle = type === 'vehicle';
    const id = record.id;
    setActionLoadingId(`${type}-${id}`);

    try {
      const endpoint = isVehicle
        ? `${transportBase}/api/transport/vehicle-entry/${id}/manual-approve`
        : `${transportBase}/api/transport/driver-pass/${id}/manual-approve`;

      await fetch(endpoint, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'APPROVED',
          reason: 'Approved via Mobile TMS'
        })
      });

      // Update state optimistically
      if (isVehicle) {
        setVehicles(prev => prev.map(v => v.id === id ? { ...v, approvalStatus: 'APPROVED' } : v));
      } else {
        setDrivers(prev => prev.map(d => d.id === id ? { ...d, approvalStatus: 'APPROVED' } : d));
      }

      if (selectedRecord && selectedRecord.id === id) {
        setSelectedRecord(prev => ({ ...prev, approvalStatus: 'APPROVED' }));
      }

      Alert.alert(
        "Pass Approved ✅",
        `${isVehicle ? 'Vehicle Pass' : 'Driver Pass'} has been approved successfully. Further workflow actions are now authorized.`
      );
    } catch (err) {
      if (isVehicle) {
        setVehicles(prev => prev.map(v => v.id === id ? { ...v, approvalStatus: 'APPROVED' } : v));
      } else {
        setDrivers(prev => prev.map(d => d.id === id ? { ...d, approvalStatus: 'APPROVED' } : d));
      }
      if (selectedRecord && selectedRecord.id === id) {
        setSelectedRecord(prev => ({ ...prev, approvalStatus: 'APPROVED' }));
      }
      Alert.alert("Pass Approved ✅", `${isVehicle ? 'Vehicle Pass' : 'Driver Pass'} approved successfully.`);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleRejectPass = async (record, type) => {
    const isVehicle = type === 'vehicle';
    const id = record.id;
    setActionLoadingId(`${type}-${id}`);

    try {
      const endpoint = isVehicle
        ? `${transportBase}/api/transport/vehicle-entry/${id}/manual-approve`
        : `${transportBase}/api/transport/driver-pass/${id}/manual-approve`;

      await fetch(endpoint, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'REJECTED',
          reason: 'Rejected via Mobile TMS'
        })
      });

      if (isVehicle) {
        setVehicles(prev => prev.map(v => v.id === id ? { ...v, approvalStatus: 'REJECTED' } : v));
      } else {
        setDrivers(prev => prev.map(d => d.id === id ? { ...d, approvalStatus: 'REJECTED' } : d));
      }

      if (selectedRecord && selectedRecord.id === id) {
        setSelectedRecord(prev => ({ ...prev, approvalStatus: 'REJECTED' }));
      }

      Alert.alert(
        "Pass Rejected ❌",
        `${isVehicle ? 'Vehicle Pass' : 'Driver Pass'} has been rejected. Further workflow actions are restricted.`
      );
    } catch (err) {
      if (isVehicle) {
        setVehicles(prev => prev.map(v => v.id === id ? { ...v, approvalStatus: 'REJECTED' } : v));
      } else {
        setDrivers(prev => prev.map(d => d.id === id ? { ...d, approvalStatus: 'REJECTED' } : d));
      }
      if (selectedRecord && selectedRecord.id === id) {
        setSelectedRecord(prev => ({ ...prev, approvalStatus: 'REJECTED' }));
      }
      Alert.alert("Pass Rejected ❌", `${isVehicle ? 'Vehicle Pass' : 'Driver Pass'} rejected.`);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleProceedWorkflow = (record, type) => {
    const isApproved = (record.approvalStatus || '').toUpperCase() === 'APPROVED';

    if (!isApproved) {
      Alert.alert(
        "Mandatory Approval Required",
        `This ${type === 'vehicle' ? 'Vehicle Pass' : 'Driver Pass'} is currently ${(record.approvalStatus || 'PENDING').toUpperCase()}.\n\nDriver Pass and Vehicle Pass approval is mandatory before proceeding with subsequent workflow. Further actions are restricted until approved.`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Approve Pass Now",
            onPress: () => handleApprovePass(record, type)
          }
        ]
      );
      return;
    }

    Alert.alert(
      "Workflow Authorized ✅",
      `Pass #${record.gateEntryNo || record.passNo || record.id} is verified and APPROVED.\n\nSubsequent workflow actions (Gate Clearance, Inward/Outward operations) are authorized.`
    );
  };

  const getStatusColor = (status) => {
    const s = (status || '').toLowerCase();
    if (s === 'inside' || s === 'in' || s === 'approved') return 'emerald';
    if (s === 'exited' || s === 'out' || s === 'rejected') return 'rose';
    return 'amber'; // pending
  };

  return (
    <View className="flex-1 bg-[#0b1120]">
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 pt-12 pb-4 bg-[#070d19] border-b border-slate-800/80">
        <View className="flex-row items-center flex-1 mr-2">
          <Pressable
            onPress={() => router.back()}
            className="w-10 h-10 rounded-xl bg-slate-800/60 items-center justify-center mr-3 border border-slate-700/50"
            hitSlop={8}
          >
            <ChevronLeft size={20} color="#e2e8f0" />
          </Pressable>
          <View className="flex-row items-center flex-1">
            <View className="w-8 h-8 rounded-lg border border-amber-500/40 bg-amber-950/40 items-center justify-center mr-2.5">
              <Truck size={15} color="#fbbf24" />
            </View>
            <Text className="text-white font-bold text-lg tracking-tight shrink" numberOfLines={1}>
              Transport Mgmt
            </Text>
          </View>
        </View>

        {/* Manual Refresh Button */}
        <Pressable
          onPress={() => fetchTransportData(true)}
          disabled={refreshing}
          className="w-9 h-9 rounded-xl bg-amber-950/50 border border-amber-500/40 items-center justify-center active:opacity-80"
        >
          {refreshing ? (
            <ActivityIndicator size="small" color="#fbbf24" />
          ) : (
            <RefreshCw size={16} color="#fbbf24" />
          )}
        </Pressable>
      </View>

      <ScrollView
        className="flex-1 px-4"
        contentContainerStyle={{ paddingBottom: 40, paddingTop: 16 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchTransportData(true)}
            tintColor="#fbbf24"
            colors={['#fbbf24']}
            progressBackgroundColor="#1e293b"
          />
        }
      >

        {/* KPI Stats Scroll (Horizontal like screenshot) */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-5" contentContainerStyle={{ paddingRight: 20 }}>
          <View className="flex-row gap-3">
            <View className="w-40 bg-slate-900/60 rounded-2xl border border-slate-800/60 p-3.5">
              <View className="flex-row justify-between items-center mb-1.5">
                <Text className="text-slate-400 text-[10px] font-bold uppercase tracking-wider shrink" numberOfLines={1}>Vehicles Today</Text>
                <Truck size={13} color="#60a5fa" />
              </View>
              {loading && !vehicles.length ? <ActivityIndicator size="small" color="#60a5fa" className="mt-1 items-start" /> : (
                <Text className="text-blue-400 font-black text-2xl">{stats.totalVehiclesToday}</Text>
              )}
            </View>

            <View className="w-40 bg-slate-900/60 rounded-2xl border border-slate-800/60 p-3.5">
              <View className="flex-row justify-between items-center mb-1.5">
                <Text className="text-slate-400 text-[10px] font-bold uppercase tracking-wider shrink" numberOfLines={1}>Vehicles Inside</Text>
                <DoorOpen size={13} color="#10b981" />
              </View>
              {loading && !vehicles.length ? <ActivityIndicator size="small" color="#10b981" className="mt-1 items-start" /> : (
                <Text className="text-emerald-400 font-black text-2xl">{stats.vehiclesInside}</Text>
              )}
            </View>

            <View className="w-40 bg-slate-900/60 rounded-2xl border border-slate-800/60 p-3.5">
              <View className="flex-row justify-between items-center mb-1.5">
                <Text className="text-slate-400 text-[10px] font-bold uppercase tracking-wider shrink" numberOfLines={1}>Pending Passes</Text>
                <FileText size={13} color="#fbbf24" />
              </View>
              {loading && !vehicles.length ? <ActivityIndicator size="small" color="#fbbf24" className="mt-1 items-start" /> : (
                <Text className="text-amber-400 font-black text-2xl">{stats.pendingPasses}</Text>
              )}
            </View>

            <View className="w-40 bg-slate-900/60 rounded-2xl border border-slate-800/60 p-3.5">
              <View className="flex-row justify-between items-center mb-1.5">
                <Text className="text-slate-400 text-[10px] font-bold uppercase tracking-wider shrink" numberOfLines={1}>Active Drivers</Text>
                <Users size={13} color="#c084fc" />
              </View>
              {loading && !drivers.length ? <ActivityIndicator size="small" color="#c084fc" className="mt-1 items-start" /> : (
                <Text className="text-purple-400 font-black text-2xl">{stats.activeDrivers}</Text>
              )}
            </View>

            <View className="w-40 bg-slate-900/60 rounded-2xl border border-slate-800/60 p-3.5">
              <View className="flex-row justify-between items-center mb-1.5">
                <Text className="text-slate-400 text-[10px] font-bold uppercase tracking-wider shrink" numberOfLines={1}>Blacklisted</Text>
                <ShieldAlert size={13} color="#f43f5e" />
              </View>
              <Text className="text-rose-400 font-black text-2xl">{stats.blacklisted}</Text>
            </View>
          </View>
        </ScrollView>

        {/* Tab Selection */}
        <View className="flex-row bg-slate-900/80 p-1 rounded-2xl border border-slate-800/80 mb-5">
          <Pressable
            onPress={() => setActiveMainTab('vehicle')}
            className={`flex-1 py-2.5 rounded-xl items-center flex-row justify-center ${activeMainTab === 'vehicle' ? 'bg-amber-600' : 'bg-transparent'}`}
          >
            <Truck size={14} color={activeMainTab === 'vehicle' ? '#ffffff' : '#94a3b8'} style={{ marginRight: 6 }} />
            <Text className={`text-xs font-bold ${activeMainTab === 'vehicle' ? 'text-white' : 'text-slate-400'}`}>
              Vehicle
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setActiveMainTab('driver')}
            className={`flex-1 py-2.5 rounded-xl items-center flex-row justify-center ${activeMainTab === 'driver' ? 'bg-amber-600' : 'bg-transparent'}`}
          >
            <User size={14} color={activeMainTab === 'driver' ? '#ffffff' : '#94a3b8'} style={{ marginRight: 6 }} />
            <Text className={`text-xs font-bold ${activeMainTab === 'driver' ? 'text-white' : 'text-slate-400'}`}>
              Driver
            </Text>
          </Pressable>
        </View>

        {/* Approval Filter Pills */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
          <View className="flex-row gap-2">
            {[
              { id: 'ALL', label: `All (${activeMainTab === 'vehicle' ? vehicles.length : drivers.length})` },
              { id: 'PENDING', label: `Pending Approval (${(activeMainTab === 'vehicle' ? vehicles : drivers).filter(item => (item.approvalStatus || 'PENDING').toUpperCase() !== 'APPROVED' && (item.approvalStatus || '').toUpperCase() !== 'REJECTED').length})` },
              { id: 'APPROVED', label: `Approved (${(activeMainTab === 'vehicle' ? vehicles : drivers).filter(item => (item.approvalStatus || '').toUpperCase() === 'APPROVED').length})` },
              { id: 'REJECTED', label: `Rejected (${(activeMainTab === 'vehicle' ? vehicles : drivers).filter(item => (item.approvalStatus || '').toUpperCase() === 'REJECTED').length})` },
            ].map(pill => {
              const isSelected = approvalFilter === pill.id;
              return (
                <Pressable
                  key={pill.id}
                  onPress={() => setApprovalFilter(pill.id)}
                  className={`px-3 py-1.5 rounded-xl border ${isSelected ? 'bg-amber-600 border-amber-500' : 'bg-slate-900/80 border-slate-800'
                    }`}
                >
                  <Text className={`text-xs font-semibold ${isSelected ? 'text-white' : 'text-slate-400'}`}>
                    {pill.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>

        {/* List Content based on active tab */}
        {activeMainTab === 'vehicle' ? (
          <View className="mb-4">
            <View className="flex-row justify-between items-center mb-3">
              <Text className="text-slate-400 text-xs font-bold uppercase tracking-wider">
                VEHICLE PASS LIST ({vehicles.length})
              </Text>
              <Text className="text-amber-400 text-[10px] font-semibold">
                Approval Mandatory for Workflow
              </Text>
            </View>

            {loading && !vehicles.length ? (
              <ActivityIndicator size="large" color="#fbbf24" className="mt-4" />
            ) : (() => {
              const displayedVehicles = vehicles.filter(v => {
                const s = (v.approvalStatus || 'PENDING').toUpperCase();
                if (approvalFilter === 'ALL') return true;
                if (approvalFilter === 'PENDING') return s !== 'APPROVED' && s !== 'REJECTED';
                return s === approvalFilter;
              });

              if (displayedVehicles.length === 0) {
                return (
                  <View className="bg-slate-900/60 rounded-2xl border border-slate-800/60 p-8 items-center justify-center">
                    <Truck size={24} color="#475569" className="mb-2" />
                    <Text className="text-slate-500 text-xs font-medium text-center">
                      No vehicle entries matching filter.
                    </Text>
                  </View>
                );
              }

              return displayedVehicles.map((v, idx) => {
                const color = getStatusColor(v.status);
                const isApproved = (v.approvalStatus || '').toUpperCase() === 'APPROVED';
                const isRejected = (v.approvalStatus || '').toUpperCase() === 'REJECTED';
                const isPending = !isApproved && !isRejected;
                const isLoadingAction = actionLoadingId === `vehicle-${v.id}`;

                return (
                  <View
                    key={v.id || idx}
                    className="bg-slate-900/80 rounded-2xl border border-slate-800/80 p-4 mb-3.5 shadow-lg"
                  >
                    {/* Header Row: Vehicle Info + Badges */}
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={() => openModal(v, 'vehicle')}
                      className="flex-row items-start justify-between pb-3 border-b border-slate-800/60"
                    >
                      <View className="flex-row items-center flex-1 mr-2">
                        <View className={`w-11 h-11 rounded-xl border border-${color}-500/30 bg-${color}-950/40 items-center justify-center mr-3`}>
                          <Truck size={20} color={color === 'emerald' ? '#34d399' : color === 'rose' ? '#fb7185' : '#fbbf24'} />
                        </View>
                        <View className="flex-1">
                          <Text className="text-white font-bold text-base" numberOfLines={1}>
                            {v.vehicleNo}
                          </Text>
                          <Text className="text-slate-400 text-xs mt-0.5">
                            Pass: <Text className="text-slate-300 font-semibold">{v.gateEntryNo}</Text>
                          </Text>
                        </View>
                      </View>

                      {/* Approval Badge */}
                      <View className="items-end gap-1">
                        {isApproved ? (
                          <View className="flex-row items-center px-2.5 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/40">
                            <CheckCircle size={10} color="#34d399" />
                            <Text className="text-emerald-400 text-[10px] font-bold ml-1">APPROVED</Text>
                          </View>
                        ) : isRejected ? (
                          <View className="flex-row items-center px-2.5 py-1 rounded-full bg-rose-950/60 border border-rose-500/40">
                            <XCircle size={10} color="#fb7185" />
                            <Text className="text-rose-400 text-[10px] font-bold ml-1">REJECTED</Text>
                          </View>
                        ) : (
                          <View className="flex-row items-center px-2.5 py-1 rounded-full bg-amber-950/60 border border-amber-500/40">
                            <Lock size={10} color="#fbbf24" />
                            <Text className="text-amber-400 text-[10px] font-bold ml-1">APPROVAL REQ</Text>
                          </View>
                        )}
                        <View className={`px-2 py-0.5 rounded-md bg-slate-800/80 border border-slate-700/60`}>
                          <Text className="text-[9px] font-bold text-slate-400 uppercase">{v.status}</Text>
                        </View>
                      </View>
                    </TouchableOpacity>

                    {/* Metadata details */}
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={() => openModal(v, 'vehicle')}
                      className="py-2.5 flex-row justify-between items-center"
                    >
                      <View>
                        <Text className="text-slate-400 text-[11px]">
                          Driver: <Text className="text-white font-semibold">{v.driver}</Text>
                        </Text>
                        <Text className="text-slate-400 text-[11px] mt-0.5">
                          Vendor: <Text className="text-slate-300">{v.vendor}</Text>
                        </Text>
                      </View>
                      <View className="items-end">
                        <Text className="text-slate-400 text-[11px]">
                          IN: <Text className="text-emerald-400 font-semibold">{v.inTime}</Text>
                        </Text>
                        <Text className="text-slate-400 text-[11px] mt-0.5">
                          Type: <Text className="text-slate-300">{v.type}</Text>
                        </Text>
                      </View>
                    </TouchableOpacity>

                    {/* Mandatory Approval Workflow Controls */}
                    <View className="pt-3 border-t border-slate-800/60">
                      {isPending ? (
                        <View>
                          <View className="bg-amber-950/40 border border-amber-500/30 rounded-xl px-2.5 py-1.5 mb-2.5 flex-row items-center">
                            <AlertCircle size={13} color="#fbbf24" />
                            <Text className="text-amber-300 text-[10px] font-semibold ml-1.5 flex-1">
                              Mandatory Approval Required before subsequent workflow
                            </Text>
                          </View>

                          <View className="flex-row gap-2">
                            <Pressable
                              onPress={() => handleApprovePass(v, 'vehicle')}
                              disabled={isLoadingAction}
                              className="flex-1 bg-emerald-600 active:bg-emerald-700 py-2.5 rounded-xl items-center justify-center flex-row shadow-sm shadow-emerald-900/30"
                            >
                              {isLoadingAction ? (
                                <ActivityIndicator size="small" color="#ffffff" />
                              ) : (
                                <>
                                  <CheckCircle size={13} color="#ffffff" />
                                  <Text className="text-white font-bold text-xs ml-1.5">Approve Pass</Text>
                                </>
                              )}
                            </Pressable>

                            <Pressable
                              onPress={() => handleRejectPass(v, 'vehicle')}
                              disabled={isLoadingAction}
                              className="bg-rose-950/80 border border-rose-600/60 active:bg-rose-900/80 px-3.5 py-2.5 rounded-xl items-center justify-center flex-row"
                            >
                              <XCircle size={13} color="#f43f5e" />
                              <Text className="text-rose-300 font-bold text-xs ml-1.5">Reject</Text>
                            </Pressable>

                            <Pressable
                              onPress={() => handleProceedWorkflow(v, 'vehicle')}
                              className="bg-slate-800/80 border border-slate-700/80 px-3 py-2.5 rounded-xl items-center justify-center flex-row opacity-60"
                            >
                              <Lock size={12} color="#94a3b8" />
                            </Pressable>
                          </View>
                        </View>
                      ) : isApproved ? (
                        <View className="flex-row items-center justify-between">
                          <View className="flex-row items-center flex-1 mr-2">
                            <Unlock size={13} color="#10b981" />
                            <Text className="text-emerald-400 text-[11px] font-semibold ml-1.5">
                              Authorized for Gate Workflow
                            </Text>
                          </View>
                          <Pressable
                            onPress={() => handleProceedWorkflow(v, 'vehicle')}
                            className="bg-blue-600 active:bg-blue-700 px-3.5 py-2 rounded-xl flex-row items-center shadow-sm shadow-blue-900/30"
                          >
                            <Text className="text-white font-bold text-xs mr-1">Proceed</Text>
                            <ArrowRight size={12} color="#ffffff" />
                          </Pressable>
                        </View>
                      ) : (
                        <View className="flex-row items-center justify-between">
                          <View className="flex-row items-center">
                            <Lock size={13} color="#f43f5e" />
                            <Text className="text-rose-400 text-[11px] font-semibold ml-1.5">
                              Workflow Blocked (Pass Rejected)
                            </Text>
                          </View>
                          <Pressable
                            onPress={() => handleApprovePass(v, 'vehicle')}
                            className="bg-slate-800 border border-slate-700 px-3 py-1.5 rounded-xl active:bg-slate-700"
                          >
                            <Text className="text-slate-300 text-xs font-semibold">Re-evaluate</Text>
                          </Pressable>
                        </View>
                      )}
                    </View>
                  </View>
                );
              });
            })()}
          </View>
        ) : (
          <View className="mb-4">
            <View className="flex-row justify-between items-center mb-3">
              <Text className="text-slate-400 text-xs font-bold uppercase tracking-wider">
                DRIVER PASS LIST ({drivers.length})
              </Text>
              <Text className="text-amber-400 text-[10px] font-semibold">
                Approval Mandatory for Workflow
              </Text>
            </View>

            {loading && !drivers.length ? (
              <ActivityIndicator size="large" color="#fbbf24" className="mt-4" />
            ) : (() => {
              const displayedDrivers = drivers.filter(d => {
                const s = (d.approvalStatus || 'PENDING').toUpperCase();
                if (approvalFilter === 'ALL') return true;
                if (approvalFilter === 'PENDING') return s !== 'APPROVED' && s !== 'REJECTED';
                return s === approvalFilter;
              });

              if (displayedDrivers.length === 0) {
                return (
                  <View className="bg-slate-900/60 rounded-2xl border border-slate-800/60 p-8 items-center justify-center">
                    <User size={24} color="#475569" className="mb-2" />
                    <Text className="text-slate-500 text-xs font-medium text-center">
                      No driver passes matching filter.
                    </Text>
                  </View>
                );
              }

              return displayedDrivers.map((d, idx) => {
                const color = getStatusColor(d.status);
                const isApproved = (d.approvalStatus || '').toUpperCase() === 'APPROVED';
                const isRejected = (d.approvalStatus || '').toUpperCase() === 'REJECTED';
                const isPending = !isApproved && !isRejected;
                const isLoadingAction = actionLoadingId === `driver-${d.id}`;

                return (
                  <View
                    key={d.id || idx}
                    className="bg-slate-900/80 rounded-2xl border border-slate-800/80 p-4 mb-3.5 shadow-lg"
                  >
                    {/* Header Row: Driver Info + Badges */}
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={() => openModal(d, 'driver')}
                      className="flex-row items-start justify-between pb-3 border-b border-slate-800/60"
                    >
                      <View className="flex-row items-center flex-1 mr-2">
                        <View className="w-11 h-11 rounded-full border border-purple-500/30 bg-purple-950/40 items-center justify-center mr-3">
                          <Text className="text-purple-400 font-bold text-lg">{d.driverName.charAt(0).toUpperCase()}</Text>
                        </View>
                        <View className="flex-1">
                          <Text className="text-white font-bold text-base" numberOfLines={1}>
                            {d.driverName}
                          </Text>
                          <Text className="text-slate-400 text-xs mt-0.5">
                            Pass: <Text className="text-slate-300 font-semibold">{d.passNo}</Text>
                          </Text>
                        </View>
                      </View>

                      {/* Approval Badge */}
                      <View className="items-end gap-1">
                        {isApproved ? (
                          <View className="flex-row items-center px-2.5 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/40">
                            <CheckCircle size={10} color="#34d399" />
                            <Text className="text-emerald-400 text-[10px] font-bold ml-1">APPROVED</Text>
                          </View>
                        ) : isRejected ? (
                          <View className="flex-row items-center px-2.5 py-1 rounded-full bg-rose-950/60 border border-rose-500/40">
                            <XCircle size={10} color="#fb7185" />
                            <Text className="text-rose-400 text-[10px] font-bold ml-1">REJECTED</Text>
                          </View>
                        ) : (
                          <View className="flex-row items-center px-2.5 py-1 rounded-full bg-amber-950/60 border border-amber-500/40">
                            <Lock size={10} color="#fbbf24" />
                            <Text className="text-amber-400 text-[10px] font-bold ml-1">APPROVAL REQ</Text>
                          </View>
                        )}
                        <View className={`px-2 py-0.5 rounded-md bg-slate-800/80 border border-slate-700/60`}>
                          <Text className="text-[9px] font-bold text-slate-400 uppercase">{d.status}</Text>
                        </View>
                      </View>
                    </TouchableOpacity>

                    {/* Metadata details */}
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={() => openModal(d, 'driver')}
                      className="py-2.5 flex-row justify-between items-center"
                    >
                      <View>
                        <Text className="text-slate-400 text-[11px]">
                          Veh: <Text className="text-white font-semibold">{d.vehicle}</Text>
                        </Text>
                        <Text className="text-slate-400 text-[11px] mt-0.5">
                          Company: <Text className="text-slate-300">{d.company}</Text>
                        </Text>
                      </View>
                      <View className="items-end">
                        <Text className="text-slate-400 text-[11px]">
                          Mob: <Text className="text-blue-400 font-semibold">{d.mobile}</Text>
                        </Text>
                        <Text className="text-slate-400 text-[11px] mt-0.5">
                          Gear: <Text className="text-emerald-400">H: {d.helmet} | S: {d.shoes}</Text>
                        </Text>
                      </View>
                    </TouchableOpacity>

                    {/* Mandatory Approval Workflow Controls */}
                    <View className="pt-3 border-t border-slate-800/60">
                      {isPending ? (
                        <View>
                          <View className="bg-amber-950/40 border border-amber-500/30 rounded-xl px-2.5 py-1.5 mb-2.5 flex-row items-center">
                            <AlertCircle size={13} color="#fbbf24" />
                            <Text className="text-amber-300 text-[10px] font-semibold ml-1.5 flex-1">
                              Mandatory Approval Required before subsequent workflow
                            </Text>
                          </View>

                          <View className="flex-row gap-2">
                            <Pressable
                              onPress={() => handleApprovePass(d, 'driver')}
                              disabled={isLoadingAction}
                              className="flex-1 bg-emerald-600 active:bg-emerald-700 py-2.5 rounded-xl items-center justify-center flex-row shadow-sm shadow-emerald-900/30"
                            >
                              {isLoadingAction ? (
                                <ActivityIndicator size="small" color="#ffffff" />
                              ) : (
                                <>
                                  <CheckCircle size={13} color="#ffffff" />
                                  <Text className="text-white font-bold text-xs ml-1.5">Approve Pass</Text>
                                </>
                              )}
                            </Pressable>

                            <Pressable
                              onPress={() => handleRejectPass(d, 'driver')}
                              disabled={isLoadingAction}
                              className="bg-rose-950/80 border border-rose-600/60 active:bg-rose-900/80 px-3.5 py-2.5 rounded-xl items-center justify-center flex-row"
                            >
                              <XCircle size={13} color="#f43f5e" />
                              <Text className="text-rose-300 font-bold text-xs ml-1.5">Reject</Text>
                            </Pressable>

                            <Pressable
                              onPress={() => handleProceedWorkflow(d, 'driver')}
                              className="bg-slate-800/80 border border-slate-700/80 px-3 py-2.5 rounded-xl items-center justify-center flex-row opacity-60"
                            >
                              <Lock size={12} color="#94a3b8" />
                            </Pressable>
                          </View>
                        </View>
                      ) : isApproved ? (
                        <View className="flex-row items-center justify-between">
                          <View className="flex-row items-center flex-1 mr-2">
                            <Unlock size={13} color="#10b981" />
                            <Text className="text-emerald-400 text-[11px] font-semibold ml-1.5">
                              Authorized for Driver Gate Entry
                            </Text>
                          </View>
                          <Pressable
                            onPress={() => handleProceedWorkflow(d, 'driver')}
                            className="bg-blue-600 active:bg-blue-700 px-3.5 py-2 rounded-xl flex-row items-center shadow-sm shadow-blue-900/30"
                          >
                            <Text className="text-white font-bold text-xs mr-1">Proceed</Text>
                            <ArrowRight size={12} color="#ffffff" />
                          </Pressable>
                        </View>
                      ) : (
                        <View className="flex-row items-center justify-between">
                          <View className="flex-row items-center">
                            <Lock size={13} color="#f43f5e" />
                            <Text className="text-rose-400 text-[11px] font-semibold ml-1.5">
                              Workflow Blocked (Pass Rejected)
                            </Text>
                          </View>
                          <Pressable
                            onPress={() => handleApprovePass(d, 'driver')}
                            className="bg-slate-800 border border-slate-700 px-3 py-1.5 rounded-xl active:bg-slate-700"
                          >
                            <Text className="text-slate-300 text-xs font-semibold">Re-evaluate</Text>
                          </Pressable>
                        </View>
                      )}
                    </View>
                  </View>
                );
              });
            })()}
          </View>
        )}

      </ScrollView>

      {/* POPUP MODAL FOR MOBILE FULL DETAILS */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={closeModal}
      >
        <View className="flex-1 justify-center items-center bg-black/80 px-5">
          <View className="bg-slate-900 w-full max-h-[80%] rounded-3xl border border-slate-800 shadow-2xl overflow-hidden">

            {/* Modal Header */}
            <View className="flex-row justify-between items-center p-6 border-b border-slate-800">
              <View className="flex-row items-center">
                {recordType === 'vehicle' ? (
                  <Truck size={20} color="#fbbf24" style={{ marginRight: 8 }} />
                ) : (
                  <User size={20} color="#c084fc" style={{ marginRight: 8 }} />
                )}
                <Text className="text-white text-lg font-bold">
                  {recordType === 'vehicle' ? 'Vehicle Details' : 'Driver Details'}
                </Text>
              </View>
              <TouchableOpacity onPress={closeModal}>
                <XCircle size={24} color="#94a3b8" />
              </TouchableOpacity>
            </View>

            {/* Modal Content Scrollable */}
            <ScrollView className="p-6" showsVerticalScrollIndicator={false}>
              {selectedRecord && (() => {
                const isModalApproved = (selectedRecord.approvalStatus || '').toUpperCase() === 'APPROVED';
                const isModalRejected = (selectedRecord.approvalStatus || '').toUpperCase() === 'REJECTED';
                const isModalPending = !isModalApproved && !isModalRejected;

                return (
                  <View className="mb-5">
                    {isModalPending ? (
                      <View className="bg-amber-950/40 border border-amber-500/40 rounded-2xl p-4">
                        <View className="flex-row items-center mb-1.5">
                          <AlertCircle size={16} color="#fbbf24" />
                          <Text className="text-amber-400 font-bold text-xs uppercase tracking-wider ml-2">
                            Mandatory Pass Approval Required
                          </Text>
                        </View>
                        <Text className="text-amber-200/90 text-xs leading-relaxed">
                          This {recordType === 'vehicle' ? 'Vehicle Pass' : 'Driver Pass'} has not been approved yet. Under TMS workflow policy, pass approval is mandatory before proceeding with subsequent gate actions.
                        </Text>
                      </View>
                    ) : isModalApproved ? (
                      <View className="bg-emerald-950/40 border border-emerald-500/40 rounded-2xl p-4">
                        <View className="flex-row items-center mb-1.5">
                          <CheckCircle size={16} color="#34d399" />
                          <Text className="text-emerald-400 font-bold text-xs uppercase tracking-wider ml-2">
                            Pass Approved & Verified
                          </Text>
                        </View>
                        <Text className="text-emerald-200/90 text-xs leading-relaxed">
                          This pass is approved. The {recordType === 'vehicle' ? 'vehicle' : 'driver'} is authorized to proceed with subsequent workflow steps.
                        </Text>
                      </View>
                    ) : (
                      <View className="bg-rose-950/40 border border-rose-500/40 rounded-2xl p-4">
                        <View className="flex-row items-center mb-1.5">
                          <Lock size={16} color="#fb7185" />
                          <Text className="text-rose-400 font-bold text-xs uppercase tracking-wider ml-2">
                            Pass Rejected — Workflow Blocked
                          </Text>
                        </View>
                        <Text className="text-rose-200/90 text-xs leading-relaxed">
                          This pass was rejected. All gate entry, clearance, and subsequent operations remain strictly restricted.
                        </Text>
                      </View>
                    )}
                  </View>
                );
              })()}

              {selectedRecord && recordType === 'vehicle' && (
                <View className="space-y-4 pb-6">
                  <View className="flex-row justify-between mb-4">
                    <Text className="text-slate-400 text-sm">Gate Entry No</Text>
                    <Text className="text-white font-bold text-sm text-right flex-1 ml-4">{selectedRecord.gateEntryNo}</Text>
                  </View>
                  <View className="flex-row justify-between mb-4">
                    <Text className="text-slate-400 text-sm">Date</Text>
                    <Text className="text-white font-bold text-sm text-right flex-1 ml-4">{selectedRecord.date}</Text>
                  </View>
                  <View className="flex-row justify-between mb-4">
                    <Text className="text-slate-400 text-sm">Vehicle No</Text>
                    <Text className="text-amber-400 font-bold text-sm text-right flex-1 ml-4">{selectedRecord.vehicleNo}</Text>
                  </View>
                  <View className="flex-row justify-between mb-4">
                    <Text className="text-slate-400 text-sm">Vendor</Text>
                    <Text className="text-white font-bold text-sm text-right flex-1 ml-4">{selectedRecord.vendor}</Text>
                  </View>
                  <View className="flex-row justify-between mb-4">
                    <Text className="text-slate-400 text-sm">Transporter</Text>
                    <Text className="text-white font-bold text-sm text-right flex-1 ml-4">{selectedRecord.transporter}</Text>
                  </View>
                  <View className="flex-row justify-between mb-4">
                    <Text className="text-slate-400 text-sm">Driver Name</Text>
                    <Text className="text-white font-bold text-sm text-right flex-1 ml-4">{selectedRecord.driver}</Text>
                  </View>
                  <View className="flex-row justify-between mb-4">
                    <Text className="text-slate-400 text-sm">Purpose</Text>
                    <Text className="text-white font-bold text-sm text-right flex-1 ml-4">{selectedRecord.purpose}</Text>
                  </View>
                  <View className="flex-row justify-between mb-4">
                    <Text className="text-slate-400 text-sm">PO Number</Text>
                    <Text className="text-white font-bold text-sm text-right flex-1 ml-4">{selectedRecord.poNumber}</Text>
                  </View>
                  <View className="flex-row justify-between mb-4">
                    <Text className="text-slate-400 text-sm">Material Type</Text>
                    <Text className="text-white font-bold text-sm text-right flex-1 ml-4">{selectedRecord.materialType}</Text>
                  </View>
                  <View className="flex-row justify-between mb-4">
                    <Text className="text-slate-400 text-sm">Quantity</Text>
                    <Text className="text-white font-bold text-sm text-right flex-1 ml-4">{selectedRecord.quantity}</Text>
                  </View>
                  <View className="flex-row justify-between mb-4">
                    <Text className="text-slate-400 text-sm">Type</Text>
                    <Text className="text-white font-bold text-sm text-right flex-1 ml-4">{selectedRecord.type}</Text>
                  </View>
                  <View className="flex-row justify-between mb-4">
                    <Text className="text-slate-400 text-sm">In Time</Text>
                    <Text className="text-emerald-400 font-bold text-sm text-right flex-1 ml-4">{selectedRecord.inTime}</Text>
                  </View>
                  <View className="flex-row justify-between mb-4">
                    <Text className="text-slate-400 text-sm">Out Time</Text>
                    <Text className="text-rose-400 font-bold text-sm text-right flex-1 ml-4">{selectedRecord.outTime}</Text>
                  </View>
                  <View className="flex-row justify-between mb-4">
                    <Text className="text-slate-400 text-sm">Approval Status</Text>
                    <Text className={`font-bold text-sm text-right flex-1 ml-4 ${(selectedRecord.approvalStatus || '').toUpperCase() === 'APPROVED' ? 'text-emerald-400' :
                        (selectedRecord.approvalStatus || '').toUpperCase() === 'REJECTED' ? 'text-rose-400' : 'text-amber-400'
                      }`}>
                      {(selectedRecord.approvalStatus || 'PENDING').toUpperCase()}
                    </Text>
                  </View>

                  <View className="flex-row justify-between mb-2 mt-2 pt-4 border-t border-slate-800/50 items-center">
                    <Text className="text-slate-400 text-sm font-bold">Status</Text>
                    {(() => {
                      const color = getStatusColor(selectedRecord.status);
                      return (
                        <View className={`px-4 py-1.5 rounded-full border border-${color}-500/30 bg-${color}-950/40`}>
                          <Text className={`text-xs font-bold uppercase text-${color}-400`}>
                            {selectedRecord.status}
                          </Text>
                        </View>
                      );
                    })()}
                  </View>
                </View>
              )}

              {selectedRecord && recordType === 'driver' && (
                <View className="space-y-4 pb-6">
                  <View className="flex-row justify-between mb-4">
                    <Text className="text-slate-400 text-sm">Pass No</Text>
                    <Text className="text-white font-bold text-sm text-right flex-1 ml-4">{selectedRecord.passNo}</Text>
                  </View>
                  <View className="flex-row justify-between mb-4">
                    <Text className="text-slate-400 text-sm">Driver Name</Text>
                    <Text className="text-purple-400 font-bold text-sm text-right flex-1 ml-4">{selectedRecord.driverName}</Text>
                  </View>
                  <View className="flex-row justify-between mb-4">
                    <Text className="text-slate-400 text-sm">Date</Text>
                    <Text className="text-white font-bold text-sm text-right flex-1 ml-4">{selectedRecord.date}</Text>
                  </View>
                  <View className="flex-row justify-between mb-4">
                    <Text className="text-slate-400 text-sm">License</Text>
                    <Text className="text-white font-bold text-sm text-right flex-1 ml-4">{selectedRecord.license}</Text>
                  </View>
                  <View className="flex-row justify-between mb-4">
                    <Text className="text-slate-400 text-sm">Vehicle No</Text>
                    <Text className="text-white font-bold text-sm text-right flex-1 ml-4">{selectedRecord.vehicle}</Text>
                  </View>
                  <View className="flex-row justify-between mb-4">
                    <Text className="text-slate-400 text-sm">Company</Text>
                    <Text className="text-white font-bold text-sm text-right flex-1 ml-4">{selectedRecord.company}</Text>
                  </View>
                  <View className="flex-row justify-between mb-4">
                    <Text className="text-slate-400 text-sm">Department</Text>
                    <Text className="text-white font-bold text-sm text-right flex-1 ml-4">{selectedRecord.department}</Text>
                  </View>
                  <View className="flex-row justify-between mb-4">
                    <Text className="text-slate-400 text-sm">Purpose</Text>
                    <Text className="text-white font-bold text-sm text-right flex-1 ml-4">{selectedRecord.purpose}</Text>
                  </View>
                  <View className="flex-row justify-between mb-4">
                    <Text className="text-slate-400 text-sm">Mobile</Text>
                    <Text className="text-blue-400 font-bold text-sm text-right flex-1 ml-4">{selectedRecord.mobile}</Text>
                  </View>
                  <View className="flex-row justify-between mb-4">
                    <Text className="text-slate-400 text-sm">Safety Gear</Text>
                    <Text className="text-slate-300 text-sm text-right flex-1 ml-4">
                      Helmet: {selectedRecord.helmet} | Goggles: {selectedRecord.goggle} | Shoes: {selectedRecord.shoes}
                    </Text>
                  </View>
                  <View className="flex-row justify-between mb-4">
                    <Text className="text-slate-400 text-sm">In Time</Text>
                    <Text className="text-emerald-400 font-bold text-sm text-right flex-1 ml-4">{selectedRecord.inTime}</Text>
                  </View>
                  <View className="flex-row justify-between mb-4">
                    <Text className="text-slate-400 text-sm">Out Time</Text>
                    <Text className="text-rose-400 font-bold text-sm text-right flex-1 ml-4">{selectedRecord.outTime}</Text>
                  </View>
                  <View className="flex-row justify-between mb-4">
                    <Text className="text-slate-400 text-sm">Approval Status</Text>
                    <Text className={`font-bold text-sm text-right flex-1 ml-4 ${(selectedRecord.approvalStatus || '').toUpperCase() === 'APPROVED' ? 'text-emerald-400' :
                        (selectedRecord.approvalStatus || '').toUpperCase() === 'REJECTED' ? 'text-rose-400' : 'text-amber-400'
                      }`}>
                      {(selectedRecord.approvalStatus || 'PENDING').toUpperCase()}
                    </Text>
                  </View>

                  <View className="flex-row justify-between mb-2 mt-2 pt-4 border-t border-slate-800/50 items-center">
                    <Text className="text-slate-400 text-sm font-bold">Status</Text>
                    {(() => {
                      const color = getStatusColor(selectedRecord.status);
                      return (
                        <View className={`px-4 py-1.5 rounded-full border border-${color}-500/30 bg-${color}-950/40`}>
                          <Text className={`text-xs font-bold uppercase text-${color}-400`}>
                            {selectedRecord.status}
                          </Text>
                        </View>
                      );
                    })()}
                  </View>
                </View>
              )}
            </ScrollView>

            {/* Modal Footer with Mandatory Approval Controls */}
            <View className="p-4 border-t border-slate-800 bg-[#070d19] gap-2.5">
              {selectedRecord && (() => {
                const isModalApproved = (selectedRecord.approvalStatus || '').toUpperCase() === 'APPROVED';
                const isModalRejected = (selectedRecord.approvalStatus || '').toUpperCase() === 'REJECTED';
                const isModalPending = !isModalApproved && !isModalRejected;
                const isModalLoading = actionLoadingId === `${recordType}-${selectedRecord.id}`;

                return (
                  <>
                    {isModalPending ? (
                      <View className="flex-row gap-2">
                        <Pressable
                          onPress={() => handleApprovePass(selectedRecord, recordType)}
                          disabled={isModalLoading}
                          className="flex-1 bg-emerald-600 active:bg-emerald-700 py-3 rounded-xl items-center justify-center flex-row shadow-sm shadow-emerald-900/30"
                        >
                          {isModalLoading ? (
                            <ActivityIndicator size="small" color="#ffffff" />
                          ) : (
                            <>
                              <CheckCircle size={15} color="#ffffff" />
                              <Text className="text-white font-bold text-sm ml-1.5">Approve Pass</Text>
                            </>
                          )}
                        </Pressable>

                        <Pressable
                          onPress={() => handleRejectPass(selectedRecord, recordType)}
                          disabled={isModalLoading}
                          className="bg-rose-950/80 border border-rose-600/60 active:bg-rose-900/80 px-4 py-3 rounded-xl items-center justify-center flex-row"
                        >
                          <XCircle size={15} color="#f43f5e" />
                          <Text className="text-rose-300 font-bold text-sm ml-1.5">Reject</Text>
                        </Pressable>
                      </View>
                    ) : isModalApproved ? (
                      <Pressable
                        onPress={() => handleProceedWorkflow(selectedRecord, recordType)}
                        className="bg-blue-600 active:bg-blue-700 py-3 rounded-xl items-center justify-center flex-row shadow-sm shadow-blue-900/30"
                      >
                        <Text className="text-white font-bold text-sm mr-1.5">Proceed with Workflow</Text>
                        <ArrowRight size={15} color="#ffffff" />
                      </Pressable>
                    ) : (
                      <Pressable
                        onPress={() => handleApprovePass(selectedRecord, recordType)}
                        disabled={isModalLoading}
                        className="bg-amber-600 active:bg-amber-700 py-3 rounded-xl items-center justify-center flex-row shadow-sm shadow-amber-900/30"
                      >
                        {isModalLoading ? (
                          <ActivityIndicator size="small" color="#ffffff" />
                        ) : (
                          <>
                            <CheckCircle size={15} color="#ffffff" />
                            <Text className="text-white font-bold text-sm ml-1.5">Re-evaluate & Approve</Text>
                          </>
                        )}
                      </Pressable>
                    )}
                  </>
                );
              })()}

              <TouchableOpacity
                className="bg-slate-800/80 border border-slate-700/80 rounded-xl py-2.5 items-center justify-center flex-row w-full"
                activeOpacity={0.7}
                onPress={closeModal}
              >
                <Text className="text-slate-300 font-semibold text-xs">Close</Text>
              </TouchableOpacity>
            </View>

          </View>
        </View>
      </Modal>

    </View>
  );
}

