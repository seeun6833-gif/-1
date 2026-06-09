import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Mood, MOOD_INFO } from '../../types/diary';

const FACE_SIZE = 36;
const EYE_SIZE = 5;
const MOUTH_FONT = 14;

/** pastel 배경: hex + alpha */
function pastel(hex: string, alpha: string) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

export interface MoodFaceProps {
  mood: Mood;
  size?: number;
}

/** 감정별 미니멀 커스텀 얼굴. 시스템 이모지 대신 View+Text 조합. */
const MoodFace: React.FC<MoodFaceProps> = ({ mood, size = FACE_SIZE }) => {
  const info = MOOD_INFO[mood];
  const bg = pastel(info.color, '0.28');
  const stroke = pastel(info.color, '0.5');

  const eye = () => {
    switch (mood) {
      case 'tired':
        return (
          <View style={[styles.eyeLine, { backgroundColor: stroke }]} />
        );
      case 'angry':
        return <Text style={styles.eyeText}>ˋ</Text>;
      default:
        return <View style={[styles.eyeDot, { backgroundColor: stroke }]} />;
    }
  };

  const mouth = () => {
    switch (mood) {
      case 'sad':
        return <Text style={styles.mouth}>︵</Text>;
      case 'angry':
        return <Text style={styles.mouth}>−</Text>;
      case 'normal':
        return <Text style={styles.mouth}>−</Text>;
      default:
        return <Text style={styles.mouth}>︶</Text>;
    }
  };

  const extra = () => {
    switch (mood) {
      case 'tired':
        return <Text style={styles.extra}>z</Text>;
      case 'sad':
        return <View style={[styles.tear, { backgroundColor: stroke }]} />;
      case 'anxious':
        return <View style={[styles.sweat, { backgroundColor: stroke }]} />;
      case 'grateful':
        return <Text style={styles.heart}>♡</Text>;
      case 'excited':
        return <Text style={styles.sparkle}>✦</Text>;
      default:
        return null;
    }
  };

  const isAngry = mood === 'angry';

  const eyesWidth = Math.round(size * 0.55);
  const eyesWidthAngry = Math.round(size * 0.5);

  return (
    <View style={[styles.face, { width: size, height: size, borderRadius: size / 2, backgroundColor: bg }]}>
      <View style={styles.faceInner}>
        {/* 눈 */}
        <View style={[styles.eyes, { width: isAngry ? eyesWidthAngry : eyesWidth }]}>
          {isAngry ? (
            <>
              <Text style={styles.eyeText}>ˋ</Text>
              <Text style={styles.eyeText}>ˊ</Text>
            </>
          ) : (
            <>
              {eye()}
              {eye()}
            </>
          )}
        </View>
        {/* 입 */}
        <View style={styles.mouthWrap}>
          {mouth()}
        </View>
      </View>
      {/* 악세서리 */}
      {extra()}
    </View>
  );
};

const styles = StyleSheet.create({
  face: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  faceInner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyes: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 3,
  },
  eyeDot: {
    width: EYE_SIZE,
    height: EYE_SIZE,
    borderRadius: EYE_SIZE / 2,
  },
  eyeLine: {
    width: 10,
    height: 2,
    borderRadius: 1,
  },
  eyeText: {
    fontSize: 12,
    color: 'rgba(0,0,0,0.4)',
  },
  mouthWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  mouth: {
    fontSize: MOUTH_FONT,
    color: 'rgba(0,0,0,0.35)',
    lineHeight: MOUTH_FONT,
  },
  extra: {
    position: 'absolute',
    bottom: 5,
    right: 7,
    fontSize: 9,
    color: 'rgba(0,0,0,0.3)',
  },
  tear: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 4,
    height: 6,
    borderRadius: 2,
  },
  sweat: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 5,
    height: 6,
    borderRadius: 2.5,
  },
  heart: {
    position: 'absolute',
    bottom: 5,
    right: 8,
    fontSize: 9,
    color: 'rgba(0,0,0,0.25)',
  },
  sparkle: {
    position: 'absolute',
    top: 4,
    right: 6,
    fontSize: 8,
    color: 'rgba(0,0,0,0.2)',
  },
});

export default MoodFace;
