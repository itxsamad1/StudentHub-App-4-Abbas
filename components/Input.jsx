import { Text, TextInput, View } from 'react-native';
import { colors } from '../constants/theme';

export function Input({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  multiline = false,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  editable = true,
  className = '',
}) {
  return (
    <View className={`mb-4 ${className}`}>
      {label ? (
        <Text className="mb-2 font-sansMedium text-sm text-ink-700">{label}</Text>
      ) : null}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.mist}
        secureTextEntry={secureTextEntry}
        multiline={multiline}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        editable={editable}
        className={`rounded-2xl border border-paper-200 bg-white px-4 py-3.5 font-sans text-base text-ink-900 ${
          multiline ? 'min-h-[110px]' : ''
        } ${editable ? '' : 'opacity-70'}`}
        textAlignVertical={multiline ? 'top' : 'center'}
      />
    </View>
  );
}
