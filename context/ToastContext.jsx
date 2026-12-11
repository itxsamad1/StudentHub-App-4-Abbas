import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { Animated, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { friendlyMessage } from '../utils/errors';

const ToastContext = createContext(null);

const TONE = {
  success: { bg: '#1F8A5B', text: '#fff' },
  error: { bg: '#E05B5B', text: '#fff' },
  info: { bg: '#1F1E2E', text: '#fff' },
};

export function ToastProvider({ children }) {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState(null);
  const opacity = useRef(new Animated.Value(0)).current;
  const timer = useRef(null);

  const hide = useCallback(() => {
    Animated.timing(opacity, { toValue: 0, duration: 180, useNativeDriver: true }).start(() => {
      setToast(null);
    });
  }, [opacity]);

  const show = useCallback(
    (message, type = 'info') => {
      if (timer.current) clearTimeout(timer.current);
      const text =
        type === 'error'
          ? friendlyMessage(message, 'Something went wrong. Please try again.')
          : typeof message === 'string'
            ? message
            : friendlyMessage(message, 'Something went wrong. Please try again.');
      setToast({ message: text, type });
      Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: true }).start();
      timer.current = setTimeout(hide, 3000);
    },
    [hide, opacity]
  );

  const value = useMemo(() => ({ show }), [show]);
  const tone = TONE[toast?.type] || TONE.info;

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast ? (
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 16,
            right: 16,
            bottom: Math.max(insets.bottom, 12) + 78,
            opacity,
            transform: [
              {
                translateY: opacity.interpolate({
                  inputRange: [0, 1],
                  outputRange: [12, 0],
                }),
              },
            ],
            zIndex: 9999,
          }}>
          <View
            style={{
              backgroundColor: tone.bg,
              borderRadius: 16,
              paddingHorizontal: 16,
              paddingVertical: 14,
              shadowColor: '#000',
              shadowOpacity: 0.18,
              shadowRadius: 12,
              shadowOffset: { width: 0, height: 6 },
              elevation: 8,
            }}>
            <Text style={{ color: tone.text, fontFamily: 'DMSans_500Medium', fontSize: 14 }}>
              {toast.message}
            </Text>
          </View>
        </Animated.View>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
