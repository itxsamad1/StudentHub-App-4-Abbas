import { Ionicons } from '@expo/vector-icons';

export function TabBarIcon({ name, color, size = 22 }) {
  return <Ionicons name={name} size={size} color={color} style={{ marginBottom: -2 }} />;
}
