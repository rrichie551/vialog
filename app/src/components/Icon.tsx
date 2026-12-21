import React from 'react';
import Svg, { Path, Rect } from 'react-native-svg';
import { C } from '../theme';

export type IconName = 'check' | 'plus' | 'chevron' | 'lock' | 'close' | 'share' | 'mail' | 'spark';

/** Thin line icons drawn on a 24px grid. */
export default function Icon({ name, size = 18, color = C.ink, stroke = 1.75 }: { name: IconName; size?: number; color?: string; stroke?: number }) {
  const p = { stroke: color, strokeWidth: stroke, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'check' && <Path d="M5 12.5l4.5 4.5L19 7.5" {...p} />}
      {name === 'plus' && <Path d="M12 5v14M5 12h14" {...p} />}
      {name === 'chevron' && <Path d="M9.5 6l6 6-6 6" {...p} />}
      {name === 'close' && <Path d="M6 6l12 12M18 6L6 18" {...p} />}
      {name === 'lock' && <><Rect x={5} y={11} width={14} height={9} rx={2.5} {...p} /><Path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3" {...p} /></>}
      {name === 'share' && <Path d="M12 15V4M8 8l4-4 4 4M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" {...p} />}
      {name === 'mail' && <><Rect x={3.5} y={5.5} width={17} height={13} rx={2.5} {...p} /><Path d="M4 7l8 6 8-6" {...p} /></>}
      {name === 'spark' && <Path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6" {...p} />}
    </Svg>
  );
}
