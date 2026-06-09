import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Keyboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { MyPageStackParamList } from '../types/MyPageNavigation';
import { SCREEN_PADDING, CARD_RADIUS, CARD_BG } from '../components/mypage/myPageStyles';
import { useGoalStore, GOAL_LIMITS } from '../store/useGoalStore';
import { normalizeGoal, type GoalPeriod, type UserGoal } from '../types/goal';

type Nav = NativeStackNavigationProp<MyPageStackParamList, 'Goal'>;

const MONTHLY_MAIN = '#A89BFF';
const WEEKLY_ACCENT = '#43A8B5';
const WEEKLY_TINT = 'rgba(67, 168, 181, 0.12)';
const MONTHLY_TINT = 'rgba(168, 155, 255, 0.14)';

function cloneGoalsFromStore(list: UserGoal[]): UserGoal[] {
  return list.map((g) => normalizeGoal({ ...g }));
}

const newGoalId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

interface GoalSectionProps {
  period: GoalPeriod;
  title: string;
  badge: string;
  subtitle: string;
  goals: UserGoal[];
  accentColor: string;
  sectionTint: string;
  iconName: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  placeholder: string;
  hydrated: boolean;
  onAdd: () => void;
  onRemove: (id: string) => void;
  onChangeText: (id: string, text: string) => void;
  onCommitGoal: (id: string) => void;
  onToggleComplete: (id: string) => void;
}

const GoalSectionBlock: React.FC<GoalSectionProps> = ({
  period,
  title,
  badge,
  subtitle,
  goals,
  accentColor,
  sectionTint,
  iconName,
  placeholder,
  hydrated,
  onAdd,
  onRemove,
  onChangeText,
  onCommitGoal,
  onToggleComplete,
}) => {
  const limit = period === 'weekly' ? GOAL_LIMITS.weekly : GOAL_LIMITS.monthly;
  const canAdd = goals.length < limit;
  const periodLabel = period === 'weekly' ? '주간' : '월간';
  const isMonthly = period === 'monthly';

  return (
    <View style={[styles.sectionShell, { borderLeftColor: accentColor }]}>
      <View style={[styles.sectionHeaderBg, { backgroundColor: sectionTint }]}>
        <View style={styles.sectionTitleRow}>
          <View style={[styles.sectionIconWrap, { backgroundColor: CARD_BG }]}>
            <MaterialCommunityIcons name={iconName} size={22} color={accentColor} />
          </View>
          <View style={styles.sectionTitles}>
            <Text style={styles.sectionTitle}>{title}</Text>
            <Text style={styles.sectionSubtitle}>{subtitle}</Text>
          </View>
          <View style={[styles.badge, { borderColor: accentColor }]}>
            <Text style={[styles.badgeText, { color: accentColor }]}>{badge}</Text>
          </View>
        </View>
      </View>

      <View style={styles.sectionBody}>
        {goals.length === 0 ? (
          <View style={styles.inlineEmpty}>
            <Text style={styles.inlineEmptyText}>
              {period === 'weekly'
                ? '이번 주 마음에 둘 일을 적어 보세요.'
                : '한 달 동안 이루고 싶은 목표를 적어 보세요.'}
            </Text>
          </View>
        ) : (
          goals.map((g, index) => {
            const isDraft = g.isDraft === true;
            const canCheckbox = !isDraft && hydrated;

            return (
              <View key={g.id} style={styles.goalCard}>
                <View style={styles.goalCardTop}>
                  <Text style={[styles.goalIndex, { color: accentColor }]}>
                    {periodLabel} 목표 {index + 1}
                  </Text>
                  <Pressable
                    onPress={() => onRemove(g.id)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    style={({ pressed }) => [pressed && styles.iconPressed]}
                  >
                    <MaterialCommunityIcons name="delete-outline" size={22} color="#999" />
                  </Pressable>
                </View>

                {isDraft ? (
                  <>
                    <TextInput
                      style={styles.goalInput}
                      value={g.text}
                      onChangeText={(text) => onChangeText(g.id, text)}
                      placeholder={placeholder}
                      placeholderTextColor="#BBB"
                      multiline
                      textAlignVertical="top"
                      maxLength={500}
                    />
                    <Pressable
                      style={({ pressed }) => [
                        isMonthly ? styles.cardSaveMonthly : styles.cardSaveWeekly,
                        pressed && hydrated && styles.cardSavePressed,
                        !hydrated && styles.cardSaveDisabledHint,
                      ]}
                      onPress={() => {
                        Keyboard.dismiss();
                        onCommitGoal(g.id);
                      }}
                      disabled={!hydrated}
                    >
                      <MaterialCommunityIcons
                        name="content-save-outline"
                        size={18}
                        color="#FFFFFF"
                      />
                      <Text style={styles.cardSaveText}>저장</Text>
                    </Pressable>
                  </>
                ) : (
                  <View style={styles.savedGoalRow}>
                    <Pressable
                      onPress={() => canCheckbox && onToggleComplete(g.id)}
                      disabled={!canCheckbox}
                      style={[
                        styles.checkboxHit,
                        !canCheckbox && styles.checkboxDisabled,
                      ]}
                      hitSlop={{ top: 10, bottom: 10, left: 4, right: 10 }}
                    >
                      <MaterialCommunityIcons
                        name={g.completed ? 'checkbox-marked' : 'checkbox-blank-outline'}
                        size={26}
                        color={
                          !canCheckbox
                            ? '#CCC'
                            : g.completed
                              ? accentColor
                              : '#999'
                        }
                      />
                    </Pressable>
                    <Text style={styles.goalTextSaved}>{g.text}</Text>
                  </View>
                )}
              </View>
            );
          })
        )}

        <Pressable
          style={({ pressed }) => [
            isMonthly ? styles.addBtnFilled : styles.addBtnOutline,
            isMonthly && !canAdd && styles.addBtnDisabled,
            !isMonthly && !canAdd && styles.addBtnOutlineDisabled,
            pressed && canAdd && (isMonthly ? styles.addBtnFilledPressed : styles.addBtnOutlinePressed),
          ]}
          onPress={onAdd}
          disabled={!canAdd}
        >
          <MaterialCommunityIcons
            name="plus"
            size={20}
            color={isMonthly ? '#FFFFFF' : accentColor}
          />
          <Text style={isMonthly ? styles.addBtnFilledText : styles.addBtnOutlineText}>
            {periodLabel} 목표 추가{' '}
            {goals.length > 0 ? `(${goals.length}/${limit})` : ''}
          </Text>
        </Pressable>
        {!canAdd ? (
          <Text style={styles.limitHint}>
            {periodLabel} 목표는 최대 {limit}개까지예요.
          </Text>
        ) : null}
      </View>
    </View>
  );
};

const GoalScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const hydrated = useGoalStore((s) => s._hasHydrated);
  const setWeeklyGoals = useGoalStore((s) => s.setWeeklyGoals);
  const setMonthlyGoals = useGoalStore((s) => s.setMonthlyGoals);

  const [localWeekly, setLocalWeekly] = useState<UserGoal[]>([]);
  const [localMonthly, setLocalMonthly] = useState<UserGoal[]>([]);

  const syncFromStore = useCallback(() => {
    const { weeklyGoals, monthlyGoals } = useGoalStore.getState();
    setLocalWeekly(cloneGoalsFromStore(weeklyGoals));
    setLocalMonthly(cloneGoalsFromStore(monthlyGoals));
  }, []);

  useEffect(() => {
    if (hydrated) syncFromStore();
  }, [hydrated, syncFromStore]);

  useFocusEffect(
    useCallback(() => {
      if (useGoalStore.getState()._hasHydrated) syncFromStore();
    }, [syncFromStore])
  );

  const commitWeekly = (id: string) => {
    setLocalWeekly((prev) => {
      const goal = prev.find((x) => x.id === id);
      if (!goal) return prev;
      if (!goal.text.trim()) {
        Alert.alert('내용 입력', '목표 내용을 입력한 뒤 저장해 주세요.');
        return prev;
      }
      const next = prev.map((g) =>
        g.id === id
          ? normalizeGoal({
              ...g,
              text: g.text.trim(),
              isDraft: false,
              completed: !!g.completed,
            })
          : g
      );
      if (hydrated) setWeeklyGoals(next.map((g) => normalizeGoal({ ...g })));
      return next;
    });
  };

  const commitMonthly = (id: string) => {
    setLocalMonthly((prev) => {
      const goal = prev.find((x) => x.id === id);
      if (!goal) return prev;
      if (!goal.text.trim()) {
        Alert.alert('내용 입력', '목표 내용을 입력한 뒤 저장해 주세요.');
        return prev;
      }
      const next = prev.map((g) =>
        g.id === id
          ? normalizeGoal({
              ...g,
              text: g.text.trim(),
              isDraft: false,
              completed: !!g.completed,
            })
          : g
      );
      if (hydrated) setMonthlyGoals(next.map((g) => normalizeGoal({ ...g })));
      return next;
    });
  };

  const toggleWeeklyDone = (id: string) => {
    setLocalWeekly((prev) => {
      const next = prev.map((g) =>
        g.id === id ? normalizeGoal({ ...g, completed: !g.completed }) : g
      );
      if (hydrated) setWeeklyGoals(next);
      return next;
    });
  };

  const toggleMonthlyDone = (id: string) => {
    setLocalMonthly((prev) => {
      const next = prev.map((g) =>
        g.id === id ? normalizeGoal({ ...g, completed: !g.completed }) : g
      );
      if (hydrated) setMonthlyGoals(next);
      return next;
    });
  };

  const removeWeekly = (id: string) => {
    setLocalWeekly((prev) => {
      const next = prev.filter((g) => g.id !== id);
      if (hydrated) setWeeklyGoals(next.map((g) => normalizeGoal({ ...g })));
      return next;
    });
  };

  const removeMonthly = (id: string) => {
    setLocalMonthly((prev) => {
      const next = prev.filter((g) => g.id !== id);
      if (hydrated) setMonthlyGoals(next.map((g) => normalizeGoal({ ...g })));
      return next;
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <Pressable
            onPress={() => navigation.goBack()}
            style={({ pressed }) => [styles.headerBtn, pressed && styles.headerBtnPressed]}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Text style={styles.backText}>←</Text>
          </Pressable>
          <Text style={styles.headerTitle}>목표 설정</Text>
          <View style={styles.headerBtn} />
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.lead}>
            목표 추가 후 각 카드에서 내용을 적고 「저장」을 누르면 기기에 반영돼요. 저장한 뒤에는
            체크박스로 완료 여부를 표시할 수 있어요.
          </Text>

          <GoalSectionBlock
            period="weekly"
            title="주간 목표"
            badge="이번 주"
            subtitle="7일 안에 집중할 일들"
            goals={localWeekly}
            accentColor={WEEKLY_ACCENT}
            sectionTint={WEEKLY_TINT}
            iconName="calendar-week"
            placeholder="예: 이번 주 3회 이상 영어 단어 암기하기"
            hydrated={hydrated}
            onAdd={() => {
              if (localWeekly.length >= GOAL_LIMITS.weekly) return;
              setLocalWeekly((w) => [
                ...w,
                normalizeGoal({ id: newGoalId(), text: '', isDraft: true, completed: false }),
              ]);
            }}
            onRemove={removeWeekly}
            onChangeText={(id, text) =>
              setLocalWeekly((w) => w.map((g) => (g.id === id ? { ...g, text } : g)))
            }
            onCommitGoal={commitWeekly}
            onToggleComplete={toggleWeeklyDone}
          />

          <GoalSectionBlock
            period="monthly"
            title="월간 목표"
            badge="한 달"
            subtitle="이번 달에 이루고 싶은 것"
            goals={localMonthly}
            accentColor={MONTHLY_MAIN}
            sectionTint={MONTHLY_TINT}
            iconName="calendar-month-outline"
            placeholder="예: 책 한 권 끝내기, 습관 만들기"
            hydrated={hydrated}
            onAdd={() => {
              if (localMonthly.length >= GOAL_LIMITS.monthly) return;
              setLocalMonthly((m) => [
                ...m,
                normalizeGoal({ id: newGoalId(), text: '', isDraft: true, completed: false }),
              ]);
            }}
            onRemove={removeMonthly}
            onChangeText={(id, text) =>
              setLocalMonthly((m) => m.map((g) => (g.id === id ? { ...g, text } : g)))
            }
            onCommitGoal={commitMonthly}
            onToggleComplete={toggleMonthlyDone}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF8F5',
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: 8,
    paddingBottom: 12,
  },
  headerBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerBtnPressed: {
    opacity: 0.6,
  },
  backText: {
    fontSize: 22,
    color: '#555',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D2D2D',
    letterSpacing: -0.3,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SCREEN_PADDING,
    paddingBottom: 32,
  },
  lead: {
    fontSize: 14,
    color: '#777',
    lineHeight: 22,
    marginBottom: 4,
    letterSpacing: -0.2,
  },
  sectionShell: {
    borderRadius: CARD_RADIUS + 2,
    overflow: 'hidden',
    borderLeftWidth: 4,
    backgroundColor: CARD_BG,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionHeaderBg: {
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  sectionTitles: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#222',
    letterSpacing: -0.4,
  },
  sectionSubtitle: {
    marginTop: 3,
    fontSize: 12,
    color: '#888',
    letterSpacing: -0.1,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1.5,
    backgroundColor: CARD_BG,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: -0.1,
  },
  sectionBody: {
    paddingHorizontal: 14,
    paddingBottom: 16,
  },
  inlineEmpty: {
    paddingVertical: 16,
    paddingHorizontal: 4,
    marginBottom: 8,
  },
  inlineEmptyText: {
    fontSize: 13,
    color: '#AAA',
    lineHeight: 20,
    textAlign: 'center',
  },
  goalCard: {
    backgroundColor: 'rgba(0,0,0,0.03)',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
  },
  goalCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  goalIndex: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: -0.1,
  },
  iconPressed: {
    opacity: 0.65,
  },
  goalInput: {
    minHeight: 68,
    fontSize: 15,
    color: '#333',
    lineHeight: 22,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: CARD_BG,
    borderRadius: 12,
  },
  cardSaveWeekly: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 12,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: WEEKLY_ACCENT,
  },
  cardSaveMonthly: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 12,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: MONTHLY_MAIN,
  },
  cardSavePressed: {
    opacity: 0.92,
  },
  cardSaveDisabledHint: {
    opacity: 0.45,
  },
  cardSaveText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.2,
  },
  savedGoalRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingTop: 4,
  },
  checkboxHit: {
    paddingTop: 2,
  },
  checkboxDisabled: {
    opacity: 0.5,
  },
  goalTextSaved: {
    flex: 1,
    fontSize: 15,
    color: '#333',
    lineHeight: 22,
  },
  addBtnFilled: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: MONTHLY_MAIN,
    paddingVertical: 13,
    borderRadius: 22,
    gap: 8,
    marginTop: 0,
  },
  addBtnFilledPressed: {
    opacity: 0.92,
  },
  addBtnFilledText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.2,
  },
  addBtnOutline: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: WEEKLY_ACCENT,
    backgroundColor: 'transparent',
    gap: 8,
    marginTop: 0,
  },
  addBtnOutlineText: {
    fontSize: 15,
    fontWeight: '700',
    color: WEEKLY_ACCENT,
    letterSpacing: -0.2,
  },
  addBtnOutlinePressed: {
    opacity: 0.88,
    backgroundColor: WEEKLY_TINT,
  },
  addBtnDisabled: {
    opacity: 0.52,
    backgroundColor: '#C4BED9',
  },
  addBtnOutlineDisabled: {
    opacity: 0.45,
    borderColor: '#AABCC0',
  },
  limitHint: {
    marginTop: 10,
    fontSize: 12,
    color: '#AAA',
    textAlign: 'center',
  },
});

export default GoalScreen;
