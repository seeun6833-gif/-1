import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SCREEN_PADDING, AVATAR_SIZE } from './myPageStyles';

export interface ProfileRowProps {
  nickname?: string;
  onPress?: () => void;
}

const ProfileRow: React.FC<ProfileRowProps> = ({
  nickname = '닉네임.',
  onPress,
}) => {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        pressed && styles.rowPressed,
      ]}
      hitSlop={{ top: 12, bottom: 12, left: 0, right: 0 }}
    >
      <View style={styles.avatar}>
        <Text style={styles.avatarPlaceholder}>프로필</Text>
      </View>
      <Text style={styles.nickname} numberOfLines={1}>
        {nickname}
      </Text>
      <MaterialCommunityIcons
        name="chevron-right"
        size={22}
        color="#BBB"
      />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'transparent',
    paddingVertical: 16,
    paddingHorizontal: SCREEN_PADDING,
    marginBottom: 24,
  },
  rowPressed: {
    backgroundColor: 'rgba(0,0,0,0.04)',
  },
  avatar: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    backgroundColor: '#E8E8E8',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  avatarPlaceholder: {
    fontSize: 11,
    fontWeight: '500',
    color: '#999',
  },
  nickname: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#2D2D2D',
  },
});

export default ProfileRow;
