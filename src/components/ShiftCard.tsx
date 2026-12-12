import React from 'react';
import { View } from 'react-native';
import { SHIFT_META, Shift } from '../data';
import {
  conflictFor,
  dayDate,
  dayLabel,
  getCat,
  getUser,
  isOn,
  lockReason,
  mySpot,
  openSpots,
  swapSpots,
  takeableSpots,
  timeRange,
} from '../logic';
import { useApp } from '../store';
import { colors, shadow } from '../theme';
import { AvatarStack, Badge, IconBubble, Press, Tone, Txt } from './ui';

/** Works out the one status badge that matters most for the person looking at the card. */
export function useShiftStatus(shift: Shift): { text: string; tone: Tone; icon: string } {
  const { user, shifts } = useApp();
  const open = openSpots(shift).length;
  const swaps = swapSpots(shift).length;

  if (!user || user.role === 'coordinator') {
    if (open > 0) return { text: `${open} open spot${open > 1 ? 's' : ''}`, tone: shift.day <= 1 ? 'red' : 'orange', icon: 'alert-circle' };
    if (swaps > 0) return { text: 'Swap request', tone: 'amber', icon: 'swap-horizontal' };
    return { text: 'Full', tone: 'green', icon: 'check-circle' };
  }

  if (isOn(user, shift)) {
    const mine = mySpot(user, shift)!;
    return mine.swap
      ? { text: 'Swap offered', tone: 'amber', icon: 'swap-horizontal' }
      : { text: 'You’re on', tone: 'green', icon: 'check-circle' };
  }
  const takeable = takeableSpots(user, shift, shifts);
  if (takeable.some((sp) => sp.swap)) return { text: 'Swap: take over', tone: 'amber', icon: 'swap-horizontal' };
  if (takeable.length > 0) return { text: `${takeable.length} spot${takeable.length > 1 ? 's' : ''} for you`, tone: 'orange', icon: 'hand-heart' };
  if (open > 0) {
    if (conflictFor(user, shift, shifts)) return { text: 'Clashes with your shift', tone: 'grey', icon: 'clock-alert-outline' };
    const reason = lockReason(user, openSpots(shift)[0]);
    if (reason) return { text: reason, tone: 'grey', icon: 'lock' };
  }
  return { text: 'Full', tone: 'grey', icon: 'check' };
}

export function ShiftCard({ shift, onPress, showDay = true }: { shift: Shift; onPress: () => void; showDay?: boolean }) {
  const meta = SHIFT_META[shift.type];
  const status = useShiftStatus(shift);
  const assigned = shift.spots.filter((s) => s.userId).map((s) => getUser(s.userId));
  const open = openSpots(shift).length;

  return (
    <Press
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${meta.title}, ${dayLabel(shift.day)} ${timeRange(shift)}, ${status.text}`}
      style={[
        {
          backgroundColor: colors.card,
          borderRadius: 22,
          padding: 14,
          marginBottom: 12,
          flexDirection: 'row',
          gap: 14,
          alignItems: 'center',
        },
        shadow,
      ]}
    >
      <IconBubble icon={meta.icon} gradient={meta.gradient} />
      <View style={{ flex: 1, gap: 3 }}>
        <Txt size={16} weight="bold" numberOfLines={2}>
          {shift.vet ? `Vet trip · ${getCat(shift.vet.catId).name}` : meta.title}
        </Txt>
        <Txt size={13} weight="semibold" color={colors.sub}>
          {showDay ? `${dayLabel(shift.day)} · ${dayDate(shift.day)} · ` : ''}
          {timeRange(shift)}
        </Txt>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6, gap: 8 }}>
          <Badge {...status} />
          <AvatarStack users={assigned} open={open} size={26} />
        </View>
      </View>
    </Press>
  );
}
