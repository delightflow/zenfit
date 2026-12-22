import { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView, Dimensions, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Colors, Spacing, FontSize, BorderRadius } from '../../constants/theme';
import { useStore, UserProfile } from '../../store/useStore';
import { tr, isEn } from '../../services/i18n';

const { width } = Dimensions.get('window');

type Step = 'welcome' | 'name' | 'gender' | 'body' | 'goal' | 'focus' | 'experience' | 'pushup' | 'schedule' | 'duration' | 'recommend' | 'done';

const STEPS: Step[] = ['welcome', 'name', 'gender', 'body', 'goal', 'focus', 'experience', 'pushup', 'schedule', 'duration', 'recommend', 'done'];

export default function OnboardingScreen() {
  const purchase = useStore((s) => s.purchase);
  const setProfile = useStore((s) => s.setProfile);
  const setOnboarded = useStore((s) => s.setOnboarded);

  const [step, setStep] = useState<Step>('welcome');
  const [name, setName] = useState('');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [age, setAge] = useState('25');
  // 영어는 키 inch, 체중 lb 로 입력받고 finish() 에서 cm·kg 로 바꿔 저장한다
  const [height, setHeight] = useState(tr('175', '69'));
  const [weight, setWeight] = useState(tr('75', '165'));
  const [targetWeight, setTargetWeight] = useState(tr('70', '154'));
  const [goal, setGoal] = useState<'lose' | 'gain' | 'maintain'>('lose');
  const [experience, setExperience] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner');
  const [workoutDays, setWorkoutDays] = useState<number[]>([1, 3, 5]); // Mon, Wed, Fri
  const [workoutFreq, setWorkoutFreq] = useState<number>(3); // 주간 운동 횟수

  // 맨몸 체력 체크: 푸시업 최대 개수 → 시작 난이도 보정
  const [pushups, setPushups] = useState<'0' | '1-5' | '6-15' | '16+'>('1-5');

  const stepIndex = STEPS.indexOf(step);
  const progress = (stepIndex / (STEPS.length - 1)) * 100;

  const next = () => {
    if (step === 'schedule' && purchase) return setStep('recommend');
    const idx = STEPS.indexOf(step);
    if (idx < STEPS.length - 1) setStep(STEPS[idx + 1]);
  };

  const finish = () => {
    const bw = isEn ? Math.round((parseFloat(weight) || 165) * 0.45359237 * 10) / 10 : parseInt(weight) || 75;
    const selectedGoal = GOAL_OPTIONS.find((o) => o.key === goalKey)?.goal ?? goal;

    // 푸시업 체크로 난이도 보정: 경험이 있어도 맨몸 기초가 약하면 한 단계 낮춰 시작
    const level: typeof experience =
      pushups === '0' ? 'beginner'
      : pushups === '1-5' && experience === 'advanced' ? 'intermediate'
      : pushups === '16+' && experience === 'beginner' ? 'intermediate'
      : experience;

    const profile: UserProfile = {
      name,
      gender,
      age: parseInt(age) || 25,
      height: isEn ? Math.round((parseFloat(height) || 69) * 2.54) : parseInt(height) || 175,
      weight: bw,
      targetWeight: isEn ? Math.round((parseFloat(targetWeight) || 154) * 0.45359237 * 10) / 10 : parseInt(targetWeight) || 70,
      goal: selectedGoal,
      experience: level,
      workoutDays,
      focusAreas,
      planWeeks: purchase?.weeks ?? (durationMode === 'custom-weeks' ? (parseInt(customWeeks) || 8) : planWeeks),
      courseStartedAt: purchase?.paidAt ?? new Date().toISOString(),
    };
    setProfile(profile);
    setOnboarded(true);
    router.replace('/(tabs)');
  };

  const FREQ_TO_DAYS: Record<number, number[]> = {
    1: [1], 2: [1, 4], 3: [1, 3, 5],
    4: [1, 2, 4, 5], 5: [1, 2, 3, 4, 5], 6: [1, 2, 3, 4, 5, 6],
  };

  const selectFreq = (freq: number) => {
    setWorkoutFreq(freq);
    setWorkoutDays(FREQ_TO_DAYS[freq] ?? [1, 3, 5]);
  };

  const GOAL_OPTIONS = [
    { key: 'start',  goal: 'gain' as const,     icon: '🌱', label: tr('맨몸 운동 시작', 'Start Bodyweight Training'), desc: tr('기구 없이 기초 체력과 자세부터 다져요', 'Build basic fitness and good form, no equipment') },
    { key: 'muscle', goal: 'gain' as const,     icon: '💪', label: tr('근육량 증가', 'Build Muscle'),           desc: tr('근육을 키워 더 강하고 균형 잡힌 몸을 만들어요', 'Grow muscle for a stronger, more balanced body') },
    { key: 'diet',   goal: 'lose' as const,     icon: '🔥', label: tr('다이어트', 'Lose Weight'),              desc: tr('체중을 감량하고 건강한 체형을 만들어요', 'Drop weight and get a healthy shape') },
    { key: 'target', goal: 'maintain' as const, icon: '🎯', label: tr('특정 부위 공략', 'Target Specific Areas'),        desc: tr('특정 부위를 집중적으로 강화하고 개선해요', 'Focus on strengthening and improving specific areas') },
    { key: 'habit',  goal: 'maintain' as const, icon: '💚', label: tr('건강한 습관 만들기', 'Build Healthy Habits'),    desc: tr('꾸준히 실천할 수 있는 건강한 습관을 만들어요', 'Create healthy habits you can stick with') },
    { key: 'sports', goal: 'maintain' as const, icon: '⚡', label: tr('스포츠 능력 강화', 'Boost Athletic Performance'),      desc: tr('운동 능력을 높여 더 나은 퍼포먼스를 달성해요', 'Improve your athleticism and perform better') },
  ];
  const [goalKey, setGoalKey] = useState<string>('start');
  const [planWeeks, setPlanWeeks] = useState<number>(purchase?.weeks ?? 8);
  const [customWeeks, setCustomWeeks] = useState<string>('');
  const [durationMode, setDurationMode] = useState<'preset' | 'custom-weeks' | 'custom-date'>('preset');
  const [focusAreas, setFocusAreas] = useState<string[]>([]);
  const [recommendIndex, setRecommendIndex] = useState(0);
  const recommendScrollRef = useRef<ScrollView>(null);

  const FOCUS_OPTIONS = [
    '평생 숙제 다이어트', '뱃살, 옆구리살 빼기', '팔뚝 군살 제거', '슬림한 하체 라인 만들기',
    '벌크업 하기', '넓은 어깨 갖기', '마른 몸 벗어나기', '굵고 큰 팔 만들기',
    '탄탄한 몸 만들기', '힙업', '하체 근력 강화', '직각 어깨 갖기',
    '전체적인 근육량 증가', '선명한 복근 만들기', '심폐 지구력 향상',
    '체력 향상', '체지방 제거', '체중 증가',
    '민첩성 향상', '유연성 향상', '근력 향상', '지구력 향상', '신체 균형 향상',
  ];
  // focusAreas 값은 한국어 그대로 저장·비교하고, 화면에만 영어로 보여준다
  const FOCUS_EN: Record<string, string> = {
    '평생 숙제 다이어트': 'Finally lose the weight', '뱃살, 옆구리살 빼기': 'Lose belly & love handles',
    '팔뚝 군살 제거': 'Tone flabby arms', '슬림한 하체 라인 만들기': 'Slimmer legs',
    '벌크업 하기': 'Bulk up', '넓은 어깨 갖기': 'Broader shoulders', '마른 몸 벗어나기': 'Stop being skinny',
    '굵고 큰 팔 만들기': 'Bigger arms', '탄탄한 몸 만들기': 'Get toned', '힙업': 'Lift your glutes',
    '하체 근력 강화': 'Stronger legs', '직각 어깨 갖기': 'Square shoulders',
    '전체적인 근육량 증가': 'More overall muscle', '선명한 복근 만들기': 'Defined abs',
    '심폐 지구력 향상': 'Better cardio endurance', '체력 향상': 'Better fitness', '체지방 제거': 'Burn body fat',
    '체중 증가': 'Gain weight', '민첩성 향상': 'Better agility', '유연성 향상': 'Better flexibility',
    '근력 향상': 'More strength', '지구력 향상': 'More endurance', '신체 균형 향상': 'Better balance',
  };
  // 플랜 난이도 값도 비교에 쓰이므로 화면에서만 바꾼다
  const LEVEL_EN: Record<string, string> = { '입문': 'Starter', '초급': 'Beginner', '중급': 'Intermediate', '고급 이상': 'Advanced+' };

  const getEndDate = (weeks: number) => {
    const d = new Date();
    d.setDate(d.getDate() + weeks * 7);
    const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return tr(
      `${d.getFullYear()}년 ${String(d.getMonth() + 1).padStart(2, '0')}월 ${String(d.getDate()).padStart(2, '0')}일 종료`,
      `Ends ${MONTHS_EN[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`,
    );
  };

  const DURATION_PRESETS = [
    { weeks: 12, desc: tr('더 긴 운동 기간을 원할 때 추천', 'Best if you want a longer program') },
    { weeks: 8,  desc: tr('균형 잡힌 운동 기간을 원할 때 추천', 'Best for a balanced program length') },
    { weeks: 6,  desc: tr('단기간 집중 운동을 원할 때 추천', 'Best for a short, focused push') },
  ];

  const ALL_PLANS = [
    { id: 'abs', icon: '🎯', badge: 'PREMIUM', title: tr('복근 조각 플랜', 'Sculpted Abs Plan'), levels: ['입문', '초급', '중급', '고급 이상'], desc: tr('복부 근육을 세밀하게 나누어 조각처럼 만드는 플랜이에요. 코어를 단단히 다져 선명하고 강한 복근을 완성해 보세요.', 'A plan that works every part of your abs to sculpt them. Build a solid core for strong, defined abs.'), goals: ['lose', 'maintain'], focus: ['선명한 복근 만들기', '탄탄한 몸 만들기'] },
    { id: 'bulk', icon: '💪', badge: null, title: tr('벌크업 플랜', 'Bulk-Up Plan'), levels: ['입문', '초급', '중급', '고급 이상'], desc: tr('벌크업은 체중과 근육량을 동시에 늘릴 수 있는 과정이에요. 마른 몸이 고민이거나 더 큰 몸을 원한다면 도전해 보세요!', 'Bulking adds body weight and muscle at the same time. If you\'re tired of being skinny or want a bigger frame, give it a shot!'), goals: ['gain'], focus: ['벌크업 하기', '전체적인 근육량 증가', '굵고 큰 팔 만들기', '마른 몸 벗어나기'] },
    { id: 'diet', icon: '🔥', badge: null, title: tr('체지방 제거 플랜', 'Fat Burn Plan'), levels: ['입문', '초급', '중급'], desc: tr('유산소와 맨몸 근력 운동을 조합해 체지방을 효과적으로 태우는 플랜이에요. 건강한 다이어트를 도와드려요.', 'Combines cardio and bodyweight strength work to burn fat efficiently. We\'ll help you lose weight the healthy way.'), goals: ['lose'], focus: ['평생 숙제 다이어트', '뱃살, 옆구리살 빼기', '체지방 제거'] },
    { id: 'lower', icon: '🦵', badge: null, title: tr('하체 집중 플랜', 'Lower Body Plan'), levels: ['입문', '초급', '중급', '고급 이상'], desc: tr('하체 근육을 집중적으로 강화하는 플랜이에요. 탄탄한 하체와 힙업 효과를 동시에 얻을 수 있어요.', 'Focuses on strengthening your lower body. Get toned legs and lifted glutes at the same time.'), goals: ['maintain', 'lose'], focus: ['슬림한 하체 라인 만들기', '힙업', '하체 근력 강화'] },
    { id: 'shoulder', icon: '⚡', badge: null, title: tr('어깨 & 등 완성 플랜', 'Shoulders & Back Plan'), levels: ['중급', '고급 이상'], desc: tr('넓고 강한 어깨와 두꺼운 등을 만드는 플랜이에요. 직각 어깨와 V라인을 동시에 완성해요.', 'Builds broad, strong shoulders and a thick back. Get square shoulders and a V-taper together.'), goals: ['gain', 'maintain'], focus: ['넓은 어깨 갖기', '직각 어깨 갖기'] },
    { id: 'beginner', icon: '🌱', badge: 'NEW', title: tr('초보자 기초 플랜', 'Beginner Basics Plan'), levels: ['입문'], desc: tr('운동 처음이어도 괜찮아요. 기초 체력과 올바른 자세부터 차근차근 만들어가는 플랜이에요.', 'New to working out? No problem. This plan builds basic fitness and proper form step by step.'), goals: ['gain', 'lose', 'maintain'], focus: ['마른 몸 벗어나기', '건강한 습관 만들기'] },
    { id: 'cardio', icon: '💚', badge: null, title: tr('심폐 지구력 향상 플랜', 'Cardio Endurance Plan'), levels: ['입문', '초급', '중급'], desc: tr('유산소 능력과 지구력을 향상시키는 플랜이에요. 체력이 눈에 띄게 좋아지는 것을 느끼실 거예요.', 'Improves your aerobic capacity and endurance. You\'ll feel your fitness noticeably improve.'), goals: ['maintain'], focus: ['심폐 지구력 향상', '체력 향상', '지구력 향상'] },
    { id: 'shaping', icon: '🔥', badge: null, title: tr('쉐이핑 플랜', 'Body Shaping Plan'), levels: ['입문', '초급', '중급', '고급 이상'], desc: tr('군살 없는 탄탄한 몸매를 만들기를 원하시는 분들께 추천 드려요. 칼로리 소모와 근육량 증가를 균형있게 조합하는데 초점을 맞춘 플랜이에요.', 'Recommended if you want a lean, toned body. This plan balances calorie burn with muscle gain.'), goals: ['lose', 'maintain'], focus: ['탄탄한 몸 만들기', '체지방 제거', '평생 숙제 다이어트'] },
    { id: 'wide-shoulder', icon: '⚡', badge: 'PREMIUM', title: tr('넓은 어깨 만들기', 'Broad Shoulders Plan'), levels: ['입문', '초급', '중급', '고급 이상'], desc: tr('어깨 근육을 집중적으로 키워 남성스러운 역삼각형 체형을 완성하는 플랜이에요. 넓은 어깨와 균형 잡힌 상체 비율을 만들어 보세요.', 'Focuses on building your shoulders for a classic V-shaped physique. Get broad shoulders and balanced upper-body proportions.'), goals: ['gain', 'maintain'], focus: ['넓은 어깨 갖기', '직각 어깨 갖기'] },
  ];

  const getRecommendedPlans = () => {
    const selectedGoal = GOAL_OPTIONS.find((o) => o.key === goalKey)?.goal ?? 'maintain';
    const scored = ALL_PLANS.map((p) => {
      let score = 0;
      if (p.goals.includes(selectedGoal)) score += 3;
      focusAreas.forEach((fa) => { if (p.focus.includes(fa)) score += 2; });
      if (experience === 'beginner' && p.levels.includes('입문')) score += 1;
      if (experience === 'intermediate' && p.levels.includes('중급')) score += 1;
      if (experience === 'advanced' && p.levels.includes('고급 이상')) score += 1;
      return { ...p, score };
    });
    return scored.sort((a, b) => b.score - a.score).slice(0, 7);
  };

  const toggleFocus = (item: string) => {
    setFocusAreas((prev) =>
      prev.includes(item) ? prev.filter((f) => f !== item) : [...prev, item]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {step !== 'welcome' && (
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
      )}

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {step === 'welcome' && (
          <View style={styles.center}>
            <Text style={styles.logo}>🏠💪</Text>
            <Text style={styles.appName}>{tr('울트라바디', 'UltraBody')}</Text>
            <Text style={styles.tagline}>{tr('기구 없이, 집에서 하는 8주 맨몸 코스', 'An 8-week bodyweight program at home, no equipment')}</Text>
            <Text style={styles.description}>
              {tr(
                '하루 20분, 매트 한 장이면 충분해요.\n주차마다 조금씩 강도를 올려드릴게요.',
                'All you need is 20 minutes a day and a mat.\nWe\'ll turn up the intensity a little each week.',
              )}
            </Text>
            <TouchableOpacity style={styles.primaryButton} onPress={next}>
              <Text style={styles.primaryButtonText}>{tr('시작하기 🚀', 'Get Started 🚀')}</Text>
            </TouchableOpacity>
          </View>
        )}

        {step === 'name' && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepEmoji}>👋</Text>
            <Text style={styles.stepTitle}>{tr('이름이 뭐예요?', "What's your name?")}</Text>
            <TextInput
              style={styles.textInput}
              value={name}
              onChangeText={setName}
              placeholder={tr('이름 입력', 'Enter your name')}
              placeholderTextColor={Colors.textMuted}
              autoFocus
            />
            <TouchableOpacity
              style={[styles.primaryButton, !name && styles.disabledButton]}
              onPress={next}
              disabled={!name}
            >
              <Text style={styles.primaryButtonText}>{tr('다음', 'Next')}</Text>
            </TouchableOpacity>
          </View>
        )}

        {step === 'gender' && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepEmoji}>🧬</Text>
            <Text style={styles.stepTitle}>{tr('성별을 선택해주세요', 'Select your gender')}</Text>
            <View style={styles.optionsRow}>
              <TouchableOpacity
                style={[styles.optionCard, gender === 'male' && styles.optionCardSelected]}
                onPress={() => setGender('male')}
              >
                <Text style={styles.optionEmoji}>🧑</Text>
                <Text style={[styles.optionText, gender === 'male' && styles.optionTextSelected]}>{tr('남성', 'Male')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.optionCard, gender === 'female' && styles.optionCardSelected]}
                onPress={() => setGender('female')}
              >
                <Text style={styles.optionEmoji}>👩</Text>
                <Text style={[styles.optionText, gender === 'female' && styles.optionTextSelected]}>{tr('여성', 'Female')}</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity style={styles.primaryButton} onPress={next}>
              <Text style={styles.primaryButtonText}>{tr('다음', 'Next')}</Text>
            </TouchableOpacity>
          </View>
        )}

        {step === 'body' && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepEmoji}>📏</Text>
            <Text style={styles.stepTitle}>{tr('신체 정보를 알려주세요', 'Tell us about your body')}</Text>
            {[
              { label: tr('나이', 'Age'), value: age, set: setAge, unit: tr('세', 'yrs') },
              { label: tr('키', 'Height'), value: height, set: setHeight, unit: tr('cm', 'in') },
              { label: tr('현재 체중', 'Current weight'), value: weight, set: setWeight, unit: tr('kg', 'lb') },
              { label: tr('목표 체중', 'Target weight'), value: targetWeight, set: setTargetWeight, unit: tr('kg', 'lb') },
            ].map((field) => (
              <View key={field.label} style={styles.inputRow}>
                <Text style={styles.inputLabel}>{field.label}</Text>
                <View style={styles.inputGroup}>
                  <TextInput
                    style={styles.numberInput}
                    value={field.value}
                    onChangeText={field.set}
                    keyboardType="numeric"
                    placeholderTextColor={Colors.textMuted}
                  />
                  <Text style={styles.inputUnit}>{field.unit}</Text>
                </View>
              </View>
            ))}
            <TouchableOpacity style={styles.primaryButton} onPress={next}>
              <Text style={styles.primaryButtonText}>{tr('다음', 'Next')}</Text>
            </TouchableOpacity>
          </View>
        )}

        {step === 'goal' && (
          <View style={styles.stepContainer}>
            <Text style={styles.aiCoachLabel}>{tr('AI 코치 플랜 추천', 'AI Coach Plan')}</Text>
            <Text style={styles.stepTitle}>{tr('가장 중요한 목표는\n무엇인가요?', "What's your\nmain goal?")}</Text>
            <Text style={styles.stepSubtitle}>{tr('적절한 운동 추천에 필요해요!', 'This helps us recommend the right workouts!')}</Text>
            {GOAL_OPTIONS.map((item) => (
              <TouchableOpacity
                key={item.key}
                style={[styles.goalCard, goalKey === item.key && styles.goalCardSelected]}
                onPress={() => setGoalKey(item.key)}
              >
                <Text style={styles.goalEmoji}>{item.icon}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.goalLabel, goalKey === item.key && styles.goalLabelSelected]}>{item.label}</Text>
                  <Text style={styles.goalDesc}>{item.desc}</Text>
                </View>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={[styles.primaryButton, { marginTop: Spacing.lg }]} onPress={next}>
              <Text style={styles.primaryButtonText}>{tr('다음', 'Next')}</Text>
            </TouchableOpacity>
          </View>
        )}

        {step === 'focus' && (
          <View style={styles.stepContainer}>
            <Text style={styles.aiCoachLabel}>{tr('AI 코치 플랜 추천', 'AI Coach Plan')}</Text>
            <Text style={styles.stepTitle}>{tr('어떤 부분에 초점을 맞춰\n운동하고 싶으신가요?', 'What do you want\nto focus on?')}</Text>
            <Text style={styles.stepSubtitle}>{tr('여러 목표를 선택하면, 구체적인 운동 추천에 도움이 돼요', 'Picking several goals helps us tailor your workouts')}</Text>
            <View style={styles.chipsWrap}>
              {FOCUS_OPTIONS.map((item) => (
                <TouchableOpacity
                  key={item}
                  style={[styles.chip, focusAreas.includes(item) && styles.chipSelected]}
                  onPress={() => toggleFocus(item)}
                >
                  <Text style={[styles.chipText, focusAreas.includes(item) && styles.chipTextSelected]}>
                    {tr(item, FOCUS_EN[item] ?? item)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.focusHint}>{tr('2개 이상 선택해 주세요', 'Pick at least 2')}</Text>
            <TouchableOpacity
              style={[styles.primaryButton, { marginTop: Spacing.md }, focusAreas.length < 2 && styles.disabledButton]}
              onPress={next}
              disabled={focusAreas.length < 2}
            >
              <Text style={styles.primaryButtonText}>{tr('다음', 'Next')}</Text>
            </TouchableOpacity>
          </View>
        )}

        {step === 'experience' && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepEmoji}>📊</Text>
            <Text style={styles.stepTitle}>{tr('운동 경험은?', 'Your workout experience?')}</Text>
            {[
              { key: 'beginner' as const, emoji: '🌱', label: tr('초보', 'Beginner'), desc: tr('운동을 시작한지 3개월 미만', 'Less than 3 months of training') },
              { key: 'intermediate' as const, emoji: '🌿', label: tr('중급', 'Intermediate'), desc: tr('3개월~1년 운동 경험', '3 months to 1 year of training') },
              { key: 'advanced' as const, emoji: '🌳', label: tr('고급', 'Advanced'), desc: tr('1년 이상 꾸준히 운동', 'Training consistently for 1+ years') },
            ].map((item) => (
              <TouchableOpacity
                key={item.key}
                style={[styles.goalCard, experience === item.key && styles.goalCardSelected]}
                onPress={() => setExperience(item.key)}
              >
                <Text style={styles.goalEmoji}>{item.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.goalLabel, experience === item.key && styles.goalLabelSelected]}>{item.label}</Text>
                  <Text style={styles.goalDesc}>{item.desc}</Text>
                </View>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.primaryButton} onPress={next}>
              <Text style={styles.primaryButtonText}>{tr('다음', 'Next')}</Text>
            </TouchableOpacity>
          </View>
        )}

        {step === 'pushup' && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepEmoji}>💪</Text>
            <Text style={styles.stepTitle}>{tr('푸시업, 한 번에 몇 개 할 수 있나요?', 'How many push-ups can you do in a row?')}</Text>
            <Text style={styles.stepSubtitle}>{tr('무릎 대고 하는 것도 괜찮아요.\n맨몸 코스 시작 난이도를 맞춰드려요.', 'Knee push-ups count too.\nWe\'ll set your starting difficulty.')}</Text>
            {([
              { key: '0', label: tr('아직 못 해요', "Can't do one yet") },
              { key: '1-5', label: tr('1–5개', '1–5') },
              { key: '6-15', label: tr('6–15개', '6–15') },
              { key: '16+', label: tr('16개 이상', '16 or more') },
            ] as const).map((item) => (
              <TouchableOpacity
                key={item.key}
                style={[styles.goalCard, pushups === item.key && styles.goalCardSelected]}
                onPress={() => setPushups(item.key)}
              >
                <Text style={[styles.goalLabel, pushups === item.key && styles.goalLabelSelected]}>{item.label}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.primaryButton} onPress={next}>
              <Text style={styles.primaryButtonText}>{tr('다음', 'Next')}</Text>
            </TouchableOpacity>
          </View>
        )}

        {step === 'schedule' && (
          <View style={styles.stepContainer}>
            <Text style={styles.aiCoachLabel}>{tr('AI 코치 플랜 추천', 'AI Coach Plan')}</Text>
            <Text style={styles.stepTitle}>{tr('일주일에 몇 회\n운동하실 예정인가요?', 'How many times a week\nwill you work out?')}</Text>
            <Text style={styles.stepSubtitle}>{tr('언제든지 변경할 수 있어요', 'You can change this anytime')}</Text>
            {[6, 5, 4, 3, 2, 1].map((freq) => (
              <TouchableOpacity
                key={freq}
                style={[styles.freqButton, workoutFreq === freq && styles.freqButtonSelected]}
                onPress={() => selectFreq(freq)}
              >
                <Text style={[styles.freqButtonText, workoutFreq === freq && styles.freqButtonTextSelected]}>
                  {tr(`${freq}회`, `${freq}x`)}
                </Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={[styles.primaryButton, { marginTop: Spacing.lg }]} onPress={next}>
              <Text style={styles.primaryButtonText}>{tr('다음', 'Next')}</Text>
            </TouchableOpacity>
          </View>
        )}

        {step === 'duration' && (
          <View style={styles.stepContainer}>
            <Text style={styles.aiCoachLabel}>{tr('AI 코치 플랜 추천', 'AI Coach Plan')}</Text>
            <Text style={styles.stepTitle}>{tr('원하는 플랜 기간을\n선택해 주세요', 'Choose your\nplan length')}</Text>
            <Text style={styles.stepSubtitle}>{tr('언제든지 변경할 수 있어요.', 'You can change this anytime.')}</Text>

            {DURATION_PRESETS.map(({ weeks, desc }) => (
              <TouchableOpacity
                key={weeks}
                style={[styles.durationCard, durationMode === 'preset' && planWeeks === weeks && styles.durationCardSelected]}
                onPress={() => { setDurationMode('preset'); setPlanWeeks(weeks); }}
              >
                <View style={styles.durationRow}>
                  <Text style={[styles.durationWeeks, durationMode === 'preset' && planWeeks === weeks && styles.durationWeeksSelected]}>
                    {tr(`${weeks}주`, `${weeks} weeks`)}
                  </Text>
                  <Text style={styles.durationEndDate}>{getEndDate(weeks)}</Text>
                </View>
                <Text style={styles.durationDesc}>{desc}</Text>
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={[styles.durationCard, durationMode === 'custom-weeks' && styles.durationCardSelected]}
              onPress={() => setDurationMode('custom-weeks')}
            >
              <Text style={[styles.durationWeeks, durationMode === 'custom-weeks' && styles.durationWeeksSelected]}>{tr('맞춤 플랜 기간', 'Custom length')}</Text>
              <Text style={styles.durationDesc}>{tr('원하는 주 수 직접 선택', 'Pick your own number of weeks')}</Text>
              {durationMode === 'custom-weeks' && (
                <TextInput
                  style={styles.customWeeksInput}
                  value={customWeeks}
                  onChangeText={setCustomWeeks}
                  keyboardType="numeric"
                  placeholder={tr('주 수 입력 (예: 10)', 'Number of weeks (e.g. 10)')}
                  placeholderTextColor={Colors.textMuted}
                  autoFocus
                />
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.durationCard, durationMode === 'custom-date' && styles.durationCardSelected]}
              onPress={() => setDurationMode('custom-date')}
            >
              <Text style={[styles.durationWeeks, durationMode === 'custom-date' && styles.durationWeeksSelected]}>{tr('맞춤 종료일', 'Custom end date')}</Text>
              <Text style={styles.durationDesc}>{tr('원하는 종료 날짜 직접 선택', 'Pick your own end date')}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.primaryButton, { marginTop: Spacing.lg }]} onPress={next}>
              <Text style={styles.primaryButtonText}>{tr('다음', 'Next')}</Text>
            </TouchableOpacity>
          </View>
        )}

        {step === 'recommend' && (() => {
          const plans = getRecommendedPlans();
          const currentPlan = plans[recommendIndex] ?? plans[0];
          return (
            <View style={styles.recommendContainer}>
              <Text style={styles.aiCoachLabel}>{tr('AI 코치 플랜 추천', 'AI Coach Plan')}</Text>
              <Text style={styles.stepTitle}>{tr('가장 추천드리고\n싶은 플랜이에요', 'Our top recommended\nplans for you')}</Text>

              {/* 카드 캐러셀 */}
              <ScrollView
                ref={recommendScrollRef}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={(e: NativeSyntheticEvent<NativeScrollEvent>) => {
                  const idx = Math.round(e.nativeEvent.contentOffset.x / (width - Spacing.lg * 2));
                  setRecommendIndex(idx);
                }}
                style={styles.planCarousel}
                contentContainerStyle={{ paddingHorizontal: 0 }}
              >
                {plans.map((plan) => (
                  <View key={plan.id} style={[styles.planCard, { width: width - Spacing.lg * 2 }]}>
                    {plan.badge && (
                      <View style={styles.planBadge}>
                        <Text style={styles.planBadgeText}>✦ {plan.badge}</Text>
                      </View>
                    )}
                    <View style={styles.planLevels}>
                      {plan.levels.map((lv) => (
                        <View key={lv} style={styles.planLevelChip}>
                          <Text style={styles.planLevelText}>{tr(lv, LEVEL_EN[lv] ?? lv)}</Text>
                        </View>
                      ))}
                    </View>
                    <Text style={styles.planIcon}>{plan.icon}</Text>
                    <Text style={styles.planTitle}>{plan.title}</Text>
                    <Text style={styles.planDesc}>{plan.desc}</Text>
                  </View>
                ))}
              </ScrollView>

              {/* 페이지 도트 */}
              <View style={styles.dotsRow}>
                {plans.map((_, i) => (
                  <View key={i} style={[styles.dot, recommendIndex === i && styles.dotActive]} />
                ))}
              </View>

              {/* 버튼 */}
              <TouchableOpacity style={[styles.primaryButton, styles.recommendBtn]} onPress={next}>
                <Text style={styles.primaryButtonText}>{currentPlan?.badge ? tr('✦ 이 플랜 선택하기', '✦ Choose This Plan') : tr('이 플랜 선택하기', 'Choose This Plan')}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.secondaryButton} onPress={next}>
                <Text style={styles.secondaryButtonText}>{tr('모든 플랜 보기', 'See All Plans')}</Text>
              </TouchableOpacity>
            </View>
          );
        })()}

        {step === 'done' && (
          <View style={styles.center}>
            <Text style={styles.doneEmoji}>🎉</Text>
            <Text style={styles.doneTitle}>{tr('준비 완료!', "You're all set!")}</Text>
            <Text style={styles.doneText}>
              {tr(
                `${name}님, 환영합니다!\n주 ${workoutDays.length}회 운동으로\n목표를 향해 시작해볼까요?`,
                `Welcome, ${name}!\nReady to start toward your goal\nwith ${workoutDays.length} workouts a week?`,
              )}
            </Text>
            <View style={styles.doneSummary}>
              <Text style={styles.doneSummaryItem}>🎯 {goal === 'lose' ? tr('체중 감량', 'Weight Loss') : goal === 'gain' ? tr('근육 증가', 'Muscle Gain') : tr('체력 향상', 'Fitness')}</Text>
              <Text style={styles.doneSummaryItem}>📏 {tr(`${weight}kg → ${targetWeight}kg`, `${weight} lb → ${targetWeight} lb`)}</Text>
              <Text style={styles.doneSummaryItem}>📅 {tr(`주 ${workoutDays.length}회 운동`, `${workoutDays.length} workouts/week`)}</Text>
              <Text style={styles.doneSummaryItem}>🏠 {tr(`${planWeeks}주 맨몸 홈트 코스 · 기구 없음`, `${planWeeks}-week bodyweight home program · No equipment`)}</Text>
            </View>
            <TouchableOpacity style={styles.primaryButton} onPress={finish}>
              <Text style={styles.primaryButtonText}>{tr('운동 시작하기! 💪', "Let's Work Out! 💪")}</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  progressBar: {
    height: 4, backgroundColor: Colors.surface, marginHorizontal: Spacing.lg,
    borderRadius: 2, marginTop: Spacing.sm,
  },
  progressFill: { height: '100%', backgroundColor: Colors.primary, borderRadius: 2 },
  content: { flexGrow: 1, padding: Spacing.lg },

  // Center layout
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  logo: { fontSize: 80, marginBottom: Spacing.md },
  appName: { fontSize: 42, fontWeight: '800', color: Colors.text, marginBottom: Spacing.sm },
  tagline: { fontSize: FontSize.lg, color: Colors.primary, fontWeight: '600', marginBottom: Spacing.md },
  description: { fontSize: FontSize.md, color: Colors.textSecondary, textAlign: 'center', lineHeight: 24, marginBottom: Spacing.xl },

  // Step layout
  stepContainer: { flex: 1, justifyContent: 'center' },
  stepEmoji: { fontSize: 48, marginBottom: Spacing.md },
  stepTitle: { fontSize: 28, fontWeight: '800', color: Colors.text, marginBottom: Spacing.sm, lineHeight: 36 },
  stepSubtitle: { fontSize: FontSize.md, color: Colors.textSecondary, marginBottom: Spacing.lg },

  // Text input
  textInput: {
    backgroundColor: Colors.card, borderRadius: BorderRadius.md, padding: Spacing.md,
    fontSize: FontSize.xl, color: Colors.text, marginBottom: Spacing.lg,
    borderWidth: 1, borderColor: Colors.cardBorder,
  },

  // Number inputs
  inputRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: Spacing.md,
  },
  inputLabel: { fontSize: FontSize.md, color: Colors.textSecondary, flex: 1 },
  inputGroup: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  numberInput: {
    backgroundColor: Colors.card, borderRadius: BorderRadius.sm, padding: Spacing.sm,
    width: 80, textAlign: 'center', fontSize: FontSize.lg, color: Colors.text,
    borderWidth: 1, borderColor: Colors.cardBorder,
  },
  inputUnit: { fontSize: FontSize.sm, color: Colors.textMuted, width: 30 },

  // Options
  optionsRow: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.lg },
  optionCard: {
    flex: 1, backgroundColor: Colors.card, borderRadius: BorderRadius.lg,
    padding: Spacing.lg, alignItems: 'center', borderWidth: 2, borderColor: 'transparent',
  },
  optionCardSelected: { borderColor: Colors.primary },
  optionEmoji: { fontSize: 36, marginBottom: Spacing.sm },
  optionText: { fontSize: FontSize.md, color: Colors.textSecondary, fontWeight: '600' },
  optionTextSelected: { color: Colors.primary },

  // Goal cards
  goalCard: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    backgroundColor: Colors.card, borderRadius: BorderRadius.md, padding: Spacing.md,
    marginBottom: Spacing.sm, borderWidth: 2, borderColor: 'transparent',
  },
  goalCardSelected: { borderColor: Colors.primary },
  goalEmoji: { fontSize: 28 },
  goalLabel: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text },
  goalLabelSelected: { color: Colors.primary },
  goalDesc: { fontSize: FontSize.sm, color: Colors.textMuted, marginTop: 2 },

  // AI Coach label
  aiCoachLabel: {
    fontSize: FontSize.sm, color: Colors.primary, fontWeight: '700',
    marginBottom: Spacing.sm, letterSpacing: 0.5,
  },

  // Focus area chips (멀티셀렉트 태그)
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.sm },
  chip: {
    paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.full, backgroundColor: Colors.card,
    borderWidth: 1.5, borderColor: Colors.cardBorder,
  },
  chipSelected: { borderColor: Colors.primary, backgroundColor: Colors.surface },
  chipText: { fontSize: FontSize.sm, color: Colors.textSecondary, fontWeight: '600' },
  chipTextSelected: { color: Colors.primary },
  focusHint: { fontSize: FontSize.xs, color: Colors.textMuted, textAlign: 'center', marginTop: Spacing.xs },


  // Frequency buttons (경쟁사 스타일 큰 버튼 리스트)
  freqButton: {
    backgroundColor: Colors.card, borderRadius: BorderRadius.md,
    paddingVertical: Spacing.lg, paddingHorizontal: Spacing.xl,
    marginBottom: Spacing.sm, borderWidth: 2, borderColor: 'transparent',
  },
  freqButtonSelected: { borderColor: Colors.primary, backgroundColor: Colors.surface },
  freqButtonText: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.textSecondary },
  freqButtonTextSelected: { color: Colors.primary },

  // Recommend step
  recommendContainer: { flex: 1 },
  planCarousel: { marginTop: Spacing.lg, marginHorizontal: -Spacing.lg },
  planCard: {
    marginHorizontal: Spacing.lg, backgroundColor: Colors.card,
    borderRadius: BorderRadius.xl, padding: Spacing.xl,
    borderWidth: 2, borderColor: Colors.primary,
    alignItems: 'center', minHeight: 340,
  },
  planBadge: {
    alignSelf: 'flex-start', backgroundColor: Colors.primary,
    borderRadius: BorderRadius.full, paddingHorizontal: Spacing.md, paddingVertical: 4,
    marginBottom: Spacing.sm,
  },
  planBadgeText: { color: Colors.background, fontWeight: '800', fontSize: FontSize.xs },
  planLevels: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: Spacing.md, alignSelf: 'flex-start' },
  planLevelChip: {
    backgroundColor: Colors.surface, borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.sm, paddingVertical: 3,
  },
  planLevelText: { color: Colors.textSecondary, fontSize: FontSize.xs },
  planIcon: { fontSize: 64, marginBottom: Spacing.md },
  planTitle: { fontSize: FontSize.xl, fontWeight: '800', color: Colors.text, marginBottom: Spacing.sm, textAlign: 'center' },
  planDesc: { fontSize: FontSize.sm, color: Colors.textSecondary, textAlign: 'center', lineHeight: 20 },
  dotsRow: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: Spacing.md },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.surface },
  dotActive: { backgroundColor: Colors.primary, width: 20 },
  recommendBtn: { marginTop: Spacing.lg },
  secondaryButton: {
    borderRadius: BorderRadius.md, paddingVertical: Spacing.md,
    alignItems: 'center', marginTop: Spacing.sm,
    backgroundColor: Colors.surface,
  },
  secondaryButtonText: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.text },

  // Duration cards
  durationCard: {
    backgroundColor: Colors.card, borderRadius: BorderRadius.md,
    padding: Spacing.md, marginBottom: Spacing.sm,
    borderWidth: 2, borderColor: 'transparent',
  },
  durationCardSelected: { borderColor: Colors.primary },
  durationRow: { flexDirection: 'row', alignItems: 'baseline', gap: Spacing.sm, marginBottom: 2 },
  durationWeeks: { fontSize: FontSize.xl, fontWeight: '800', color: Colors.text },
  durationWeeksSelected: { color: Colors.primary },
  durationEndDate: { fontSize: FontSize.sm, color: Colors.textMuted },
  durationDesc: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 2 },
  customWeeksInput: {
    marginTop: Spacing.sm, backgroundColor: Colors.surface, borderRadius: BorderRadius.sm,
    padding: Spacing.sm, fontSize: FontSize.lg, color: Colors.text,
    borderWidth: 1, borderColor: Colors.primary,
  },

  // Days (legacy, kept for compatibility)
  daysRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: Spacing.xl },
  dayButton: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.surface,
    alignItems: 'center', justifyContent: 'center',
  },
  dayButtonSelected: { backgroundColor: Colors.primary },
  dayButtonText: { fontSize: FontSize.sm, color: Colors.textMuted, fontWeight: '600' },
  dayButtonTextSelected: { color: Colors.background },

  // Done
  doneEmoji: { fontSize: 80, marginBottom: Spacing.md },
  doneTitle: { fontSize: FontSize.xxl, fontWeight: '800', color: Colors.text, marginBottom: Spacing.sm },
  doneText: { fontSize: FontSize.md, color: Colors.textSecondary, textAlign: 'center', lineHeight: 24, marginBottom: Spacing.lg },
  doneSummary: {
    backgroundColor: Colors.card, borderRadius: BorderRadius.md, padding: Spacing.lg,
    width: '100%', marginBottom: Spacing.xl,
  },
  doneSummaryItem: { fontSize: FontSize.md, color: Colors.text, marginBottom: Spacing.sm },

  // Buttons
  primaryButton: {
    backgroundColor: Colors.primary, borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md, alignItems: 'center', marginTop: Spacing.md,
  },
  primaryButtonText: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.background },
  disabledButton: { opacity: 0.4 },
});
