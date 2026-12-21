import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Stop, Text as SvgText } from 'react-native-svg';
import { C } from '../theme';

export default function LineChart({ data, width, height = 170, goal, color = C.ink, yDecimals = 0 }: {
  data: { x: number; y: number }[]; width: number; height?: number; goal?: number; color?: string; yDecimals?: number;
}) {
  if (data.length < 2) return <View style={{ height }} />;
  const pad = { l: 34, r: 10, t: 12, b: 18 };
  const xs = data.map(d => d.x), ys = data.map(d => d.y).concat(goal != null ? [goal] : []);
  const x0 = Math.min(...xs), x1 = Math.max(...xs);
  let y0 = Math.min(...ys), y1 = Math.max(...ys);
  const span = Math.max(1, y1 - y0); y0 -= span * 0.1; y1 += span * 0.1;
  const X = (x: number) => pad.l + ((x - x0) / Math.max(1, x1 - x0)) * (width - pad.l - pad.r);
  const Y = (y: number) => pad.t + (1 - (y - y0) / (y1 - y0)) * (height - pad.t - pad.b);
  const path = data.map((d, i) => `${i ? 'L' : 'M'}${X(d.x).toFixed(1)},${Y(d.y).toFixed(1)}`).join(' ');
  const area = `${path} L${X(x1)},${height - pad.b} L${X(x0)},${height - pad.b} Z`;
  const ticks = [y0 + (y1 - y0) * 0.15, (y0 + y1) / 2, y1 - (y1 - y0) * 0.15];
  const last = data[data.length - 1];
  return (
    <Svg width={width} height={height}>
      <Defs>
        <LinearGradient id="g" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={color} stopOpacity={0.08} />
          <Stop offset="1" stopColor={color} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      {ticks.map((t, i) => (
        <React.Fragment key={i}>
          <Line x1={pad.l} x2={width - pad.r} y1={Y(t)} y2={Y(t)} stroke={C.line} strokeWidth={1} />
          <SvgText fontFamily="Helvetica, Arial, sans-serif" x={pad.l - 6} y={Y(t) + 4} fontSize={10} fill={C.faint} textAnchor="end">{t.toFixed(yDecimals)}</SvgText>
        </React.Fragment>
      ))}
      {goal != null && <Line x1={pad.l} x2={width - pad.r} y1={Y(goal)} y2={Y(goal)} stroke={C.good} strokeWidth={1.25} strokeDasharray="3 4" />}
      <Path d={area} fill="url(#g)" />
      <Path d={path} stroke={color} strokeWidth={2} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <Circle cx={X(last.x)} cy={Y(last.y)} r={4.5} fill={C.accent} stroke="#fff" strokeWidth={2} />
    </Svg>
  );
}
