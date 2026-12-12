import React, { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { DAYS, SHIFT_META, Shift, User } from '../data';
import {
  coverage,
  dayDate,
  dayLabel,
  eligibleVolunteers,
  getCat,
  isOn,
  needsAttention,
  openSpots,
  sortShifts,
  swapSpots,
  takeableSpots,
  timeRange,
} from '../logic';
import { useApp } from '../store';
import { colors, shadow } from '../theme';
import { ShiftCard } from '../components/ShiftCard';
import { Avatar, Badge, Button, Icon, IconName, Press, SectionTitle, Txt } from '../components/ui';
import type { RootStack } from '../../App';

type Props = NativeStackScreenProps<RootStack, 'Shifts'>;

export default function ShiftsScreen({ navigation }: Props) {
  const { user } = useApp();
  const insets = useSafeAreaInsets();
  if (!user) return null;
  const open = (id: string) => navigation.navigate('ShiftDetail', { shiftId: id });

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Header user={user} onSwitch={() => navigation.goBack()} topInset={insets.top} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: insets.bottom + 110 }} showsVerticalScrollIndicator={false}>
        {user.role === 'coordinator' ? <CoordinatorHome openShift={open} /> : <VolunteerHome user={user} openShift={open} />}
      </ScrollView>
    </View>
  );
}

/* ---------------------------------- header --------------------------------- */

function Header({ user, onSwitch, topInset }: { user: User; onSwitch: () => void; topInset: number }) {
  const { largeText, setLargeText } = useApp();
  return (
    <View style={{ paddingTop: topInset + 12, paddingHorizontal: 18, paddingBottom: 12, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.bg }}>
      <Avatar user={user} size={46} />
      <View style={{ flex: 1 }}>
        <Txt size={13} weight="bold" color={colors.faint}>
          Mon 14 Dec
        </Txt>
        <Txt size={21} weight="black" numberOfLines={1}>
          Hi, {user.first} <Txt size={19}>👋</Txt>
        </Txt>
      </View>
      <Press
        onPress={() => setLargeText(!largeText)}
        accessibilityRole="switch"
        accessibilityState={{ checked: largeText }}
        accessibilityLabel="Large text"
        style={[{ width: 46, height: 46, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: largeText ? colors.purple : colors.card }, shadow]}
      >
        <Icon name="format-size" size={22} color={largeText ? '#fff' : colors.purple} />
      </Press>
      <Press
        onPress={onSwitch}
        accessibilityRole="button"
        accessibilityLabel="Switch person"
        style={[{ width: 46, height: 46, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.card }, shadow]}
      >
        <Icon name="account-switch-outline" size={22} color={colors.ink} />
      </Press>
    </View>
  );
}

/* -------------------------------- volunteer -------------------------------- */

function VolunteerHome({ user, openShift }: { user: User; openShift: (id: string) => void }) {
  const { shifts } = useApp();
  const [tab, setTab] = useState<'mine' | 'open'>('mine');
  const [filter, setFilter] = useState<'me' | 'all'>('me');
  const [day, setDay] = useState<number | null>(null);

  const sorted = useMemo(() => [...shifts].sort(sortShifts), [shifts]);
  const mine = sorted.filter((s) => isOn(user, s));
  const forMe = sorted.filter((s) => takeableSpots(user, s, shifts).length > 0);
  const swapsForMe = forMe.filter((s) => takeableSpots(user, s, shifts).some((sp) => sp.swap));
  const openList = (filter === 'me' ? forMe : sorted.filter((s) => !isOn(user, s) && (openSpots(s).length > 0 || swapSpots(s).length > 0)))
    .filter((s) => !(filter === 'me' && swapsForMe.includes(s)))
    .filter((s) => day === null || s.day === day);
  const next = mine[0];

  return (
    <>
      <NextShiftHero shift={next} user={user} onPress={() => next && openShift(next.id)} onFind={() => setTab('open')} />

      {/* Segmented control */}
      <View style={{ flexDirection: 'row', backgroundColor: '#F1EAE2', borderRadius: 18, padding: 5, marginTop: 20 }}>
        {(
          [
            ['mine', `My shifts`, mine.length],
            ['open', `Find shifts`, forMe.length],
          ] as const
        ).map(([key, label, count]) => {
          const active = tab === key;
          return (
            <Press
              key={key}
              onPress={() => setTab(key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              style={[
                { flex: 1, minHeight: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 },
                active && [{ backgroundColor: colors.card }, shadow],
              ]}
            >
              <Txt size={15} weight="bold" color={active ? colors.ink : colors.sub}>
                {label}
              </Txt>
              <View style={{ minWidth: 22, paddingHorizontal: 6, height: 22, borderRadius: 11, backgroundColor: active ? colors.primary : '#E3DAD0', alignItems: 'center', justifyContent: 'center' }}>
                <Txt size={12} weight="black" color={active ? '#fff' : colors.sub}>
                  {count}
                </Txt>
              </View>
            </Press>
          );
        })}
      </View>

      {tab === 'mine' ? (
        <>
          <SectionTitle title="This week" />
          {mine.length === 0 ? (
            <Empty icon="calendar-blank-outline" title="No shifts yet" text="Find a shift that fits your week." action={{ label: 'Find shifts', onPress: () => setTab('open') }} />
          ) : (
            mine.map((s) => <ShiftCard key={s.id} shift={s} onPress={() => openShift(s.id)} />)
          )}
          {user.role === 'driver' && (
            <InfoNote icon="information-outline" text="You only see vet trips. Each trip shows the cat, the carrier and the clinic address." />
          )}
        </>
      ) : (
        <>
          {swapsForMe.length > 0 && filter === 'me' && day === null && (
            <>
              <SectionTitle title="Swap requests" right={<Badge text={`${swapsForMe.length}`} tone="amber" icon="swap-horizontal" />} />
              <Txt size={13} color={colors.sub} style={{ marginTop: -4, marginBottom: 10 }}>
                Someone can’t make it. Take over with one tap.
              </Txt>
              {swapsForMe.map((s) => (
                <ShiftCard key={s.id} shift={s} onPress={() => openShift(s.id)} />
              ))}
            </>
          )}

          <SectionTitle title="Open shifts" />
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
            <Chip label="For me" icon="account-check-outline" active={filter === 'me'} onPress={() => setFilter('me')} />
            <Chip label="All open" icon="view-list-outline" active={filter === 'all'} onPress={() => setFilter('all')} />
          </View>
          <DayStrip selected={day} onSelect={setDay} shifts={filter === 'me' ? forMe : sorted.filter((s) => needsAttention(s))} />

          {openList.length === 0 ? (
            <Empty icon="paw" title="Nothing open here" text={day !== null ? 'Try another day.' : 'Every shift that fits you is covered. 🎉'} />
          ) : (
            groupByDay(openList).map(([d, list]) => (
              <View key={d}>
                <DayHeader day={d} />
                {list.map((s) => (
                  <ShiftCard key={s.id} shift={s} showDay={false} onPress={() => openShift(s.id)} />
                ))}
              </View>
            ))
          )}
          {filter === 'me' && user.role === 'new' && (
            <InfoNote icon="shield-check-outline" text="Medication spots are hidden until you finish medication training. Switch to “All open” to see them." />
          )}
        </>
      )}
    </>
  );
}

function NextShiftHero({ shift, user, onPress, onFind }: { shift?: Shift; user: User; onPress: () => void; onFind: () => void }) {
  if (!shift) {
    return (
      <LinearGradient colors={['#FFB477', '#F2784B']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 26, padding: 20, marginTop: 4 }}>
        <Txt size={13} weight="bold" color="rgba(255,255,255,0.85)">
          YOUR NEXT SHIFT
        </Txt>
        <Txt size={22} weight="black" color="#fff" style={{ marginTop: 4 }}>
          Nothing booked yet
        </Txt>
        <Button label="Find a shift" icon="magnify" variant="dark" onPress={onFind} style={{ marginTop: 14, alignSelf: 'flex-start' }} />
      </LinearGradient>
    );
  }
  const meta = SHIFT_META[shift.type];
  const swap = shift.spots.find((s) => s.userId === user.id)?.swap;
  return (
    <Press onPress={onPress} accessibilityRole="button" accessibilityLabel={`Your next shift: ${meta.title}, ${dayLabel(shift.day)} ${timeRange(shift)}`}>
      <LinearGradient colors={meta.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 26, padding: 20, marginTop: 4, overflow: 'hidden' }}>
        <View style={{ position: 'absolute', right: -20, bottom: -26, opacity: 0.18 }}>
          <MaterialCommunityIcons name={meta.icon as IconName} size={150} color="#fff" />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Txt size={13} weight="bold" color="rgba(255,255,255,0.88)" style={{ letterSpacing: 0.8 }}>
            YOUR NEXT SHIFT
          </Txt>
          {swap && (
            <View style={{ backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 3 }}>
              <Txt size={12} weight="bold" color="#fff">
                Swap offered
              </Txt>
            </View>
          )}
        </View>
        <Txt size={24} weight="black" color="#fff" style={{ marginTop: 6 }}>
          {shift.vet ? `Vet trip · ${getCat(shift.vet.catId).name}` : meta.title}
        </Txt>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 10, flexWrap: 'wrap' }}>
          <HeroInfo icon="calendar" text={`${dayLabel(shift.day)}, ${dayDate(shift.day)}`} />
          <HeroInfo icon="clock-outline" text={timeRange(shift)} />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 16 }}>
          <Txt size={14} weight="bold" color="#fff">
            {shift.vet ? 'See cat, carrier & clinic' : 'See tasks & cat notes'}
          </Txt>
          <Icon name="arrow-right" size={18} color="#fff" />
        </View>
      </LinearGradient>
    </Press>
  );
}

const HeroInfo = ({ icon, text }: { icon: string; text: string }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
    <Icon name={icon} size={17} color="#fff" />
    <Txt size={15} weight="bold" color="#fff">
      {text}
    </Txt>
  </View>
);

/* ------------------------------- coordinator ------------------------------- */

function CoordinatorHome({ openShift }: { openShift: (id: string) => void }) {
  const { shifts, notify } = useApp();
  const [day, setDay] = useState<number | null>(null);
  const sorted = useMemo(() => [...shifts].sort(sortShifts), [shifts]);
  const cov = coverage(shifts);
  const attention = sorted.filter(needsAttention).filter((s) => day === null || s.day === day);
  const openCount = shifts.reduce((a, s) => a + openSpots(s).length, 0);
  const urgent = shifts.filter((s) => s.day <= 1 && openSpots(s).length > 0).length;
  const swaps = shifts.reduce((a, s) => a + swapSpots(s).length, 0);

  return (
    <>
      <LinearGradient colors={['#8E7CFF', '#6A55E0', '#4B39B8']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 26, padding: 20, marginTop: 4, overflow: 'hidden' }}>
        <View style={{ position: 'absolute', right: -24, top: -20, opacity: 0.14 }}>
          <MaterialCommunityIcons name="paw" size={160} color="#fff" />
        </View>
        <Txt size={13} weight="bold" color="rgba(255,255,255,0.85)" style={{ letterSpacing: 0.8 }}>
          WEEK 51 · 14–20 DEC
        </Txt>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginTop: 4 }}>
          <Txt size={44} weight="black" color="#fff">
            {cov.pct}%
          </Txt>
          <Txt size={15} weight="bold" color="rgba(255,255,255,0.85)" style={{ marginBottom: 9 }}>
            of spots filled
          </Txt>
        </View>
        <View style={{ height: 10, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.25)', marginTop: 6 }}>
          <View style={{ width: `${cov.pct}%`, height: 10, borderRadius: 5, backgroundColor: '#fff' }} />
        </View>
        <Txt size={13} weight="semibold" color="rgba(255,255,255,0.85)" style={{ marginTop: 8 }}>
          {cov.filled} of {cov.total} spots · you see gaps days ahead, not the evening before
        </Txt>
      </LinearGradient>

      <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
        <Stat value={urgent} label="Urgent (48 h)" icon="alarm-light-outline" color={colors.red} bg={colors.redSoft} />
        <Stat value={openCount} label="Open spots" icon="account-question-outline" color={colors.primaryDark} bg={colors.primarySoft} />
        <Stat value={swaps} label="Swaps" icon="swap-horizontal" color={colors.amber} bg={colors.amberSoft} />
      </View>

      <SectionTitle title="Week at a glance" right={day !== null ? <Chip label="Show all" icon="close" active={false} onPress={() => setDay(null)} small /> : undefined} />
      <WeekBars shifts={shifts} selected={day} onSelect={(d) => setDay(day === d ? null : d)} />

      <SectionTitle title="Needs attention" right={<Badge text={`${attention.length}`} tone="red" />} />
      {attention.length === 0 ? (
        <Empty icon="check-decagram" title="All covered" text="Nothing to fix for this day. 🎉" />
      ) : (
        attention.map((s) => {
          const n = eligibleVolunteers(s, shifts).length;
          return (
            <View key={s.id}>
              <ShiftCard shift={s} onPress={() => openShift(s.id)} />
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: -6, marginBottom: 14, paddingHorizontal: 6 }}>
                {s.notified ? (
                  <Badge text={`Notified ${n} volunteer${n === 1 ? '' : 's'}`} tone="green" icon="bell-check" />
                ) : (
                  <Press
                    onPress={() => notify(s.id)}
                    accessibilityRole="button"
                    accessibilityLabel={`Notify ${n} eligible volunteers`}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6, paddingHorizontal: 12, borderRadius: 99, backgroundColor: colors.ink }}
                  >
                    <Icon name="bell-ring-outline" size={15} color="#fff" />
                    <Txt size={13} weight="bold" color="#fff">
                      Notify {n} free & trained
                    </Txt>
                  </Press>
                )}
              </View>
            </View>
          );
        })
      )}
    </>
  );
}

function Stat({ value, label, icon, color, bg }: { value: number; label: string; icon: string; color: string; bg: string }) {
  return (
    <View style={[{ flex: 1, backgroundColor: colors.card, borderRadius: 20, padding: 12, gap: 6 }, shadow]}>
      <View style={{ width: 34, height: 34, borderRadius: 11, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={19} color={color} />
      </View>
      <Txt size={24} weight="black">
        {value}
      </Txt>
      <Txt size={12} weight="bold" color={colors.sub} numberOfLines={1}>
        {label}
      </Txt>
    </View>
  );
}

function WeekBars({ shifts, selected, onSelect }: { shifts: Shift[]; selected: number | null; onSelect: (d: number) => void }) {
  return (
    <View style={[{ backgroundColor: colors.card, borderRadius: 22, padding: 14, flexDirection: 'row', justifyContent: 'space-between' }, shadow]}>
      {DAYS.map((d, i) => {
        const c = coverage(shifts.filter((s) => s.day === i));
        const open = c.total - c.filled;
        const barColor = open === 0 ? colors.green : i <= 1 ? colors.red : colors.primary;
        const active = selected === i;
        return (
          <Press
            key={d.short}
            onPress={() => onSelect(i)}
            accessibilityRole="button"
            accessibilityLabel={`${d.long}: ${c.filled} of ${c.total} spots filled`}
            style={{ alignItems: 'center', gap: 6, flex: 1, paddingVertical: 4, borderRadius: 14, backgroundColor: active ? colors.bg : 'transparent' }}
          >
            <Txt size={11} weight="black" color={open ? barColor : colors.green}>
              {open ? `${open}` : '✓'}
            </Txt>
            <View style={{ width: 14, height: 78, borderRadius: 7, backgroundColor: '#F1EAE2', justifyContent: 'flex-end', overflow: 'hidden' }}>
              <View style={{ height: `${c.pct}%`, backgroundColor: barColor, borderRadius: 7 }} />
            </View>
            <Txt size={12} weight="bold" color={active ? colors.ink : colors.sub}>
              {d.short}
            </Txt>
          </Press>
        );
      })}
    </View>
  );
}

/* --------------------------------- shared --------------------------------- */

function groupByDay(list: Shift[]): [number, Shift[]][] {
  const map = new Map<number, Shift[]>();
  list.forEach((s) => map.set(s.day, [...(map.get(s.day) ?? []), s]));
  return [...map.entries()];
}

const DayHeader = ({ day }: { day: number }) => (
  <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8, marginTop: 8, marginBottom: 8 }}>
    <Txt size={15} weight="black">
      {dayLabel(day)}
    </Txt>
    <Txt size={13} weight="semibold" color={colors.faint}>
      {dayDate(day)}
    </Txt>
  </View>
);

function DayStrip({ selected, onSelect, shifts }: { selected: number | null; onSelect: (d: number | null) => void; shifts: Shift[] }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8, marginHorizontal: -18 }} contentContainerStyle={{ paddingHorizontal: 18, gap: 8 }}>
      {DAYS.map((d, i) => {
        const active = selected === i;
        const has = shifts.some((s) => s.day === i);
        return (
          <Press
            key={d.short}
            onPress={() => onSelect(active ? null : i)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`${d.long} ${d.date}`}
            style={[{ width: 54, paddingVertical: 10, borderRadius: 18, alignItems: 'center', backgroundColor: active ? colors.ink : colors.card }, !active && shadow]}
          >
            <Txt size={12} weight="bold" color={active ? 'rgba(255,255,255,0.7)' : colors.faint}>
              {d.short}
            </Txt>
            <Txt size={18} weight="black" color={active ? '#fff' : colors.ink}>
              {d.date}
            </Txt>
            <View style={{ width: 6, height: 6, borderRadius: 3, marginTop: 3, backgroundColor: has ? colors.primary : 'transparent' }} />
          </Press>
        );
      })}
    </ScrollView>
  );
}

function Chip({ label, icon, active, onPress, small }: { label: string; icon: string; active: boolean; onPress: () => void; small?: boolean }) {
  return (
    <Press
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: small ? 10 : 14,
        minHeight: small ? 30 : 40,
        borderRadius: 99,
        backgroundColor: active ? colors.primary : colors.card,
        borderWidth: active ? 0 : 1.5,
        borderColor: colors.line,
      }}
    >
      <Icon name={icon} size={small ? 14 : 17} color={active ? '#fff' : colors.sub} />
      <Txt size={small ? 12 : 14} weight="bold" color={active ? '#fff' : colors.sub}>
        {label}
      </Txt>
    </Press>
  );
}

function Empty({ icon, title, text, action }: { icon: string; title: string; text: string; action?: { label: string; onPress: () => void } }) {
  return (
    <View style={[{ backgroundColor: colors.card, borderRadius: 22, padding: 24, alignItems: 'center', gap: 6 }, shadow]}>
      <View style={{ width: 56, height: 56, borderRadius: 18, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={28} color={colors.primary} />
      </View>
      <Txt size={17} weight="black" style={{ marginTop: 4 }}>
        {title}
      </Txt>
      <Txt size={14} color={colors.sub} style={{ textAlign: 'center' }}>
        {text}
      </Txt>
      {action && <Button label={action.label} onPress={action.onPress} style={{ marginTop: 10 }} />}
    </View>
  );
}

function InfoNote({ icon, text }: { icon: string; text: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 10, backgroundColor: colors.purpleSoft, borderRadius: 16, padding: 14, marginTop: 6 }}>
      <Icon name={icon} size={20} color={colors.purple} />
      <Txt size={13} weight="semibold" color={colors.purple} style={{ flex: 1 }}>
        {text}
      </Txt>
    </View>
  );
}
