import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, PressableProps, StyleProp, Text, TextProps, View, ViewStyle } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, font, shadowStrong, Weight } from '../theme';
import { useApp } from '../store';
import { Cat, User } from '../data';

export type IconName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

/** Text that follows the global "large text" setting (for the retired volunteer). */
export function Txt({
  size = 15,
  weight = 'regular',
  color = colors.ink,
  style,
  children,
  ...rest
}: TextProps & { size?: number; weight?: Weight; color?: string }) {
  const { scale } = useApp();
  return (
    <Text
      {...rest}
      style={[{ fontFamily: font[weight], fontSize: size * scale, lineHeight: Math.round(size * scale * 1.32), color }, style]}
    >
      {children}
    </Text>
  );
}

export function Icon({ name, size = 20, color = colors.ink }: { name: string; size?: number; color?: string }) {
  const { scale } = useApp();
  return <MaterialCommunityIcons name={name as IconName} size={size * scale} color={color} />;
}

/** Pressable with a soft press-down effect. */
export function Press({ style, children, ...rest }: PressableProps & { style?: StyleProp<ViewStyle>; children: React.ReactNode }) {
  return (
    <Pressable
      {...rest}
      style={({ pressed }) => [style, pressed && { transform: [{ scale: 0.97 }], opacity: 0.92 }]}
    >
      {children}
    </Pressable>
  );
}

export function Avatar({ user, size = 40, ring }: { user?: User; size?: number; ring?: string }) {
  const { scale } = useApp();
  const s = size * Math.min(scale, 1.15);
  if (!user) {
    return (
      <View
        style={{
          width: s,
          height: s,
          borderRadius: s / 2,
          borderWidth: 2,
          borderStyle: 'dashed',
          borderColor: colors.faint,
          backgroundColor: colors.card,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <MaterialCommunityIcons name="plus" size={s * 0.45} color={colors.faint} />
      </View>
    );
  }
  const initials = user.name.split(' ').map((p) => p[0]).join('').slice(0, 2);
  return (
    <View
      style={{
        width: s,
        height: s,
        borderRadius: s / 2,
        backgroundColor: user.color,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: ring ? 2 : 0,
        borderColor: ring,
      }}
    >
      <Text style={{ color: '#fff', fontFamily: font.black, fontSize: s * 0.38 }}>{initials}</Text>
    </View>
  );
}

export function AvatarStack({ users, open, size = 30 }: { users: (User | undefined)[]; open: number; size?: number }) {
  const items = [...users.map((u) => ({ u })), ...Array.from({ length: open }, () => ({ u: undefined }))];
  return (
    <View style={{ flexDirection: 'row' }}>
      {items.map((it, i) => (
        <View key={i} style={{ marginLeft: i === 0 ? 0 : -size * 0.3 }}>
          <Avatar user={it.u} size={size} ring={it.u ? '#fff' : undefined} />
        </View>
      ))}
    </View>
  );
}

export function CatAvatar({ cat, size = 44 }: { cat: Cat; size?: number }) {
  const light = cat.color === '#D6CFC7';
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.34,
        backgroundColor: cat.color,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <MaterialCommunityIcons name="cat" size={size * 0.6} color={light ? '#7A7068' : '#fff'} />
    </View>
  );
}

export function IconBubble({ icon, gradient, size = 46 }: { icon: string; gradient: [string, string]; size?: number }) {
  const { scale } = useApp();
  const s = size * Math.min(scale, 1.15);
  return (
    <LinearGradient
      colors={gradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ width: s, height: s, borderRadius: s * 0.32, alignItems: 'center', justifyContent: 'center' }}
    >
      <MaterialCommunityIcons name={icon as IconName} size={s * 0.52} color="#fff" />
    </LinearGradient>
  );
}

export type Tone = 'green' | 'red' | 'amber' | 'grey' | 'orange' | 'purple';
const TONES: Record<Tone, [string, string]> = {
  green: [colors.greenSoft, colors.green],
  red: [colors.redSoft, colors.red],
  amber: [colors.amberSoft, colors.amber],
  grey: [colors.greySoft, colors.grey],
  orange: [colors.primarySoft, colors.primaryDark],
  purple: [colors.purpleSoft, colors.purple],
};

export function Badge({ text, tone, icon }: { text: string; tone: Tone; icon?: string }) {
  const [bg, fg] = TONES[tone];
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: bg,
        paddingHorizontal: 9,
        paddingVertical: 4,
        borderRadius: 999,
        alignSelf: 'flex-start',
      }}
    >
      {icon && <Icon name={icon} size={13} color={fg} />}
      <Txt size={12} weight="bold" color={fg}>
        {text}
      </Txt>
    </View>
  );
}

export function Button({
  label,
  icon,
  onPress,
  variant = 'primary',
  disabled,
  style,
}: {
  label: string;
  icon?: string;
  onPress?: () => void;
  variant?: 'primary' | 'dark' | 'soft' | 'ghost' | 'green';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const bg =
    variant === 'primary' ? colors.primary : variant === 'dark' ? colors.ink : variant === 'green' ? colors.green : variant === 'soft' ? colors.primarySoft : 'transparent';
  const fg = variant === 'soft' ? colors.primaryDark : variant === 'ghost' ? colors.sub : '#fff';
  return (
    <Press
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[
        {
          backgroundColor: disabled ? colors.greySoft : bg,
          minHeight: 48,
          paddingHorizontal: 18,
          borderRadius: 16,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          borderWidth: variant === 'ghost' ? 1.5 : 0,
          borderColor: colors.line,
        },
        style,
      ]}
    >
      {icon && <Icon name={icon} size={19} color={disabled ? colors.faint : fg} />}
      <Txt size={15} weight="bold" color={disabled ? colors.faint : fg}>
        {label}
      </Txt>
    </Press>
  );
}

/** Small bottom toast for confirmations (replaces "did my message get seen?" in the chat). */
export function ToastHost() {
  const { toast } = useApp();
  const insets = useSafeAreaInsets();
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(anim, { toValue: toast ? 1 : 0, useNativeDriver: true, friction: 8 }).start();
  }, [toast, anim]);

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: 16,
        right: 16,
        bottom: insets.bottom + 18,
        opacity: anim,
        transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) }],
      }}
    >
      {toast && (
        <View
          style={[
            {
              backgroundColor: colors.ink,
              borderRadius: 18,
              paddingVertical: 14,
              paddingHorizontal: 16,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
            },
            shadowStrong,
          ]}
        >
          <View style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
            <MaterialCommunityIcons name={toast.icon as IconName} size={18} color="#fff" />
          </View>
          <Txt size={14} weight="semibold" color="#fff" style={{ flex: 1 }}>
            {toast.text}
          </Txt>
        </View>
      )}
    </Animated.View>
  );
}

export function SectionTitle({ title, right }: { title: string; right?: React.ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 22, marginBottom: 10 }}>
      <Txt size={18} weight="black">
        {title}
      </Txt>
      {right}
    </View>
  );
}
