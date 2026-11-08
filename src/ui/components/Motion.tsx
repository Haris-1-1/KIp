import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { PropsWithChildren } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform } from 'react-native';
import type { ViewProps } from 'react-native';

const ReducedMotion = createContext(true);
const MotionAncestor = createContext(false);
export const nativeMotionDriver = Platform.OS !== 'web';

/** Default to still content until the user's system preference is known. */
export function MotionProvider({ children }: PropsWithChildren) {
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    let active = true;
    let changed = false;
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', (value) => {
      changed = true;
      if (active) setReduced(value);
    });
    void AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (active && !changed) setReduced(value);
    }).catch(() => { /* Keep the accessible, motion-free default. */ });
    return () => { active = false; subscription?.remove(); };
  }, []);
  return <ReducedMotion.Provider value={reduced}>{children}</ReducedMotion.Provider>;
}

export function useReducedMotion() { return useContext(ReducedMotion); }

/** Crossfade the selected navigation surface without delaying navigation. */
export function ActiveHighlight({ active, style }: { active: boolean; style: ViewProps['style'] }) {
  const reduced = useReducedMotion();
  const opacity = useRef(new Animated.Value(active ? 1 : 0)).current;
  useEffect(() => {
    opacity.stopAnimation();
    if (reduced) { opacity.setValue(active ? 1 : 0); return; }
    const transition = Animated.timing(opacity, {
      toValue: active ? 1 : 0, duration: 200, useNativeDriver: nativeMotionDriver, isInteraction: false,
    });
    transition.start();
    return () => transition.stop();
  }, [active, opacity, reduced]);
  return <Animated.View pointerEvents="none" accessible={false}
    style={[style, { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, borderRadius: 12, opacity }]} />;
}

/** Shared, restrained press feedback for buttons and fully tappable surfaces. */
export function usePressFeedback(disabled = false) {
  const reduced = useReducedMotion();
  const scale = useRef(new Animated.Value(1)).current;
  const resetPress = useCallback(() => {
    scale.stopAnimation();
    scale.setValue(1);
  }, [scale]);
  const animatePress = useCallback((pressed: boolean) => {
    scale.stopAnimation();
    if (reduced || disabled) {
      scale.setValue(1);
      return;
    }
    Animated.timing(scale, {
      toValue: pressed ? 0.985 : 1,
      duration: pressed ? 150 : 180,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: nativeMotionDriver,
      isInteraction: false,
    }).start();
  }, [disabled, reduced, scale]);
  const onPressIn = useCallback(() => animatePress(true), [animatePress]);
  const onPressOut = useCallback(() => animatePress(false), [animatePress]);
  useEffect(() => {
    resetPress();
    return resetPress;
  }, [disabled, reduced, resetPress]);
  return { scale, onPressIn, onPressOut, resetPress };
}

/** One short entrance; ticking clocks and ordinary renders never restart it. */
export function MotionView({ children, style, resetKey, animateNested = false, ...props }: PropsWithChildren<ViewProps & {
  resetKey?: string;
  animateNested?: boolean;
}>) {
  const reduced = useReducedMotion();
  const insideMotion = useContext(MotionAncestor);
  const progress = useRef(new Animated.Value(1)).current;
  const shouldAnimate = !reduced && (!insideMotion || animateNested || resetKey !== undefined);
  useEffect(() => {
    progress.stopAnimation();
    if (!shouldAnimate) { progress.setValue(1); return; }
    progress.setValue(0);
    const entrance = Animated.timing(progress, {
      toValue: 1, duration: 200, easing: Easing.out(Easing.cubic),
      useNativeDriver: nativeMotionDriver, isInteraction: false,
    });
    entrance.start();
    return () => entrance.stop();
  }, [progress, resetKey, shouldAnimate]);
  return <Animated.View {...props} style={[style, {
    opacity: progress.interpolate({ inputRange: [0, 1], outputRange: [0.88, 1] }),
    transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [4, 0] }) }],
  }]}><MotionAncestor.Provider value>{children}</MotionAncestor.Provider></Animated.View>;
}
