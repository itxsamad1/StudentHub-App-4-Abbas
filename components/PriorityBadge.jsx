import { Text, View } from 'react-native';

const badgeClass = {
  High: 'bg-coral-500/15',
  Medium: 'bg-amber-500/15',
  Low: 'bg-teal-50',
};

const textClass = {
  High: 'text-coral-600',
  Medium: 'text-amber-700',
  Low: 'text-teal-700',
};

export function PriorityBadge({ priority = 'Medium' }) {
  return (
    <View className={`rounded-full px-2.5 py-1 ${badgeClass[priority] || badgeClass.Medium}`}>
      <Text className={`font-sansMedium text-xs ${textClass[priority] || textClass.Medium}`}>
        {priority}
      </Text>
    </View>
  );
}
