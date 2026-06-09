import React, { createContext, useContext, useState, ReactNode } from 'react';
import { DiaryEntry } from '../types/diary';

interface DiaryContextType {
  entries: DiaryEntry[];
  addEntry: (entry: DiaryEntry) => void;
  updateEntry: (entry: DiaryEntry) => void;
  deleteEntry: (id: string) => void;
  getEntryByDate: (date: string) => DiaryEntry | undefined;
}

const DiaryContext = createContext<DiaryContextType | undefined>(undefined);

export const DiaryProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [entries, setEntries] = useState<DiaryEntry[]>([]);

  const addEntry = (entry: DiaryEntry) => {
    setEntries((prev) => {
      // 같은 날짜에 이미 일기가 있는지 확인
      const existingIndex = prev.findIndex((e) => e.id === entry.id);
      if (existingIndex >= 0) {
        // 업데이트
        const updated = [...prev];
        updated[existingIndex] = entry;
        return updated;
      }
      // 추가
      return [...prev, entry];
    });
  };

  const updateEntry = (entry: DiaryEntry) => {
    setEntries((prev) =>
      prev.map((e) => (e.id === entry.id ? entry : e))
    );
  };

  const deleteEntry = (id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  };

  const getEntryByDate = (date: string): DiaryEntry | undefined => {
    return entries.find((e) => e.dateISO === date);
  };

  return (
    <DiaryContext.Provider
      value={{
        entries,
        addEntry,
        updateEntry,
        deleteEntry,
        getEntryByDate,
      }}
    >
      {children}
    </DiaryContext.Provider>
  );
};

export const useDiary = () => {
  const context = useContext(DiaryContext);
  if (!context) {
    throw new Error('useDiary must be used within DiaryProvider');
  }
  return context;
};
