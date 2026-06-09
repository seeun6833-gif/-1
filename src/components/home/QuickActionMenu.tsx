import React, { useRef } from 'react';
import {
  View,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  Animated,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { HUD_SIDE } from './hudStyles';

const QUICK_ACTION_BUTTON_SIZE = 44;
const QUICK_ACTION_GAP = 12;
const QUICK_ACTION_ICON_SIZE = 22;
/** 화면 높이 기준 메뉴 시작 비율 (0.45 전후). SafeArea top 보정 후 적용 */
const QUICK_ACTION_TOP_RATIO = 0.45;

const QUICK_ACTION_BG = 'rgba(0, 0, 0, 0.2)'; // opacity 0.15~0.25, 레벨바 톤과 통일
const QUICK_ACTION_ICON_COLOR = 'rgba(255, 255, 255, 0.9)';

export type QuickActionId = 'todo' | 'wardrobe' | 'friends';

export interface QuickActionItem {
  id: QuickActionId;
  iconSet: 'feather' | 'material';
  featherName?: 'check-square';
  materialName?: 'tshirt-crew-outline' | 'account-group';
}

const QUICK_ACTIONS: QuickActionItem[] = [
  { id: 'todo', iconSet: 'feather', featherName: 'check-square' },
  { id: 'wardrobe', iconSet: 'material', materialName: 'tshirt-crew-outline' },
  { id: 'friends', iconSet: 'material', materialName: 'account-group' },
];

export interface QuickActionMenuProps {
  onActionPress: (id: QuickActionId) => void;
  /** 친구 버튼 아래 작은 목표 버튼 — 탭 시 홈에서 모달로 목표 요약 */
  onGoalsPeekPress?: () => void;
}

const QuickActionMenu: React.FC<QuickActionMenuProps> = ({
  onActionPress,
  onGoalsPeekPress,
}) => {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const contentHeight = height - insets.top - insets.bottom;
  const top = insets.top + contentHeight * (QUICK_ACTION_TOP_RATIO - 0.08);

  return (
    <View
      style={[
        styles.container,
        {
          right: HUD_SIDE,
          top,
        },
      ]}
      pointerEvents="box-none"
    >
      {QUICK_ACTIONS.map((item) => (
        <QuickActionButton
          key={item.id}
          item={item}
          onPress={() => onActionPress(item.id)}
        />
      ))}
      {onGoalsPeekPress ? (
        <GoalsPeekButton onPress={onGoalsPeekPress} />
      ) : null}
    </View>
  );
};

interface QuickActionButtonProps {
  item: QuickActionItem;
  onPress: () => void;
}

const GoalsPeekButton: React.FC<{ onPress: () => void }> = ({ onPress }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.timing(scaleAnim, {
      toValue: 0.95,
      duration: 80,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.timing(scaleAnim, {
      toValue: 1,
      duration: 120,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={({ pressed }) => [
        styles.buttonWrap,
        pressed && styles.buttonWrapPressed,
      ]}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      accessibilityLabel="주간·월간 목표 보기"
    >
      <Animated.View
        style={[
          styles.button,
          {
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <MaterialCommunityIcons
          name="flag-checkered"
          size={QUICK_ACTION_ICON_SIZE}
          color={QUICK_ACTION_ICON_COLOR}
        />
      </Animated.View>
    </Pressable>
  );
};

const QuickActionButton: React.FC<QuickActionButtonProps> = ({
  item,
  onPress,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.timing(scaleAnim, {
      toValue: 0.95,
      duration: 80,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.timing(scaleAnim, {
      toValue: 1,
      duration: 120,
      useNativeDriver: true,
    }).start();
  };

  const iconColor = QUICK_ACTION_ICON_COLOR;

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={({ pressed }) => [
        styles.buttonWrap,
        pressed && styles.buttonWrapPressed,
      ]}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
    >
      <Animated.View
        style={[
          styles.button,
          {
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        {item.iconSet === 'feather' && item.featherName ? (
          <Feather
            name={item.featherName}
            size={QUICK_ACTION_ICON_SIZE}
            color={iconColor}
          />
        ) : item.materialName ? (
          <MaterialCommunityIcons
            name={item.materialName}
            size={QUICK_ACTION_ICON_SIZE}
            color={iconColor}
          />
        ) : null}
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: QUICK_ACTION_GAP,
    zIndex: 8,
  },
  buttonWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonWrapPressed: {
    opacity: 0.9,
  },
  button: {
    width: QUICK_ACTION_BUTTON_SIZE,
    height: QUICK_ACTION_BUTTON_SIZE,
    borderRadius: QUICK_ACTION_BUTTON_SIZE / 2,
    backgroundColor: QUICK_ACTION_BG,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
});

export default QuickActionMenu;
