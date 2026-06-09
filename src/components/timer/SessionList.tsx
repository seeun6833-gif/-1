import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { StudySession } from '../../types/timer';

const SCREEN_PADDING = 24;
const TOTAL_SECTION_MARGIN_TOP = 28;

interface SessionListProps {
  sessions: StudySession[];
  todayTotalSec: number;
}

const SessionList: React.FC<SessionListProps> = ({
  sessions,
  todayTotalSec,
}) => {
  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (hours > 0) {
      return `${hours}시간 ${minutes}분`;
    }
    return `${minutes}분`;
  };

  const formatTimeShort = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${minutes}:${String(secs).padStart(2, '0')}`;
  };

  const formatTimeOnly = (isoString: string): string => {
    const date = new Date(isoString);
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      <View style={styles.totalSection}>
        <Text style={styles.totalLabel}>오늘 누적 공부시간</Text>
        <Text style={styles.totalTime}>{formatTime(todayTotalSec)}</Text>
      </View>

      {sessions.length > 0 && (
        <View style={styles.sessionsSection}>
          <Text style={styles.sessionsTitle}>최근 세션</Text>
          <FlatList
            data={sessions.slice(0, 5)}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.sessionItem}>
                <View style={styles.sessionLeft}>
                  <View
                    style={[
                      styles.modeBadge,
                      item.mode === 'countdown'
                        ? styles.countdownBadge
                        : styles.stopwatchBadge,
                    ]}
                  >
                    <Text style={styles.modeText}>
                      {item.mode === 'countdown' ? '⏱' : '⏰'}
                    </Text>
                  </View>
                  <View style={styles.sessionInfo}>
                    <Text style={styles.sessionMode}>
                      {item.mode === 'countdown' ? '카운트다운' : '스톱워치'}
                    </Text>
                    <Text style={styles.sessionTime}>{formatTimeOnly(item.startAtISO)}</Text>
                  </View>
                </View>
                <Text style={styles.sessionDuration}>
                  {formatTimeShort(item.durationSec)}
                </Text>
              </View>
            )}
            scrollEnabled={false}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SCREEN_PADDING,
    paddingVertical: 0,
    marginTop: TOTAL_SECTION_MARGIN_TOP,
  },
  totalSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#999',
    marginBottom: 8,
    letterSpacing: -0.2,
  },
  totalTime: {
    fontSize: 32,
    fontWeight: '700',
    color: '#A89BFF',
    letterSpacing: -0.5,
  },
  sessionsSection: {
    marginTop: 8,
  },
  sessionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
    marginBottom: 12,
    letterSpacing: -0.3,
  },
  sessionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 0,
  },
  sessionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  modeBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  countdownBadge: {
    backgroundColor: 'rgba(168, 155, 255, 0.12)',
  },
  stopwatchBadge: {
    backgroundColor: 'rgba(52, 199, 89, 0.12)',
  },
  modeText: {
    fontSize: 16,
  },
  sessionInfo: {
    flex: 1,
  },
  sessionMode: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
    letterSpacing: -0.2,
  },
  sessionTime: {
    fontSize: 12,
    color: '#AAA',
    letterSpacing: -0.2,
  },
  sessionDuration: {
    fontSize: 16,
    fontWeight: '700',
    color: '#666',
    letterSpacing: -0.3,
  },
});

export default SessionList;
