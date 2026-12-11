import { Text, View } from 'react-native';
import { priorityMeta } from '../constants/theme';

export function PriorityBadge({ priority = 'Medium', completed = false }) {
  const meta = completed ? priorityMeta.Done : priorityMeta[priority] || priorityMeta.Medium;
  return (
    <View
      style={{
        alignSelf: 'flex-start',
        borderRadius: 999,
        backgroundColor: meta.bg,
        paddingHorizontal: 10,
        paddingVertical: 5,
      }}>
      <Text style={{ fontFamily: 'DMSans_500Medium', fontSize: 11, color: meta.text }}>
        {meta.label}
      </Text>
    </View>
  );
}
