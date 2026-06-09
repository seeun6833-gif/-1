import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Pressable, type ViewStyle } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useGoalStore } from '../../store/useGoalStore';
import { normalizeGoal } from '../../types/goal';

const WEEKLY = '#43A8B5';
const MONTHLY = '#A89BFF';
const MAX_EACH = 2;

export interface HomeGoalsSummaryProps {
  /** 모달 등에서 카드 외곽 여백·너비 조정 */
  containerStyle?: ViewStyle;
  onOpenSettings: () => void;
}

const HomeGoalsSummary: React.FC<HomeGoalsSummaryProps> = ({
  containerStyle,
  onOpenSettings,
}) => {
  const weeklyGoals = useGoalStore((s) => s.weeklyGoals);
  const monthlyGoals = useGoalStore((s) => s.monthlyGoals);

  const weeklyList = useMemo(
    () =>
      weeklyGoals.filter((g) => {
        const n = normalizeGoal(g);
        return n.isDraft !== true && n.text.trim().length > 0;
      }),
    [weeklyGoals]
  );

  const monthlyList = useMemo(
    () =>
      monthlyGoals.filter((g) => {
        const n = normalizeGoal(g);
        return n.isDraft !== true && n.text.trim().length > 0;
      }),
    [monthlyGoals]
  );

  const emptyBoth = weeklyList.length === 0 && monthlyList.length === 0;

  const renderRows = (
    items: typeof weeklyList,
    accent: string,
    label: string
  ) => {
    const slice = items.slice(0, MAX_EACH);
    if (slice.length === 0) {
      return (
        <View style={styles.section}>
          <View style={[styles.sectionHeader, { borderLeftColor: accent }]}>
            <Text style={[styles.sectionLabel, { color: accent }]}>{label}</Text>
          </View>
          <Text style={styles.placeholderLine}>설정된 목표가 없어요</Text>
        </View>
      );
    }
    return (
      <View style={styles.section}>
        <View style={[styles.sectionHeader, { borderLeftColor: accent }]}>
          <Text style={[styles.sectionLabel, { color: accent }]}>{label}</Text>
        </View>
        {slice.map((g) => {
          const n = normalizeGoal(g);
          return (
            <View key={g.id} style={styles.goalRow}>
              <MaterialCommunityIcons
                name={n.completed ? 'check-circle' : 'checkbox-blank-circle-outline'}
                size={16}
                color={n.completed ? accent : '#BBB'}
                style={styles.goalIcon}
              />
              <Text
                style={[styles.goalText, n.completed && styles.goalTextDone]}
                numberOfLines={1}
              >
                {g.text.trim()}
              </Text>
            </View>
          );
        })}
        {items.length > MAX_EACH ? (
          <Text style={styles.moreHint}>외 {items.length - MAX_EACH}개</Text>
        ) : null}
      </View>
    );
  };

  return (
    <View style={[styles.card, containerStyle]}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>나의 목표</Text>
        <Pressable
          onPress={onOpenSettings}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={({ pressed }) => [styles.cardHeaderRight, pressed && styles.settingsPressed]}
        >
          <Text style={styles.cardSubtitle}>설정하기</Text>
          <MaterialCommunityIcons name="chevron-right" size={20} color="#A89BFF" />
        </Pressable>
      </View>

      {emptyBoth ? (
        <Text style={styles.emptyLead}>
          주간·월간 목표를 정해 보세요. 우측 상단 설정하기에서 추가할 수 있어요.
        </Text>
      ) : (
        <View style={styles.body}>
          {renderRows(weeklyList, WEEKLY, '주간')}
          <View style={styles.sectionDivider} />
          {renderRows(monthlyList, MONTHLY, '월간')}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    alignSelf: 'stretch',
    backgroundColor: 'rgba(255,255,255,0.88)',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  settingsPressed: {
    opacity: 0.75,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#222',
    letterSpacing: -0.3,
  },
  cardHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    borderRadius: 8,
  },
  cardSubtitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#A89BFF',
  },
  emptyLead: {
    fontSize: 13,
    color: '#888',
    lineHeight: 20,
    letterSpacing: -0.2,
    paddingVertical: 4,
  },
  body: {
    gap: 0,
  },
  sectionDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(0,0,0,0.06)',
    marginVertical: 10,
    marginHorizontal: 0,
  },
  section: {
    gap: 4,
  },
  sectionHeader: {
    borderLeftWidth: 3,
    paddingLeft: 8,
    marginBottom: 4,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: -0.1,
  },
  placeholderLine: {
    fontSize: 12,
    color: '#BBB',
    paddingLeft: 4,
    paddingVertical: 2,
  },
  goalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 3,
    paddingLeft: 2,
    gap: 6,
  },
  goalIcon: {
    marginTop: 1,
  },
  goalText: {
    flex: 1,
    fontSize: 13,
    color: '#333',
    fontWeight: '500',
    letterSpacing: -0.2,
  },
  goalTextDone: {
    color: '#999',
    textDecorationLine: 'line-through',
    fontWeight: '400',
  },
  moreHint: {
    fontSize: 11,
    color: '#AAA',
    paddingLeft: 22,
    marginTop: 2,
  },
});

export default HomeGoalsSummary;
