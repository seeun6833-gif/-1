import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { AchievementViewModel } from '../../types/achievement';
import { CARD_BG, CARD_RADIUS } from './myPageStyles';

export interface AchievementCardProps {
  item: AchievementViewModel;
}

const AchievementCard: React.FC<AchievementCardProps> = ({ item }) => {
  const { unlocked, title, description, icon, accent, current, target, progress } =
    item;

  return (
    <View
      style={[
        styles.card,
        unlocked ? styles.cardUnlocked : styles.cardLocked,
        unlocked && { borderColor: `${accent}55` },
      ]}
    >
      <View
        style={[
          styles.iconWrap,
          { backgroundColor: unlocked ? `${accent}22` : 'rgba(0,0,0,0.04)' },
        ]}
      >
        <MaterialCommunityIcons
          name={unlocked ? icon : 'lock-outline'}
          size={24}
          color={unlocked ? accent : '#BBB'}
        />
      </View>

      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text style={[styles.title, !unlocked && styles.titleLocked]}>
            {title}
          </Text>
          {unlocked ? (
            <MaterialCommunityIcons name="check-circle" size={18} color={accent} />
          ) : null}
        </View>
        <Text style={styles.description}>{description}</Text>

        {!unlocked ? (
          <View style={styles.progressBlock}>
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${Math.round(progress * 100)}%`, backgroundColor: accent },
                ]}
              />
            </View>
            <Text style={styles.progressText}>
              {current} / {target}
            </Text>
          </View>
        ) : (
          <Text style={[styles.unlockedBadge, { color: accent }]}>달성!</Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: CARD_BG,
    borderRadius: CARD_RADIUS,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.04)',
    gap: 12,
  },
  cardUnlocked: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  cardLocked: {
    opacity: 0.92,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    minWidth: 0,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  title: {
    flex: 1,
    fontSize: 15,
    fontWeight: '800',
    color: '#222',
    letterSpacing: -0.3,
  },
  titleLocked: {
    color: '#444',
  },
  description: {
    marginTop: 3,
    fontSize: 12,
    color: '#888',
    lineHeight: 17,
  },
  progressBlock: {
    marginTop: 10,
    gap: 5,
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(0,0,0,0.06)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#AAA',
    alignSelf: 'flex-end',
  },
  unlockedBadge: {
    marginTop: 8,
    fontSize: 12,
    fontWeight: '700',
  },
});

export default AchievementCard;
