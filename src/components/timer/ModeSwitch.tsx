import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { TimerMode } from '../../types/timer';

const TAB_HEIGHT = 48;
const PILL_RADIUS = 17;
const CONTAINER_PADDING = 5;

interface ModeSwitchProps {
  mode: TimerMode;
  onModeChange: (mode: TimerMode) => void;
}

const ModeSwitch: React.FC<ModeSwitchProps> = ({ mode, onModeChange }) => {
  return (
    <View style={styles.container}>
      <Pressable
        style={[
          styles.button,
          mode === 'countdown' && styles.buttonActive,
        ]}
        onPress={() => onModeChange('countdown')}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Text
          style={[
            styles.buttonText,
            mode === 'countdown' && styles.buttonTextActive,
          ]}
        >
          카운트다운
        </Text>
      </Pressable>
      <Pressable
        style={[
          styles.button,
          mode === 'stopwatch' && styles.buttonActive,
        ]}
        onPress={() => onModeChange('stopwatch')}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Text
          style={[
            styles.buttonText,
            mode === 'stopwatch' && styles.buttonTextActive,
          ]}
        >
          스톱워치
        </Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: 'transparent',
    padding: CONTAINER_PADDING,
    marginHorizontal: 24,
    marginVertical: 20,
    gap: 8,
  },
  button: {
    flex: 1,
    minHeight: TAB_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: PILL_RADIUS,
    backgroundColor: 'transparent',
  },
  buttonActive: {
    backgroundColor: '#A89BFF',
  },
  buttonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#999',
    letterSpacing: -0.2,
  },
  buttonTextActive: {
    color: '#FFFFFF',
  },
});

export default ModeSwitch;
