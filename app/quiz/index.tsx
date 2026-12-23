import { useEffect, useMemo, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Linking, Platform, ActivityIndicator, Image,
  type ImageSourcePropType, type StyleProp, type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import Svg, { Polyline, Circle, Text as SvgText, Line } from 'react-native-svg';
import { Colors, Spacing, FontSize, BorderRadius } from '../../constants/theme';
import { useStore } from '../../store/useStore';
import {
  QUIZ_STEPS, QuizStep, PLAN_OFFERS, DEFAULT_PLAN, PlanId, getOffer, formatWon, perDay,
  profileFromAnswers, experienceFromAnswers, bmi, bmiLabel, projectWeights,
  BUSINESS_INFO, REFUND_POLICY, HEALTH_DISCLAIMER, landingVariant, answerCm, answerKg, quizSection,
} from '../../data/funnel';
import { QUIZ_HERO, optionImage, infoImage } from '../../data/quizImages';
import { isEn, tr, fmtKg } from '../../services/i18n';
import { getAttribution } from '../../services/funnelAnalytics';
import { buildSession } from '../../data/coach';
import { track } from '../../services/funnelAnalytics';
import { paymentMode, isTestKey, newOrderId, requestPlanPayment, requestPolarCheckout } from '../../services/payments';
import { useStoreBilling } from '../../services/useStoreBilling';
import { quizStyles } from '../../components/quizStyles';

type Phase = 'intro' | 'quiz' | 'loading' | 'result' | 'paywall';

const EXP_LABEL = { beginner: tr('입문', 'Beginner'), intermediate: tr('중급', 'Intermediate'), advanced: tr('고급', 'Advanced') } as const;

export default function QuizScreen() {
  const params = useLocalSearchParams<{ step?: string }>();
  const savedAnswers = useStore((s) => s.quizAnswers);
  const setQuizAnswers = useStore((s) => s.setQuizAnswers);

  const resumePaywall = params.step === 'paywall' && !!savedAnswers;
  const [phase, setPhase] = useState<Phase>(resumePaywall ? 'paywall' : 'intro');
  const [stepIdx, setStepIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>(savedAnswers ?? {});
  const [selectedPlan, setSelectedPlan] = useState<PlanId>(DEFAULT_PLAN);

  useEffect(() => {
    track(resumePaywall ? 'paywall_resume' : 'landing_view');
  }, []);

  const step = QUIZ_STEPS[stepIdx];

  const goNext = (next: Record<string, any>) => {
    if (stepIdx < QUIZ_STEPS.length - 1) {
      track('quiz_step', { step: step.id, idx: stepIdx });
      setStepIdx(stepIdx + 1);
    } else {
      track('quiz_complete', {
        goal: next.goal, exp: experienceFromAnswers(next), freq: next.frequency,
      });
      setQuizAnswers(next);
      setPhase('loading');
    }
  };

  const goBack = () => {
    if (stepIdx === 0) setPhase('intro');
    else setStepIdx(stepIdx - 1);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.frame}>
        {phase === 'intro' && (
          <Intro onRestore={() => setPhase('paywall')} onStart={() => { track('quiz_start'); setPhase('quiz'); }} />
        )}
        {phase === 'quiz' && (
          <QuizQuestion
            key={step.id}
            step={step}
            idx={stepIdx}
            answers={answers}
            onBack={goBack}
            onAnswer={(value) => {
              const next = { ...answers, [step.id]: value };
              setAnswers(next);
              goNext(next);
            }}
          />
        )}
        {phase === 'loading' && <Loading onDone={() => { track('result_view'); setPhase('result'); }} />}
        {phase === 'result' && (
          <Result answers={answers} onContinue={() => { track('paywall_view'); setPhase('paywall'); }} />
        )}
        {phase === 'paywall' && (
          <Paywall answers={answers} selected={selectedPlan} onSelect={setSelectedPlan} />
        )}
      </View>
    </SafeAreaView>
  );
}

// ───────────────────────── Intro ─────────────────────────

function Intro({ onStart, onRestore }: { onStart: () => void; onRestore: () => void }) {
  // 광고 컨셉(?v=)과 같은 헤드라인. 첫 방문 값이 저장돼 있어 새로고침해도 유지된다
  const urlV = typeof window !== 'undefined' && window.location
    ? new URLSearchParams(window.location.search).get('v') : null;
  const lv = landingVariant(urlV ?? getAttribution().v);
  return (
    <ScrollView contentContainerStyle={styles.introWrap}>
      <Text style={styles.brand}>{tr('울트라바디', 'ULTRABODY')}</Text>
      <Photo source={QUIZ_HERO} ratio={4 / 3} style={styles.heroImg} />
      <Text style={styles.heroTitle}>{lv.title}</Text>
      <Text style={styles.heroSub}>{lv.sub}</Text>
      <View style={styles.bullets}>
        {tr([
          '✅ 등·어깨·코어·하체 부위별 맨몸 루틴',
          '✅ 선택한 시간과 체력에 맞춘 전신 운동',
          '✅ 세트·휴식을 알려주는 음성 코칭',
          '✅ 1회 결제 · 자동 갱신 없음',
        ], [
          '✅ Bodyweight routines for back, shoulders, core and legs',
          '✅ Full-body sessions tailored to your time and level',
          '✅ Voice coaching for every set and rest',
          '✅ Pay once · No auto-renewal',
        ]).map((b) => <Text key={b} style={styles.bullet}>{b}</Text>)}
      </View>
      <TouchableOpacity style={styles.primaryBtn} onPress={onStart}>
        <Text style={styles.primaryBtnText}>{tr('퀴즈 시작하기', 'Start the quiz')}</Text>
      </TouchableOpacity>
      {Platform.OS !== 'web' && (
        <TouchableOpacity onPress={onRestore}>
          <Text style={styles.policyToggle}>{tr('이미 구매하셨나요? 이용권 복원', 'Already purchased? Restore access')}</Text>
        </TouchableOpacity>
      )}
      <LegalLinks />
      <Text style={styles.finePrint}>{tr('사진은 AI로 만든 이미지입니다', 'Photos are AI-generated')}</Text>
      <Text style={styles.finePrint}>{tr(`약 1분 · 질문 ${QUIZ_STEPS.filter((s) => s.kind !== 'info').length}개`, `About 1 min · ${QUIZ_STEPS.filter((s) => s.kind !== 'info').length} questions`)}</Text>
    </ScrollView>
  );
}

/** 가로 폭에 맞춰 비율을 지키는 사진. 웹에서 Image 의 aspectRatio 가 지켜지지 않아 padding 으로 높이를 잡는다 */
function Photo({ source, ratio, style }: { source: ImageSourcePropType; ratio: number; style?: StyleProp<ViewStyle> }) {
  const size: ViewStyle = Platform.OS === 'web' ? { paddingTop: `${100 / ratio}%` } : { aspectRatio: ratio };
  return (
    <View style={[{ width: '100%', overflow: 'hidden', backgroundColor: Colors.surface }, size, style]}>
      <Image source={source} style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }]} resizeMode="cover" />
    </View>
  );
}

/** 약관·환불 규정, 개인정보처리방침 링크 (배포 때 함께 올리는 정적 페이지) */
function LegalLinks() {
  const open = (file: string) => {
    if (Platform.OS !== 'web') {
      void Linking.openURL('https://delightflow.github.io/zenfit/' + file + (isEn ? '' : '#ko'));
      return;
    }
    if (typeof window === 'undefined' || !window.location) return;
    window.open(`${window.location.pathname.split('/quiz')[0]}/${file}${isEn ? '' : '#ko'}`, '_blank');
  };
  return (
    <View style={styles.legalRow}>
      <TouchableOpacity onPress={() => open('terms.html')} accessibilityRole="link">
        <Text style={styles.legalLink}>{tr('이용약관·환불 규정', 'Terms & Refunds')}</Text>
      </TouchableOpacity>
      <Text style={styles.finePrint}>·</Text>
      <TouchableOpacity onPress={() => open('privacy-policy.html')} accessibilityRole="link">
        <Text style={styles.legalLink}>{tr('개인정보처리방침', 'Privacy Policy')}</Text>
      </TouchableOpacity>
    </View>
  );
}

// ───────────────────────── Question ─────────────────────────

function QuizQuestion({
  step, idx, answers, onAnswer, onBack,
}: {
  step: QuizStep; idx: number; answers: Record<string, any>;
  onAnswer: (v: any) => void; onBack: () => void;
}) {
  const progress = (idx + 1) / QUIZ_STEPS.length;
  const [multi, setMulti] = useState<string[]>(
    step.kind === 'multi' ? (answers[step.id] as string[] | undefined) ?? [] : []
  );
  const [text, setText] = useState<string>(
    step.kind === 'number' || step.kind === 'text' ? String(answers[step.id] ?? '') : ''
  );
  const [picked, setPicked] = useState<string | null>(null);
  // 사진이 있는 선택지는 사진 카드(한 줄에 2개)로, 없는 선택지는 기존 줄 모양으로 보여 준다
  const gender = answers.gender as string | undefined;
  const photoCards = step.kind === 'single' && step.options.every((o) => !!optionImage(step.id, o.value, gender));
  const info = step.kind === 'info' ? { ...step, ...(step.by && step.variants?.[String(answers[step.by])]) } : null;
  const infoImg = step.kind === 'info' ? infoImage(step.id, answers) : undefined;
  const advancing = useRef(false);

  const pickSingle = (v: string) => {
    if (advancing.current) return;
    advancing.current = true;
    setPicked(v);
    setTimeout(() => onAnswer(v), 180);
  };

  // 숫자 입력 검증
  let numError: string | null = null;
  let numValue = NaN;
  if (step.kind === 'number') {
    numValue = Number(text);
    if (text === '') numError = '';
    else if (!Number.isFinite(numValue) || numValue < step.min || numValue > step.max) {
      numError = tr(`${step.min}–${step.max}${step.unit} 사이로 입력해주세요`, `Enter a number between ${step.min} and ${step.max} ${step.unit}`);
    } else if (step.id === 'targetWeight') {
      const h = answerCm(answers.height);
      const b = bmi(h, answerKg(numValue));
      if (h && b < 17) numError = tr('건강을 위해 조금 더 높은 목표를 정해주세요 (BMI 17 이상)', 'For your health, pick a slightly higher goal (BMI 17 or above)');
    }
  }

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.qHeader}>
        <TouchableOpacity onPress={onBack} hitSlop={12}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <View style={{ flex: 1, gap: 6 }}>
          <Text style={styles.sectionLabel}>{quizSection(step.id)}</Text>
          <View style={[styles.progressTrack, { flex: 0 }]}>
            <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
          </View>
        </View>
        <Text style={styles.progressText}>{idx + 1}/{QUIZ_STEPS.length}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.qBody} keyboardShouldPersistTaps="handled">
        {step.kind === 'info' ? (
          <View style={styles.infoCard}>
            {infoImg ? null : <Text style={styles.infoEmoji}>{info!.emoji}</Text>}
            <Text style={styles.qTitle}>{info!.title}</Text>
            <Text style={styles.infoBody}>{info!.body}</Text>
            {infoImg ? <Photo source={infoImg} ratio={4 / 3} style={styles.infoImg} /> : null}
          </View>
        ) : (
          <>
            <Text style={styles.qTitle}>{step.title}</Text>
            {step.subtitle ? <Text style={styles.qSub}>{step.subtitle}</Text> : null}
          </>
        )}

        {step.kind === 'single' && photoCards && (
          <View style={styles.photoGrid}>
            {step.options.map((o) => {
              const active = picked === o.value || (!picked && answers[step.id] === o.value);
              return (
                <TouchableOpacity
                  key={o.value}
                  style={[styles.photoCard, active && styles.optionActive]}
                  onPress={() => pickSingle(o.value)}
                  accessibilityRole="button"
                >
                  <Photo source={optionImage(step.id, o.value, gender)!} ratio={3 / 4} />
                  <Text style={[styles.photoCardLabel, active && { color: Colors.primary }]}>{o.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {step.kind === 'single' && !photoCards && step.options.map((o) => {
          const active = picked === o.value || (!picked && answers[step.id] === o.value);
          return (
            <TouchableOpacity
              key={o.value}
              style={[styles.option, active && styles.optionActive]}
              onPress={() => pickSingle(o.value)}
              accessibilityRole="button"
            >
              {o.emoji ? <Text style={styles.optionEmoji}>{o.emoji}</Text> : null}
              <View style={{ flex: 1 }}>
                <Text style={[styles.optionLabel, active && { color: Colors.primary }]}>{o.label}</Text>
                {o.desc ? <Text style={styles.optionDesc}>{o.desc}</Text> : null}
              </View>
            </TouchableOpacity>
          );
        })}

        {step.kind === 'multi' && step.options.map((o) => {
          const active = multi.includes(o.value);
          const img = optionImage(step.id, o.value, gender);
          return (
            <TouchableOpacity
              key={o.value}
              style={[styles.option, !!img && styles.optionWithImg, active && styles.optionActive]}
              onPress={() => setMulti(active ? multi.filter((x) => x !== o.value) : [...multi, o.value])}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: active }}
            >
              <Text style={styles.check}>{active ? '☑️' : '⬜'}</Text>
              {o.emoji && !img ? <Text style={styles.optionEmoji}>{o.emoji}</Text> : null}
              <Text style={[styles.optionLabel, { flex: 1 }, active && { color: Colors.primary }]}>{o.label}</Text>
              {img ? <Image source={img} style={styles.optionImg} resizeMode="cover" /> : null}
            </TouchableOpacity>
          );
        })}

        {step.kind === 'number' && (
          <View style={styles.numberRow}>
            <TextInput
              style={styles.numberInput}
              value={text}
              onChangeText={(t) => setText(t.replace(/[^0-9.]/g, '').slice(0, 5))}
              placeholder={step.placeholder}
              placeholderTextColor={Colors.textMuted}
              keyboardType="decimal-pad"
              autoFocus
              onSubmitEditing={() => { if (numError === null) onAnswer(numValue); }}
            />
            <Text style={styles.numberUnit}>{step.unit}</Text>
          </View>
        )}
        {step.kind === 'number' && numError ? <Text style={styles.errorText}>{numError}</Text> : null}
        {step.kind === 'number' && step.id === 'targetWeight' && numError === null && (
          <Text style={styles.qSub}>
            {tr('목표 BMI', 'Goal BMI')} {bmi(answerCm(answers.height), answerKg(numValue))} · {bmiLabel(bmi(answerCm(answers.height), answerKg(numValue)))}
          </Text>
        )}

        {step.kind === 'text' && (
          <TextInput
            style={styles.textInput}
            value={text}
            onChangeText={(t) => setText(t.slice(0, 12))}
            placeholder={step.placeholder}
            placeholderTextColor={Colors.textMuted}
            autoFocus
            onSubmitEditing={() => onAnswer(text.trim())}
          />
        )}
      </ScrollView>

      {step.kind !== 'single' && (
        <View style={styles.footer}>
          {step.kind === 'info' && (
            <TouchableOpacity style={styles.primaryBtn} onPress={() => onAnswer(true)}>
              <Text style={styles.primaryBtnText}>{tr('계속', 'Continue')}</Text>
            </TouchableOpacity>
          )}
          {step.kind === 'multi' && (
            <TouchableOpacity
              style={[styles.primaryBtn, multi.length < (step.min ?? 1) && styles.btnDisabled]}
              disabled={multi.length < (step.min ?? 1)}
              onPress={() => onAnswer(multi)}
            >
              <Text style={styles.primaryBtnText}>{tr('다음', 'Next')}</Text>
            </TouchableOpacity>
          )}
          {step.kind === 'number' && (
            <TouchableOpacity
              style={[styles.primaryBtn, numError !== null && styles.btnDisabled]}
              disabled={numError !== null}
              onPress={() => onAnswer(numValue)}
            >
              <Text style={styles.primaryBtnText}>{tr('다음', 'Next')}</Text>
            </TouchableOpacity>
          )}
          {step.kind === 'text' && (
            <TouchableOpacity
              style={[styles.primaryBtn, !step.optional && !text.trim() && styles.btnDisabled]}
              disabled={!step.optional && !text.trim()}
              onPress={() => onAnswer(text.trim())}
            >
              <Text style={styles.primaryBtnText}>{text.trim() ? tr('다음', 'Next') : tr('건너뛰기', 'Skip')}</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
}

// ───────────────────────── Loading ─────────────────────────

const LOADING_STEPS = tr([
  '답변 분석 중',
  '체력 수준에 맞게 난이도 조정 중',
  '맨몸 동작으로 A/B/C 분할 구성 중',
  '8주 진행 계획 만드는 중',
], [
  'Analyzing your answers',
  'Matching difficulty to your fitness level',
  'Building your bodyweight A/B/C split',
  'Planning your 8 weeks',
]);

function Loading({ onDone }: { onDone: () => void }) {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const t = setInterval(() => {
      setPct((p) => {
        if (p >= 100) { clearInterval(t); setTimeout(onDone, 300); return 100; }
        return p + 2;
      });
    }, 60);
    return () => clearInterval(t);
  }, []);
  const current = Math.min(LOADING_STEPS.length - 1, Math.floor(pct / (100 / LOADING_STEPS.length)));
  return (
    <View style={styles.loadingWrap}>
      <Text style={styles.loadingPct}>{pct}%</Text>
      <View style={[styles.progressTrack, { width: '80%', flex: 0 }]}>
        <View style={[styles.progressFill, { width: `${pct}%` }]} />
      </View>
      <View style={{ marginTop: Spacing.lg }}>
        {LOADING_STEPS.map((s, i) => (
          <Text key={s} style={[styles.loadingStep, i <= current && { color: Colors.text }]}>
            {i < current || pct === 100 ? '✅' : i === current ? '⏳' : '▫️'} {s}
          </Text>
        ))}
      </View>
    </View>
  );
}

// ───────────────────────── Result ─────────────────────────

function Result({ answers, onContinue }: { answers: Record<string, any>; onContinue: () => void }) {
  const profile = useMemo(() => profileFromAnswers(answers, 8), [answers]);
  const b = bmi(profile.height, profile.weight);
  const weights = projectWeights(profile.weight, profile.targetWeight, 8);
  const preview = useMemo(() => profile.workoutDays.map((_, i) => buildSession(profile, 1, i)), [profile]);
  const name = profile.name || tr('회원', '');

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.resultWrap}>
        <Text style={styles.resultKicker}>{tr('플랜 준비 완료', 'Your plan is ready')}</Text>
        <Text style={styles.resultTitle}>{tr(`${name}님을 위한\n8주 맨몸 홈트 플랜`, name ? `${name}'s 8-week\nbodyweight home plan` : 'Your 8-week\nbodyweight home plan')}</Text>

        <View style={styles.statGrid}>
          <Stat label={tr('현재 BMI', 'Current BMI')} value={`${b}`} sub={bmiLabel(b)} />
          <Stat
            label={tr('목표', 'Goal')}
            value={profile.targetWeight === profile.weight ? fmtKg(profile.weight) : tr(`${profile.weight}→${profile.targetWeight}kg`, `${fmtKg(profile.weight).replace(' lb', '')}→${fmtKg(profile.targetWeight)}`)}
            sub={profile.targetWeight === profile.weight ? tr('체중 유지 · 체력 향상', 'Maintain weight · Build fitness') : undefined}
          />
          <Stat label={tr('운동 빈도', 'Frequency')} value={tr(`주 ${profile.workoutDays.length}회`, `${profile.workoutDays.length}x a week`)} sub={tr(`하루 ~${answers.duration ?? 20}분`, `~${answers.duration ?? 20} min a day`)} />
          <Stat label={tr('난이도', 'Level')} value={EXP_LABEL[profile.experience]} sub={tr('기구 없음', 'No equipment')} />
        </View>

        {profile.targetWeight !== profile.weight && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{tr('8주 체중 예상(추정)', 'Your 8-week weight estimate')}</Text>
            <WeightChart weights={weights} />
            <Text style={styles.finePrint}>
              {tr('주당 체중의 0.5% 이내로 보수적으로 계산한 예상치예요. 식단·수면 등에 따라 개인차가 있어요.', 'A conservative estimate of up to 0.5% of body weight per week. Results vary with diet, sleep and more.')}
            </Text>
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.cardTitle}>{tr('1주차 미리보기 · 맨몸 운동만', 'Week 1 preview · Bodyweight only')}</Text>
          {preview.map((p, i) => (
            <View key={i} style={styles.previewRow}>
              <Text style={styles.previewLabel}>{tr((i + 1) + '회차', 'Session ' + (i + 1))} · {p.title}</Text>
              <Text style={styles.previewNames}>{p.moves.map(m => m.name).join(' · ')}</Text>
            </View>
          ))}
        </View>
        <Text style={styles.finePrint}>{HEALTH_DISCLAIMER}</Text>
      </ScrollView>
      <View style={styles.footer}>
        <TouchableOpacity style={styles.primaryBtn} onPress={onContinue}>
          <Text style={styles.primaryBtnText}>{tr('내 플랜 시작하기', 'Start my plan')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
      {sub ? <Text style={styles.statSub}>{sub}</Text> : null}
    </View>
  );
}

function WeightChart({ weights }: { weights: number[] }) {
  const W = 300, H = 120, P = 24;
  const min = Math.min(...weights) - 1, max = Math.max(...weights) + 1;
  const x = (i: number) => P + (i * (W - P * 2)) / (weights.length - 1);
  const y = (w: number) => P / 2 + ((max - w) * (H - P * 1.5)) / (max - min || 1);
  const pts = weights.map((w, i) => `${x(i)},${y(w)}`).join(' ');
  const last = weights.length - 1;
  return (
    <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`}>
      <Line x1={P} y1={H - P / 2} x2={W - P} y2={H - P / 2} stroke={Colors.cardBorder} strokeWidth={1} />
      <Polyline points={pts} fill="none" stroke={Colors.primary} strokeWidth={3} />
      <Circle cx={x(0)} cy={y(weights[0])} r={4} fill={Colors.textSecondary} />
      <Circle cx={x(last)} cy={y(weights[last])} r={5} fill={Colors.primary} />
      <SvgText x={x(0)} y={y(weights[0]) - 8} fill={Colors.textSecondary} fontSize={11} fontFamily="system-ui, sans-serif" textAnchor="start">
        {fmtKg(weights[0])}
      </SvgText>
      <SvgText x={x(last)} y={y(weights[last]) - 8} fill={Colors.primary} fontSize={12} fontWeight="bold" fontFamily="system-ui, sans-serif" textAnchor="end">
        {tr(`8주 ${weights[last]}kg`, `Wk 8: ${fmtKg(weights[last])}`)}
      </SvgText>
      <SvgText x={P} y={H - 1} fill={Colors.textMuted} fontSize={9}>{tr('지금', 'Now')}</SvgText>
      <SvgText x={W - P} y={H - 1} fill={Colors.textMuted} fontSize={9} textAnchor="end">{tr('8주', 'Week 8')}</SvgText>
    </Svg>
  );
}

// ───────────────────────── Paywall ─────────────────────────

function Paywall({
  answers, selected, onSelect,
}: { answers: Record<string, any>; selected: PlanId; onSelect: (p: PlanId) => void }) {
  const mode = paymentMode();
  const offer = getOffer(selected);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const store = useStoreBilling();
  const disabled = busy || !!store && (store.busy || !store.prices[selected]);
  const price = store ? store.prices[selected] ?? '—' : formatWon(offer.price);
  const [showPolicy, setShowPolicy] = useState(false);
  const [code, setCode] = useState<string | null>(null);
  const name = (answers.name || '').trim();

  const startCheckout = async () => {
    setError(null);
    track('checkout_click', { plan: selected, price: offer.price, mode });
    if (mode === 'store') return store?.buy(selected);
    const orderId = newOrderId(selected);
    try {
      setBusy(true);
      if (mode === 'polar') await requestPolarCheckout(selected);
      else await requestPlanPayment(offer, orderId);
      // 리다이렉트 방식이면 여기까지 오지 않는다
    } catch (e: any) {
      const code = e?.code ?? '';
      track('payment_abort', { plan: selected, code: String(code).slice(0, 40) });
      setError(code === 'USER_CANCEL' ? tr('결제를 취소했어요.', 'Payment canceled.') : e?.message || tr('결제창을 열지 못했어요.', "Couldn't open checkout."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.resultWrap}>
        <Text style={styles.resultTitle}>{tr(`${name ? `${name}님의 ` : ''}맨몸 운동 코스,\n오늘 시작하세요`, `Start your\nbodyweight course today${name ? `, ${name}` : ''}`)}</Text>

        <View style={styles.card}>
          {tr([
            '준비부터 마무리까지 내 시간에 맞춘 맨몸 운동',
            '동작별 영상과 운동 강도 조절',
            '동작과 휴식을 알려주는 음성 코칭',
            '내 기록으로 보는 주간 리포트',
          ], [
            'Timed bodyweight sessions with warm-up and cooldown',
            'Video guides for every move and adjustable intensity',
            'Voice cues for movement and rest',
            'Weekly reports based on your logs',
          ]).map((t) => <Text key={t} style={styles.bullet}>✅ {t}</Text>)}
        </View>

        {PLAN_OFFERS.map((o) => {
          const active = o.id === selected;
          return (
            <TouchableOpacity
              key={o.id}
              style={[styles.planCard, active && styles.planCardActive]}
              onPress={() => { onSelect(o.id); track('plan_select', { plan: o.id }); }}
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}
            >
              <Text style={styles.radio}>{active ? '🔘' : '⚪'}</Text>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text style={[styles.planTitle, active && { color: Colors.primary }]}>{o.title}</Text>
                  {o.badge ? <Text style={styles.badge}>{o.badge}</Text> : null}
                </View>
                <Text style={styles.planSub}>{tr('1회 결제 · 자동 갱신 없음', 'Pay once · No auto-renewal')}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.planPrice}>{store ? store.prices[o.id] ?? '—' : formatWon(o.price)}</Text>
                {!store && <Text style={styles.planPerDay}>{tr(`하루 ${formatWon(perDay(o))}`, `${formatWon(perDay(o))} a day`)}</Text>}
              </View>
            </TouchableOpacity>
          );
        })}

        <Text style={styles.noRenew}>
          {tr(`🔒 결제 후 ${offer.weeks}주 동안 이용할 수 있어요. 기간이 끝나도 자동으로 결제되지 않아요.`, `🔒 You get ${offer.weeks} weeks of access. You won't be charged again when it ends.`)}
        </Text>
        {!isEn && mode === 'polar' && (
          <Text style={styles.noRenew}>💳 달러(USD)로 결제돼요. 원화 금액은 카드사 환율에 따라 정해져요.</Text>
        )}
        {mode === 'toss' && isTestKey() && (
          <Text style={styles.testNotice}>{tr('테스트 결제 모드 — 실제로 청구되지 않습니다', 'Test payment mode. You will not be charged')}</Text>
        )}
        {store && (
          <TouchableOpacity disabled={store.busy} onPress={store.restore}>
            <Text style={styles.policyToggle}>{tr('구매 복원', 'Restore purchases')}</Text>
          </TouchableOpacity>
        )}
        {store && Platform.OS === 'android' && (code === null ? (
          <TouchableOpacity onPress={() => setCode('')}>
            <Text style={styles.policyToggle}>{tr('이용 코드 입력', 'Enter access code')}</Text>
          </TouchableOpacity>
        ) : (
          <View style={{ gap: Spacing.sm }}>
            <TextInput
              style={styles.codeInput}
              value={code}
              onChangeText={setCode}
              autoCapitalize="characters"
              autoCorrect={false}
              placeholder={tr('이용 코드', 'Access code')}
              placeholderTextColor={Colors.textMuted}
              accessibilityLabel={tr('이용 코드', 'Access code')}
              onSubmitEditing={() => store.redeem(code)}
            />
            <TouchableOpacity disabled={store.busy || !code.trim()} onPress={() => store.redeem(code)}>
              <Text style={styles.policyToggle}>{tr('코드 적용', 'Apply code')}</Text>
            </TouchableOpacity>
          </View>
        ))}
        {error || store?.message ? <Text style={styles.errorText}>{error || store?.message}</Text> : null}

        <TouchableOpacity onPress={() => setShowPolicy(!showPolicy)}>
          <Text style={styles.policyToggle}>{mode === 'toss' ? '환불 규정 · 사업자 정보' : tr('환불 규정', 'Refund policy')} {showPolicy ? '▲' : '▼'}</Text>
        </TouchableOpacity>
        {showPolicy && (
          <View style={styles.policyBox}>
            {!store && REFUND_POLICY.map((p) => <Text key={p} style={styles.policyText}>· {p}</Text>)}
            {store ? (
              <Text style={styles.policyText}>{tr('구매한 스토어에서 결제와 환불을 처리합니다. 같은 스토어 계정으로 남은 이용 기간을 복원할 수 있어요.', 'Your store handles purchases and refunds. Restore remaining access with the same store account.')}</Text>
            ) : mode !== 'toss' ? (
              <Text style={[styles.policyText, { marginTop: Spacing.sm }]}>
                {tr('결제는 판매 대행사 Polar(polar.sh)가 처리합니다. 카드 명세서에 Polar 로 표시될 수 있어요.', 'Payments are processed by Polar (polar.sh), our merchant of record.')}
              </Text>
            ) : (
              <Text style={[styles.policyText, { marginTop: Spacing.sm }]}>
                상호 {BUSINESS_INFO.company} · 대표 {BUSINESS_INFO.ceo}{'\n'}
                사업자등록번호 {BUSINESS_INFO.bizNo} · 통신판매업 {BUSINESS_INFO.mailOrderNo}{'\n'}
                {BUSINESS_INFO.address} · {BUSINESS_INFO.contact}
              </Text>
            )}
          </View>
        )}
        <Text style={styles.finePrint}>{HEALTH_DISCLAIMER}</Text>
        <LegalLinks />
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={[styles.primaryBtn, disabled && styles.btnDisabled]} disabled={disabled} onPress={startCheckout}>
          {busy || store?.busy
            ? <ActivityIndicator color={Colors.background} />
            : <Text style={styles.primaryBtnText}>{tr(`${offer.title} 시작하기 · ${price}`, `Start ${offer.title} · ${price}`)}</Text>}
        </TouchableOpacity>
        <Text style={styles.finePrint}>{tr('결제 시 이용약관과 환불 규정에 동의한 것으로 봅니다', 'By paying, you agree to the Terms and refund policy')}</Text>
      </View>

    </View>
  );
}

// ───────────────────────── Styles ─────────────────────────

const styles = StyleSheet.create({
  ...quizStyles,
  introWrap: { padding: Spacing.lg, paddingTop: Spacing.xl, flexGrow: 1, justifyContent: 'center' },
  codeInput: {
    color: Colors.text, fontSize: FontSize.md, textAlign: 'center', padding: Spacing.md,
    backgroundColor: Colors.card, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: Colors.cardBorder,
  },
  brand: { color: Colors.primary, fontSize: FontSize.md, fontWeight: '800', textAlign: 'center', letterSpacing: 2 },
  heroTitle: { color: Colors.text, fontSize: 34, fontWeight: '900', textAlign: 'center', marginTop: Spacing.md },
  heroSub: { color: Colors.textSecondary, fontSize: FontSize.md, textAlign: 'center', marginTop: Spacing.sm, lineHeight: 24 },
  bullets: { marginVertical: Spacing.xl, gap: Spacing.sm },
  bullet: { color: Colors.text, fontSize: FontSize.md, lineHeight: 24 },

  qHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, padding: Spacing.lg, paddingBottom: Spacing.sm },
  backText: { color: Colors.textSecondary, fontSize: 24 },
  progressTrack: { flex: 1, height: 6, backgroundColor: Colors.surface, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: Colors.primary, borderRadius: 3 },
  progressText: { color: Colors.textMuted, fontSize: FontSize.xs, minWidth: 36, textAlign: 'right' },
  qBody: { padding: Spacing.lg, paddingTop: Spacing.md, gap: Spacing.sm },
  qTitle: { color: Colors.text, fontSize: FontSize.xl, fontWeight: '800', lineHeight: 32, textAlign: 'left' },
  qSub: { color: Colors.textSecondary, fontSize: FontSize.sm, marginBottom: Spacing.sm },
  option: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    backgroundColor: Colors.card, borderRadius: BorderRadius.lg, padding: Spacing.md,
    borderWidth: 2, borderColor: Colors.cardBorder, minHeight: 60,
  },
  optionActive: { borderColor: Colors.primary, backgroundColor: 'rgba(78,238,176,0.08)' },
  optionEmoji: { fontSize: 26 },
  optionLabel: { color: Colors.text, fontSize: FontSize.md, fontWeight: '700' },
  optionDesc: { color: Colors.textMuted, fontSize: FontSize.xs, marginTop: 2 },
  check: { fontSize: 18 },
  legalRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: Spacing.sm },
  legalLink: { color: Colors.textMuted, fontSize: FontSize.xs, textDecorationLine: 'underline' },
  sectionLabel: { color: Colors.textSecondary, fontSize: FontSize.xs, fontWeight: '700', textAlign: 'center' },
  heroImg: { marginTop: Spacing.md, borderRadius: BorderRadius.lg },
  photoGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: Spacing.sm },
  photoCard: {
    width: '48.5%', backgroundColor: Colors.card, borderRadius: BorderRadius.lg, overflow: 'hidden',
    borderWidth: 2, borderColor: Colors.cardBorder,
  },
  photoCardLabel: { color: Colors.text, fontSize: FontSize.md, fontWeight: '700', padding: Spacing.sm, textAlign: 'center' },
  optionWithImg: { paddingVertical: 0, paddingRight: 0, overflow: 'hidden', minHeight: 72 },
  optionImg: { width: 96, height: 72, backgroundColor: Colors.surface },
  infoImg: { borderRadius: BorderRadius.lg },
  numberRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, marginTop: Spacing.xl },
  numberInput: {
    color: Colors.text, fontSize: 44, fontWeight: '800', textAlign: 'center', minWidth: 140,
    borderBottomWidth: 2, borderBottomColor: Colors.primary, paddingVertical: Spacing.sm,
  },
  numberUnit: { color: Colors.textSecondary, fontSize: FontSize.xl, fontWeight: '700' },
  textInput: {
    color: Colors.text, fontSize: FontSize.xl, backgroundColor: Colors.card, borderRadius: BorderRadius.md,
    padding: Spacing.md, borderWidth: 1, borderColor: Colors.cardBorder, marginTop: Spacing.md,
  },
  infoCard: { alignItems: 'flex-start', gap: Spacing.md, paddingVertical: Spacing.lg },
  infoEmoji: { fontSize: 48 },
  infoBody: { color: Colors.textSecondary, fontSize: FontSize.md, lineHeight: 25 },
  footer: { padding: Spacing.lg, paddingTop: Spacing.sm, borderTopWidth: 1, borderTopColor: Colors.cardBorder, backgroundColor: Colors.background },

  loadingWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.lg },
  loadingPct: { color: Colors.primary, fontSize: 56, fontWeight: '900', marginBottom: Spacing.md },
  loadingStep: { color: Colors.textMuted, fontSize: FontSize.md, marginVertical: 4 },

  resultWrap: { padding: Spacing.lg, gap: Spacing.md },
  resultKicker: { color: Colors.primary, fontSize: FontSize.sm, fontWeight: '800' },
  resultTitle: { color: Colors.text, fontSize: 26, fontWeight: '900', lineHeight: 36 },
  statGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  stat: {
    width: '48.5%', backgroundColor: Colors.card, borderRadius: BorderRadius.md, padding: Spacing.md,
    borderWidth: 1, borderColor: Colors.cardBorder,
  },
  statLabel: { color: Colors.textMuted, fontSize: FontSize.xs },
  statValue: { color: Colors.text, fontSize: FontSize.lg, fontWeight: '800', marginTop: 4 },
  statSub: { color: Colors.primary, fontSize: FontSize.xs, marginTop: 2 },
  card: {
    backgroundColor: Colors.card, borderRadius: BorderRadius.lg, padding: Spacing.md,
    borderWidth: 1, borderColor: Colors.cardBorder, gap: Spacing.sm,
  },
  cardTitle: { color: Colors.text, fontSize: FontSize.md, fontWeight: '800' },
  previewRow: { paddingVertical: 4 },
  previewLabel: { color: Colors.primary, fontSize: FontSize.sm, fontWeight: '700' },
  previewNames: { color: Colors.textSecondary, fontSize: FontSize.sm, marginTop: 2, lineHeight: 20 },

  planCard: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    backgroundColor: Colors.card, borderRadius: BorderRadius.lg, padding: Spacing.md,
    borderWidth: 2, borderColor: Colors.cardBorder,
  },
  planCardActive: { borderColor: Colors.primary, backgroundColor: 'rgba(78,238,176,0.08)' },
  radio: { fontSize: 18 },
  planTitle: { color: Colors.text, fontSize: FontSize.lg, fontWeight: '800' },
  badge: {
    color: Colors.background, backgroundColor: Colors.primary, fontSize: 11, fontWeight: '800',
    paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6, overflow: 'hidden',
  },
  planSub: { color: Colors.textMuted, fontSize: FontSize.xs, marginTop: 2 },
  planPrice: { color: Colors.text, fontSize: FontSize.lg, fontWeight: '800' },
  planPerDay: { color: Colors.textMuted, fontSize: FontSize.xs, marginTop: 2 },
  noRenew: { color: Colors.textSecondary, fontSize: FontSize.sm, lineHeight: 20 },
  testNotice: { color: Colors.warning, fontSize: FontSize.sm, fontWeight: '700', textAlign: 'center' },
  policyToggle: { color: Colors.textMuted, fontSize: FontSize.sm, textAlign: 'center', paddingVertical: Spacing.sm, textDecorationLine: 'underline' },
  policyBox: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.md, gap: 4 },
  policyText: { color: Colors.textMuted, fontSize: FontSize.xs, lineHeight: 18 },

});
