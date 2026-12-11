import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/theme';
import { Button } from './Button';
import { useOverlay } from '../context/OverlayContext';

const SCREEN_HEIGHT = Dimensions.get('window').height;
const DISMISS_THRESHOLD = 110;

export function FormModal({
  visible,
  title,
  onClose,
  onSubmit,
  submitLabel = 'Save',
  loading = false,
  children,
}) {
  const insets = useSafeAreaInsets();
  const { openModal, closeModal } = useOverlay();
  const [rendered, setRendered] = useState(visible);
  const translateY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const backdrop = useRef(new Animated.Value(0)).current;
  const closingRef = useRef(false);
  const overlayHeld = useRef(false);
  const onCloseRef = useRef(onClose);
  const dismissRef = useRef(() => {});

  onCloseRef.current = onClose;

  const holdOverlay = () => {
    if (!overlayHeld.current) {
      overlayHeld.current = true;
      openModal();
    }
  };

  const releaseOverlay = () => {
    if (overlayHeld.current) {
      overlayHeld.current = false;
      closeModal();
    }
  };

  const animateIn = () => {
    closingRef.current = false;
    translateY.setValue(SCREEN_HEIGHT);
    backdrop.setValue(0);
    Animated.parallel([
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
        damping: 22,
        stiffness: 220,
        mass: 0.9,
      }),
      Animated.timing(backdrop, {
        toValue: 1,
        duration: 220,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const animateOut = () => {
    if (closingRef.current) return;
    closingRef.current = true;
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: SCREEN_HEIGHT,
        duration: 240,
        useNativeDriver: true,
      }),
      Animated.timing(backdrop, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      closingRef.current = false;
      if (!finished) return;
      setRendered(false);
      releaseOverlay();
      onCloseRef.current?.();
    });
  };

  dismissRef.current = animateOut;

  useEffect(() => {
    if (visible) {
      setRendered(true);
      holdOverlay();
      animateIn();
      return;
    }
    if (rendered) animateOut();
  }, [visible]);

  useEffect(() => () => releaseOverlay(), []);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dy) > 4,
      onPanResponderMove: (_, g) => {
        if (g.dy > 0) translateY.setValue(g.dy);
      },
      onPanResponderRelease: (_, g) => {
        if (g.dy > DISMISS_THRESHOLD || g.vy > 1.05) {
          dismissRef.current();
          return;
        }
        Animated.spring(translateY, {
          toValue: 0,
          useNativeDriver: true,
          damping: 22,
          stiffness: 220,
        }).start();
      },
    })
  ).current;

  if (!rendered) return null;

  return (
    <Modal
      visible={rendered}
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={() => dismissRef.current()}>
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Animated.View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(28,27,46,0.48)',
            opacity: backdrop,
          }}>
          <Pressable style={{ flex: 1 }} onPress={() => dismissRef.current()} />
        </Animated.View>

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
          style={{ width: '100%' }}>
          <Animated.View
            style={{
              maxHeight: SCREEN_HEIGHT * 0.9,
              borderTopLeftRadius: 28,
              borderTopRightRadius: 28,
              backgroundColor: colors.bg,
              paddingHorizontal: 20,
              paddingTop: 8,
              paddingBottom: Math.max(insets.bottom, 18),
              transform: [{ translateY }],
              elevation: 28,
            }}>
            <View {...panResponder.panHandlers} style={{ paddingTop: 6, paddingBottom: 10 }}>
              <View
                style={{
                  alignSelf: 'center',
                  width: 44,
                  height: 5,
                  borderRadius: 999,
                  backgroundColor: colors.line,
                }}
              />
            </View>

            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 12,
              }}>
              <Text
                style={{
                  flex: 1,
                  fontFamily: 'DMSans_700Bold',
                  fontSize: 22,
                  color: colors.ink,
                  paddingRight: 8,
                }}>
                {title}
              </Text>
              <Pressable
                onPress={() => dismissRef.current()}
                hitSlop={8}
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 20,
                  backgroundColor: colors.white,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                <Ionicons name="close" size={18} color={colors.ink} />
              </Pressable>
            </View>

            <ScrollView
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              showsVerticalScrollIndicator={false}
              bounces={false}
              contentContainerStyle={{ paddingBottom: 8 }}>
              {children}
              <Button title={submitLabel} onPress={onSubmit} loading={loading} style={{ marginTop: 8 }} />
            </ScrollView>
          </Animated.View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}
