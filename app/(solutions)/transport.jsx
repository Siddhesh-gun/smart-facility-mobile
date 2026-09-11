import { useRouter } from 'expo-router';
import { ChevronLeft, DoorOpen, FileText, LogIn, Truck, Users, Activity } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';

// Helper function to format time
const formatTime = (dateString) => {
  if (!dateString) return "Just now";
  const date = new Date(dateString);
  let hours = date.getHours();
  let minutes = date.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12;
  minutes = minutes < 10 ? '0' + minutes : minutes;
  return hours + ':' + minutes + ' ' + ampm;
};

export default function TransportScreen() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [transportData, setTransportData] = useState({
    totalVehiclesToday: 0,
    trucksInside: 0,
    activeDrivers: 0,
    pending: 0,
    recentEntries: [],
    weeklyTrend: []
  });

  useEffect(() => {
    const fetchTransportData = async () => {
      try {
        const [vehicleRes, driverRes] = await Promise.all([
          fetch('http://110.227.253.23:8730/api/transport/vehicle-passes'),
          fetch('http://110.227.253.23:8730/api/transport/driver-passes')
        ]);

        let totalVehiclesToday = 0;
        let trucksInside = 0;
        let activeDrivers = 0;
        let pending = 0;
        let recentEntries = [];
        let weeklyTrend = [];

        if (vehicleRes.ok) {
          const vehicleResult = await vehicleRes.json();
          if (vehicleResult.success && vehicleResult.data) {
            const today = new Date().toLocaleDateString("en-CA");
            const vehicles = vehicleResult.data || [];

            totalVehiclesToday = vehicles.filter(v => {
              const d = v.entry_date || v.gate_in_time || v.createdAt || v.date;
              return d && new Date(d).toLocaleDateString("en-CA") === today;
            }).length;

            trucksInside = vehicles.filter(v => v.status === "IN" || v.status === "Inside" || v.status === "Entered").length;
            pending = vehicles.filter(v => v.status === "PENDING" || v.status === "Pending").length;

            // Generate last 7 days dynamically from live data
            const last7Days = [];
            for (let i = 6; i >= 0; i--) {
              const date = new Date();
              date.setDate(date.getDate() - i);
              const dateStr = date.toLocaleDateString("en-CA");
              const dayLabel = date.toLocaleDateString('en-US', { weekday: 'short' });
              const count = vehicles.filter(v => {
                const d = v.entry_date || v.gate_in_time || v.createdAt || v.date;
                return d && new Date(d).toLocaleDateString("en-CA") === dateStr;
              }).length;
              last7Days.push({ day: dayLabel, count });
            }
            weeklyTrend = last7Days;

            recentEntries = [...vehicles]
              .sort((a, b) => new Date(b.entry_date || b.gate_in_time || b.createdAt || 0) - new Date(a.entry_date || a.gate_in_time || a.createdAt || 0))
              .slice(0, 5);
          }
        }

        if (driverRes.ok) {
          const driverResult = await driverRes.json();
          if (driverResult.success && driverResult.data) {
            const activeCount = driverResult.data.filter(d => d.status === "IN" || d.status === "Inside" || !d.outTime).length;
            activeDrivers = activeCount;
          }
        }

        setTransportData({
          totalVehiclesToday,
          trucksInside,
          activeDrivers,
          pending,
          recentEntries,
          weeklyTrend
        });

      } catch (err) {
        console.error("Failed to fetch Transport data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchTransportData();
  }, []);

  const maxWeeklyCount = Math.max(...transportData.weeklyTrend.map(t => t.count), 1);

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
              Transport Management
            </Text>
          </View>
        </View>
        <View className="px-3 py-1.5 rounded-full border border-amber-500/40 bg-amber-950/40">
          <Text className="text-amber-400 text-xs font-semibold">{transportData.pending} Pending</Text>
        </View>
      </View>

      <ScrollView className="flex-1 px-4" contentContainerStyle={{ paddingBottom: 40, paddingTop: 16 }} showsVerticalScrollIndicator={false}>

        {/* KPI Grid (4 Cards) */}
        <View className="flex-row flex-wrap justify-between gap-2.5 mb-6">
          <View className="w-[48%] bg-slate-900/60 rounded-2xl border border-slate-800/60 p-3.5">
            <View className="flex-row justify-between items-center mb-1.5">
              <Text className="text-slate-400 text-[10px] font-bold uppercase tracking-wider" numberOfLines={1}>Vehicles</Text>
              <Truck size={13} color="#60a5fa" />
            </View>
            {loading ? <ActivityIndicator size="small" color="#60a5fa" className="mt-1 items-start" /> : (
              <Text className="text-blue-400 font-black text-2xl">{transportData.totalVehiclesToday}</Text>
            )}
          </View>

          <View className="w-[48%] bg-slate-900/60 rounded-2xl border border-slate-800/60 p-3.5">
            <View className="flex-row justify-between items-center mb-1.5">
              <Text className="text-slate-400 text-[10px] font-bold uppercase tracking-wider" numberOfLines={1}>Inside</Text>
              <DoorOpen size={13} color="#10b981" />
            </View>
            {loading ? <ActivityIndicator size="small" color="#10b981" className="mt-1 items-start" /> : (
              <Text className="text-emerald-400 font-black text-2xl">{transportData.trucksInside}</Text>
            )}
          </View>

          <View className="w-[48%] bg-slate-900/60 rounded-2xl border border-slate-800/60 p-3.5">
            <View className="flex-row justify-between items-center mb-1.5">
              <Text className="text-slate-400 text-[10px] font-bold uppercase tracking-wider" numberOfLines={1}>Pending</Text>
              <FileText size={13} color="#fbbf24" />
            </View>
            {loading ? <ActivityIndicator size="small" color="#fbbf24" className="mt-1 items-start" /> : (
              <Text className="text-amber-400 font-black text-2xl">{transportData.pending}</Text>
            )}
          </View>

          <View className="w-[48%] bg-slate-900/60 rounded-2xl border border-slate-800/60 p-3.5">
            <View className="flex-row justify-between items-center mb-1.5">
              <Text className="text-slate-400 text-[10px] font-bold uppercase tracking-wider" numberOfLines={1}>Drivers</Text>
              <Users size={13} color="#c084fc" />
            </View>
            {loading ? <ActivityIndicator size="small" color="#c084fc" className="mt-1 items-start" /> : (
              <Text className="text-purple-400 font-black text-2xl">{transportData.activeDrivers}</Text>
            )}
          </View>
        </View>

        {/* Weekly Activity Chart (100% Dynamic Live API Data) */}
        <Text className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-3">Weekly Vehicle Activity</Text>

        <View className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800/60 mb-6">
          <View className="flex-row justify-between items-end h-[90px] border-b border-slate-800/80 pb-2">
            {transportData.weeklyTrend.map((t, idx) => {
              const heightPercent = t.count > 0 ? (t.count / maxWeeklyCount) * 100 : 0;
              return (
                <View key={idx} className="items-center flex-1">
                  <View className="w-3.5 h-[60px] bg-slate-800 rounded-t-sm justify-end overflow-hidden">
                    {heightPercent > 0 && (
                      <View className="w-full bg-amber-400" style={{ height: `${heightPercent}%` }} />
                    )}
                  </View>
                  <Text className="text-slate-400 text-[10px] font-medium mt-2">{t.day}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Recent Vehicle Movements */}
        <Text className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-3">Recent Vehicle Movements</Text>

        <View className="mb-4">
          {loading ? (
            <ActivityIndicator size="large" color="#10b981" className="mt-4" />
          ) : transportData.recentEntries.length > 0 ? (
            transportData.recentEntries.map((trip, idx) => {
              const displayName = trip.driver_name || trip.driverName || trip.vehicle_no || trip.vehicleNumber || trip.vehicleNo || `Vehicle #${idx + 1}`;
              const entryTime = trip.entry_date || trip.gate_in_time || trip.createdAt || trip.inTime;
              const isInside = trip.status === "IN" || trip.status === "Inside" || trip.status === "Entered";

              return (
                <View key={idx} className="bg-slate-900/60 rounded-2xl border border-slate-800/60 p-3.5 mb-2.5 flex-row items-center justify-between">
                  <View className="flex-row items-center flex-1 mr-2">
                    <View className="w-9 h-9 rounded-xl border border-emerald-500/30 bg-emerald-950/40 items-center justify-center mr-3">
                      {idx % 2 === 0 ? <Truck size={16} color="#10b981" /> : <LogIn size={16} color="#10b981" />}
                    </View>
                    <View className="flex-1">
                      <Text className="text-white font-bold text-sm" numberOfLines={1}>{displayName}</Text>
                      <Text className="text-slate-400 text-xs mt-0.5">{formatTime(entryTime)}</Text>
                    </View>
                  </View>
                  <View className={`px-2.5 py-1 rounded-full border ${isInside ? 'border-emerald-500/30 bg-emerald-950/40' : 'border-amber-500/30 bg-amber-950/40'}`}>
                    <Text className={`text-[10px] font-bold ${isInside ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {trip.status || 'Inside'}
                    </Text>
                  </View>
                </View>
              );
            })
          ) : (
            <View className="bg-slate-900/60 rounded-2xl border border-slate-800/60 p-6 items-center justify-center">
              <Activity size={24} color="#475569" className="mb-2" />
              <Text className="text-slate-500 text-xs font-medium text-center">No vehicle entries recorded today.</Text>
            </View>
          )}
        </View>

      </ScrollView>
    </View>
  );
}
