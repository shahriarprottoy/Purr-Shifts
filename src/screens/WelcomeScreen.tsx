import React from 'react';
import { ScrollView, Switch, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { PROFILE_IDS } from '../data';
import { getUser } from '../logic';
import { useApp } from '../store';
import { colors, shadow } from '../theme';
import { Avatar, Icon, Press, Txt } from '../components/ui';
import type { RootStack } from '../../App';

const ROLE_ICON: Record<string, string> = {
  coordinator: 'clipboard-text-outline',
  student: 'school-outline',
  retired: 'coffee-outline',
  driver: 'car-side',
  new: 'sprout-outline',
};

export default function WelcomeScreen({ navigation }: NativeStackScreenProps<RootStack, 'Welcome'>) {
  const insets = useSafeAreaInsets();
  const { selectUser, largeText, setLargeText } = useApp();

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 30 }} showsVerticalScrollIndicator={false}>
        <LinearGradient
          colors={['#FFB477', '#F2784B', '#E2557F']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ paddingTop: insets.top + 28, paddingHorizontal: 24, paddingBottom: 70, borderBottomLeftRadius: 36, borderBottomRightRadius: 36, overflow: 'hidden' }}
        >
          {/* decorative paws */}
          <View style={{ position: 'absolute', right: -18, top: insets.top + 6, opacity: 0.16, transform: [{ rotate: '18deg' }] }}>
            <MaterialCommunityIcons name="paw" size={150} color="#fff" />
          </View>
          <View style={{ position: 'absolute', right: 110, bottom: 18, opacity: 0.12, transform: [{ rotate: '-20deg' }] }}>
            <MaterialCommunityIcons name="paw" size={56} color="#fff" />
          </View>

          <View style={{ width: 64, height: 64, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center' }}>
            <MaterialCommunityIcons name="cat" size={38} color="#fff" />
          </View>
          <Txt size={32} weight="black" color="#fff" style={{ marginTop: 18 }}>
            Purr Shifts
          </Txt>
          <Txt size={16} weight="semibold" color="rgba(255,255,255,0.92)" style={{ marginTop: 4 }}>
            Volunteer shifts for the cat shelter.{'\n'}30 cats, 40 friends, no empty shifts.
          </Txt>
        </LinearGradient>

        <View style={{ paddingHorizontal: 20, marginTop: -44 }}>
          <View style={[{ backgroundColor: colors.card, borderRadius: 26, padding: 18 }, shadow]}>
            <Txt size={13} weight="bold" color={colors.faint} style={{ letterSpacing: 1 }}>
              WHO IS USING THE APP?
            </Txt>
            <Txt size={14} color={colors.sub} style={{ marginTop: 2, marginBottom: 6 }}>
              Demo: pick a person to see the app as they would.
            </Txt>

            {PROFILE_IDS.map((id, i) => {
              const u = getUser(id)!;
              return (
                <Press
                  key={id}
                  accessibilityRole="button"
                  accessibilityLabel={`Continue as ${u.name}, ${u.roleLabel}`}
                  onPress={() => {
                    selectUser(id);
                    navigation.navigate('Shifts');
                  }}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 14,
                    paddingVertical: 13,
                    borderTopWidth: i === 0 ? 0 : 1,
                    borderTopColor: colors.line,
                  }}
                >
                  <Avatar user={u} size={48} />
                  <View style={{ flex: 1 }}>
                    <Txt size={16} weight="bold">
                      {u.name}
                    </Txt>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 1 }}>
                      <Icon name={ROLE_ICON[u.role]} size={14} color={u.color} />
                      <Txt size={13} weight="bold" color={u.color}>
                        {u.roleLabel}
                      </Txt>
                    </View>
                    <Txt size={13} color={colors.sub}>
                      {u.tagline}
                    </Txt>
                  </View>
                  <Icon name="chevron-right" size={24} color={colors.faint} />
                </Press>
              );
            })}
          </View>

          <View style={[{ backgroundColor: colors.card, borderRadius: 22, padding: 16, marginTop: 16, flexDirection: 'row', alignItems: 'center', gap: 14 }, shadow]}>
            <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: colors.purpleSoft, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="format-size" size={24} color={colors.purple} />
            </View>
            <View style={{ flex: 1 }}>
              <Txt size={16} weight="bold">
                Large text
              </Txt>
              <Txt size={13} color={colors.sub}>
                Bigger letters and buttons
              </Txt>
            </View>
            <Switch
              value={largeText}
              onValueChange={setLargeText}
              trackColor={{ true: colors.purple, false: colors.line }}
              thumbColor="#fff"
              accessibilityLabel="Large text"
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
