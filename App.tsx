import React from 'react';
import { ActivityIndicator, Platform, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  useFonts,
  Nunito_400Regular,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
} from '@expo-google-fonts/nunito';
import { AppProvider } from './src/store';
import { ToastHost } from './src/components/ui';
import { colors } from './src/theme';
import WelcomeScreen from './src/screens/WelcomeScreen';
import ShiftsScreen from './src/screens/ShiftsScreen';
import ShiftDetailScreen from './src/screens/ShiftDetailScreen';

export type RootStack = {
  Welcome: undefined;
  Shifts: undefined;
  ShiftDetail: { shiftId: string };
};

const Stack = createNativeStackNavigator<RootStack>();

export default function App() {
  const [loaded] = useFonts({ Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold });

  if (!loaded) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <AppProvider>
        {/* On web the app is shown in a phone-width column so it looks like the mobile app */}
        <View style={{ flex: 1, backgroundColor: Platform.OS === 'web' ? '#E9E1D8' : colors.bg, alignItems: 'center' }}>
          <View style={{ flex: 1, width: '100%', maxWidth: Platform.OS === 'web' ? 440 : undefined, backgroundColor: colors.bg, overflow: 'hidden' }}>
            <NavigationContainer>
              <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: colors.bg } }}>
                <Stack.Screen name="Welcome" component={WelcomeScreen} />
                <Stack.Screen name="Shifts" component={ShiftsScreen} />
                <Stack.Screen name="ShiftDetail" component={ShiftDetailScreen} />
              </Stack.Navigator>
            </NavigationContainer>
            <ToastHost />
          </View>
        </View>
        <StatusBar style="dark" />
      </AppProvider>
    </SafeAreaProvider>
  );
}
