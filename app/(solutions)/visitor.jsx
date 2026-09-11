import { useRouter } from 'expo-router';
import { Activity, Calendar, ChevronLeft, Clock, User, UserCheck, UserPlus } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';

// Helper function to format time
const formatTime = (dateString) => {
  if (!dateString) return "2:07 PM";
  if (dateString.includes("AM") || dateString.includes("PM")) return dateString;
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;
  let hours = date.getHours();
  let minutes = date.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12;
  minutes = minutes < 10 ? '0' + minutes : minutes;
  return hours + ':' + minutes + ' ' + ampm;
};

export default function VisitorScreen() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ todayVisitors: 0, checkedIn: 0, pending: 0 });
  const [recentVisitors, setRecentVisitors] = useState([
    { id: 1, name: "AMIT", purpose: "Interview", time: "2:07 PM", status: "Approved" },
    { id: 2, name: "Pratibha", purpose: "Audit", time: "1:28 PM", status: "Approved" },
    { id: 3, name: "Prathmesh", purpose: "Maintenance", time: "2:07 PM", status: "Approved" }
  ]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const fetchWithTimeout = async (url, timeoutMs = 4000) => {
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

        const [todayRes, visitorsRes] = await Promise.all([
          fetchWithTimeout('http://110.227.253.23:8730/api/dashboard/today-stats'),
          fetchWithTimeout('http://110.227.253.23:8730/api/dashboard/visitors')
        ]);

        let todayVisitors = 0;
        let checkedIn = 0;
        let pending = 0;
        let parsedVisitors = [];

        // 1. Stats Data
        if (todayRes && todayRes.ok) {
          const todayJson = await todayRes.json();
          if (todayJson.success && todayJson.data) {
            todayVisitors = todayJson.data.today_visitors || todayJson.data.todayVisitors || 0;
            checkedIn = todayJson.data.checked_in || todayJson.data.checkedIn || 0;
            pending = todayJson.data.pending_count || todayJson.data.pending || 0;
          }
        }

        // 2. Visitors List Data
        if (visitorsRes && visitorsRes.ok) {
          const visitorsJson = await visitorsRes.json();
          if (visitorsJson.success && Array.isArray(visitorsJson.data) && visitorsJson.data.length > 0) {
            parsedVisitors = visitorsJson.data.map((v, idx) => {
              const name = v.visitor_name || v.name || `Visitor #${idx + 1}`;
              const purpose = v.purpose_of_visit || v.purpose || 'Visit';
              const time = formatTime(v.check_in_time || v.formatted_check_in_time || v.time || v.date_of_visit);

              let statusText = "Approved";
              const rawStatus = (v.status || '').toLowerCase();
              if (rawStatus.includes('pending') || rawStatus.includes('scheduled')) statusText = "Pending";
              else if (rawStatus.includes('reject') || rawStatus.includes('cancel')) statusText = "Rejected";
              else if (rawStatus.includes('exit') || rawStatus.includes('checkout')) statusText = "Exited";

              return {
                id: v.id || idx + 1,
                name,
                purpose,
                time,
                status: statusText
              };
            });
          }
        }

        setStats({ todayVisitors, checkedIn, pending });
        if (parsedVisitors.length > 0) {
          setRecentVisitors(parsedVisitors);
        }

      } catch (error) {
        console.log("Visitor data fetch handled:", error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const trendDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <View className="flex-1 bg-[#0b1120]">
      {/* Header matching image */}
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
            <View className="w-8 h-8 rounded-lg border border-purple-500/40 bg-purple-950/40 items-center justify-center mr-2.5">
              <UserPlus size={15} color="#c084fc" />
            </View>
            <Text className="text-white font-bold text-lg tracking-tight shrink" numberOfLines={1}>
              Visitor Management
            </Text>
          </View>
        </View>

        {/* Top Right Pill Badge */}
        <View className="px-3.5 py-1.5 rounded-full border border-purple-500/30 bg-purple-950/40">
          <Text className="text-purple-400 text-xs font-semibold">{stats.todayVisitors} Today</Text>
        </View>
      </View>

      <ScrollView className="flex-1 px-4" contentContainerStyle={{ paddingBottom: 40, paddingTop: 16 }} showsVerticalScrollIndicator={false}>

        {/* KPI Grid (3 Cards matching image) */}
        <View className="flex-row gap-2.5 mb-6">
          <View className="flex-1 bg-slate-900/60 rounded-2xl border border-slate-800/60 p-3.5">
            <View className="flex-row justify-between items-center mb-1.5">
              <Text className="text-slate-400 text-[10px] font-bold uppercase tracking-wider shrink" numberOfLines={1}>TODAY&apos;S CHECKIN</Text>
              <Calendar size={13} color="#c084fc" />
            </View>
            {loading ? <ActivityIndicator size="small" color="#c084fc" className="mt-1 items-start" /> : (
              <Text className="text-purple-400 font-black text-2xl">{stats.todayVisitors}</Text>
            )}
          </View>

          <View className="flex-1 bg-slate-900/60 rounded-2xl border border-slate-800/60 p-3.5">
            <View className="flex-row justify-between items-center mb-1.5">
              <Text className="text-slate-400 text-[10px] font-bold uppercase tracking-wider shrink" numberOfLines={1}>TODAY&apos;S CHECK IN</Text>
              <UserCheck size={13} color="#10b981" />
            </View>
            {loading ? <ActivityIndicator size="small" color="#10b981" className="mt-1 items-start" /> : (
              <Text className="text-emerald-400 font-black text-2xl">{stats.checkedIn}</Text>
            )}
          </View>

          <View className="flex-1 bg-slate-900/60 rounded-2xl border border-slate-800/60 p-3.5">
            <View className="flex-row justify-between items-center mb-1.5">
              <Text className="text-slate-400 text-[10px] font-bold uppercase tracking-wider shrink" numberOfLines={1}>PENDING</Text>
              <Clock size={13} color="#fbbf24" />
            </View>
            {loading ? <ActivityIndicator size="small" color="#fbbf24" className="mt-1 items-start" /> : (
              <Text className="text-amber-400 font-black text-2xl">{stats.pending}</Text>
            )}
          </View>
        </View>

        {/* DAILY VISITORS TREND */}
        <Text className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-3">DAILY VISITORS TREND</Text>

        <View className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800/60 mb-6">
          <View className="flex-row justify-between items-end h-[80px] border-b border-slate-800/80 pb-2">
            {trendDays.map((day, idx) => (
              <View key={idx} className="items-center flex-1">
                <View className="w-3.5 h-[50px] bg-slate-800/60 rounded-t-sm justify-end overflow-hidden" />
                <Text className="text-slate-400 text-[10px] font-medium mt-2">{day}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* RECENT VISITOR PASSES Section */}
        <Text className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-3">RECENT VISITOR PASSES</Text>

        <View className="mb-4">
          {loading ? (
            <ActivityIndicator size="large" color="#10b981" className="mt-4" />
          ) : recentVisitors.length > 0 ? (
            recentVisitors.map((v, idx) => (
              <View key={idx} className="bg-slate-900/60 rounded-2xl border border-slate-800/60 p-3.5 mb-3 flex-row items-center justify-between">
                <View className="flex-row items-center flex-1 mr-2">
                  <View className="w-10 h-10 rounded-xl border border-emerald-500/30 bg-emerald-950/40 items-center justify-center mr-3">
                    <User size={18} color="#10b981" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-white font-bold text-sm" numberOfLines={1}>
                      {v.name} - {v.purpose}
                    </Text>
                    <Text className="text-slate-400 text-xs mt-0.5">{v.time}</Text>
                  </View>
                </View>
                <View className="px-3.5 py-1.5 rounded-full border border-emerald-500/30 bg-emerald-950/40">
                  <Text className="text-emerald-400 text-xs font-semibold">{v.status || 'Approved'}</Text>
                </View>
              </View>
            ))
          ) : (
            <View className="bg-slate-900/60 rounded-2xl border border-slate-800/60 p-6 items-center justify-center">
              <Activity size={24} color="#475569" className="mb-2" />
              <Text className="text-slate-500 text-xs font-medium text-center">No recent visitor passes.</Text>
            </View>
          )}
        </View>

      </ScrollView>
    </View>
  );
}
