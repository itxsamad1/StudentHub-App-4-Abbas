import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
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
  style,
}) {
  const [hidden, setHidden] = useState(secureTextEntry);

  return (
    <View style={[{ marginBottom: 14 }, style]}>
      {label ? (
        <Text
          style={{
            marginBottom: 8,
            fontFamily: 'DMSans_500Medium',
            fontSize: 13,
            color: colors.inkSoft,
          }}>
          {label}
        </Text>
      ) : null}

      <View style={{ position: 'relative', justifyContent: 'center' }}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.muted}
          secureTextEntry={secureTextEntry ? hidden : false}
          multiline={multiline}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          editable={editable}
          style={{
            borderRadius: 18,
            borderWidth: 1,
            borderColor: colors.line,
            backgroundColor: colors.white,
            paddingHorizontal: 16,
            paddingRight: secureTextEntry ? 48 : 16,
            paddingVertical: multiline ? 14 : 14,
            minHeight: multiline ? 110 : 52,
            fontFamily: 'DMSans_400Regular',
            fontSize: 15,
            color: colors.ink,
            opacity: editable ? 1 : 0.7,
            textAlignVertical: multiline ? 'top' : 'center',
          }}
        />

        {secureTextEntry ? (
          <Pressable
            onPress={() => setHidden((prev) => !prev)}
            hitSlop={10}
            style={{
              position: 'absolute',
              right: 14,
              height: 52,
              justifyContent: 'center',
              alignItems: 'center',
            }}>
            <Ionicons
              name={hidden ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={colors.inkSoft}
            />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
