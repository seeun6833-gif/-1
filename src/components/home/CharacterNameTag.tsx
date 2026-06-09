import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Modal,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import {
  useCharacterProfileStore,
  getCharacterDisplayName,
  CHARACTER_NAME_MAX,
} from '../../store/useCharacterProfileStore';

export interface CharacterNameTagProps {
  onPress?: () => void;
}

/** 캐릭터 발 아래 이름 표시. 탭하면 편집 모달 */
const CharacterNameTag: React.FC<CharacterNameTagProps> = ({ onPress }) => {
  const characterName = useCharacterProfileStore((s) => s.characterName);
  const setCharacterName = useCharacterProfileStore((s) => s.setCharacterName);
  const [modalVisible, setModalVisible] = useState(false);
  const [draft, setDraft] = useState('');

  const displayName = getCharacterDisplayName(characterName);
  const isPlaceholder = characterName.trim().length === 0;

  const openEdit = () => {
    setDraft(characterName);
    setModalVisible(true);
    onPress?.();
  };

  const save = () => {
    setCharacterName(draft);
    setModalVisible(false);
  };

  useEffect(() => {
    if (!modalVisible) {
      setDraft(characterName);
    }
  }, [modalVisible, characterName]);

  return (
    <>
      <Pressable
        onPress={openEdit}
        style={({ pressed }) => [styles.tag, pressed && styles.tagPressed]}
        hitSlop={{ top: 8, bottom: 8, left: 12, right: 12 }}
        accessibilityLabel="캐릭터 이름 편집"
      >
        <Text style={[styles.name, isPlaceholder && styles.namePlaceholder]}>
          {displayName}
        </Text>
        <MaterialCommunityIcons
          name="pencil-outline"
          size={14}
          color={isPlaceholder ? 'rgba(255,255,255,0.65)' : 'rgba(255,255,255,0.9)'}
          style={styles.editIcon}
        />
      </Pressable>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalRoot}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => setModalVisible(false)}
          />
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>캐릭터 이름</Text>
            <Text style={styles.modalHint}>홈 화면 캐릭터 아래에 표시돼요.</Text>
            <TextInput
              style={styles.input}
              value={draft}
              onChangeText={(t) => setDraft(t.slice(0, CHARACTER_NAME_MAX))}
              placeholder="예: 루미, 별이"
              placeholderTextColor="#AAA"
              maxLength={CHARACTER_NAME_MAX}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={save}
            />
            <Text style={styles.counter}>
              {draft.trim().length}/{CHARACTER_NAME_MAX}
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelText}>취소</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveButton} onPress={save}>
                <Text style={styles.saveText}>저장</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginTop: 4,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.32)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
    gap: 4,
  },
  tagPressed: {
    opacity: 0.88,
  },
  name: {
    fontSize: 14,
    fontWeight: '700',
    color: 'rgba(255, 255, 255, 0.95)',
    letterSpacing: -0.2,
  },
  namePlaceholder: {
    color: 'rgba(255, 255, 255, 0.72)',
    fontWeight: '600',
  },
  editIcon: {
    marginTop: 1,
  },
  modalRoot: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  modalCard: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 8,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#222',
    marginBottom: 4,
  },
  modalHint: {
    fontSize: 13,
    color: '#888',
    marginBottom: 14,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E8E8E8',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: '#222',
    backgroundColor: '#FAFAFA',
  },
  counter: {
    alignSelf: 'flex-end',
    marginTop: 6,
    fontSize: 11,
    color: '#AAA',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 16,
  },
  cancelButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  cancelText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#888',
  },
  saveButton: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#A89BFF',
  },
  saveText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFF',
  },
});

export default CharacterNameTag;
