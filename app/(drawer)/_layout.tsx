import { Drawer } from 'expo-router/drawer';
import React from 'react';
import { SideMenu } from '../../components/drawer/SideMenu';
import { useTheme } from '../../hooks/useTheme';

export default function DrawerLayout() {
  const { colors } = useTheme();

  return (
    <Drawer
      drawerContent={(props) => <SideMenu {...props} />}
      screenOptions={{
        headerShown: false,
        drawerType: 'front',
        drawerStyle: { backgroundColor: colors.background, width: '78%' },
        overlayColor: colors.overlay,
        swipeEdgeWidth: 40,
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Drawer.Screen name="(tabs)" options={{ title: 'Deen Quran' }} />
    </Drawer>
  );
}
