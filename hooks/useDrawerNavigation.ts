import type { ParamListBase } from '@react-navigation/native';
import { useNavigation } from 'expo-router';
import type { DrawerNavigationProp } from 'expo-router/drawer';

/** Typed navigation handle for screens that need to open the side drawer. */
export function useDrawerNavigation() {
  return useNavigation<DrawerNavigationProp<ParamListBase>>();
}
