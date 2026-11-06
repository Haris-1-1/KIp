import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { useTheme } from '../theme';
import { nativeMotionDriver, useReducedMotion } from './Motion';

export function DisclosureChevron({ expanded }: { expanded: boolean }) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const progress = useRef(new Animated.Value(expanded ? 1 : 0)).current;
  useEffect(() => {
    progress.stopAnimation();
    if (reduced) {
      progress.setValue(expanded ? 1 : 0);
      return;
    }
    const turn = Animated.timing(progress, {
      toValue: expanded ? 1 : 0,
      duration: 160,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: nativeMotionDriver,
      isInteraction: false,
    });
    turn.start();
    return () => turn.stop();
  }, [expanded, progress, reduced]);
  return <Animated.View accessible={false} importantForAccessibility="no"
    style={[local.frame, { transform: [{ rotate: progress.interpolate({
      inputRange: [0, 1], outputRange: ['0deg', '180deg'],
    }) }] }]}>
    <View style={[local.left, { backgroundColor: colors.muted }]} />
    <View style={[local.right, { backgroundColor: colors.muted }]} />
  </Animated.View>;
}

const local = StyleSheet.create({
  frame: { width: 22, height: 22, alignItems: 'center', justifyContent: 'center' },
  left: { position: 'absolute', width: 8, height: 1.5, borderRadius: 2,
    transform: [{ translateX: -2.7 }, { rotate: '42deg' }] },
  right: { position: 'absolute', width: 8, height: 1.5, borderRadius: 2,
    transform: [{ translateX: 2.7 }, { rotate: '-42deg' }] },
});
