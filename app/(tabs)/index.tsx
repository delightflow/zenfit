import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, FontSize, BorderRadius } from '../../constants/theme';
import { useStore } from '../../store/useStore';
import { router } from 'expo-router';
import { getRecommendedParts, BODY_PART_LABELS, BODY_PART_EMOJI } from '../../data/exercises';
import MotivationSimulation from '../../components/MotivationSimulation';
import { getCourseStatus } from '../../data/course';


function StreakCard() {
  const streak = useStore((s) => s.streak);
  const bestStreak = useStore((s) => s.bestStreak);
  const todayCompleted = useStore((s) => s.todayCompleted);

  return (
    <View style={styles.streakCard}>
      <View style={styles.streakHeader}>
        <Text style={styles.streakEmoji}>🔥</Text>
        <View>
          <Text style={styles.streakCount}>{streak}</Text>
          <Text style={styles.streakLabel}>일 연속</Text>
        </View>
      </View>
      <View style={styles.streakStats}>
        <View style={styles.streakStat}>
          <Text style={styles.streakStatValue}>{bestStreak}</Text>
          <Text style={styles.streakStatLabel}>최고 기록</Text>
        </View>
        <View style={styles.streakDivider} />
        <View style={styles.streakStat}>
          <Text style={[styles.streakStatValue, { color: todayCompleted ? Colors.success : Colors.accent }]}>
            {todayCompleted ? '완료!' : '미완료'}
          </Text>
          <Text style={styles.streakStatLabel}>오늘</Text>
        </View>
      </View>
    </View>
  );
}

function WeekView() {
  const lastWorkoutDate = useStore((s) => s.lastWorkoutDate);
  const workoutLogs = useStore((s) => s.workoutLogs);
  const profile = useStore((s) => s.profile);
  const workoutDays = profile?.workoutDays ?? [1, 2, 3, 4, 5];

  const days = ['일', '월', '화', '수', '목', '금', '토'];
  const today = new Date();
  const todayDay = today.getDay();

  // 이번 주 날짜별 완료 여부 계산
  const completedDates = new Set(
    workoutLogs.filter((l) => l.completed).map((l) => l.date)
  );

  return (
    <View style={styles.weekView}>
      {days.map((day, i) => {
        const isToday = i === todayDay;
        const isScheduled = workoutDays.includes(i);
        const isPast = i < todayDay;

        // 이번 주 해당 요일의 날짜 계산
        const d = new Date(today);
        d.setDate(today.getDate() - todayDay + i);
        const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const isDone = completedDates.has(dateStr);
        const isMissed = isPast && isScheduled && !isDone;

        return (
          <View key={day} style={[styles.weekDay, isToday && styles.weekDayToday]}>
            <Text style={[styles.weekDayText, isToday && styles.weekDayTextToday]}>{day}</Text>
            <View style={[
              styles.weekDot,
              isDone && styles.weekDotDone,
              isToday && !isDone && styles.weekDotToday,
              isMissed && styles.weekDotMissed,
              !isScheduled && !isDone && styles.weekDotRest,
            ]}>
              {isDone && <Text style={{ fontSize: 10 }}>✓</Text>}
              {!isScheduled && !isDone && <Text style={{ fontSize: 8, color: Colors.textMuted }}>-</Text>}
            </View>
          </View>
        );
      })}
    </View>
  );
}


function TodayWorkout() {
  const todayCompleted = useStore((s) => s.todayCompleted);
  const profile = useStore((s) => s.profile);
  const workoutLogs = useStore((s) => s.workoutLogs);

  const dayOfWeek = new Date().getDay();
  const parts = profile ? getRecommendedParts(dayOfWeek, profile.goal) : [];

  // 경험 레벨별 운동 개수 (volumeCfg 기준)
  const exCount = profile?.experience === 'advanced' ? 6 : profile?.experience === 'intermediate' ? 5 : 4;
  const setCount = profile?.experience === 'advanced'
    ? (profile?.goal === 'gain' ? 5 : 4)
    : profile?.experience === 'intermediate'
      ? (profile?.goal === 'gain' ? 4 : 3)
      : 3;
  const totalSets = exCount * setCount;
  const estMin = Math.round(totalSets * 1.5 + totalSets * (profile?.goal === 'gain' ? 1.5 : 1.0));
  const completedCount = workoutLogs.filter((l) => l.completed).length;

  return (
    <View style={styles.todayCard}>
      <View style={styles.todayHeader}>
        <Text style={styles.todayTitle}>오늘의 운동</Text>
        <Text style={styles.todaySubtitle}>
          {profile?.goal === 'lose' ? '체중 감량 플랜' : profile?.goal === 'gain' ? '근육 증가 플랜' : '체력 향상 플랜'}
          {completedCount > 0 && ` · ${completedCount}회차`}
        </Text>
      </View>

      <View style={styles.todayParts}>
        {parts.map((part) => (
          <View key={part} style={styles.partChip}>
            <Text style={styles.partChipText}>{BODY_PART_EMOJI[part]} {BODY_PART_LABELS[part]}</Text>
          </View>
        ))}
      </View>

      <View style={styles.todayStats}>
        <View style={styles.todayStat}>
          <Text style={styles.todayStatIcon}>🏋️</Text>
          <Text style={styles.todayStatValue}>{exCount}개 운동</Text>
        </View>
        <View style={styles.todayStat}>
          <Text style={styles.todayStatIcon}>⏱️</Text>
          <Text style={styles.todayStatValue}>~{estMin}분</Text>
        </View>
        <View style={styles.todayStat}>
          <Text style={styles.todayStatIcon}>🔥</Text>
          <Text style={styles.todayStatValue}>~{Math.round(totalSets * 12)}kcal</Text>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.startButton, todayCompleted && styles.startButtonDone]}
        disabled={todayCompleted}
        onPress={() => router.push('/workout')}
      >
        <Text style={styles.startButtonText}>
          {todayCompleted ? '✅ 오늘 운동 완료!' : '🚀 운동 시작하기'}
        </Text>
      </TouchableOpacity>

    </View>
  );
}

// ─── 8주 맨몸 코스 진행 카드 ───
function CourseCard() {
  const profile = useStore((s) => s.profile);
  const setProfile = useStore((s) => s.setProfile);
  if (!profile) return null;
  const length = profile.planWeeks ?? 8;
  const status = getCourseStatus(profile.courseStartedAt, length);
  const start = () => setProfile({ ...profile, courseStartedAt: new Date().toISOString(), planWeeks: profile.planWeeks ?? 8 });

  if (!status) {
    return (
      <View style={courseStyles.card}>
        <Text style={courseStyles.kicker}>🏠 맨몸 홈트 코스</Text>
        <Text style={courseStyles.title}>{length}주 맨몸 코스를 시작해볼까요?</Text>
        <Text style={courseStyles.desc}>기구 없이 집에서. 주차마다 반복·세트·동작 난이도가 조금씩 올라가요.</Text>
        <TouchableOpacity style={courseStyles.btn} onPress={start}>
          <Text style={courseStyles.btnText}>오늘부터 시작</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const pct = Math.min(100, Math.round((status.dayInCourse / (status.length * 7)) * 100));
  return (
    <View style={courseStyles.card}>
      <Text style={courseStyles.kicker}>
        🏠 {status.length}주 맨몸 코스 · {status.finished ? '완주' : `${status.week}주차 · ${status.template.phase}`}
      </Text>
      <Text style={courseStyles.title}>
        {status.finished ? '코스를 끝까지 왔어요! 🎉' : status.template.title}
      </Text>
      <Text style={courseStyles.desc}>
        {status.finished
          ? '1주차와 비교해 푸시업 개수를 다시 세어보세요. 같은 코스를 한 단계 높여 다시 시작할 수 있어요.'
          : status.template.desc}
      </Text>
      <View style={courseStyles.track}>
        <View style={[courseStyles.fill, { width: `${pct}%` }]} />
      </View>
      <View style={courseStyles.weeks}>
        {Array.from({ length: status.length }, (_, i) => (
          <View
            key={i}
            style={[courseStyles.dot, i + 1 < status.week || status.finished ? courseStyles.dotDone : i + 1 === status.week ? courseStyles.dotNow : null]}
          />
        ))}
      </View>
      {status.finished && (
        <TouchableOpacity style={courseStyles.btn} onPress={start}>
          <Text style={courseStyles.btnText}>다시 시작하기</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const courseStyles = StyleSheet.create({
  card: {
    marginHorizontal: Spacing.lg, marginTop: Spacing.md, padding: Spacing.lg,
    backgroundColor: Colors.card, borderRadius: BorderRadius.lg,
    borderWidth: 1, borderColor: 'rgba(78,238,176,0.35)',
  },
  kicker: { color: Colors.primary, fontSize: FontSize.xs, fontWeight: '800' },
  title: { color: Colors.text, fontSize: FontSize.lg, fontWeight: '800', marginTop: 4 },
  desc: { color: Colors.textSecondary, fontSize: FontSize.sm, marginTop: 4, lineHeight: 20 },
  track: { height: 6, backgroundColor: Colors.surface, borderRadius: 3, marginTop: Spacing.md, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: Colors.primary },
  weeks: { flexDirection: 'row', gap: 6, marginTop: Spacing.sm },
  dot: { flex: 1, height: 4, borderRadius: 2, backgroundColor: Colors.surface },
  dotDone: { backgroundColor: Colors.primaryDark },
  dotNow: { backgroundColor: Colors.primary },
  btn: { marginTop: Spacing.md, backgroundColor: Colors.primary, borderRadius: BorderRadius.md, paddingVertical: Spacing.sm + 2, alignItems: 'center' },
  btnText: { color: Colors.background, fontWeight: '800', fontSize: FontSize.md },
});

export default function HomeScreen() {
  const profile = useStore((s) => s.profile);
  const streak = useStore((s) => s.streak);
  const todayCompleted = useStore((s) => s.todayCompleted);
  const workoutLogs = useStore((s) => s.workoutLogs);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* 인사말 */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>안녕하세요, {profile?.name || '회원'}님 👋</Text>
            <Text style={styles.subGreeting}>오늘도 집에서 20분, 맨몸으로!</Text>
          </View>
        </View>

        {/* ① 8주 맨몸 코스 진행 */}
        <CourseCard />

        {/* ② 오늘 운동 시작 */}
        <TodayWorkout />

        {/* ② 스트릭 & 주간 현황 */}
        <View style={{ marginTop: Spacing.lg }}>
          <StreakCard />
          <WeekView />
        </View>

        {/* ③ 습관 시뮬레이션 — 하단, 좌우 비교 */}
        {profile && (
          <MotivationSimulation
            streak={streak}
            todayCompleted={todayCompleted}
            goal={profile.goal}
            currentWeight={profile.weight}
            targetWeight={profile.targetWeight}
            workoutDays={profile.workoutDays ?? [1, 2, 3, 4, 5]}
            completedSessions={workoutLogs.filter((l) => l.completed).length}
          />
        )}

        <View style={{ height: Spacing.xxl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  greeting: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: Colors.text,
  },
  subGreeting: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },

  // Streak Card
  streakCard: {
    marginHorizontal: Spacing.lg,
    backgroundColor: Colors.streakBg,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: '#4D3500',
  },
  streakHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  streakEmoji: {
    fontSize: 48,
  },
  streakCount: {
    fontSize: FontSize.hero,
    fontWeight: '800',
    color: Colors.streak,
  },
  streakLabel: {
    fontSize: FontSize.md,
    color: Colors.streak,
    fontWeight: '600',
    marginTop: -4,
  },
  streakStats: {
    flexDirection: 'row',
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: '#4D3500',
  },
  streakStat: {
    flex: 1,
    alignItems: 'center',
  },
  streakStatValue: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.streak,
  },
  streakStatLabel: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    marginTop: 2,
  },
  streakDivider: {
    width: 1,
    backgroundColor: '#4D3500',
  },

  // Week View
  weekView: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
  },
  weekDay: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  weekDayToday: {},
  weekDayText: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
  weekDayTextToday: {
    color: Colors.primary,
    fontWeight: '700',
  },
  weekDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekDotDone: {
    backgroundColor: Colors.success,
  },
  weekDotToday: {
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  weekDotMissed: {
    backgroundColor: Colors.accent + '30',
  },
  weekDotRest: {
    backgroundColor: Colors.surface,
    opacity: 0.4,
  },

  // Today's Workout
  todayCard: {
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.md,
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
  },
  todayHeader: {
    marginBottom: Spacing.md,
  },
  todayTitle: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: Colors.text,
  },
  todaySubtitle: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  todayParts: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
    flexWrap: 'wrap',
  },
  partChip: {
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  partChipText: {
    color: Colors.primary,
    fontSize: FontSize.sm,
    fontWeight: '600',
  },
  todayStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  todayStat: {
    alignItems: 'center',
  },
  todayStatIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  todayStatValue: {
    fontSize: FontSize.sm,
    color: Colors.text,
    fontWeight: '600',
  },
  startButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  startButtonDone: {
    backgroundColor: Colors.surface,
  },
  startButtonText: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.background,
  },
});
