import React from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

export function Sparkline({ 
  data = [10, 15, 8, 20, 12, 25, 18, 30], 
  color = "#06b6d4",
  width = 80,
  height = 30
}) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  
  // Normalize points to fit width and height
  const points = data.map((val, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((val - min) / (max - min)) * height * 0.8; // leaving some padding at top
    return `${x},${y}`;
  });

  const pathD = `M ${points[0]} L ${points.slice(1).join(' L ')}`;

  return (
    <View style={{ width, height }}>
      <Svg width={width} height={height}>
        <Path
          d={pathD}
          stroke={color}
          strokeWidth={2}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </View>
  );
}
