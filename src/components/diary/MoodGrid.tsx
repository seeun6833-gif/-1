import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Animated,
} from 'react-native';
import { Mood, MoodInfo, MOOD_INFO } from '../../types/diary';
import MoodFace from './MoodFace';
import { DIARY_PURPLE_TINT, DIARY_PREVIEW_COLOR } from './diaryStyles';

interface MoodGridProps {
  selectedMood?: Mood;
  onSelectMood: (mood: Mood) => void;
}

const MoodGrid: React.FC<MoodGridProps> = ({ selectedMood, onSelectMood }) => {
  const moods: Mood[] = [
    'happy',
    'sad',
    'angry',
    'tired',
    'normal',
    'excited',
    'peaceful',
    'anxious',
    'grateful',
  ];

  return (
    <View style={styles.container}>
      <View style={styles.grid}>
        {moods.map((mood) => {
          const moodInfo: MoodInfo = MOOD_INFO[mood];
          const isSelected = selectedMood === mood;
          return (
            <MoodButton
              key={mood}
              mood={mood}
              moodInfo={moodInfo}
              isSelected={!!isSelected}
              onPress={() => onSelectMood(mood)}
            />
          );
        })}
      </View>
    </View>
  );
};

interface MoodButtonProps {
  mood: Mood;
  moodInfo: MoodInfo;
  isSelected: boolean;
  onPress: () => void;
}

const MoodButton: React.FC<MoodButtonProps> = ({
  mood,
  moodInfo,
  isSelected,
  onPress,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(scaleAnim, {
      toValue: isSelected ? 1.05 : 1,
      duration: 150,
      useNativeDriver: true,
    }).start();
  }, [isSelected, scaleAnim]);

  return (
    <Pressable
      style={({ pressed }) => [
        styles.moodButton,
        isSelected && styles.moodButtonSelected,
        pressed && !isSelected && styles.moodButtonPressed,
      ]}
      onPress={onPress}
    >
      <Animated.View style={[styles.faceWrap, { transform: [{ scale: scaleAnim }] }]}>
        <MoodFace mood={mood} size={34} />
      </Animated.View>
      <Text style={[styles.moodLabel, isSelected && styles.moodLabelSelected]}>
        {moodInfo.label}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 4,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  moodButton: {
    width: '30%',
    aspectRatio: 1,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    backgroundColor: 'transparent',
  },
  moodButtonSelected: {
    backgroundColor: DIARY_PURPLE_TINT,
  },
  moodButtonPressed: {
    backgroundColor: 'rgba(0,0,0,0.04)',
  },
  faceWrap: {
    marginBottom: 8,
  },
  moodLabel: {
    fontSize: 11,
    fontWeight: '500',
    letterSpacing: -0.2,
    color: DIARY_PREVIEW_COLOR,
  },
  moodLabelSelected: {
    fontWeight: '500',
  },
});

export default MoodGrid;
