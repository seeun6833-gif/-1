import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Image,
  TouchableOpacity,
  Animated,
  StyleSheet,
  ImageSourcePropType,
  Text,
} from 'react-native';
import { useProgressStore } from '../store/useProgressStore';

interface CharacterProps {
  imageSource?: ImageSourcePropType | null;
  onPress: () => void;
}

const Character: React.FC<CharacterProps> = ({ imageSource, onPress }) => {
  const lastXpGainAt = useProgressStore((state) => state.lastXpGainAt);
  const lastXpAmount = useProgressStore((state) => state.lastXpAmount);
  const lastLevelUpAt = useProgressStore((state) => state.lastLevelUpAt);

  // 애니메이션 refs
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const bounceAnim = useRef(new Animated.Value(0)).current;
  
  // XP 획득 애니메이션
  const xpTextOpacity = useRef(new Animated.Value(0)).current;
  const xpTextTranslateY = useRef(new Animated.Value(0)).current;
  const [xpTextVisible, setXpTextVisible] = useState(false);
  const [currentXpAmount, setCurrentXpAmount] = useState(0);
  
  // 레벨업 애니메이션
  const levelUpOpacity = useRef(new Animated.Value(0)).current;
  const levelUpTranslateY = useRef(new Animated.Value(0)).current;
  const [levelUpTextVisible, setLevelUpTextVisible] = useState(false);

  // 이전 값 추적용 refs (연속 트리거 방지)
  const prevXpGainAtRef = useRef<number | null>(null);
  const prevLevelUpAtRef = useRef<number | null>(null);
  const animationQueueRef = useRef<boolean>(false);

  // XP 획득 감지 및 애니메이션 트리거
  useEffect(() => {
    if (
      lastXpGainAt !== null &&
      lastXpGainAt !== prevXpGainAtRef.current
    ) {
      prevXpGainAtRef.current = lastXpGainAt;
      setCurrentXpAmount(lastXpAmount);
      
      // 이미 애니메이션이 진행 중이면 잠시 대기 후 실행
      if (animationQueueRef.current) {
        setTimeout(() => {
          triggerXpGainAnimation();
        }, 100);
      } else {
        triggerXpGainAnimation();
      }
    }
  }, [lastXpGainAt, lastXpAmount]);

  // 레벨업 감지 및 애니메이션 트리거
  useEffect(() => {
    if (
      lastLevelUpAt !== null &&
      lastLevelUpAt !== prevLevelUpAtRef.current
    ) {
      prevLevelUpAtRef.current = lastLevelUpAt;
      
      // 이미 애니메이션이 진행 중이면 잠시 대기 후 실행
      if (animationQueueRef.current) {
        setTimeout(() => {
          triggerLevelUpAnimation();
        }, 100);
      } else {
        triggerLevelUpAnimation();
      }
    }
  }, [lastLevelUpAt]);

  // XP 획득 애니메이션 (미니멀하고 부드러운 bounce)
  const triggerXpGainAnimation = () => {
    if (animationQueueRef.current) return;
    animationQueueRef.current = true;

    setXpTextVisible(true);
    xpTextOpacity.setValue(0);
    xpTextTranslateY.setValue(0);

    // 캐릭터 bounce 애니메이션 (1.0 → 1.06 → 1.0)
    Animated.sequence([
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1.06,
          useNativeDriver: true,
          friction: 5,
          tension: 60,
        }),
        Animated.spring(bounceAnim, {
          toValue: -8,
          useNativeDriver: true,
          friction: 5,
          tension: 60,
        }),
      ]),
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          useNativeDriver: true,
          friction: 6,
          tension: 70,
        }),
        Animated.spring(bounceAnim, {
          toValue: 0,
          useNativeDriver: true,
          friction: 6,
          tension: 70,
        }),
      ]),
    ]).start();

    // XP 텍스트 애니메이션 (위로 올라가며 사라짐)
    Animated.parallel([
      Animated.sequence([
        Animated.timing(xpTextOpacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.delay(400),
        Animated.timing(xpTextOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]),
      Animated.sequence([
        Animated.timing(xpTextTranslateY, {
          toValue: -30,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
    ]).start(() => {
      setXpTextVisible(false);
      xpTextTranslateY.setValue(0);
      animationQueueRef.current = false;
    });
  };

  // 레벨업 애니메이션 (조금 더 큰 bounce)
  const triggerLevelUpAnimation = () => {
    if (animationQueueRef.current) return;
    animationQueueRef.current = true;

    setLevelUpTextVisible(true);
    levelUpOpacity.setValue(0);
    levelUpTranslateY.setValue(0);

    // 캐릭터 bounce 애니메이션 (1.0 → 1.12 → 1.0)
    Animated.sequence([
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1.12,
          useNativeDriver: true,
          friction: 4,
          tension: 40,
        }),
        Animated.spring(bounceAnim, {
          toValue: -16,
          useNativeDriver: true,
          friction: 4,
          tension: 40,
        }),
      ]),
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          useNativeDriver: true,
          friction: 5,
          tension: 50,
        }),
        Animated.spring(bounceAnim, {
          toValue: 0,
          useNativeDriver: true,
          friction: 5,
          tension: 50,
        }),
      ]),
    ]).start();

    // 레벨업 텍스트 애니메이션
    Animated.parallel([
      Animated.sequence([
        Animated.timing(levelUpOpacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.delay(600),
        Animated.timing(levelUpOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]),
      Animated.sequence([
        Animated.timing(levelUpTranslateY, {
          toValue: -35,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]),
    ]).start(() => {
      setLevelUpTextVisible(false);
      levelUpTranslateY.setValue(0);
      animationQueueRef.current = false;
    });
  };

  // 터치 애니메이션: scale + bounce
  const handlePressIn = () => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 0.95,
        useNativeDriver: true,
        friction: 3,
        tension: 40,
      }),
      Animated.spring(bounceAnim, {
        toValue: -10,
        useNativeDriver: true,
        friction: 3,
        tension: 40,
      }),
    ]).start();
  };

  const handlePressOut = () => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        friction: 3,
        tension: 40,
      }),
      Animated.spring(bounceAnim, {
        toValue: 0,
        useNativeDriver: true,
        friction: 4,
        tension: 50,
      }),
    ]).start(() => {
      // 애니메이션 완료 후 화면 이동
      onPress();
    });
  };

  return (
    <TouchableOpacity
      activeOpacity={1}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={styles.container}
    >
      <Animated.View
        style={[
          styles.characterWrapper,
          {
            transform: [
              { scale: scaleAnim },
              { translateY: bounceAnim },
            ],
          },
        ]}
      >
        {imageSource ? (
          <Image
            source={imageSource}
            style={styles.characterImage}
            resizeMode="contain"
          />
        ) : (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderEmoji}>🎭</Text>
            <Text style={styles.placeholderText}>캐릭터 이미지를 추가하세요</Text>
            <Text style={styles.placeholderHint}>
              assets/images/character.png
            </Text>
          </View>
        )}
        
        {/* 캐릭터 아래 부드러운 바닥 그림자 */}
        <Animated.View
          style={[
            styles.shadow,
            {
              transform: [
                { translateY: bounceAnim.interpolate({
                  inputRange: [-16, 0],
                  outputRange: [-2, 0], // 캐릭터 앞쪽에 위치 (약간 위)
                })},
              ],
            },
          ]}
        />

        {/* XP 획득 텍스트 */}
        {xpTextVisible && (
          <Animated.View
            style={[
              styles.xpTextContainer,
              {
                opacity: xpTextOpacity,
                transform: [{ translateY: xpTextTranslateY }],
              },
            ]}
            pointerEvents="none"
          >
            <Text style={styles.xpText}>+{currentXpAmount} XP</Text>
          </Animated.View>
        )}

        {/* 레벨업 텍스트 */}
        {levelUpTextVisible && (
          <Animated.View
            style={[
              styles.levelUpContainer,
              {
                opacity: levelUpOpacity,
                transform: [{ translateY: levelUpTranslateY }],
              },
            ]}
            pointerEvents="none"
          >
            <Text style={styles.levelUpText}>레벨업! ✨</Text>
          </Animated.View>
        )}
      </Animated.View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  characterWrapper: {
    width: 280,
    height: 280,
    position: 'relative',
  },
  characterImage: {
    width: '100%',
    height: '100%',
    zIndex: 1,
  },
  shadow: {
    position: 'absolute',
    bottom: -8, // 캐릭터 발 아래 (약간 앞쪽)
    left: '50%',
    marginLeft: -70, // 약간 더 넓게
    width: 140, // 납작한 타원형 (가로로 더 넓게)
    height: 16, // 납작하게 (세로로 더 낮게)
    borderRadius: 70, // 완전한 타원형
    backgroundColor: 'rgba(0, 0, 0, 0.15)', // rgba(0,0,0,0.12~0.18) 범위
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25, // blur 효과를 위한 그림자
    shadowRadius: 12, // blur 효과 강화
    elevation: 4,
  },
  placeholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#E8E8E8',
    borderRadius: 100,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderStyle: 'dashed',
    borderColor: '#CCCCCC',
  },
  placeholderEmoji: {
    fontSize: 64,
    marginBottom: 8,
  },
  placeholderText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
    marginBottom: 4,
  },
  placeholderHint: {
    fontSize: 11,
    color: '#999',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  xpTextContainer: {
    position: 'absolute',
    top: -25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  xpText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6C63FF',
    letterSpacing: -0.2,
  },
  levelUpContainer: {
    position: 'absolute',
    top: -45,
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelUpText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFD700',
    letterSpacing: -0.3,
  },
});

export default Character;
