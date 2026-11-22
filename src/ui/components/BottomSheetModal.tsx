import { useEffect, useRef, type PropsWithChildren } from 'react';
import {
  AccessibilityInfo,
  findNodeHandle,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { HostInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createThemedStyles, tokens, useTheme } from '../theme';

export function BottomSheetModal({ visible, title, subtitle, onClose, children }:
PropsWithChildren<{ visible: boolean; title: string; subtitle?: string; onClose: () => void }>) {
  const { styles } = useTheme();
  const local = useBottomSheetStyles();
  const { bottom } = useSafeAreaInsets();
  const closeControl = useRef<HostInstance>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const wasVisible = useRef(false);

  useEffect(() => {
    if (visible && !wasVisible.current) {
      wasVisible.current = true;
      if (Platform.OS === 'web' && typeof document !== 'undefined'
        && document.activeElement instanceof HTMLElement) {
        returnFocus.current = document.activeElement;
      }
      const timer = setTimeout(() => {
        if (Platform.OS === 'web') {
          (closeControl.current as unknown as { focus?: () => void } | null)?.focus?.();
          return;
        }
        const node = findNodeHandle(closeControl.current);
        if (typeof node === 'number') AccessibilityInfo.setAccessibilityFocus(node);
      }, 50);
      return () => clearTimeout(timer);
    }
    if (!visible && wasVisible.current) {
      wasVisible.current = false;
      if (Platform.OS === 'web') {
        const target = returnFocus.current;
        returnFocus.current = null;
        const timer = setTimeout(() => target?.focus(), 0);
        return () => clearTimeout(timer);
      }
    }
  }, [visible]);

  return <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
    <View style={local.layer}>
      <Pressable accessible={false} onPress={onClose} style={local.backdrop} />
      <View accessibilityRole="dialog" accessibilityLabel={title} accessibilityViewIsModal
        onKeyDown={(event) => {
          if (Platform.OS === 'web' && event.nativeEvent.key === 'Escape') {
            event.preventDefault();
            onClose();
          }
        }}
        style={[local.sheet, { paddingBottom: Math.max(26, bottom + 16) }]}>
        <View accessible={false} style={local.handle} />
        <View style={local.heading}>
          <View style={local.headingCopy}>
            <Text accessibilityRole="header" style={local.title}>{title}</Text>
            {subtitle ? <Text style={styles.muted}>{subtitle}</Text> : null}
          </View>
          <Pressable ref={closeControl} accessibilityRole="button" accessibilityLabel="Dialog schliessen" hitSlop={8}
            onPress={onClose} style={({ pressed }) => [local.close, pressed && local.pressed]}>
            <Text accessible={false} style={local.closeText}>×</Text>
          </Pressable>
        </View>
        <ScrollView style={local.body} contentContainerStyle={local.bodyContent}
          keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator>
          {children}
        </ScrollView>
      </View>
    </View>
  </Modal>;
}

const useBottomSheetStyles = createThemedStyles((colors) => StyleSheet.create({
  layer: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'transparent' },
  backdrop: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: '#07120E80' },
  sheet: { width: '100%', maxWidth: tokens.layout.maxWidth, maxHeight: '88%', alignSelf: 'center',
    gap: 14, borderTopLeftRadius: 26, borderTopRightRadius: 26, backgroundColor: colors.background,
    paddingHorizontal: 18, paddingTop: 11, paddingBottom: 26,
    shadowColor: colors.shadow, shadowOffset: { width: 0, height: -8 }, shadowOpacity: 0.14,
    shadowRadius: 24, elevation: 12 },
  handle: { width: 42, height: 4, alignSelf: 'center', borderRadius: 2, backgroundColor: colors.border },
  heading: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  headingCopy: { flex: 1, minWidth: 0, gap: 2 },
  body: { flexShrink: 1, minHeight: 0 },
  bodyContent: { gap: 14, paddingBottom: 2 },
  title: { ...tokens.typography.display, color: colors.text, fontSize: 26, lineHeight: 31, letterSpacing: -0.5 },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22 },
  closeText: { color: colors.text, fontSize: 34, lineHeight: 36, fontWeight: '300' },
  pressed: { opacity: 0.58 },
}));
