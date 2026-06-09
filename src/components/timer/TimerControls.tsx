import React from 'react';
import { View, Pressable, Text, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { TimerStatus } from '../../types/timer';

const PRIMARY_RADIUS = 26;
const PRIMARY_HEIGHT = 58;
const PRIMARY_PADDING_H = 30;
const ICON_TEXT_GAP = 9;

interface TimerControlsProps {
  status: TimerStatus;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
}

const TimerControls: React.FC<TimerControlsProps> = ({
  status,
  onStart,
  onPause,
  onResume,
  onStop,
}) => {
  const renderPrimaryButton = () => {
    if (status === 'idle') {
      return (
        <Pressable
          style={({ pressed }) => [
            styles.primaryButton,
            styles.startButton,
            pressed && styles.primaryButtonPressed,
          ]}
          onPress={onStart}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          <Feather name="play" size={24} color="#FFFFFF" />
          <Text style={styles.primaryButtonText}>시작</Text>
        </Pressable>
      );
    } else if (status === 'running') {
      return (
        <Pressable
          style={({ pressed }) => [
            styles.primaryButton,
            styles.pauseButton,
            pressed && styles.primaryButtonPressed,
          ]}
          onPress={onPause}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          <Feather name="pause" size={24} color="#FFFFFF" />
          <Text style={styles.primaryButtonText}>일시정지</Text>
        </Pressable>
      );
    } else {
      return (
        <Pressable
          style={({ pressed }) => [
            styles.primaryButton,
            styles.resumeButton,
            pressed && styles.primaryButtonPressed,
          ]}
          onPress={onResume}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          <Feather name="play" size={24} color="#FFFFFF" />
          <Text style={styles.primaryButtonText}>재개</Text>
        </Pressable>
      );
    }
  };

  return (
    <View style={styles.container}>
      {renderPrimaryButton()}
      {status !== 'idle' && (
        <Pressable
          style={({ pressed }) => [
            styles.stopButton,
            pressed && styles.stopButtonPressed,
          ]}
          onPress={onStop}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          <Feather name="square" size={20} color="#666" />
          <Text style={styles.stopButtonText}>정지</Text>
        </Pressable>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    marginVertical: 32,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: PRIMARY_PADDING_H,
    minHeight: PRIMARY_HEIGHT,
    borderRadius: PRIMARY_RADIUS,
    gap: ICON_TEXT_GAP,
  },
  primaryButtonPressed: {
    opacity: 0.92,
  },
  startButton: {
    backgroundColor: '#A89BFF',
  },
  pauseButton: {
    backgroundColor: '#FF9500',
  },
  resumeButton: {
    backgroundColor: '#34C759',
  },
  primaryButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.3,
  },
  stopButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    minHeight: PRIMARY_HEIGHT,
    borderRadius: PRIMARY_RADIUS,
    backgroundColor: 'transparent',
    gap: 6,
  },
  stopButtonPressed: {
    backgroundColor: 'rgba(0, 0, 0, 0.04)',
  },
  stopButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
    letterSpacing: -0.2,
  },
});

export default TimerControls;
