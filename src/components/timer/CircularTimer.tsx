import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const SIZE = 220;
const STROKE = 14;
const RADIUS = (SIZE - STROKE) / 2;

interface CircularTimerProps {
  /** 0 ~ 1 (countdown: 1 = full, 0 = empty) */
  progress: number;
  /** 표시할 시간 문자열 (예: "25:00") */
  timeLabel: string;
  /** 보조 문구 (idle일 때만, 예: "시간을 선택하고 시작하세요") */
  hint?: string;
  /** 진행 링 색상 */
  progressColor?: string;
  /** 트랙 색상 */
  trackColor?: string;
}

const CircularTimer: React.FC<CircularTimerProps> = ({
  progress,
  timeLabel,
  hint,
  progressColor = '#A89BFF',
  trackColor = '#E8E4F0',
}) => {
  // progress: 1 = 아직 안 지남, 0 = 다 지남 (remaining / total). 12시 방향부터 시계방향.
  const clamped = Math.max(0, Math.min(1, progress));
  const startOffset = -90;
  const leftRotation = startOffset + (clamped >= 0.5 ? 180 : clamped * 360);
  const rightRotation = startOffset + (clamped > 0.5 ? (clamped - 0.5) * 360 : 0);

  return (
    <View style={styles.container}>
      {/* 트랙: 전체 원 */}
      <View
        style={[
          styles.track,
          {
            width: SIZE,
            height: SIZE,
            borderRadius: SIZE / 2,
            borderWidth: STROKE,
            borderColor: trackColor,
          },
        ]}
      />
      {/* 왼쪽 절반 진행 (0% ~ 50%) */}
      <View style={[styles.halfClip, styles.halfLeft]} pointerEvents="none">
        <View
          style={[
            styles.halfCircle,
            {
              width: SIZE,
              height: SIZE,
              borderRadius: SIZE / 2,
              borderWidth: STROKE,
              borderColor: progressColor,
              transform: [{ rotate: `${leftRotation}deg` }],
            },
          ]}
        />
      </View>
      {/* 오른쪽 절반 진행 (50% ~ 100%) */}
      <View style={[styles.halfClip, styles.halfRight]} pointerEvents="none">
        <View
          style={[
            styles.halfCircle,
            styles.halfCircleRight,
            {
              width: SIZE,
              height: SIZE,
              borderRadius: SIZE / 2,
              borderWidth: STROKE,
              borderColor: progressColor,
              transform: [{ rotate: `${rightRotation}deg` }],
            },
          ]}
        />
      </View>
      {/* 중앙 시간 & 힌트 */}
      <View style={styles.center} pointerEvents="none">
        <Text style={styles.timeText}>{timeLabel}</Text>
        {hint ? <Text style={styles.hintText}>{hint}</Text> : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: SIZE,
    height: SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  track: {
    position: 'absolute',
  },
  halfClip: {
    position: 'absolute',
    width: SIZE / 2,
    height: SIZE,
    overflow: 'hidden',
  },
  halfLeft: {
    left: 0,
    alignItems: 'flex-start',
  },
  halfRight: {
    right: 0,
    alignItems: 'flex-end',
  },
  halfCircle: {
    width: SIZE,
    height: SIZE,
  },
  halfCircleRight: {
    marginLeft: -SIZE / 2,
  },
  center: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeText: {
    fontSize: 44,
    fontWeight: '700',
    color: '#2C2C2C',
    letterSpacing: -1,
    fontVariant: ['tabular-nums'],
  },
  hintText: {
    fontSize: 13,
    color: '#999',
    marginTop: 8,
    fontWeight: '500',
  },
});

export default CircularTimer;
