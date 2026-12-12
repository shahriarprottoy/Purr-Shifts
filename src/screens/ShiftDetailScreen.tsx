import React, { useState } from 'react';
import { Linking, ScrollView, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Cat, SHIFT_META, Shift, Spot, User } from '../data';
import { conflictFor, dayDate, dayLabel, eligibleVolunteers, getCat, getUser, isOn, lockReason, openSpots, timeRange } from '../logic';
import { useApp } from '../store';
import { colors, shadow } from '../theme';
import { Avatar, Badge, Button, CatAvatar, Icon, IconName, Press, SectionTitle, Txt } from '../components/ui';
import type { RootStack } from '../../App';

type Props = NativeStackScreenProps<RootStack, 'ShiftDetail'>;

const CAT_TONE: Record<Cat['kind'], { icon: string; color: string; bg: string; label: string }> = {
  warning: { icon: 'alert', color: colors.red, bg: colors.redSoft, label: 'Careful' },
  medication: { icon: 'pill', color: colors.purple, bg: colors.purpleSoft, label: 'Medicine' },
  diet: { icon: 'food-variant', color: colors.amber, bg: colors.amberSoft, label: 'Diet' },
  info: { icon: 'heart-outline', color: colors.green, bg: colors.greenSoft, label: 'Good to know' },
};

export default function ShiftDetailScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const { shifts, user, notify } = useApp();
  const shift = shifts.find((s) => s.id === route.params.shiftId);
  if (!shift || !user) return null;

  const meta = SHIFT_META[shift.type];
  const coordinator = user.role === 'coordinator';
  const open = openSpots(shift).length;
  const eligible = eligibleVolunteers(shift, shifts);
  const title = shift.vet ? `Vet trip · ${getCat(shift.vet.catId).name}` : meta.title;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 110 }} showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <LinearGradient colors={meta.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ paddingTop: insets.top + 10, paddingHorizontal: 20, paddingBottom: 54, overflow: 'hidden' }}>
          <View style={{ position: 'absolute', right: -30, bottom: -10, opacity: 0.17 }}>
            <MaterialCommunityIcons name={meta.icon as IconName} size={190} color="#fff" />
          </View>
          <Press
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Back"
            style={{ width: 46, height: 46, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center' }}
          >
            <Icon name="arrow-left" size={24} color="#fff" />
          </Press>
          <View style={{ alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 99, paddingHorizontal: 12, paddingVertical: 4, marginTop: 18 }}>
            <Txt size={12} weight="black" color="#fff" style={{ letterSpacing: 0.8 }}>
              {meta.short.toUpperCase()}
            </Txt>
          </View>
          <Txt size={28} weight="black" color="#fff" style={{ marginTop: 8 }}>
            {title}
          </Txt>
          <View style={{ flexDirection: 'row', gap: 18, marginTop: 10, flexWrap: 'wrap' }}>
            <HeroInfo icon="calendar" text={`${dayLabel(shift.day)}, ${dayDate(shift.day)}`} />
            <HeroInfo icon="clock-outline" text={timeRange(shift)} />
          </View>
        </LinearGradient>

        <View style={{ marginTop: -30, backgroundColor: colors.bg, borderTopLeftRadius: 30, borderTopRightRadius: 30, paddingHorizontal: 18, paddingTop: 6 }}>
          {/* Coordinator: notify */}
          {coordinator && open > 0 && (
            <View style={[{ backgroundColor: colors.card, borderRadius: 22, padding: 16, marginTop: 16, gap: 12 }, shadow]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: colors.redSoft, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name="account-alert-outline" size={24} color={colors.red} />
                </View>
                <View style={{ flex: 1 }}>
                  <Txt size={16} weight="black">
                    {open} spot{open > 1 ? 's' : ''} still open
                  </Txt>
                  <Txt size={13} color={colors.sub}>
                    {eligible.length} volunteers are trained and free at this time
                  </Txt>
                </View>
              </View>
              {shift.notified ? (
                <Badge text="Notification sent. Waiting for replies" tone="green" icon="bell-check" />
              ) : (
                <Button label={`Notify ${eligible.length} volunteers`} icon="bell-ring-outline" variant="dark" onPress={() => notify(shift.id)} />
              )}
            </View>
          )}

          <SectionTitle title="Who’s on" right={<Txt size={13} weight="bold" color={colors.sub}>{shift.spots.length - open}/{shift.spots.length} filled</Txt>} />
          <View style={[{ backgroundColor: colors.card, borderRadius: 22, paddingHorizontal: 14 }, shadow]}>
            {shift.spots.map((sp, i) => (
              <SpotRow key={sp.id} spot={sp} shift={shift} user={user} first={i === 0} />
            ))}
          </View>

          {shift.vet && <VetCard shift={shift} />}

          {shift.cats.length > 0 && (
            <>
              <SectionTitle title={shift.vet ? 'About the cat' : 'Cats to know about'} />
              {shift.cats.map((id) => (
                <CatNote key={id} cat={getCat(id)} />
              ))}
            </>
          )}

          <SectionTitle title="Tasks" />
          <Tasks shift={shift} user={user} />
        </View>
      </ScrollView>
    </View>
  );
}

const HeroInfo = ({ icon, text }: { icon: string; text: string }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
    <Icon name={icon} size={18} color="#fff" />
    <Txt size={15} weight="bold" color="#fff">
      {text}
    </Txt>
  </View>
);

function SpotRow({ spot, shift, user, first }: { spot: Spot; shift: Shift; user: User; first: boolean }) {
  const { shifts, takeSpot, offerSwap, cancelSwap } = useApp();
  const person = getUser(spot.userId);
  const mine = spot.userId === user.id;
  const coordinator = user.role === 'coordinator';
  const conflict = conflictFor(user, shift, shifts);
  const reason = lockReason(user, spot);
  const alreadyOn = isOn(user, shift);

  let action: React.ReactNode = null;
  if (!coordinator) {
    if (mine && !spot.swap) {
      action = <Button label="Can’t make it? Offer swap" icon="swap-horizontal" variant="soft" onPress={() => offerSwap(shift.id, spot.id)} />;
    } else if (mine && spot.swap) {
      action = (
        <View style={{ gap: 8 }}>
          <Badge text="Swap posted: you stay on until someone takes it" tone="amber" icon="timer-sand" />
          <Button label="Withdraw swap request" icon="undo" variant="ghost" onPress={() => cancelSwap(shift.id, spot.id)} />
        </View>
      );
    } else if (!person || spot.swap) {
      if (reason) action = <Locked icon="lock" text={`${reason}. Ask the coordinator about training.`} />;
      else if (alreadyOn) action = null;
      else if (conflict) action = <Locked icon="clock-alert-outline" text={`You’re already on ${SHIFT_META[conflict.type].short.toLowerCase()} at this time.`} />;
      else
        action = (
          <Button
            label={spot.swap ? `Take over from ${person?.first}` : 'Take this spot'}
            icon={spot.swap ? 'swap-horizontal' : 'hand-heart'}
            variant={spot.swap ? 'dark' : 'primary'}
            onPress={() => takeSpot(shift.id, spot.id)}
          />
        );
    }
  }

  return (
    <View style={{ paddingVertical: 14, borderTopWidth: first ? 0 : 1, borderTopColor: colors.line, gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Avatar user={person} size={44} />
        <View style={{ flex: 1 }}>
          <Txt size={16} weight="bold" color={person ? colors.ink : colors.faint}>
            {person ? (mine ? `${person.first} (you)` : person.name) : 'Open spot'}
          </Txt>
          <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center', marginTop: 2, flexWrap: 'wrap' }}>
            <Txt size={13} weight="semibold" color={colors.sub}>
              {spot.label}
            </Txt>
            {spot.requires.includes('medication') && <Badge text="Medication trained" tone="purple" icon="pill" />}
          </View>
        </View>
        {spot.swap && !mine && <Badge text="Swap" tone="amber" icon="swap-horizontal" />}
      </View>
      {action}
    </View>
  );
}

const Locked = ({ icon, text }: { icon: string; text: string }) => (
  <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center', backgroundColor: colors.greySoft, borderRadius: 14, padding: 12 }}>
    <Icon name={icon} size={18} color={colors.grey} />
    <Txt size={13} weight="semibold" color={colors.grey} style={{ flex: 1 }}>
      {text}
    </Txt>
  </View>
);

function VetCard({ shift }: { shift: Shift }) {
  const v = shift.vet!;
  const cat = getCat(v.catId);
  const rows: [string, string, string][] = [
    ['cat', 'Cat', `${cat.name} · ${cat.look}`],
    ['bag-personal-outline', 'Carrier', v.carrier],
    ['hospital-building', 'Clinic', v.clinic],
    ['map-marker-outline', 'Address', v.address],
    ['clock-outline', 'Pick-up / appointment', `${v.pickup} at shelter · ${v.appointment} at clinic`],
    ['folder-outline', 'Bring', v.bring],
  ];
  return (
    <>
      <SectionTitle title="Trip details" right={<Badge text={v.reason} tone="green" icon="stethoscope" />} />
      <View style={[{ backgroundColor: colors.card, borderRadius: 22, padding: 16 }, shadow]}>
        {rows.map(([icon, label, value], i) => (
          <View key={label} style={{ flexDirection: 'row', gap: 12, paddingVertical: 10, borderTopWidth: i ? 1 : 0, borderTopColor: colors.line }}>
            <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: '#E4F6F3', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={icon} size={19} color="#178A78" />
            </View>
            <View style={{ flex: 1 }}>
              <Txt size={12} weight="bold" color={colors.faint}>
                {label.toUpperCase()}
              </Txt>
              <Txt size={15} weight="bold">
                {value}
              </Txt>
            </View>
          </View>
        ))}
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
          <Button
            label="Directions"
            icon="navigation-variant-outline"
            variant="green"
            style={{ flex: 1 }}
            onPress={() => Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(v.address)}`)}
          />
          <Button label="Call clinic" icon="phone-outline" variant="ghost" style={{ flex: 1 }} onPress={() => Linking.openURL(`tel:${v.phone.replace(/\s/g, '')}`)} />
        </View>
      </View>
    </>
  );
}

function CatNote({ cat }: { cat: Cat }) {
  const t = CAT_TONE[cat.kind];
  return (
    <View style={[{ backgroundColor: colors.card, borderRadius: 20, padding: 14, marginBottom: 10, flexDirection: 'row', gap: 12, alignItems: 'center', borderLeftWidth: 5, borderLeftColor: t.color }, shadow]}>
      <CatAvatar cat={cat} />
      <View style={{ flex: 1, gap: 3 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <Txt size={16} weight="black">
            {cat.name}
          </Txt>
          <Badge text={t.label} tone={cat.kind === 'warning' ? 'red' : cat.kind === 'medication' ? 'purple' : cat.kind === 'diet' ? 'amber' : 'green'} icon={t.icon} />
        </View>
        <Txt size={14} weight="semibold" color={colors.sub}>
          {cat.note}
        </Txt>
      </View>
    </View>
  );
}

function Tasks({ shift, user }: { shift: Shift; user: User }) {
  const [done, setDone] = useState<number[]>([]);
  const tasks = SHIFT_META[shift.type].tasks;
  const canTick = isOn(user, shift);
  const mineIsMed = shift.spots.find((s) => s.userId === user.id)?.requires.includes('medication');
  return (
    <View style={[{ backgroundColor: colors.card, borderRadius: 22, padding: 6 }, shadow]}>
      {tasks.map((t, i) => {
        const isMed = t.toLowerCase().includes('medicine');
        const checked = done.includes(i);
        const disabled = !canTick || (isMed && !mineIsMed);
        return (
          <Press
            key={t}
            disabled={disabled}
            onPress={() => setDone(checked ? done.filter((x) => x !== i) : [...done, i])}
            accessibilityRole="checkbox"
            accessibilityState={{ checked, disabled }}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10 }}
          >
            <View
              style={{
                width: 26,
                height: 26,
                borderRadius: 9,
                borderWidth: 2,
                borderColor: checked ? colors.green : colors.line,
                backgroundColor: checked ? colors.green : 'transparent',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {checked && <Icon name="check" size={16} color="#fff" />}
            </View>
            <Txt size={15} weight="semibold" color={checked ? colors.faint : colors.ink} style={{ flex: 1, textDecorationLine: checked ? 'line-through' : 'none' }}>
              {t}
            </Txt>
            {isMed && <Icon name="pill" size={18} color={colors.purple} />}
          </Press>
        );
      })}
      {!canTick && (
        <Txt size={12} weight="semibold" color={colors.faint} style={{ paddingHorizontal: 10, paddingBottom: 10 }}>
          You can tick tasks off during your own shift.
        </Txt>
      )}
    </View>
  );
}

