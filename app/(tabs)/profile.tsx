import { resolveProfile } from '../../data/coach';
import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Modal, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, FontSize, BorderRadius } from '../../constants/theme';
import { useStore, UserProfile } from '../../store/useStore';
import { tr, isEn, fmtKg, fmtCm } from '../../services/i18n';

let Updates: any = null;
try { Updates = require('expo-updates'); } catch (e) {}

export default function ProfileScreen() {
  const profile = useStore((s) => s.profile);
  const setProfile = useStore((s) => s.setProfile);
  const streak = useStore((s) => s.streak);
  const bestStreak = useStore((s) => s.bestStreak);
  const workoutLogs = useStore((s) => s.workoutLogs);
  const [editMode, setEditMode] = useState(false);
  const [editProfile, setEditProfile] = useState<UserProfile | null>(null);
  const [updateMsg, setUpdateMsg] = useState('');
  const [updateLoading, setUpdateLoading] = useState(false);
  const [unitText, setUnitText] = useState({ height: '', weight: '', targetWeight: '' });

  const handleCheckUpdate = async () => {
    if (!Updates) { setUpdateMsg(tr('업데이트 모듈 없음', 'Update module not available')); return; }
    if (Updates.isEnabled === false) {
      setUpdateMsg(tr('이 빌드는 OTA 업데이트를 지원하지 않습니다.\n앱을 재시작하면 자동 업데이트가 적용됩니다.', 'This build doesn\'t support OTA updates.\nUpdates apply automatically when you restart the app.'));
      setTimeout(() => { setUpdateMsg(''); setUpdateLoading(false); }, 5000);
      return;
    }
    try {
      setUpdateLoading(true);
      setUpdateMsg(tr('확인 중...', 'Checking...'));
      const check = await Updates.checkForUpdateAsync();
      if (check.isAvailable) {
        setUpdateMsg(tr('다운로드 중...', 'Downloading...'));
        await Updates.fetchUpdateAsync();
        setUpdateMsg(tr('적용 중...', 'Applying...'));
        await Updates.reloadAsync();
      } else {
        setUpdateMsg(tr('최신 버전입니다.\n(앱 재시작 시 자동 적용됩니다)', 'You\'re up to date.\n(Updates apply when the app restarts)'));
        setTimeout(() => { setUpdateMsg(''); setUpdateLoading(false); }, 3000);
      }
    } catch (e: any) {
      const errMsg = e?.message || tr('오류', 'Error');
      setUpdateMsg(errMsg.slice(0, 120));
      setTimeout(() => { setUpdateMsg(''); setUpdateLoading(false); }, 6000);
    }
  };

  const goalLabels: Record<string, string> = { lose: tr('체중 감량', 'Lose Weight'), gain: tr('근육 증가', 'Build Muscle'), maintain: tr('체력 유지', 'Stay Fit') };
  const expLabels: Record<string, string> = { beginner: tr('초보', 'Beginner'), intermediate: tr('중급', 'Intermediate'), advanced: tr('고급', 'Advanced') };
  const genderLabels: Record<string, string> = { male: tr('남성', 'Male'), female: tr('여성', 'Female') };

  const totalCalories = workoutLogs.reduce((sum, l) => sum + l.calories, 0);
  const totalMinutes = Math.round(workoutLogs.reduce((sum, l) => sum + (l.coach?.seconds ?? l.duration * 60), 0) / 60);

  const handleEdit = () => {
    setEditProfile(profile ? resolveProfile(profile, useStore.getState().quizAnswers) : null);
    // 영어는 lb·inch 로 입력받는다 (저장은 kg·cm)
    if (profile && isEn) {
      setUnitText({
        height: String(Math.round(profile.height / 2.54)),
        weight: String(Math.round(profile.weight * 2.20462)),
        targetWeight: String(Math.round(profile.targetWeight * 2.20462)),
      });
    }
    setEditMode(true);
  };

  const handleSave = () => {
    if (editProfile) {
      setProfile(editProfile);
    }
    setEditMode(false);
  };

  const handleResetOnboarding = () => {
    Alert.alert(
      tr('온보딩 초기화', 'Reset Onboarding'),
      tr('프로필과 운동 기록이 모두 삭제됩니다. 정말 초기화하시겠습니까?', 'Your profile and workout history will be deleted. Are you sure you want to reset?'),
      [
        { text: tr('취소', 'Cancel'), style: 'cancel' },
        {
          text: tr('초기화', 'Reset'),
          style: 'destructive',
          onPress: () => {
            useStore.getState().setOnboarded(false);
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>{tr('프로필', 'Profile')}</Text>

        {/* Avatar & Name */}
        <View style={styles.card}>
          <Text style={styles.avatar}>{profile?.gender === 'female' ? '💪🏻' : '🧑‍💪'}</Text>
          <Text style={styles.name}>{profile?.name || tr('사용자', 'User')}</Text>
          <Text style={styles.goal}>
            {goalLabels[profile?.goal || 'lose']} | {expLabels[profile?.experience || 'beginner']}
          </Text>
          <TouchableOpacity style={styles.editBtn} onPress={handleEdit}>
            <Text style={styles.editBtnText}>{tr('프로필 수정', 'Edit Profile')}</Text>
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>🔥 {streak}</Text>
            <Text style={styles.statLabel}>{tr('현재 스트릭', 'Streak')}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>🏆 {bestStreak}</Text>
            <Text style={styles.statLabel}>{tr('최고 기록', 'Best')}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>📅 {workoutLogs.filter(l => l.completed).length}</Text>
            <Text style={styles.statLabel}>{tr('총 운동', 'Workouts')}</Text>
          </View>
        </View>

        {/* Lifetime stats */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>{tr('누적 기록', 'All-Time Stats')}</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>{tr('총 운동 시간', 'Total workout time')}</Text>
            <Text style={styles.infoValue}>{tr(`${totalMinutes}분 (${Math.round(totalMinutes / 60)}시간)`, `${totalMinutes} min (${Math.round(totalMinutes / 60)} hr)`)}</Text>
          </View>
          <View style={styles.infoRow}>
            {profile?.courseStartedAt ? <>
              <Text style={styles.infoLabel}>{tr('완료한 코칭 구간', 'Completed work intervals')}</Text>
              <Text style={styles.infoValue}>{workoutLogs.reduce((n,l) => n + (l.coach?.intervals ?? 0), 0)}</Text>
            </> : <>
              <Text style={styles.infoLabel}>{tr('총 소모 칼로리', 'Total calories burned')}</Text>
              <Text style={styles.infoValue}>{totalCalories.toLocaleString()} kcal</Text>
            </>}
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>{tr('평균 운동 시간', 'Avg workout time')}</Text>
            <Text style={styles.infoValue}>
              {workoutLogs.length > 0 ? Math.round(totalMinutes / workoutLogs.length) : 0}{tr('분', ' min')}
            </Text>
          </View>
        </View>

        {/* Body info */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>{tr('신체 정보', 'Body Info')}</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>{tr('성별', 'Gender')}</Text>
            <Text style={styles.infoValue}>{genderLabels[profile?.gender || 'male']}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>{tr('나이', 'Age')}</Text>
            <Text style={styles.infoValue}>{profile?.age || '-'}{tr('세', '')}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>{tr('키', 'Height')}</Text>
            <Text style={styles.infoValue}>{profile?.height ? fmtCm(profile.height) : '-'}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>{tr('현재 체중', 'Current weight')}</Text>
            <Text style={styles.infoValue}>{profile?.weight ? fmtKg(profile.weight) : '-'}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>{tr('목표 체중', 'Target weight')}</Text>
            <Text style={styles.infoValue}>{profile?.targetWeight ? fmtKg(profile.targetWeight) : '-'}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>{tr('운동 요일', 'Workout days')}</Text>
            <Text style={styles.infoValue}>
              {profile?.workoutDays?.map((d) => tr(['일', '월', '화', '수', '목', '금', '토'], ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'])[d]).join(', ') || '-'}
            </Text>
          </View>
        </View>

        {/* Settings */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>{tr('설정', 'Settings')}</Text>
          <TouchableOpacity style={styles.settingRow}>
            <Text style={styles.settingLabel}>{tr('⭐ 프리미엄 구독 (광고 제거)', '⭐ Premium (remove ads)')}</Text>
            <Text style={styles.settingArrow}>→</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.settingRow} onPress={handleResetOnboarding}>
            <Text style={[styles.settingLabel, { color: Colors.accent }]}>{tr('🔄 온보딩 다시 하기', '🔄 Redo onboarding')}</Text>
            <Text style={styles.settingArrow}>→</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.settingRow} onPress={handleCheckUpdate} disabled={updateLoading}>
            <Text style={styles.settingLabel}>
              {updateLoading ? '🔄 ' : '⬇️ '}{tr('업데이트 확인', 'Check for updates')}
            </Text>
            {updateLoading ? <ActivityIndicator size="small" color={Colors.primary} /> : <Text style={styles.settingArrow}>→</Text>}
          </TouchableOpacity>
          {updateMsg ? (
            <Text style={{ color: Colors.primary, fontSize: FontSize.xs, paddingHorizontal: Spacing.sm, paddingBottom: Spacing.sm }}>
              {updateMsg}
            </Text>
          ) : null}
        </View>

        {/* Version history */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>{tr('업데이트 이력', 'Version History')}</Text>
          {[
            {
              version: 'v1.1.1',
              date: '2026-02-23',
              changes: tr(
                ['TTS→mp3 교체: 잠금화면 음성 끊김 수정', 'AI 체형분석 오류 메시지 개선', '현재 OTA 버전 정보 표시'],
                ['Switched TTS to mp3: fixed voice cutting out on lock screen', 'Better AI body analysis error messages', 'Shows current OTA version'],
              ),
            },
            {
              version: 'v1.1.0',
              date: '2026-02-23',
              changes: tr(
                ['오디오 코칭 모드 추가', 'A/B/C 분할 루틴 시스템', '코칭 일시정지/재개 기능', '앱 리브랜딩: 울트라바디(UltraBody)'],
                ['Added audio coaching mode', 'A/B/C split routine system', 'Pause/resume coaching', 'Rebranded as UltraBody'],
              ),
            },
            {
              version: 'v1.0.2',
              date: '2026-02-23',
              changes: tr(
                ['화면 꺼져도 운동 카운팅 음성 유지 (백그라운드 재생)', 'Android 포그라운드 서비스 지원'],
                ['Rep-count voice keeps going with the screen off (background audio)', 'Android foreground service support'],
              ),
            },
            {
              version: 'v1.0.1',
              date: '2026-02-21',
              changes: tr(['운동 자동 카운팅 기능 추가', '한국어 음성 코칭'], ['Added automatic rep counting', 'Korean voice coaching']),
            },
            {
              version: 'v1.0.0',
              date: '2026-02-01',
              changes: tr(['최초 출시', 'AI 맞춤 운동 플랜', '스트릭 & 운동 기록'], ['Initial release', 'AI personalized workout plans', 'Streaks & workout history']),
            },
          ].map((item) => (
            <View key={item.version} style={styles.versionItem}>
              <View style={styles.versionHeader}>
                <Text style={styles.versionTag}>{item.version}</Text>
                <Text style={styles.versionDate}>{item.date}</Text>
              </View>
              {item.changes.map((c, i) => (
                <Text key={i} style={styles.versionChange}>· {c}</Text>
              ))}
            </View>
          ))}
        </View>

        {/* App info */}
        <View style={styles.appInfo}>
          <Text style={styles.appInfoText}>{tr('울트라바디 UltraBody v1.1.0', 'UltraBody v1.1.0')}</Text>
          <Text style={styles.appInfoText}>{tr('나만의 AI 운동 습관', 'Your AI workout habit')}</Text>
          <Text style={{ color: Colors.textMuted, fontSize: 10, marginTop: 4, textAlign: 'center' }}>
            {Updates?.updateId
              ? `OTA: ${String(Updates.updateId).slice(0, 8)}...`
              : Updates?.isEmbeddedLaunch === false
                ? tr('OTA 적용됨', 'OTA applied')
                : tr('기본 번들', 'Built-in bundle')}
          </Text>
          <Text style={{ color: Colors.textMuted, fontSize: 10, textAlign: 'center' }}>
            {`ch: ${Updates?.channel || '-'} | rt: ${Updates?.runtimeVersion || '-'}`}
          </Text>
        </View>

        <View style={{ height: Spacing.xxl }} />
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal visible={editMode} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setEditMode(false)}>
                <Text style={styles.modalCancel}>{tr('취소', 'Cancel')}</Text>
              </TouchableOpacity>
              <Text style={styles.modalTitle}>{tr('프로필 수정', 'Edit Profile')}</Text>
              <TouchableOpacity onPress={handleSave}>
                <Text style={styles.modalSave}>{tr('저장', 'Save')}</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {editProfile && (
                <>
                  <Text style={styles.editLabel}>{tr('이름', 'Name')}</Text>
                  <TextInput
                    style={styles.editInput}
                    value={editProfile.name}
                    onChangeText={(v) => setEditProfile({ ...editProfile, name: v })}
                    placeholder={tr('이름', 'Name')}
                    placeholderTextColor={Colors.textMuted}
                  />

                  <Text style={styles.editLabel}>{tr('나이', 'Age')}</Text>
                  <TextInput
                    style={styles.editInput}
                    value={String(editProfile.age)}
                    onChangeText={(v) => setEditProfile({ ...editProfile, age: parseInt(v) || 0 })}
                    keyboardType="numeric"
                    placeholderTextColor={Colors.textMuted}
                  />

                  <Text style={styles.editLabel}>{tr('키 (cm)', 'Height (in)')}</Text>
                  <TextInput
                    style={styles.editInput}
                    value={isEn ? unitText.height : String(editProfile.height)}
                    onChangeText={(v) => {
                      if (!isEn) return setEditProfile({ ...editProfile, height: parseInt(v) || 0 });
                      setUnitText({ ...unitText, height: v });
                      setEditProfile({ ...editProfile, height: Math.round((parseFloat(v) || 0) * 2.54) });
                    }}
                    keyboardType="numeric"
                    placeholderTextColor={Colors.textMuted}
                  />

                  <Text style={styles.editLabel}>{tr('현재 체중 (kg)', 'Current weight (lb)')}</Text>
                  <TextInput
                    style={styles.editInput}
                    value={isEn ? unitText.weight : String(editProfile.weight)}
                    onChangeText={(v) => {
                      if (!isEn) return setEditProfile({ ...editProfile, weight: parseFloat(v) || 0 });
                      setUnitText({ ...unitText, weight: v });
                      setEditProfile({ ...editProfile, weight: Math.round((parseFloat(v) || 0) * 0.45359237 * 10) / 10 });
                    }}
                    keyboardType="numeric"
                    placeholderTextColor={Colors.textMuted}
                  />

                  <Text style={styles.editLabel}>{tr('목표 체중 (kg)', 'Target weight (lb)')}</Text>
                  <TextInput
                    style={styles.editInput}
                    value={isEn ? unitText.targetWeight : String(editProfile.targetWeight)}
                    onChangeText={(v) => {
                      if (!isEn) return setEditProfile({ ...editProfile, targetWeight: parseFloat(v) || 0 });
                      setUnitText({ ...unitText, targetWeight: v });
                      setEditProfile({ ...editProfile, targetWeight: Math.round((parseFloat(v) || 0) * 0.45359237 * 10) / 10 });
                    }}
                    keyboardType="numeric"
                    placeholderTextColor={Colors.textMuted}
                  />

                  <Text style={styles.editLabel}>{tr('목표', 'Goal')}</Text>
                  <View style={styles.optionRow}>
                    {(['lose', 'gain', 'maintain'] as const).map((g) => (
                      <TouchableOpacity
                        key={g}
                        style={[styles.optionBtn, editProfile.goal === g && styles.optionBtnActive]}
                        onPress={() => setEditProfile({ ...editProfile, goal: g })}
                      >
                        <Text style={[styles.optionText, editProfile.goal === g && styles.optionTextActive]}>
                          {goalLabels[g]}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  {editProfile.courseStartedAt && <>
                    <Text style={styles.editLabel}>{tr('운동 시간 (분)', 'Session length (min)')}</Text>
                    <View style={styles.optionRow}>
                      {[15,20,30,45].map(n => <TouchableOpacity key={n}
                        style={[styles.optionBtn, editProfile.sessionMinutes === n && styles.optionBtnActive]}
                        onPress={() => setEditProfile({...editProfile, sessionMinutes:n})}>
                        <Text style={[styles.optionText, editProfile.sessionMinutes === n && styles.optionTextActive]}>{n}</Text>
                      </TouchableOpacity>)}
                    </View>
                    <Text style={styles.editLabel}>{tr('지금 가능한 푸시업 횟수', 'Current push-up capacity')}</Text>
                    <View style={styles.optionRow}>
                      {['0','1-5','6-15','16+'].map(n => <TouchableOpacity key={n}
                        style={[styles.optionBtn, editProfile.pushups === n && styles.optionBtnActive]}
                        onPress={() => setEditProfile({...editProfile, pushups:n})}>
                        <Text style={[styles.optionText, editProfile.pushups === n && styles.optionTextActive]}>{n}</Text>
                      </TouchableOpacity>)}
                    </View>
                  </>}
                  <Text style={styles.editLabel}>{tr('경험 수준', 'Experience')}</Text>
                  <View style={styles.optionRow}>
                    {(['beginner', 'intermediate', 'advanced'] as const).map((e) => (
                      <TouchableOpacity
                        key={e}
                        style={[styles.optionBtn, editProfile.experience === e && styles.optionBtnActive]}
                        onPress={() => setEditProfile({ ...editProfile, experience: e })}
                      >
                        <Text style={[styles.optionText, editProfile.experience === e && styles.optionTextActive]}>
                          {expLabels[e]}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, padding: Spacing.lg },
  title: { fontSize: FontSize.xxl, fontWeight: '700', color: Colors.text, marginBottom: Spacing.lg },
  card: {
    backgroundColor: Colors.card, borderRadius: BorderRadius.lg, padding: Spacing.lg,
    alignItems: 'center', marginBottom: Spacing.md,
  },
  avatar: { fontSize: 64, marginBottom: Spacing.sm },
  name: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.text },
  goal: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: Spacing.xs },
  editBtn: {
    marginTop: Spacing.md, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.xs,
    borderWidth: 1, borderColor: Colors.primary, borderRadius: BorderRadius.full,
  },
  editBtnText: { color: Colors.primary, fontSize: FontSize.sm, fontWeight: '600' },

  statsRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  statCard: {
    flex: 1, backgroundColor: Colors.card, borderRadius: BorderRadius.md,
    padding: Spacing.md, alignItems: 'center',
  },
  statValue: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.text },
  statLabel: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: Spacing.xs },

  sectionTitle: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.text, marginBottom: Spacing.md, alignSelf: 'flex-start' },
  infoRow: {
    flexDirection: 'row', justifyContent: 'space-between', width: '100%',
    paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.cardBorder,
  },
  infoLabel: { fontSize: FontSize.md, color: Colors.textSecondary },
  infoValue: { fontSize: FontSize.md, color: Colors.text, fontWeight: '600' },

  settingRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    width: '100%', paddingVertical: Spacing.md,
    borderBottomWidth: 1, borderBottomColor: Colors.cardBorder,
  },
  settingLabel: { fontSize: FontSize.md, color: Colors.text },
  settingArrow: { fontSize: FontSize.md, color: Colors.textMuted },

  appInfo: { alignItems: 'center', marginTop: Spacing.lg },
  appInfoText: { fontSize: FontSize.xs, color: Colors.textMuted },

  versionItem: { width: '100%', marginBottom: Spacing.md },
  versionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.xs },
  versionTag: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.primary },
  versionDate: { fontSize: FontSize.xs, color: Colors.textMuted },
  versionChange: { fontSize: FontSize.sm, color: Colors.textSecondary, lineHeight: 20 },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalContent: {
    backgroundColor: Colors.card, borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl, padding: Spacing.lg,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  modalCancel: { color: Colors.textMuted, fontSize: FontSize.md },
  modalTitle: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.text },
  modalSave: { color: Colors.primary, fontSize: FontSize.md, fontWeight: '700' },

  editLabel: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: Spacing.md, marginBottom: Spacing.xs },
  editInput: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.md,
    padding: Spacing.md, color: Colors.text, fontSize: FontSize.md,
  },
  optionRow: { flexDirection: 'row', gap: Spacing.sm },
  optionBtn: {
    flex: 1, paddingVertical: Spacing.sm, backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md, alignItems: 'center',
  },
  optionBtnActive: { backgroundColor: Colors.primary },
  optionText: { color: Colors.textMuted, fontSize: FontSize.sm, fontWeight: '600' },
  optionTextActive: { color: Colors.background },
});
