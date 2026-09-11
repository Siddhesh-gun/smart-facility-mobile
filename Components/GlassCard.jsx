import React from 'react';
import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export function GlassCard({ children, className = '', ...props }) {
  return (
    <View 
      className={`rounded-3xl overflow-hidden border-t border-l border-white/5 shadow-xl shadow-black/50 ${className}`}
      {...props}
    >
      <LinearGradient
        colors={['rgba(255,255,255,0.05)', 'rgba(255,255,255,0.01)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ width: '100%', height: '100%', position: 'absolute' }}
      />
      {children}
    </View>
  );
}
