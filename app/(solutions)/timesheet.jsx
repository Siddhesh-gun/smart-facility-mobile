import { useRouter } from 'expo-router';
import { ChevronLeft, FileText, MoreVertical, Clock } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

export default function TimesheetScreen() {
  const router = useRouter();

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
            <View className="w-8 h-8 rounded-lg border border-teal-500/40 bg-teal-950/40 items-center justify-center mr-2.5">
              <Clock size={15} color="#14b8a6" />
            </View>
            <Text className="text-white font-bold text-lg tracking-tight shrink" numberOfLines={1}>
              AI Timesheet
            </Text>
          </View>
        </View>
        <Pressable className="w-10 h-10 items-center justify-center rounded-xl bg-slate-800/40 border border-slate-700/40">
          <MoreVertical size={18} color="#94a3b8" />
        </Pressable>
      </View>

      <View className="flex-1 items-center justify-center px-8 pb-12">
        <View className="w-20 h-20 rounded-2xl bg-slate-900/80 border border-slate-800/80 items-center justify-center mb-5">
          <FileText size={36} color="#14b8a6" />
        </View>
        <Text className="text-white font-bold text-xl mb-2 text-center">Module Coming Soon</Text>
        <Text className="text-slate-400 text-xs text-center leading-relaxed max-w-[280px]">
          The RIOS AI Timesheet dashboard is currently under active development and will be available in the next release.
        </Text>
      </View>
    </View>
  );
}
