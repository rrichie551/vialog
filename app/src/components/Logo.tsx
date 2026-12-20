import React from 'react';
import Svg, { Path, Rect } from 'react-native-svg';

/** Vialog mark: a vial whose fill line forms a check. Same geometry as assets/icon.svg. */
export default function Logo({ size = 76, bg = '#FF5A36', fg = '#FFFFFF' }: { size?: number; bg?: string; fg?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Rect width={100} height={100} rx={24} fill={bg} />
      <Rect x={36} y={14} width={28} height={9} rx={3} fill={fg} />
      <Path d="M39 27h22v46a11 11 0 0 1-22 0z" fill="none" stroke={fg} strokeWidth={6} strokeLinejoin="round" />
      <Path d="M42.5 57l5.5 5.5 9.5-11" fill="none" stroke={fg} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
