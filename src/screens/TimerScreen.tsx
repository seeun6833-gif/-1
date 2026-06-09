import React, { useCallback, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useTimerEngine } from '../hooks/useTimerEngine';
import ModeSwitch from '../components/timer/ModeSwitch';
import PresetButtons from '../components/timer/PresetButtons';
import CircularTimer from '../components/timer/CircularTimer';
import TimerControls from '../components/timer/TimerControls';
import SessionList from '../components/timer/SessionList';
import { useSessionsStore, getTodayTotalSec } from '../store/useSessionsStore';
import { useProgressStore } from '../store/useProgressStore';
import { StudySession } from '../types/timer';

const TimerScreen: React.FC = () => {
  const timer = useTimerEngine();
  const { sessions, addSession, _hasHydrated: sessionsHydrated } = useSessionsStore();
  const { addXP } = useProgressStore();

  // 세션 확정 및 XP 지급 함수
  const finalizeSession = useCallback(
    (session: StudySession) => {
      addSession(session);

      // XP 계산 및 지급
      const durationMin = Math.floor(session.durationSec / 60);

      if (session.mode === 'countdown') {
        // countdown 완료: durationMin 만큼 xp 지급
        if (durationMin > 0) {
          addXP(durationMin);
        }
      } else {
        // stopwatch: 10분 미만이면 0xp, 10분 이상이면 durationMin 만큼 xp 지급
        if (durationMin >= 10) {
          addXP(durationMin);
        }
      }
    },
    [addSession, addXP]
  );

  // 오늘 날짜의 세션만 필터링
  const todaySessions = useMemo(() => {
    const today = new Date().toDateString();
    return sessions.filter((session) => {
      const sessionDate = new Date(session.startAtISO).toDateString();
      return sessionDate === today;
    });
  }, [sessions]);

  // 오늘 누적 시간 계산
  const todayTotalSec = useMemo(
    () => getTodayTotalSec(sessions),
    [sessions]
  );

  // 타이머 표시 포맷 (mm:ss)
  const formatTimeDisplay = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // 카운트다운 완료 처리
  useEffect(() => {
    if (
      timer.mode === 'countdown' &&
      timer.status === 'idle' &&
      timer.countdown.remainingSec === 0 &&
      timer.countdown.durationSec > 0
    ) {
      // 완료 시 세션 자동 저장을 위해 약간의 지연 후 처리
      const timerId = setTimeout(() => {
        const completedSession = timer.stop();
        if (completedSession) {
          finalizeSession(completedSession);
        }
      }, 100);
      
      return () => clearTimeout(timerId);
    }
  }, [timer, finalizeSession]);

  const handleModeChange = useCallback(
    (mode: 'countdown' | 'stopwatch') => {
      // 실행 중이면 먼저 정지
      if (timer.status === 'running') {
        timer.pause();
      }
      timer.setMode(mode);
    },
    [timer]
  );

  const handleStart = useCallback(() => {
    timer.start();
  }, [timer]);

  const handlePause = useCallback(() => {
    timer.pause();
  }, [timer]);

  const handleResume = useCallback(() => {
    timer.resume();
  }, [timer]);

  const handleStop = useCallback(() => {
    const session = timer.stop();
    if (session) {
      finalizeSession(session);
    }
  }, [timer, finalizeSession]);

  const handlePresetSelect = useCallback(
    (minutes: number) => {
      timer.setCountdownDuration(minutes);
    },
    [timer]
  );

  const currentMinutes = Math.floor(timer.countdown.durationSec / 60);

  // 카운트다운 진행률 (1 = 풀, 0 = 끝)
  const countdownProgress =
    timer.countdown.durationSec > 0
      ? timer.countdown.remainingSec / timer.countdown.durationSec
      : 0;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>학습 타이머</Text>
        </View>

        <ModeSwitch mode={timer.mode} onModeChange={handleModeChange} />

        {timer.mode === 'countdown' && (
          <PresetButtons
            selectedMinutes={currentMinutes}
            onSelect={handlePresetSelect}
            disabled={timer.status !== 'idle'}
          />
        )}

        <View style={styles.timerDisplay}>
          {timer.mode === 'countdown' ? (
            <CircularTimer
              progress={countdownProgress}
              timeLabel={formatTimeDisplay(timer.countdown.remainingSec)}
              hint={
                timer.status === 'idle'
                  ? '시간을 선택하고 시작하세요'
                  : undefined
              }
            />
          ) : (
            <CircularTimer
              progress={0}
              timeLabel={formatTimeDisplay(timer.stopwatch.elapsedSec)}
              hint={timer.status === 'idle' ? '시작하면 시간이 기록돼요' : undefined}
            />
          )}
        </View>

        <View style={styles.ctaSection}>
          {timer.status === 'idle' ? (
            <Pressable
              style={({ pressed }) => [
                styles.primaryCta,
                pressed && styles.primaryCtaPressed,
              ]}
              onPress={handleStart}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <Feather name="play" size={22} color="#FFFFFF" />
              <Text style={styles.primaryCtaText}>지금 공부하기</Text>
            </Pressable>
          ) : (
            <TimerControls
              status={timer.status}
              onStart={handleStart}
              onPause={handlePause}
              onResume={handleResume}
              onStop={handleStop}
            />
          )}
        </View>

        {sessionsHydrated && (
          <SessionList sessions={todaySessions} todayTotalSec={todayTotalSec} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF8F5',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#2C2C2C',
    letterSpacing: -0.5,
  },
  timerDisplay: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
    minHeight: 260,
  },
  ctaSection: {
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  primaryCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#A89BFF',
    minHeight: 56,
    borderRadius: 28,
    paddingHorizontal: 32,
  },
  primaryCtaPressed: {
    opacity: 0.92,
  },
  primaryCtaText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.3,
  },
});

export default TimerScreen;
