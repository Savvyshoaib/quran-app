import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';
import { StyleSheet, View, type ColorValue } from 'react-native';
import { fontFamily, fontSize } from '../../../constants';
import { useTheme } from '../../../hooks/useTheme';

function TabIcon({
  focused,
  name,
  family = 'ionicons',
  color,
}: {
  focused: boolean;
  name: string;
  family?: 'ionicons' | 'material-community';
  color: ColorValue;
}) {
  const Icon = family === 'material-community' ? MaterialCommunityIcons : Ionicons;
  return (
    <View style={styles.iconWrap}>
      {/* @ts-expect-error - icon name typed per-family at call sites */}
      <Icon name={name} size={22} color={color} />
      {focused ? <View style={[styles.dot, { backgroundColor: color }]} /> : null}
    </View>
  );
}

export default function TabsLayout() {
  const { colors } = useTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.background },
        tabBarActiveTintColor: colors.tabActive,
        tabBarInactiveTintColor: colors.tabInactive,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: StyleSheet.hairlineWidth,
          height: 64,
          paddingTop: 8,
          paddingBottom: 10,
        },
        tabBarLabelStyle: {
          fontFamily: fontFamily.bodyMedium,
          fontSize: fontSize.xs,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: 'Home',
          tabBarIcon: ({ focused, color }) => <TabIcon focused={focused} name={focused ? 'home' : 'home-outline'} color={color} />,
        }}
      />
      <Tabs.Screen
        name="quran/index"
        options={{
          title: 'Quran',
          tabBarIcon: ({ focused, color }) => <TabIcon focused={focused} name={focused ? 'book' : 'book-outline'} color={color} />,
        }}
      />
      <Tabs.Screen
        name="qibla"
        options={{
          title: 'Qibla',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon focused={focused} name="mosque" family="material-community" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="tasbih"
        options={{
          title: 'Tasbih',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon focused={focused} name="counter" family="material-community" color={color} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    position: 'absolute',
    bottom: -8,
  },
});
