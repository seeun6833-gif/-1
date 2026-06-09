import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { useProgressStore } from '../store/useProgressStore';

const XPBar: React.FC = () => {
  const { level, xp } = useProgressStore();
  const progressAnim = useRef(new Animated.Value(0)).current;
  const xpToNextLevel = 100; // 100xp당 레벨업

  useEffect(() => {
    const progress = xp / xpToNextLevel;
    Animated.timing(progressAnim, {
      toValue: progress,
      duration: 500,
      useNativeDriver: false,
    }).start();
  }, [xp]);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.container}>
      <View style={styles.levelContainer}>
        <Text style={styles.levelText}>Lv.{level}</Text>
        <Text style={styles.xpText}>
          {xp} / {xpToNextLevel} XP
        </Text>
      </View>
      <View style={styles.barContainer}>
        <Animated.View
          style={[
            styles.progressBar,
            {
              width: progressWidth,
            },
          ]}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: 24,
    marginTop: 20,
  },
  levelContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  levelText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  xpText: {
    fontSize: 14,
    color: '#666',
  },
  barContainer: {
    height: 12,
    backgroundColor: '#E5E5E5',
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#6C63FF',
    borderRadius: 6,
  },
});

export default XPBar;
