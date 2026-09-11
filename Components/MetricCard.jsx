import React from 'react';
import { View, Text } from 'react-native';
import { GlassCard } from './GlassCard';

export function MetricCard({ title, value, icon, trend, trendUp, className = '' }) {
  return (
    <GlassCard className={`p-5 flex-1 ${className}`}>
      <View className="flex-row justify-between items-start mb-4">
        <View className="p-2.5 bg-white/5 rounded-xl border border-white/5 shadow-lg shadow-black/20">
          {icon}
        </View>
        {trend && (
          <View className={`px-2 py-1 rounded-md ${trendUp ? 'bg-success/10 border border-success/20' : 'bg-danger/10 border border-danger/20'}`}>
            <Text className={`text-[10px] font-bold ${trendUp ? 'text-success' : 'text-danger'}`}>
              {trendUp ? '+' : '-'}{trend}
            </Text>
          </View>
        )}
      </View>
      <Text className="text-text-muted text-xs font-medium mb-1 tracking-wide">{title}</Text>
      <Text className="text-text font-black text-2xl tracking-tight">{value}</Text>
    </GlassCard>
  );
}
