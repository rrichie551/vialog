import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle, G, Rect, Text as SvgText } from 'react-native-svg';
import { DoseLog, SiteId } from '../types';
import { C } from '../theme';
import { Chip, Chips } from './ui';
import { T } from '../i18n';

const FRONT: [SiteId, number, number][] = [
  ['arm-r', 45, 112], ['arm-l', 155, 112],
  ['abd-ur', 86, 120], ['abd-ul', 114, 120], ['abd-lr', 86, 150], ['abd-ll', 114, 150],
  ['thigh-r', 81, 222], ['thigh-l', 119, 222],
];
const BACK: [SiteId, number, number][] = [
  ['arm-l', 45, 112], ['arm-r', 155, 112], ['glute-l', 84, 178], ['glute-r', 116, 178],
];
export const ALL_SITES: SiteId[] = ['abd-ul', 'abd-ur', 'abd-ll', 'abd-lr', 'thigh-l', 'thigh-r', 'arm-l', 'arm-r', 'glute-l', 'glute-r'];

export function siteStats(doses: DoseLog[], days = 30) {
  const since = Date.now() - days * 86400000;
  const counts: Record<string, number> = {};
  const last: Record<string, number> = {};
  for (const d of doses) {
    if (!d.site) continue;
    const t = new Date(d.at).getTime();
    last[d.site] = Math.max(last[d.site] || 0, t);
    if (t >= since) counts[d.site] = (counts[d.site] || 0) + 1;
  }
  return { counts, last };
}

/** Rotation helper: the site with the oldest (or no) last use, among the commonly used front sites. */
export function leastRecent(doses: DoseLog[]): SiteId {
  const { last } = siteStats(doses);
  const pool: SiteId[] = ['abd-ul', 'abd-ur', 'abd-ll', 'abd-lr', 'thigh-l', 'thigh-r'];
  return pool.reduce((a, b) => ((last[b] || 0) < (last[a] || 0) ? b : a), pool[0]);
}

export default function BodyMap({ doses, selected, onSelect, t, suggest, height = 300 }: {
  doses: DoseLog[]; selected?: SiteId; onSelect?: (s: SiteId) => void; t: T; suggest?: SiteId; height?: number;
}) {
  const [side, setSide] = useState<'front' | 'back'>('front');
  const { counts } = siteStats(doses);
  const max = Math.max(1, ...Object.values(counts));
  const pts = side === 'front' ? FRONT : BACK;
  return (
    <View style={{ alignItems: 'center' }}>
      <Chips>
        <Chip label={t.front} active={side === 'front'} onPress={() => setSide('front')} color={C.ink} />
        <Chip label={t.back} active={side === 'back'} onPress={() => setSide('back')} color={C.ink} />
      </Chips>
      <Svg width={height * 0.66} height={height} viewBox="0 0 200 310">
        <G fill={C.sunk}>
          <Circle cx={100} cy={30} r={20} />
          <Rect x={62} y={56} width={76} height={128} rx={26} />
          <Rect x={34} y={62} width={22} height={112} rx={11} />
          <Rect x={144} y={62} width={22} height={112} rx={11} />
          <Rect x={66} y={170} width={31} height={136} rx={15} />
          <Rect x={103} y={170} width={31} height={136} rx={15} />
        </G>
        {pts.map(([id, x, y]) => {
          const c = counts[id] || 0;
          const isSel = selected === id;
          const isSug = suggest === id && !selected;
          return (
            <G key={id} onPress={onSelect ? () => onSelect(id) : undefined}>
              {isSug && <Circle cx={x} cy={y} r={17} fill="none" stroke={C.good} strokeWidth={1.75} strokeDasharray="3 3" />}
              <Circle cx={x} cy={y} r={isSel ? 14 : 11}
                fill={isSel ? C.accent : c ? `rgba(61,122,92,${0.1 + 0.3 * (c / max)})` : "#fff"}
                stroke={isSel ? C.accent : C.lineStrong} strokeWidth={isSel ? 0 : 1.25} />
              {c > 0 && !isSel && <SvgText fontFamily="Helvetica, Arial, sans-serif" x={x} y={y + 4} fontSize={10.5} fontWeight="600" fill={C.ink} textAnchor="middle">{c}</SvgText>}
            </G>
          );
        })}
      </Svg>
      {suggest && onSelect && !selected ? (
        <Pressable onPress={() => onSelect(suggest)}>
          <Text style={{ color: C.good, fontWeight: '600', marginTop: 8 }}>{t.leastRecent}: {t.sites[suggest]}</Text>
        </Pressable>
      ) : selected ? <Text style={{ color: C.ink, fontWeight: '600', marginTop: 8 }}>{t.sites[selected]}</Text> : null}
    </View>
  );
}
