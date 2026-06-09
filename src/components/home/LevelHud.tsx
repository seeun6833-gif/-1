import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ImageSourcePropType,
  Animated,
} from 'react-native';
import { useProgressStore } from '../../store/useProgressStore';
import {
  HUD_HEIGHT,
  HUD_SURFACE_STYLE,
  HUD_BORDER_WIDTH,
  HUD_BORDER_COLOR,
} from './hudStyles';

interface LevelHudProps {
  avatarSource?: ImageSourcePropType | null;
  /** @deprecated 위치는 TopHudRow가 담당. 호환용으로만 받고 사용하지 않음 */
  topOffset?: number;
}

/** 레벨 HUD pill. 위치는 부모(TopHudRow)가 담당. */
const LevelHud: React.FC<LevelHudProps> = ({ avatarSource }) => {
  const { level, xp, lastLevelUpAt } = useProgressStore();

  const progressAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const xpToNextLevel = 100;

  // XP 바 애니메이션
  useEffect(() => {
    const progress = xp / xpToNextLevel;
    Animated.timing(progressAnim, {
      toValue: progress,
      duration: 500,
      useNativeDriver: false,
    }).start();
  }, [xp, progressAnim]);

  // 레벨업 시 HUD 살짝 bounce
  const prevLevelUpAtRef = useRef<number | null>(null);
  useEffect(() => {
    if (lastLevelUpAt !== null && lastLevelUpAt !== prevLevelUpAtRef.current) {
      prevLevelUpAtRef.current = lastLevelUpAt;

      Animated.sequence([
        Animated.spring(scaleAnim, {
          toValue: 1.08,
          useNativeDriver: true,
          friction: 5,
          tension: 50,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          useNativeDriver: true,
          friction: 6,
          tension: 60,
        }),
      ]).start();
    }
  }, [lastLevelUpAt, scaleAnim]);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <Animated.View
      style={[
        styles.container,
        { transform: [{ scale: scaleAnim }] },
      ]}
    >
      {/* 왼쪽: 작은 캐릭터 아이콘 / 아바타 */}
      <View style={styles.avatarWrapper}>
        {avatarSource ? (
          <Image
            source={avatarSource}
            style={styles.avatarImage}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.avatarPlaceholder}>
            <Text style={styles.avatarEmoji}>🙂</Text>
          </View>
        )}
      </View>

      {/* 오른쪽: 레벨 + XP 바 */}
      <View style={styles.infoWrapper}>
        <Text style={styles.levelText}>Lv.{level}</Text>
        <View style={styles.xpRow}>
          <View style={styles.xpBarBackground}>
            <Animated.View
              style={[
                styles.xpBarFill,
                {
                  width: progressWidth,
                },
              ]}
            />
          </View>
          <Text style={styles.xpLabel}>
            {xp}/{xpToNextLevel}
          </Text>
        </View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    minHeight: HUD_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18, // 16 + 2
    paddingVertical: 11,   // 10 + 1
    borderRadius: HUD_HEIGHT / 2, // 캡슐형 HUD, 버튼과 통일
    borderWidth: HUD_BORDER_WIDTH,
    borderColor: HUD_BORDER_COLOR,
    ...HUD_SURFACE_STYLE,
  },
  avatarWrapper: {
    width: 32,
    height: 32,
    borderRadius: 16,
    overflow: 'hidden',
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  avatarEmoji: {
    fontSize: 18,
  },
  infoWrapper: {
    justifyContent: 'center',
  },
  levelText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 2,
    letterSpacing: -0.2,
  },
  xpRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  xpBarBackground: {
    width: 96, // 기존보다 약간 더 길게
    height: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    overflow: 'hidden',
    marginRight: 6,
  },
  xpBarFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#A29BFF', // 보라 계열, 눈에 띄지만 과하지 않게
  },
  xpLabel: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.8)',
  },
});

export default LevelHud;

