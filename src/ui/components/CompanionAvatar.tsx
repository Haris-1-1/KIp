import { StyleSheet, Text, View } from 'react-native';
import type { CompanionAppearance } from '../../features/gamification/companion';
import { COMPANION_ITEMS } from '../../features/gamification/companion';
import { createThemedStyles, useTheme } from '../theme';

interface Props {
  appearance: CompanionAppearance;
  size?: number;
  preview?: boolean;
  bare?: boolean;
}

const DEFAULT_PALETTE = { body: '#B9D99E', shade: '#739C76', highlight: '#E7F3D7', ink: '#173126' };
const PALETTES: Record<string, { body: string; shade: string; highlight: string; ink: string }> = {
  sage: DEFAULT_PALETTE,
  sky: { body: '#9FD7E5', shade: '#5895AF', highlight: '#E2F6F8', ink: '#16303A' },
  sunset: { body: '#F2AF85', shade: '#BF6C65', highlight: '#FFE2C7', ink: '#44251F' },
  lilac: { body: '#C9B3E8', shade: '#8A72AF', highlight: '#F0E6FF', ink: '#302543' },
  gold: { body: '#E6C66E', shade: '#AA7A35', highlight: '#FFF1B8', ink: '#3C2C13' },
};

export function CompanionAvatar({ appearance, size = 184, preview = false, bare = false }: Props) {
  const { colors, styles } = useTheme();
  const avatarStyles = useAvatarStyles();
  const palette = PALETTES[appearance.color] ?? DEFAULT_PALETTE;
  const unit = size / 184;
  const bodyWidth = appearance.body === 'cloud' ? 112 : appearance.body === 'pebble' ? 91 : 99;
  const bodyHeight = appearance.body === 'cloud' ? 82 : appearance.body === 'pebble' ? 111 : 104;
  const bodyRadius = appearance.body === 'pebble' ? 48 : 39;
  const itemName = (slot: string, id: string) => COMPANION_ITEMS.find((item) => item.slot === slot && item.id === id)?.name ?? id;
  const label = `${appearance.name}, dein Lernbegleiter${preview ? ', Vorschau' : ''}. Form ${itemName('body', appearance.body)}, Farbe ${itemName('color', appearance.color)}, Extra ${itemName('accessory', appearance.accessory)}, Welt ${itemName('scene', appearance.scene)}.`;

  return <View accessible accessibilityRole="image" accessibilityLabel={label} style={[avatarStyles.frame, { width: size, height: size }]}>
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
      style={[avatarStyles.canvas, bare && avatarStyles.canvasBare, { width: 184, height: 184, transform: [{ scale: unit }] }]}>
      {!bare && <Scene id={appearance.scene} />}
      <View style={[avatarStyles.shadow, bare && avatarStyles.shadowBare]} />
      <View style={[avatarStyles.arm, avatarStyles.armLeft, { backgroundColor: palette.shade }]} />
      <View style={[avatarStyles.arm, avatarStyles.armRight, { backgroundColor: palette.shade }]} />
      <View style={[avatarStyles.foot, avatarStyles.footLeft, { backgroundColor: palette.shade }]} />
      <View style={[avatarStyles.foot, avatarStyles.footRight, { backgroundColor: palette.shade }]} />
      {appearance.body === 'sprout' && <View style={avatarStyles.sproutWrap}>
        <View style={[avatarStyles.sproutLeaf, avatarStyles.sproutLeafLeft, { backgroundColor: palette.shade }]} />
        <View style={[avatarStyles.sproutLeaf, avatarStyles.sproutLeafRight, { backgroundColor: palette.highlight }]} />
      </View>}
      {appearance.body === 'cloud' && <>
        <View style={[avatarStyles.cloudPuff, avatarStyles.cloudPuffLeft, { backgroundColor: palette.body }]} />
        <View style={[avatarStyles.cloudPuff, avatarStyles.cloudPuffRight, { backgroundColor: palette.body }]} />
      </>}
      <View style={[avatarStyles.body, {
        width: bodyWidth, height: bodyHeight, borderRadius: bodyRadius,
        backgroundColor: palette.body, borderColor: palette.highlight,
      }]}> 
        <View style={[avatarStyles.cheek, avatarStyles.cheekLeft]} />
        <View style={[avatarStyles.cheek, avatarStyles.cheekRight]} />
        <View style={avatarStyles.face}>
          <View style={[avatarStyles.eye, { backgroundColor: palette.ink }]}><View style={avatarStyles.eyeGlint} /></View>
          <View style={[avatarStyles.eye, { backgroundColor: palette.ink }]}><View style={avatarStyles.eyeGlint} /></View>
        </View>
        <View style={[avatarStyles.smile, { borderColor: palette.ink }]} />
        <View style={[avatarStyles.bellyGlow, { backgroundColor: palette.highlight }]} />
      </View>
      <Accessory id={appearance.accessory} palette={palette} />
      {preview && <View style={avatarStyles.previewPill}><Text style={avatarStyles.previewText}>VORSCHAU</Text></View>}
    </View>
  </View>;
}

function Scene({ id }: { id: string }) {
  const { colors, styles } = useTheme();
  const avatarStyles = useAvatarStyles();
  const background = id === 'dusk' ? '#352C50' : id === 'mountains' ? '#163B38' : id === 'cosmos' ? '#171C43' : '#183D2C';
  return <View style={[avatarStyles.scene, { backgroundColor: background }]}> 
    {id === 'garden' && <>
      <View style={[avatarStyles.sun, { backgroundColor: '#F4D487' }]} />
      <View style={[avatarStyles.hill, { backgroundColor: '#326246' }]} />
      <View style={[avatarStyles.flower, { left: 23 }]}><Text style={avatarStyles.flowerText}>✦</Text></View>
      <View style={[avatarStyles.flower, { right: 21, bottom: 35 }]}><Text style={avatarStyles.flowerText}>•</Text></View>
    </>}
    {id === 'dusk' && <>
      <View style={avatarStyles.moon} />
      <View style={[avatarStyles.hill, { backgroundColor: '#243A43' }]} />
      <Text style={[avatarStyles.star, { left: 25, top: 30 }]}>✦</Text><Text style={[avatarStyles.star, { right: 24, top: 53 }]}>·</Text>
    </>}
    {id === 'mountains' && <>
      <View style={avatarStyles.mountainBack} /><View style={avatarStyles.mountainFront} />
      <View style={[avatarStyles.sun, { backgroundColor: '#EFCF8E', left: 28, top: 29 }]} />
    </>}
    {id === 'cosmos' && <>
      <View style={avatarStyles.planet}><View style={avatarStyles.planetRing} /></View>
      <Text style={[avatarStyles.star, { left: 29, top: 34 }]}>✦</Text><Text style={[avatarStyles.star, { right: 28, top: 34 }]}>·</Text>
      <Text style={[avatarStyles.star, { right: 18, top: 85 }]}>✦</Text>
    </>}
  </View>;
}

function Accessory({ id, palette }: { id: string; palette: { shade: string; highlight: string; ink: string } }) {
  const { colors, styles } = useTheme();
  const avatarStyles = useAvatarStyles();
  if (id === 'scarf') return <View style={avatarStyles.scarf}><View style={avatarStyles.scarfTail} /></View>;
  if (id === 'headphones') return <>
    <View style={avatarStyles.headphoneBand} /><View style={[avatarStyles.headphoneCup, { left: 34 }]} />
    <View style={[avatarStyles.headphoneCup, { right: 34 }]} />
  </>;
  if (id === 'cap') return <><View style={[avatarStyles.cap, { backgroundColor: '#E6C66E' }]} /><View style={avatarStyles.capBrim} /></>;
  if (id === 'satchel') return <><View style={avatarStyles.satchelStrap} /><View style={avatarStyles.satchelBag} /></>;
  if (id === 'star-pin') return <Text style={[avatarStyles.pin, { color: palette.highlight, textShadowColor: palette.ink }]}>✦</Text>;
  return null;
}

const useAvatarStyles = createThemedStyles((colors) => StyleSheet.create({
  frame: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  canvas: { alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 22 },
  canvasBare: { paddingBottom: 12 },
  scene: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, borderRadius: 40, overflow: 'hidden', borderWidth: 1, borderColor: colors.heroBorder },
  shadow: { position: 'absolute', bottom: 20, width: 91, height: 17, borderRadius: 999, backgroundColor: colors.shadow },
  shadowBare: { bottom: 10, opacity: 0.25 },
  body: { zIndex: 4, borderWidth: 2, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 7 }, shadowOpacity: 0.25, shadowRadius: 10, elevation: 5 },
  face: { flexDirection: 'row', gap: 21, marginTop: -9 },
  eye: { width: 13, height: 19, borderRadius: 9, alignItems: 'flex-start', padding: 3 },
  eyeGlint: { width: 4, height: 5, borderRadius: 3, backgroundColor: '#FFFFFF' },
  smile: { width: 20, height: 11, borderBottomWidth: 2.5, borderRadius: 10, marginTop: 3 },
  cheek: { position: 'absolute', top: 56, width: 13, height: 7, borderRadius: 7, backgroundColor: '#E9868766' },
  cheekLeft: { left: 12 }, cheekRight: { right: 12 },
  bellyGlow: { position: 'absolute', bottom: 10, width: 38, height: 10, borderRadius: 8, opacity: 0.28 },
  arm: { position: 'absolute', zIndex: 3, bottom: 55, width: 18, height: 48, borderRadius: 14 },
  armLeft: { left: 30, transform: [{ rotate: '25deg' }] }, armRight: { right: 30, transform: [{ rotate: '-25deg' }] },
  foot: { position: 'absolute', zIndex: 5, bottom: 15, width: 34, height: 15, borderRadius: 12 },
  footLeft: { left: 51, transform: [{ rotate: '-5deg' }] }, footRight: { right: 51, transform: [{ rotate: '5deg' }] },
  sproutWrap: { position: 'absolute', zIndex: 5, top: 20, width: 64, height: 35 },
  sproutLeaf: { position: 'absolute', width: 34, height: 20, borderRadius: 20 },
  sproutLeafLeft: { left: 3, top: 6, transform: [{ rotate: '28deg' }] }, sproutLeafRight: { right: 2, transform: [{ rotate: '-28deg' }] },
  cloudPuff: { position: 'absolute', zIndex: 3, bottom: 75, width: 58, height: 58, borderRadius: 30 },
  cloudPuffLeft: { left: 27 }, cloudPuffRight: { right: 27 },
  scarf: { position: 'absolute', zIndex: 6, bottom: 40, width: 102, height: 18, borderRadius: 12, backgroundColor: '#D46960', borderWidth: 1, borderColor: '#F2A08C' },
  scarfTail: { position: 'absolute', right: 9, top: 11, width: 17, height: 35, borderRadius: 7, backgroundColor: '#C45652', transform: [{ rotate: '-8deg' }] },
  headphoneBand: { position: 'absolute', zIndex: 6, bottom: 85, width: 111, height: 74, borderRadius: 55, borderWidth: 7, borderBottomWidth: 0, borderColor: '#26363C' },
  headphoneCup: { position: 'absolute', zIndex: 7, bottom: 81, width: 17, height: 31, borderRadius: 9, backgroundColor: '#E6C66E', borderWidth: 3, borderColor: '#26363C' },
  cap: { position: 'absolute', zIndex: 7, top: 39, width: 82, height: 31, borderTopLeftRadius: 40, borderTopRightRadius: 40, borderBottomLeftRadius: 10, borderBottomRightRadius: 10 },
  capBrim: { position: 'absolute', zIndex: 8, top: 64, right: 37, width: 51, height: 9, borderRadius: 8, backgroundColor: '#A97836', transform: [{ rotate: '4deg' }] },
  satchelStrap: { position: 'absolute', zIndex: 6, bottom: 57, width: 79, height: 87, borderRadius: 40, borderWidth: 4, borderLeftColor: 'transparent', borderTopColor: '#8C603D', borderRightColor: '#8C603D', borderBottomColor: 'transparent', transform: [{ rotate: '-24deg' }] },
  satchelBag: { position: 'absolute', zIndex: 7, bottom: 39, right: 29, width: 36, height: 27, borderRadius: 8, backgroundColor: '#9A6841', borderWidth: 2, borderColor: '#D19B61' },
  pin: { position: 'absolute', zIndex: 7, bottom: 62, right: 48, fontSize: 23, fontWeight: '900', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 1 },
  previewPill: { position: 'absolute', zIndex: 10, top: 10, right: 10, backgroundColor: colors.backgroundElevated, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 4 },
  previewText: { color: colors.accentStrong, fontSize: 8, lineHeight: 11, fontWeight: '800', letterSpacing: 1 },
  sun: { position: 'absolute', width: 36, height: 36, borderRadius: 20, right: 23, top: 25, opacity: 0.92 },
  hill: { position: 'absolute', width: 230, height: 95, borderRadius: 110, left: -25, bottom: -40 },
  flower: { position: 'absolute', bottom: 49 }, flowerText: { color: '#E8D690', fontSize: 15 },
  moon: { position: 'absolute', right: 25, top: 24, width: 38, height: 38, borderRadius: 20, backgroundColor: '#F6E7B7', borderLeftWidth: 11, borderLeftColor: '#352C50' },
  star: { position: 'absolute', color: '#F7EAC0', fontSize: 15 },
  mountainBack: { position: 'absolute', bottom: 14, left: -6, width: 115, height: 115, backgroundColor: '#2C6256', transform: [{ rotate: '45deg' }] },
  mountainFront: { position: 'absolute', bottom: -5, right: -15, width: 125, height: 125, backgroundColor: '#254D43', transform: [{ rotate: '45deg' }] },
  planet: { position: 'absolute', right: 23, top: 28, width: 36, height: 36, borderRadius: 20, backgroundColor: '#D89B72' },
  planetRing: { position: 'absolute', left: -10, top: 14, width: 57, height: 9, borderRadius: 10, borderWidth: 2, borderColor: '#E6C66E', transform: [{ rotate: '-16deg' }] },
}));
