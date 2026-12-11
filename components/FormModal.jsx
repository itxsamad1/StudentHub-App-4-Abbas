import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/theme';
import { Button } from './Button';

export function FormModal({
  visible,
  title,
  onClose,
  onSubmit,
  submitLabel = 'Save',
  loading = false,
  children,
}) {
  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 justify-end bg-ink-950/45">
        <View className="max-h-[90%] rounded-t-[32px] bg-paper-50 px-5 pb-8 pt-4">
          <View className="mb-4 flex-row items-center justify-between">
            <Text className="font-display text-2xl text-ink-900">{title}</Text>
            <Pressable
              onPress={onClose}
              className="h-10 w-10 items-center justify-center rounded-full bg-paper-100">
              <Ionicons name="close" size={20} color={colors.ink900} />
            </Pressable>
          </View>
          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {children}
            <Button title={submitLabel} onPress={onSubmit} loading={loading} className="mt-2" />
            <View className="h-4" />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
