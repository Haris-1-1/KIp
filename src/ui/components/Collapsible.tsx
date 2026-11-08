import { useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { Animated, Easing, View } from 'react-native';
import { useReducedMotion } from './Motion';

/** Measure natural content so wrapping and system text size determine the height. */
export function Collapsible({ expanded, children }: PropsWithChildren<{ expanded: boolean }>) {
  const reduced = useReducedMotion();
  const [retained, setRetained] = useState(expanded);
  const [height, setHeight] = useState(0);
  const progress = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    progress.stopAnimation();
    if (expanded) setRetained(true);
    if (reduced) {
      progress.setValue(expanded ? height : 0);
      setRetained(expanded);
      return;
    }
    const animation = Animated.timing(progress, {
      toValue: expanded ? height : 0, duration: 200,
      easing: Easing.out(Easing.cubic), useNativeDriver: false, isInteraction: false,
    });
    animation.start(({ finished }) => { if (finished && !expanded) setRetained(false); });
    return () => animation.stop();
  }, [expanded, height, progress, reduced]);
  return <Animated.View style={{ height: progress, overflow: 'hidden' }}
    pointerEvents={expanded ? 'auto' : 'none'} aria-hidden={!expanded}
    accessibilityElementsHidden={!expanded} importantForAccessibility={expanded ? 'auto' : 'no-hide-descendants'}>
    {(expanded || retained) && <View onLayout={(event) => setHeight(event.nativeEvent.layout.height)}
      style={{ position: 'absolute', top: 0, left: 0, right: 0, gap: 10, paddingBottom: 4 }}>
      {children}
    </View>}
  </Animated.View>;
}
