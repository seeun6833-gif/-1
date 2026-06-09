import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CharacterState } from '../types';

interface CharacterContextType {
  character: CharacterState;
  addXP: (amount: number) => void;
  resetCharacter: () => void;
}

const CharacterContext = createContext<CharacterContextType | undefined>(undefined);

const STORAGE_KEY = '@character_state';
const INITIAL_STATE: CharacterState = {
  level: 1,
  xp: 0,
  xpToNextLevel: 100,
};

// 레벨별 필요 경험치 계산
const calculateXPForLevel = (level: number): number => {
  return level * 100;
};

export const CharacterProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [character, setCharacter] = useState<CharacterState>(INITIAL_STATE);

  // 저장된 데이터 불러오기
  useEffect(() => {
    loadCharacterState();
  }, []);

  const loadCharacterState = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        setCharacter(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Failed to load character state:', error);
    }
  };

  // 상태 저장
  const saveCharacterState = async (newState: CharacterState) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newState));
      setCharacter(newState);
    } catch (error) {
      console.error('Failed to save character state:', error);
    }
  };

  // 경험치 추가 및 레벨업 처리
  const addXP = (amount: number) => {
    setCharacter((prev) => {
      let newXP = prev.xp + amount;
      let newLevel = prev.level;
      let xpToNext = prev.xpToNextLevel;

      // 레벨업 체크
      while (newXP >= xpToNext) {
        newXP -= xpToNext;
        newLevel += 1;
        xpToNext = calculateXPForLevel(newLevel);
      }

      const newState: CharacterState = {
        level: newLevel,
        xp: newXP,
        xpToNextLevel: xpToNext,
      };

      saveCharacterState(newState);
      return newState;
    });
  };

  // 캐릭터 리셋 (개발용)
  const resetCharacter = async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
      setCharacter(INITIAL_STATE);
    } catch (error) {
      console.error('Failed to reset character:', error);
    }
  };

  return (
    <CharacterContext.Provider value={{ character, addXP, resetCharacter }}>
      {children}
    </CharacterContext.Provider>
  );
};

export const useCharacter = () => {
  const context = useContext(CharacterContext);
  if (!context) {
    throw new Error('useCharacter must be used within CharacterProvider');
  }
  return context;
};
