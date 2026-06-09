import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { COUNTDOWN_PRESETS } from '../../types/timer';

const BUTTON_HEIGHT = 45;
const BUTTON_RADIUS = 20;

interface PresetButtonsProps {
  selectedMinutes: number;
  onSelect: (minutes: number) => void;
  disabled?: boolean;
}

const PresetButtons: React.FC<PresetButtonsProps> = ({
  selectedMinutes,
  onSelect,
  disabled = false,
}) => {
  return (
    <View style={styles.container}>
      {COUNTDOWN_PRESETS.map((minutes) => {
        const isSelected = selectedMinutes === minutes;
        return (
          <Pressable
            key={minutes}
            style={({ pressed }) => [
              styles.button,
              isSelected && styles.buttonActive,
              disabled && styles.buttonDisabled,
              pressed && !disabled && styles.buttonPressed,
            ]}
            onPress={() => !disabled && onSelect(minutes)}
            disabled={disabled}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text
              style={[
                styles.buttonText,
                isSelected && styles.buttonTextActive,
                disabled && styles.buttonTextDisabled,
              ]}
            >
              {minutes}분
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginVertical: 24,
  },
  button: {
    paddingHorizontal: 24,
    minHeight: BUTTON_HEIGHT,
    justifyContent: 'center',
    borderRadius: BUTTON_RADIUS,
    backgroundColor: 'transparent',
    alignItems: 'center',
  },
  buttonActive: {
    backgroundColor: 'rgba(168, 155, 255, 0.12)',
  },
  buttonPressed: {
    backgroundColor: 'rgba(0, 0, 0, 0.04)',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#666',
    letterSpacing: -0.2,
  },
  buttonTextActive: {
    color: '#A89BFF',
  },
  buttonTextDisabled: {
    color: '#CCC',
  },
});

export default PresetButtons;
