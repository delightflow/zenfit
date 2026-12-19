// 운동 데이터 영어본 2부 — exercises.ts 뒤쪽 97개의 이름·안내·팁·주의·음성 코칭
import type { ExerciseText } from './types';

export const EN_PART2: Record<string, ExerciseText> = {
  single_arm_row: {
    name: 'Single-Arm Dumbbell Row',
    guide: [
      'Place one hand and knee on a bench so your torso is parallel to the floor',
      'Hold a dumbbell in the other hand and let your arm hang straight down',
      'Drive your elbow back and pull the dumbbell up to your hip',
      'Lower slowly and repeat',
    ],
    tips: [
      'Working one side at a time helps fix muscle imbalances',
      'Keep the feeling of pulling with your back',
    ],
    warnings: ['Don\'t twist your lower back'],
    voiceCoaching: ['Pull!', 'Elbow back!', 'Squeeze your back!', 'Nice!'],
  },
  db_shrug: {
    name: 'Dumbbell Shrug',
    guide: [
      'Stand tall with a dumbbell in each hand',
      'Shrug your shoulders up toward your ears as high as you can',
      'Hold for 1 second, then lower slowly',
      'Move only with your shoulders (traps), not your arms',
    ],
    tips: [
      'A key exercise for building your traps',
      'Move straight up and down—don\'t roll your shoulders',
    ],
    warnings: ['Don\'t jut your head forward'],
    voiceCoaching: ['Up!', 'Squeeze!', 'Down!', 'Traps!'],
  },
  cable_reverse_fly: {
    name: 'Cable Reverse Fly',
    guide: [
      'Set the cables low and grab the opposite handles so the cables cross',
      'Lift your chest and lean your torso slightly forward',
      'Open your arms out to the sides, squeezing your rear delts',
      'Slowly return to the starting position',
    ],
    tips: [
      'Hits your rear delts and rhomboids at the same time',
      'Keep a slight bend in your elbows',
    ],
    warnings: ['Locking your elbows out puts stress on the joints'],
    voiceCoaching: ['Open up!', 'Rear delts!', 'Slow!', 'Focus!'],
  },
  seated_db_press: {
    name: 'Seated Dumbbell Press',
    guide: [
      'Sit with your back against the bench and hold the dumbbells beside your ears',
      'Turn your palms to face forward',
      'Press the dumbbells overhead',
      'Lower slowly without fully locking your elbows',
    ],
    tips: [
      'Leaning against the bench takes pressure off your lower back',
      'Simpler and safer than the Arnold press',
    ],
    warnings: ['Going too heavy raises your risk of shoulder injury'],
    voiceCoaching: ['Press!', 'Up!', 'Shoulders!', 'Slow on the way down!'],
  },
  incline_db_curl: {
    name: 'Incline Dumbbell Curl',
    guide: [
      'Sit back on an incline bench',
      'Hold the dumbbells and let your arms hang fully extended',
      'Keep your elbows fixed and curl the dumbbells up slowly',
      'Pause at the peak squeeze, then lower',
    ],
    tips: [
      'Curling with your arms behind you trains the long head of the biceps in a fully stretched position',
      'Recent research shows the stretched position is effective for muscle growth',
    ],
    warnings: ['Don\'t let your elbows drift forward from your sides'],
    voiceCoaching: ['Curl!', 'Biceps!', 'Squeeze!', 'Slow on the way down!'],
  },
  rope_pushdown: {
    name: 'Rope Triceps Pushdown',
    guide: [
      'Set the cable high and grab the rope',
      'Pin your elbows to your sides',
      'Push the rope down and spread the ends apart at the bottom',
      'Slowly return to the starting position',
    ],
    tips: [
      'Spreading the rope at the bottom hits the lateral head of the triceps hard',
      'Keep your elbows locked in place—don\'t let them move forward',
    ],
    warnings: ['Don\'t bend your wrists'],
    voiceCoaching: ['Push!', 'Spread at the bottom!', 'Triceps!', 'Slow!'],
  },
  dips: {
    name: 'Dips',
    guide: [
      'Grip the parallel bars and support yourself with straight arms',
      'Lean your torso slightly forward',
      'Bend your elbows to lower your body (until your upper arms are parallel to the floor)',
      'Push back up using your triceps and chest',
    ],
    tips: [
      'Stay upright to target triceps; lean forward to target chest',
      'One of the best bodyweight exercises for upper-body volume',
    ],
    warnings: ['If you have a shoulder injury, shorten the range or skip it'],
    voiceCoaching: ['Lower down!', 'Slow!', 'Push up!', 'Good!'],
  },
  cable_overhead_tricep: {
    name: 'Cable Overhead Triceps Extension',
    guide: [
      'Set the cable low, grab the rope, and turn your back to the machine',
      'Raise your arms overhead holding the rope',
      'Keep your elbows by your ears and extend your arms forward',
      'Bend slowly to return',
    ],
    tips: ['An effective way to train the long head of the triceps in a stretched position'],
    warnings: ['Keep your elbows steady—don\'t let them flare or swing'],
    voiceCoaching: ['Extend!', 'Triceps!', 'Squeeze!', 'Slow!'],
  },
  front_squat: {
    name: 'Front Squat',
    guide: [
      'Rest the barbell on the front of your shoulders (above your collarbones) and lift your elbows high',
      'Stand with feet shoulder-width apart, toes turned slightly out',
      'Keep your torso upright and bend your knees to lower down',
      'Descend until your thighs are parallel to the floor, then stand back up',
    ],
    tips: [
      'The more upright torso hits your quads and core hard',
      'Keeping your elbows high is the key',
    ],
    warnings: ['Requires wrist mobility. You can use a cross-arm grip instead'],
    voiceCoaching: ['Down!', 'Chest up!', 'Elbows up!', 'Drive up!'],
  },
  hip_abduction: {
    name: 'Hip Abduction Machine',
    guide: [
      'Sit in the machine with the pads on the outside of your knees',
      'Lean back against the seat and brace your core',
      'Push your legs outward as far as you can',
      'Slowly return to the starting position',
    ],
    tips: [
      'Directly targets the hip abductors (glute medius and minimus)',
      'Great for shaping your hips',
    ],
    warnings: ['If your joints hurt, reduce the range of motion'],
    voiceCoaching: ['Push out!', 'Outer hips!', 'Slow!', 'Focus!'],
  },
  hip_adduction: {
    name: 'Hip Adduction Machine',
    guide: [
      'Sit in the machine with the pads on the inside of your knees',
      'Lean back against the seat and brace your core',
      'Squeeze your legs together as far as you can',
      'Slowly return to the starting position',
    ],
    tips: [
      'Targets the adductors (inner thighs)',
      'Also helps with pelvic stability',
    ],
    warnings: ['Going too heavy risks a groin injury'],
    voiceCoaching: ['Squeeze in!', 'Inner thighs!', 'Slow!', 'Focus!'],
  },
  nordic_curl: {
    name: 'Nordic Curl',
    guide: [
      'Kneel with your ankles anchored',
      'Brace your core and slowly lean your body forward',
      'Resist as long as you can, then catch yourself with your hands',
      'Push off the floor with your arms to come back up',
    ],
    tips: [
      'The best eccentric exercise for your hamstrings',
      'Research shows it\'s excellent for preventing knee injuries',
    ],
    warnings: ['Very hard at first. Progress gradually'],
    voiceCoaching: ['Lower slowly!', 'Resist!', 'Push up!', 'Hamstrings!'],
  },
  single_leg_leg_press: {
    name: 'Single-Leg Leg Press',
    guide: [
      'Sit in the leg press and place one foot in the center of the platform',
      'Rest the other foot on the floor or beside the machine',
      'Press the platform away with one leg',
      'Bend slowly to return to the starting position',
    ],
    tips: [
      'Great for balancing out left-right strength',
      'Use about half the weight you\'d use with both legs',
    ],
    warnings: ['Don\'t let your knee cave inward'],
    voiceCoaching: ['Press!', 'One leg!', 'Slow!', 'Focus!'],
  },
  barbell_good_morning: {
    name: 'Good Morning',
    guide: [
      'Rest the barbell on your upper traps and stand tall',
      'With a slight knee bend, push your hips back and hinge your torso forward',
      'Lower until your torso is nearly parallel to the floor',
      'Drive your hips forward to return to the start',
    ],
    tips: [
      'Hits your hamstrings and glutes hard',
      'Always keep your spine neutral',
    ],
    warnings: ['Never do this with a lower back injury', 'Start with a light weight'],
    voiceCoaching: ['Hips back!', 'Hinge forward!', 'Hamstrings!', 'Stand up!'],
  },
  pallof_press: {
    name: 'Pallof Press',
    guide: [
      'Set the cable at chest height and stand sideways to the machine',
      'Hold the handle with both hands in front of your chest',
      'Press your arms straight out, resisting the pull of the cable',
      'Keep your core tight and slowly bring it back to your chest',
    ],
    tips: [
      'The go-to anti-rotation core exercise',
      'Very effective for stabilizing your spine',
    ],
    warnings: ['Brace your core so the cable doesn\'t pull you around'],
    voiceCoaching: ['Press out!', 'Lock your core!', 'Resist!', 'Bring it in!'],
  },
  cable_woodchop: {
    name: 'Cable Woodchop',
    guide: [
      'Set the cable high and stand sideways to the machine',
      'Grab the handle with both hands and chop diagonally downward',
      'Rotate your body and pull toward the opposite knee',
      'Slowly return to the starting position',
    ],
    tips: [
      'The rotation works your entire core',
      'Keep your knees soft',
    ],
    warnings: ['Don\'t over-twist your lower back'],
    voiceCoaching: ['Chop!', 'Rotate!', 'Core!', 'Other side!'],
  },
  hollow_body_hold: {
    name: 'Hollow Body Hold',
    guide: [
      'Lie on your back with your arms reached overhead',
      'Draw your belly button in and press your lower back into the floor',
      'Lift your legs and upper body slightly off the floor at the same time',
      'Hold this position',
    ],
    tips: [
      'The key is keeping your lower back glued to the floor',
      'A foundational core exercise for gymnasts',
    ],
    warnings: ['If your lower back lifts off the floor, raise your legs higher'],
    voiceCoaching: ['Hold it!', 'Core!', 'Back down flat!', 'Focus!'],
  },
  ab_crunch_machine: {
    name: 'Ab Crunch Machine',
    guide: [
      'Sit in the machine with the pads against your chest',
      'Secure your feet on the footrests',
      'Tighten your upper abs and curl your torso forward',
      'Slowly return to the starting position',
    ],
    tips: [
      'A safe choice if you\'re new to ab training',
      'Pausing at the squeeze makes it more effective',
    ],
    warnings: ['Curl with your abs—don\'t pull with your neck'],
    voiceCoaching: ['Crunch!', 'Abs!', 'Squeeze!', 'Slow!'],
  },
  box_jump: {
    name: 'Box Jump',
    guide: [
      'Stand in front of the box with feet shoulder-width apart',
      'Bend your knees and swing your arms back',
      'Swing your arms forward and jump onto the box',
      'Land softly, then step down from the box',
    ],
    tips: [
      'Bend your knees on landing to absorb the impact',
      'Builds explosive lower-body power',
    ],
    warnings: ['A missed landing can cause injury—start with a low box'],
    voiceCoaching: ['Jump!', 'Land!', 'Step down!', 'Again!'],
  },
  battle_rope: {
    name: 'Battle Ropes',
    guide: [
      'Hold one rope end in each hand and stand with knees slightly bent',
      'Raise and lower your arms one at a time to make waves (alternating)',
      'Or raise and lower both arms together (double waves)',
      'Use your whole body and keep a steady rhythm',
    ],
    tips: [
      'Burns a ton of calories',
      'Trains your core and upper body at the same time',
    ],
    warnings: ['If you have a shoulder injury, lower the intensity'],
    voiceCoaching: ['Slam it!', 'Rhythm!', 'Whole body!', 'Hang in there!'],
  },
  jump_rope: {
    name: 'Jump Rope',
    guide: [
      'Stand tall holding a handle in each hand',
      'Turn the rope using only your wrists',
      'Hop lightly as the rope passes under your feet',
      'Land softly on the balls of your feet',
    ],
    tips: [
      'One of the most efficient cardio exercises',
      'Mix it up with different footwork (double-unders, crossovers)',
    ],
    warnings: ['Jumping on hard floors for a long time is tough on your knees'],
    voiceCoaching: ['Jump!', 'Rhythm!', 'Keep going!', 'Nice!'],
  },
  kettlebell_swing: {
    name: 'Kettlebell Swing',
    guide: [
      'Hold the kettlebell with both hands, feet shoulder-width apart',
      'Push your hips back and swing the kettlebell between your legs',
      'Drive your hips forward explosively to swing it up to shoulder height',
      'As it comes down, swing it back between your legs',
    ],
    tips: [
      'Power it with your hips, not your arms',
      'Works your entire posterior chain',
    ],
    warnings: ['Never lift with your lower back'],
    voiceCoaching: ['Hips back!', 'Explode!', 'Up!', 'Rhythm!'],
  },
  rowing_machine: {
    name: 'Rowing Machine',
    guide: [
      'Strap your feet in and grab the handle',
      'Bend your knees and lean forward to set the starting position',
      'Drive with your legs while leaning back and pull the handle to your stomach',
      'Smoothly return to the starting position',
    ],
    tips: [
      'One of the most efficient full-body cardio workouts',
      'Order: legs → body → arms on the pull, arms → body → legs on the return',
    ],
    warnings: ['Don\'t lean back too far'],
    voiceCoaching: ['Drive!', 'Pull!', 'Rhythm!', 'You got this!'],
  },
  incline_machine_press: {
    name: 'Incline Machine Press',
    guide: [
      'Sit in the incline machine with your back against the pad',
      'Position the handles at shoulder height',
      'Press forward, squeezing your upper chest',
      'Return slowly',
    ],
    tips: [
      'A safe machine exercise for building your upper chest',
      'Increase the stack weight gradually',
    ],
    warnings: ['Don\'t let your elbows drift too far back'],
    voiceCoaching: ['Press!', 'Upper chest!', 'Slow!', 'Nice!'],
  },
  landmine_press: {
    name: 'Landmine Press',
    guide: [
      'Anchor one end of a barbell in a corner',
      'Stand holding the other end with one or both hands',
      'Press it up and forward on a diagonal from your chest',
      'Slowly lower it back to your chest',
    ],
    tips: [
      'Easy on the shoulders, so it\'s great for injury rehab',
      'Doing one arm at a time also strengthens your core',
    ],
    warnings: ['Make sure the barbell is secure and won\'t slip from the wall'],
    voiceCoaching: ['Press!', 'Diagonal!', 'Chest!', 'Slow!'],
  },
  svend_press: {
    name: 'Svend Press',
    guide: [
      'Stand holding a weight plate between both palms in front of your chest',
      'Squeeze the plate hard and press your arms straight out',
      'Contract your chest as you bring the plate back toward you',
      'Repeat',
    ],
    tips: [
      'Maximizes the chest squeeze',
      'Go light and slow',
    ],
    warnings: ['Don\'t strain your wrists by squeezing too hard'],
    voiceCoaching: ['Squeeze!', 'Press out!', 'Chest!', 'Bring it in!'],
  },
  clap_pushup: {
    name: 'Clap Push-Up',
    guide: [
      'Get into a standard push-up position',
      'Push up explosively so your hands leave the floor',
      'Clap your hands in midair',
      'Land softly',
    ],
    tips: [
      'Builds explosive strength (power)',
      'Absorb the landing softly',
    ],
    warnings: ['Strengthen your wrists before trying this'],
    voiceCoaching: ['Explode!', 'Clap!', 'Land!', 'You got this!'],
  },
  cable_chest_press: {
    name: 'Cable Chest Press',
    guide: [
      'Set the cables at chest height and stand facing away from the machine',
      'Grab a handle in each hand',
      'Press forward in front of your chest',
      'Slowly bring them back',
    ],
    tips: [
      'Done standing without a bench, so it works your core too',
      'You can also alternate one arm at a time',
    ],
    warnings: ['Keep your feet shoulder-width apart for a stable stance'],
    voiceCoaching: ['Press!', 'Chest!', 'Slow!', 'Focus!'],
  },
  plate_squeeze_press: {
    name: 'Plate Squeeze Press',
    guide: [
      'Lie on your back holding a weight plate over your chest with both hands',
      'Squeeze the plate hard and press it up',
      'Keep squeezing as you lower it',
      'Keep your chest contracted the whole time',
    ],
    tips: ['Hits the inner chest (near the sternum) hard'],
    warnings: ['Be careful not to drop the plate'],
    voiceCoaching: ['Squeeze!', 'Press!', 'Chest!', 'Contract!'],
  },
  meadows_row: {
    name: 'Meadows Row',
    guide: [
      'Anchor one end of a barbell in a corner',
      'Stand beside it and grab the end with one hand',
      'Drive your elbow up and pull the bar to hip height',
      'Lower slowly',
    ],
    tips: [
      'John Meadows\' signature move that hits the outer lats hard',
      'The key is driving your elbow high',
    ],
    warnings: ['Keep your back straight'],
    voiceCoaching: ['Pull!', 'Elbow up!', 'Lats!', 'Slow!'],
  },
  rack_pull: {
    name: 'Rack Pull',
    guide: [
      'Set the barbell in a squat rack at knee height',
      'Grip the bar in a deadlift stance',
      'Lift the bar using your hips and back',
      'Stand fully upright, pull your shoulders back, then lower',
    ],
    tips: [
      'Lets you handle more weight than a regular deadlift',
      'Great for upper back (traps) and lat thickness',
    ],
    warnings: ['Never round your lower back', 'The loads are very heavy, so always warm up first'],
    voiceCoaching: ['Lift!', 'Squeeze your back!', 'Tight!', 'Slow on the way down!'],
  },
  sumo_deadlift: {
    name: 'Sumo Deadlift',
    guide: [
      'Take a wide stance with toes turned out 45 degrees',
      'Stand over the bar and reach down between your legs to grip it',
      'Keep your torso more upright and lift the bar',
      'Straighten your back and drive your hips forward to stand tall',
    ],
    tips: [
      'Uses more adductors and glutes',
      'Depending on hip structure, some people find it more comfortable',
    ],
    warnings: ['Keep your knees tracking over your toes'],
    voiceCoaching: ['Lift!', 'Hips forward!', 'Squeeze!', 'Lower!'],
  },
  trap_bar_deadlift: {
    name: 'Trap Bar Deadlift',
    guide: [
      'Stand inside the trap bar (hex bar) and grab the handles',
      'Flatten your back and bend your knees to set up',
      'Lift the bar using your legs and back',
      'Stand fully upright, then lower slowly',
    ],
    tips: [
      'Easier on the lower back than a regular deadlift',
      'The best way for beginners to learn the deadlift',
    ],
    warnings: ['Keep a neutral spine'],
    voiceCoaching: ['Lift!', 'Stand up!', 'Squeeze!', 'Lower!'],
  },
  straight_arm_pulldown: {
    name: 'Straight-Arm Pulldown',
    guide: [
      'Set the cable high and grab a bar or rope',
      'Keep your arms straight',
      'Sweep your arms down, squeezing your lats',
      'Slowly raise them back up',
    ],
    tips: [
      'The key is not bending your elbows',
      'Excellent for isolating your lats',
    ],
    warnings: ['Don\'t shrug your shoulders'],
    voiceCoaching: ['Pull down!', 'Lats!', 'Straight arms!', 'Slow!'],
  },
  banded_pull_apart: {
    name: 'Band Pull-Apart',
    guide: [
      'Hold a band with both hands, arms straight out in front',
      'Squeeze your shoulder blades and pull the band apart at chest height',
      'Hold for 1 second, then return slowly',
      'Repeat',
    ],
    tips: [
      'Excellent for strengthening rear delts and rhomboids',
      'You can do it daily as a warm-up',
    ],
    warnings: ['A band that\'s too strong strains your joints'],
    voiceCoaching: ['Pull!', 'Shoulder blades!', 'Squeeze!', 'Return!'],
  },
  cable_high_row: {
    name: 'Cable High Row',
    guide: [
      'Set the cable at eye level or higher',
      'Grab a rope or wide bar, seated or standing',
      'Flare your elbows and pull toward your face/chin',
      'Slowly extend your arms',
    ],
    tips: [
      'Works your upper back and rear delts together',
      'Similar effect to a face pull',
    ],
    warnings: ['Going too heavy strains your elbows'],
    voiceCoaching: ['Pull!', 'To your face!', 'Squeeze your back!', 'Extend!'],
  },
  y_t_w_raise: {
    name: 'Y-T-W Raise',
    guide: [
      'Lie face down on an incline bench',
      'Y: raise your arms diagonally overhead',
      'T: raise your arms straight out to the sides',
      'W: bend your elbows and pull back into a W shape',
    ],
    tips: [
      'Excellent for strengthening the rotator cuff and rhomboids',
      'Effective with light weights or no weight at all',
    ],
    warnings: ['Good for preventing shoulder impingement, but stop if you feel pain'],
    voiceCoaching: ['Y!', 'T!', 'W!', 'Stable shoulders!'],
  },
  push_press: {
    name: 'Push Press',
    guide: [
      'Rest the barbell on the front of your shoulders',
      'Dip your knees slightly, then extend explosively to use leg drive',
      'At the same time, press the bar overhead',
      'Lock your arms out fully, then lower slowly',
    ],
    tips: [
      'Lets you move more weight than a strict overhead press',
      'A full-body lift that uses leg drive',
    ],
    warnings: ['Don\'t over-arch your lower back'],
    voiceCoaching: ['Legs!', 'Press!', 'Up!', 'Lock it!'],
  },
  machine_reverse_fly: {
    name: 'Machine Reverse Fly',
    guide: [
      'Sit facing the pec deck machine',
      'Grab the handles in reverse and start with your arms in front',
      'Open your arms out to the sides, squeezing your rear delts',
      'Return slowly',
    ],
    tips: [
      'Safely isolates your rear delts',
      'Effective for correcting shoulder imbalances',
    ],
    warnings: ['Keep a slight bend in your elbows'],
    voiceCoaching: ['Open up!', 'Rear delts!', 'Squeeze!', 'Slow!'],
  },
  db_upright_row: {
    name: 'Dumbbell Upright Row',
    guide: [
      'Hold a dumbbell in each hand in front of your thighs',
      'Lead with your elbows and pull the dumbbells up toward your chin',
      'Pause when the dumbbells reach chest height',
      'Lower slowly',
    ],
    tips: [
      'Works your side delts and traps',
      'Keep the dumbbells close to your body',
    ],
    warnings: ['Avoid heavy weights to reduce the risk of shoulder impingement'],
    voiceCoaching: ['Elbows up!', 'Pull!', 'Shoulders!', 'Lower!'],
  },
  z_press: {
    name: 'Z Press',
    guide: [
      'Sit on the floor with your legs straight out (no back support)',
      'Rest the barbell on your shoulders',
      'Brace your core and press the bar overhead',
      'Slowly lower it back to shoulder height',
    ],
    tips: [
      'Sitting means you can\'t arch your back, so it takes pure shoulder and core strength',
      'Tests your mobility and core stability at the same time',
    ],
    warnings: ['Requires good hip mobility'],
    voiceCoaching: ['Core!', 'Press!', 'Up!', 'Slow!'],
  },
  cable_front_raise: {
    name: 'Cable Front Raise',
    guide: [
      'Set the cable low and stand with your back to the machine',
      'Grab the handle with one hand',
      'Raise your arm in front of you to shoulder height',
      'Lower slowly',
    ],
    tips: [
      'Keeps tension at the top, unlike a dumbbell front raise',
      'Effective for isolating your front delts',
    ],
    warnings: ['Keep a slight bend in your elbow'],
    voiceCoaching: ['Raise!', 'Front delts!', 'Slow!', 'Focus!'],
  },
  spider_curl: {
    name: 'Spider Curl',
    guide: [
      'Lie chest-down on an incline bench (45 degrees)',
      'Let your arms hang straight down holding the dumbbells',
      'Keep your elbows fixed and curl the dumbbells toward your shoulders',
      'Lower slowly',
    ],
    tips: [
      'Focuses on the short head of the biceps',
      'Great for building your biceps peak',
    ],
    warnings: ['Keep your elbows still'],
    voiceCoaching: ['Curl!', 'Biceps!', 'Squeeze!', 'Slow!'],
  },
  zottman_curl: {
    name: 'Zottman Curl',
    guide: [
      'Hold a dumbbell in each hand with palms facing forward',
      'Curl the dumbbells up using your biceps',
      'At the top, rotate your wrists so your palms face down',
      'Lower in that position, then rotate back',
    ],
    tips: [
      'A unique move that works your biceps and forearms together',
      'Start with a lighter weight',
    ],
    warnings: ['Keep the wrist rotation smooth and natural'],
    voiceCoaching: ['Curl!', 'Rotate!', 'Lower!', 'Forearms!'],
  },
  machine_curl: {
    name: 'Machine Curl',
    guide: [
      'Sit at a preacher curl or arm curl machine',
      'Rest your elbows firmly on the pad',
      'Grab the handles and curl up with your biceps',
      'Lower slowly',
    ],
    tips: [
      'Fixed elbows fully isolate your biceps',
      'Keep a neutral spine',
    ],
    warnings: ['Don\'t use momentum'],
    voiceCoaching: ['Curl!', 'Biceps!', 'Squeeze!', 'Lower!'],
  },
  wrist_curl: {
    name: 'Wrist Curl',
    guide: [
      'Sit on a bench and rest your forearms on your thighs',
      'Let your wrists hang just past your knees',
      'Hold a dumbbell with your palms facing up',
      'Curl up and lower using only your wrists',
    ],
    tips: [
      'Strengthens your forearm flexors',
      'Use a light weight and high reps',
    ],
    warnings: ['Stop immediately if your wrist hurts'],
    voiceCoaching: ['Curl!', 'Forearms!', 'Slow!', 'Focus!'],
  },
  reverse_wrist_curl: {
    name: 'Reverse Wrist Curl',
    guide: [
      'Set up like a wrist curl, but with your palms facing down',
      'Lift your wrists up',
      'Lower slowly',
    ],
    tips: [
      'Strengthens your forearm extensors',
      'Helps prevent tennis elbow',
    ],
    warnings: ['Stop immediately if your wrist hurts'],
    voiceCoaching: ['Lift!', 'Forearm extensors!', 'Slow!', 'Focus!'],
  },
  band_bicep_curl: {
    name: 'Band Biceps Curl',
    guide: [
      'Stand on the band and hold it with both hands',
      'Curl up using your biceps',
      'Pause at the peak squeeze',
      'Lower slowly',
    ],
    tips: [
      'A biceps exercise you can do at home without weights',
      'Band tension increases as you curl, giving a strong squeeze at the top',
    ],
    warnings: ['Make sure the band doesn\'t slip out from under your feet'],
    voiceCoaching: ['Curl!', 'Biceps!', 'Squeeze!', 'Lower!'],
  },
  band_tricep_pushdown: {
    name: 'Band Triceps Pushdown',
    guide: [
      'Anchor the band up high and hold it with both hands',
      'Pin your elbows to your sides',
      'Extend your arms down, squeezing your triceps',
      'Slowly let them back up',
    ],
    tips: [
      'Works your triceps effectively without a cable machine',
      'Perfect for home workouts',
    ],
    warnings: ['Make sure the band is securely anchored'],
    voiceCoaching: ['Push!', 'Triceps!', 'Squeeze!', 'Up slow!'],
  },
  cross_body_hammer_curl: {
    name: 'Cross-Body Hammer Curl',
    guide: [
      'Stand holding a dumbbell in one hand',
      'Curl the dumbbell diagonally toward the opposite side of your chest',
      'Lower slowly',
      'Switch to the other hand',
    ],
    tips: [
      'Hits the brachialis hard',
      'Great for building thicker arms',
    ],
    warnings: ['Don\'t use momentum'],
    voiceCoaching: ['Across!', 'Curl!', 'Thick arms!', 'Switch!'],
  },
  box_squat: {
    name: 'Box Squat',
    guide: [
      'Rest the barbell on your upper traps and stand in front of a box',
      'Set your feet shoulder-width apart',
      'Push your hips back and sit down to the box',
      'Drive back up powerfully',
    ],
    tips: [
      'Excellent for learning the hip hinge pattern',
      'The box helps you hit the same depth every rep',
    ],
    warnings: ['Don\'t sit all the way down—just tap the box and come back up'],
    voiceCoaching: ['Sit back!', 'Tap and up!', 'Explode!', 'Nice!'],
  },
  smith_machine_squat: {
    name: 'Smith Machine Squat',
    guide: [
      'Rest the Smith machine bar on your upper traps',
      'Place your feet shoulder-width apart or slightly forward',
      'Bend your knees to lower down',
      'Drive back up powerfully',
    ],
    tips: [
      'Lets you handle weight more safely than a barbell squat',
      'Handy when training alone',
    ],
    warnings: ['The bar path is fixed, so keep your knees tracking over your toes'],
    voiceCoaching: ['Down!', 'Knees out!', 'Drive up!', 'Nice!'],
  },
  pistol_squat: {
    name: 'Pistol Squat',
    guide: [
      'Stand on one leg and extend the other leg straight out in front',
      'Bend your standing knee to lower down on one leg',
      'Keep the extended foot off the floor',
      'Drive back up powerfully',
    ],
    tips: [
      'Takes far more balance and strength than a regular squat',
      'Practice holding a TRX strap or a pole at first',
    ],
    warnings: ['Skip this if you have a knee injury'],
    voiceCoaching: ['One leg!', 'Down!', 'Hold!', 'Drive up!'],
  },
  jump_lunge: {
    name: 'Jump Lunge',
    guide: [
      'Start in a lunge position',
      'Jump powerfully and switch your legs in the air',
      'Land in a lunge with the opposite foot forward',
      'Keep alternating',
    ],
    tips: [
      'Builds explosive leg power and endurance at the same time',
      'Bend your knees softly on landing to absorb the impact',
    ],
    warnings: ['Skip this if you have joint pain'],
    voiceCoaching: ['Jump!', 'Switch!', 'Land!', 'Keep going!'],
  },
  lateral_lunge: {
    name: 'Lateral Lunge',
    guide: [
      'Stand tall and take a big step out to the side',
      'Bend the knee of the stepping leg to lower down',
      'Keep the other leg straight',
      'Push back up and bring your feet together',
    ],
    tips: [
      'Hits your adductors and outer glutes hard',
      'Hold weights to increase the intensity',
    ],
    warnings: ['Don\'t let your knee go past your toes'],
    voiceCoaching: ['Step out!', 'Down!', 'Push up!', 'Switch!'],
  },
  reverse_lunge: {
    name: 'Reverse Lunge',
    guide: [
      'Stand tall and step one foot back',
      'Bend both knees to 90 degrees to lower down',
      'Push through your front heel to stand back up',
      'Alternate sides',
    ],
    tips: [
      'Easier on the knees than a regular lunge',
      'Great for improving balance',
    ],
    warnings: ['Don\'t let your knee touch the floor'],
    voiceCoaching: ['Step back!', 'Down!', 'Push up!', 'Switch!'],
  },
  curtsy_lunge: {
    name: 'Curtsy Lunge',
    guide: [
      'Stand tall and step one foot diagonally back (behind the other leg)',
      'Bend both knees like a curtsy to lower down',
      'Push through your front heel to stand back up',
      'Alternate sides',
    ],
    tips: [
      'Hits your outer glutes and glute medius hard',
      'Excellent for shaping your hips',
    ],
    warnings: ['Don\'t let your knee drift too far from your toes'],
    voiceCoaching: ['Step back and across!', 'Down!', 'Glutes!', 'Push up!'],
  },
  cable_kickback: {
    name: 'Cable Glute Kickback',
    guide: [
      'Set the cable low and attach it to your ankle',
      'Face the cable machine and lean on it for support',
      'Extend your hip and kick your foot back',
      'Lower slowly',
    ],
    tips: [
      'An excellent glute isolation exercise',
      'Keep your upper body still and move only from the hip',
    ],
    warnings: ['Don\'t arch your lower back'],
    voiceCoaching: ['Kick!', 'Glutes!', 'Squeeze!', 'Lower!'],
  },
  hip_thrust_machine: {
    name: 'Hip Thrust Machine',
    guide: [
      'Sit in the hip thrust machine with your back against the pad',
      'Set your feet shoulder-width apart',
      'Drive your hips up until your body forms a straight line',
      'Lower slowly',
    ],
    tips: [
      'Lets you do hip thrusts safely without a barbell',
      'The top exercise for glute development',
    ],
    warnings: ['Don\'t over-arch your lower back'],
    voiceCoaching: ['Drive up!', 'Glutes!', 'Squeeze!', 'Lower!'],
  },
  standing_calf_raise_machine: {
    name: 'Standing Calf Raise Machine',
    guide: [
      'Stand in the machine with the shoulder pads on your shoulders',
      'Place the balls of your feet on the platform',
      'Raise your heels as high as you can',
      'Lower slowly',
    ],
    tips: [
      'Best for developing the gastrocnemius',
      'Pausing at the top makes it more effective',
    ],
    warnings: ['Stretch your ankles before starting'],
    voiceCoaching: ['Up!', 'Calves!', 'Squeeze!', 'Lower!'],
  },
  sissy_squat: {
    name: 'Sissy Squat',
    guide: [
      'Stand on your toes, or with the balls of your feet slightly raised',
      'Lean your torso back while bending your knees forward',
      'Lower until your thighs are parallel to the floor',
      'Come back up',
    ],
    tips: [
      'Isolates your quads to the extreme',
      'Hold onto a support at first',
    ],
    warnings: ['Skip this if you have knee pain', 'This is a very difficult exercise'],
    voiceCoaching: ['Lean back!', 'Knees!', 'Down!', 'Come up!'],
  },
  reverse_crunch: {
    name: 'Reverse Crunch',
    guide: [
      'Lie on your back with your hands at your sides or behind your head',
      'Bend your knees to 90 degrees',
      'Tighten your lower abs and pull your knees toward your chest',
      'Lower slowly',
    ],
    tips: [
      'Focuses on your lower abs',
      'Keep your feet off the floor to make it harder',
    ],
    warnings: ['Don\'t tense your neck'],
    voiceCoaching: ['Pull in!', 'Lower abs!', 'Squeeze!', 'Lower!'],
  },
  toe_touch_crunch: {
    name: 'Toe-Touch Crunch',
    guide: [
      'Lie on your back and raise your legs straight up',
      'Lift your upper body and reach your hands toward your toes',
      'Hold at the peak ab squeeze',
      'Lower slowly',
    ],
    tips: ['Works your upper and lower abs at the same time'],
    warnings: ['Don\'t pull with your neck'],
    voiceCoaching: ['Up!', 'Reach!', 'Abs!', 'Lower!'],
  },
  windshield_wiper: {
    name: 'Windshield Wipers',
    guide: [
      'Lie on your back with your arms out to the sides in a T',
      'Raise your legs straight up',
      'Lower your legs to one side, close to the floor',
      'Use your abs to bring them back up, then repeat on the other side',
    ],
    tips: [
      'Hits your obliques hard',
      'Control it with your abs, not your lower back',
    ],
    warnings: ['This is an advanced move. Master planks and leg raises first'],
    voiceCoaching: ['Lower!', 'Abs!', 'Bring it up!', 'Other side!'],
  },
  dragon_flag: {
    name: 'Dragon Flag',
    guide: [
      'Lie on a bench and grab the support behind your head',
      'Make your whole body a straight line, supported only by your shoulders',
      'Slowly lower your legs (keep your body straight)',
      'Fight the descent, then bring it back up',
    ],
    tips: [
      'Bruce Lee\'s signature core exercise',
      'Requires full-body core tension',
    ],
    warnings: ['This is a very difficult exercise. Progress step by step'],
    voiceCoaching: ['Straight line!', 'Hold!', 'Lower!', 'Bring it up!'],
  },
  turkish_getup: {
    name: 'Turkish Get-Up',
    guide: [
      'Lie on your back holding a dumbbell up toward the ceiling with one hand',
      'Prop up on your elbow and come up to a seated position',
      'Bring your knee under you and rise into a half-kneeling lunge',
      'Stand all the way up, then reverse the steps to go back down',
    ],
    tips: [
      'The king of full-body functional exercises',
      'Start with a very light weight',
    ],
    warnings: ['Learn each step slowly. Rushing raises your risk of injury'],
    voiceCoaching: ['Press up!', 'Sit up!', 'Knee!', 'Stand up!'],
  },
  l_sit: {
    name: 'L-Sit',
    guide: [
      'Grip two parallel bars or dip bars',
      'Straighten your arms to lift your body',
      'Raise your legs in front of you until they\'re parallel to the floor',
      'Hold this position',
    ],
    tips: [
      'A gymnastics skill that demands both core and upper-body strength',
      'The higher your feet are off the floor, the harder it gets',
    ],
    warnings: ['Start with your knees bent'],
    voiceCoaching: ['Lift!', 'Legs up!', 'Hold!', 'Core!'],
  },
  plank_shoulder_tap: {
    name: 'Plank Shoulder Taps',
    guide: [
      'Get into a high plank (on your hands)',
      'Tap the opposite shoulder with one hand',
      'Keep your hips from rocking',
      'Alternate sides',
    ],
    tips: [
      'Combines anti-rotation work with a plank',
      'A wider stance makes it more stable',
    ],
    warnings: ['Don\'t let your hips sway'],
    voiceCoaching: ['Tap!', 'Lock your core!', 'Switch!', 'Stay steady!'],
  },
  side_crunch: {
    name: 'Side Crunch',
    guide: [
      'Lie on your back with your knees bent',
      'Drop both knees to one side',
      'With your hands behind your head, crunch your top elbow toward your knees',
      'Repeat on the other side',
    ],
    tips: [
      'Focuses on your obliques',
      'Bend from your side—don\'t twist your lower back',
    ],
    warnings: ['Don\'t pull with your neck'],
    voiceCoaching: ['Side!', 'Obliques!', 'Squeeze!', 'Switch!'],
  },
  landmine_rotation: {
    name: 'Landmine Rotation',
    guide: [
      'Grab the landmine (barbell anchored at one end) with both hands',
      'Stand holding the end of the bar in front of you',
      'Rotate your torso and lower the bar to one side',
      'Rotate to the other side',
    ],
    tips: [
      'Builds rotational power and core stability together',
      'Keep a slight bend in your knees for stability',
    ],
    warnings: ['Rotate with your whole torso, not just your lower back'],
    voiceCoaching: ['Rotate!', 'Core!', 'Other side!', 'Power!'],
  },
  swiss_ball_crunch: {
    name: 'Stability Ball Crunch',
    guide: [
      'Sit back on a stability ball so it supports your mid and lower back',
      'Plant your feet shoulder-width apart on the floor',
      'With your hands behind your head, lift your upper body using your abs',
      'Lower slowly',
    ],
    tips: [
      'The ball increases your range of motion for a stronger contraction',
      'Don\'t bounce off the ball—no momentum',
    ],
    warnings: ['Be careful not to lose your balance on the ball'],
    voiceCoaching: ['Up!', 'Abs!', 'Squeeze!', 'Lower!'],
  },
  tuck_jump: {
    name: 'Tuck Jump',
    guide: [
      'Stand with feet shoulder-width apart',
      'Bend your knees to load up',
      'Jump as high as you can and pull your knees toward your chest',
      'Land softly',
    ],
    tips: [
      'Builds explosive lower-body power',
      'Focus on bringing your knees up, not on height',
    ],
    warnings: ['Bend your knees softly on landing to absorb the impact'],
    voiceCoaching: ['Jump!', 'Knees up!', 'Land!', 'Again!'],
  },
  lateral_shuffle: {
    name: 'Lateral Shuffle',
    guide: [
      'Get into an athletic stance',
      'Shuffle two or three steps to one side',
      'Quickly shuffle back the other way',
      'Repeat with a steady rhythm',
    ],
    tips: [
      'A staple of agility training for sports like basketball and tennis',
      'Don\'t let your feet touch',
    ],
    warnings: ['In small spaces, watch out for bumping into things'],
    voiceCoaching: ['Shuffle!', 'Faster!', 'Other way!', 'Rhythm!'],
  },
  plyo_pushup: {
    name: 'Plyo Push-Up',
    guide: [
      'Get into a push-up position',
      'Lower down like a regular push-up',
      'Push up explosively so your hands leave the floor',
      'Land softly and repeat',
    ],
    tips: [
      'Trains explosive upper-body power',
      'Like a clap push-up, but without the clap',
    ],
    warnings: ['Build wrist strength first'],
    voiceCoaching: ['Down!', 'Explode!', 'Land!', 'Again!'],
  },
  inchworm: {
    name: 'Inchworm',
    guide: [
      'Start standing tall',
      'Bend forward and place your hands on the floor',
      'Walk your hands out into a plank',
      'Walk your feet up to your hands, then stand up',
    ],
    tips: [
      'Builds full-body mobility and flexibility at the same time',
      'An excellent warm-up',
    ],
    warnings: ['Brace your core so your hips don\'t sag'],
    voiceCoaching: ['Bend!', 'Walk out!', 'Plank!', 'Stand up!'],
  },
  farmers_walk: {
    name: 'Farmer\'s Walk',
    guide: [
      'Hold a heavy dumbbell or kettlebell in each hand',
      'Walk with good posture',
      'Keep your shoulders back and your core braced',
      'Walk a set distance and back',
    ],
    tips: [
      'A cornerstone of full-body functional training',
      'Builds grip strength, core, and upper back all at once',
    ],
    warnings: ['Don\'t let your back round or your shoulders slump forward'],
    voiceCoaching: ['Walk!', 'Core!', 'Shoulders back!', 'Grip!'],
  },
  sled_push: {
    name: 'Sled Push',
    guide: [
      'Stand behind the sled and grab the handles',
      'Lean your torso forward and drive with your legs',
      'Take quick steps to push the sled forward',
      'Push all the way to your target distance',
    ],
    tips: [
      'One of the best full-body conditioning exercises',
      'Easy on the knees, so it\'s great for rehab too',
    ],
    warnings: ['Too much weight will break down your form'],
    voiceCoaching: ['Push!', 'Legs!', 'Drive forward!', 'You got this!'],
  },
  speed_skater: {
    name: 'Speed Skaters',
    guide: [
      'Start standing on one leg',
      'Leap sideways and land on the other foot',
      'Bend the knee of your landing leg slightly',
      'Keep alternating side to side',
    ],
    tips: [
      'Full-body cardio that mimics a skating stride',
      'Builds lateral agility',
    ],
    warnings: ['Keep your knee stable when you land'],
    voiceCoaching: ['Jump!', 'Land!', 'Other side!', 'Rhythm!'],
  },
  donkey_kick: {
    name: 'Donkey Kicks',
    guide: [
      'Get on all fours',
      'Kick one foot back and up, keeping your knee bent at 90 degrees',
      'Lift until your glute is fully squeezed',
      'Lower slowly and switch sides',
    ],
    tips: [
      'Excellent for activating your glutes',
      'Often used in post-surgery rehab',
    ],
    warnings: ['Don\'t arch your lower back'],
    voiceCoaching: ['Kick!', 'Glutes!', 'Squeeze!', 'Lower!'],
  },
  fire_hydrant: {
    name: 'Fire Hydrants',
    guide: [
      'Get on all fours',
      'Lift one leg out to the side (like a dog at a fire hydrant)',
      'Lift until your glute medius contracts',
      'Lower slowly and switch sides',
    ],
    tips: [
      'Works your glute medius (outer hip) and hip abductors',
      'Great for shaping your hips',
    ],
    warnings: ['Don\'t let your lower back rotate'],
    voiceCoaching: ['Lift!', 'Outer glutes!', 'Squeeze!', 'Lower!'],
  },
  bent_knee_chair_dip: {
    name: 'Bent-Knee Chair Dip',
    guide: [
      'Sit on the front edge of a sturdy chair and grip the edge beside your hips',
      'Slide your hips off the chair, bend your knees to 90 degrees, and keep your feet flat',
      'Bend your elbows back to slowly lower your hips (until your elbows reach 90 degrees)',
      'Press through your palms and straighten your arms to come back up',
    ],
    tips: [
      'An easier version of triceps dips',
      'The closer your feet are to your body, the easier it gets',
    ],
    warnings: ['Brace the chair against a wall so it doesn\'t slide', 'If the front of your shoulder hurts, don\'t go as deep'],
    voiceCoaching: ['Lower slowly', 'Push with your arms!', 'Elbows back', 'Nice!'],
  },
  towel_bicep_curl: {
    name: 'Towel Biceps Curl',
    guide: [
      'Sit on a chair or stand, and step on the middle of a towel with one foot',
      'Grab both ends of the towel with your palms facing up',
      'Press down with your foot to resist while you bend your elbows and curl the towel up',
      'Lower slowly over 3 seconds, feeling the resistance',
    ],
    tips: [
      'Adjust the resistance by how hard you press with your foot',
      'Keep your elbows pinned to your sides',
    ],
    warnings: ['Step down firmly so the towel doesn\'t slip'],
    voiceCoaching: ['Curl it up!', 'Keep resisting', 'Lower slowly', 'Elbows locked!'],
  },
  prone_ytw: {
    name: 'Prone Y-T-W Raise',
    guide: [
      'Lie face down with your forehead resting lightly on a towel',
      'With thumbs up, reach your arms into a Y, lift them off the floor, and lower',
      'Next, open your arms into a T and lift them the same way',
      'Finally, bend your elbows into a W and lift while squeezing your shoulder blades (one Y-T-W = 1 rep)',
    ],
    tips: [
      'Lift with the muscles between your shoulder blades, not your lower back',
      'Pause for 1 second at the top for better results',
    ],
    warnings: ['Don\'t crank your neck back—keep your eyes on the floor'],
    voiceCoaching: ['Y, lift up', 'T, squeeze your shoulder blades', 'W, squeeze tight!', 'Relax your neck'],
  },
  reverse_snow_angel: {
    name: 'Reverse Snow Angel',
    guide: [
      'Lie face down with your arms at your sides, palms facing the floor',
      'Lift your chest and arms slightly off the floor',
      'Sweep your arms in a wide arc, parallel to the floor, all the way overhead',
      'Slowly return along the same path to the start',
    ],
    tips: [
      'Keep your arms off the floor the entire time',
      'The slower you go, the more your upper back works',
    ],
    warnings: ['If you feel a sharp pain in your shoulder, reduce the range of motion'],
    voiceCoaching: ['Arms up...', 'Make a big circle', 'Slowly back', 'Squeeze your shoulder blades!'],
  },
  prone_cobra: {
    name: 'Prone Cobra',
    guide: [
      'Lie face down with your arms at your sides, palms facing the floor',
      'Squeeze your shoulder blades back and lift your chest slightly off the floor',
      'Rotate your arms outward so your thumbs point to the ceiling',
      'Hold the position for the set time',
    ],
    tips: [
      'Great for correcting forward head and rounded shoulders',
      'Squeezing your glutes reduces strain on your lower back',
    ],
    warnings: ['Don\'t over-arch your lower back'],
    voiceCoaching: ['Chest up', 'Squeeze your shoulder blades', 'Hold it!', 'Keep breathing'],
  },
  prone_pulldown: {
    name: 'Prone Lat Pulldown',
    guide: [
      'Lie face down, reach your arms long overhead, and lift them slightly off the floor',
      'Like a lat pulldown, pull your elbows down toward your sides',
      'Draw your shoulder blades down and squeeze your lats',
      'Slowly reach your arms back overhead',
    ],
    tips: [
      'Hold a towel by both ends and pull it apart for a much stronger contraction',
      'Don\'t let your shoulders creep up toward your ears',
    ],
    warnings: ['Lift with your upper back, not your lower back'],
    voiceCoaching: ['Pull your elbows in', 'Squeeze your back!', 'Reach slowly', 'Shoulders down'],
  },
  doorframe_row: {
    name: 'Doorframe Row',
    guide: [
      'Grip both sides of an open doorframe (or a sturdy post) with one or both hands',
      'Place your feet close to the frame and lean back until your arms are straight',
      'Squeeze your shoulder blades and pull your chest toward the frame',
      'Slowly straighten your arms to return to the start',
    ],
    tips: [
      'The farther forward your feet are, the harder it gets',
      'Go one arm at a time to increase the intensity',
    ],
    warnings: ['First make sure the doorframe is sturdy and your hands won\'t slip'],
    voiceCoaching: ['Pull!', 'Squeeze your shoulder blades', 'Straighten slowly', 'Body straight'],
  },
  towel_row: {
    name: 'Towel Door Row',
    guide: [
      'Loop a towel around both knobs of a closed door, standing on the side where the door won\'t swing toward you',
      'Hold both ends of the towel, bend your knees, and lean back',
      'Drive your elbows back past your sides and pull your body toward the door',
      'Slowly straighten your arms and lower back',
    ],
    tips: [
      'Keep your chest open so your back doesn\'t round',
      'Lower slowly over 2–3 seconds',
    ],
    warnings: ['Always lock the door and make sure it can\'t swing open toward you'],
    voiceCoaching: ['Pull!', 'Elbows back', 'Lower slowly', 'Chest up'],
  },
  reverse_plank: {
    name: 'Reverse Plank',
    guide: [
      'Sit on the floor with legs extended and hands behind your hips (fingers toward your feet)',
      'Lift your hips to form a straight line from shoulders to heels',
      'Open your chest and look up at the ceiling',
      'Hold the position',
    ],
    tips: [
      'Squeeze your glutes so your hips don\'t sag',
      'If it\'s too hard, bend your knees into a tabletop position',
    ],
    warnings: ['If your wrists hurt, support yourself on your fists or elbows'],
    voiceCoaching: ['Hips up', 'Stay in a straight line!', 'Open your chest', 'Just a little longer!'],
  },
  incline_pike_pushup: {
    name: 'Incline Pike Push-Up',
    guide: [
      'Stand facing a chair or couch and place your hands shoulder-width apart on the seat',
      'Lift your hips high so your body forms an upside-down V',
      'Bend your elbows to lower the top of your head toward the chair',
      'Press through your shoulders to return to the start',
    ],
    tips: [
      'An easier version of the pike push-up',
      'Point your elbows back at 45 degrees, not out to the sides',
    ],
    warnings: ['Brace the chair against a wall so it doesn\'t slide'],
    voiceCoaching: ['Head down...', 'Press with your shoulders!', 'Hips high', 'Nice!'],
  },
  hindu_pushup: {
    name: 'Hindu Push-Up',
    guide: [
      'Start in downward dog (hips high in a V)',
      'Bend your elbows and swoop your chest forward, skimming close to the floor',
      'Straighten your arms and lift your chest into upward dog (cobra)',
      'Push your hips back up to return to downward dog',
    ],
    tips: [
      'The flowing movement also improves shoulder mobility',
      'Breathing: inhale on the way down, exhale on the way up',
    ],
    warnings: ['If your lower back hurts, keep the upward dog small'],
    voiceCoaching: ['Swoop down', 'Chest up!', 'Hips up', 'Nice and smooth!'],
  },
  elevated_pike_pushup: {
    name: 'Feet-Elevated Pike Push-Up',
    guide: [
      'Put your feet on a chair or couch and your hands on the floor, shoulder-width apart',
      'Lift your hips high so your torso is close to vertical',
      'Bend your elbows to slowly lower the top of your head toward the floor',
      'Press up hard through your shoulders',
    ],
    tips: [
      'A progression toward the handstand push-up',
      'The closer your hands are to your feet, the harder it gets',
    ],
    warnings: ['Lower slowly so you don\'t bump your head on the floor'],
    voiceCoaching: ['Lower slowly', 'Press up!', 'Core tight', 'One more!'],
  },
  wall_handstand_hold: {
    name: 'Wall Handstand Hold',
    guide: [
      'With your back to the wall, place your hands on the floor and walk your feet up the wall one at a time',
      'Walk your hands toward the wall until your body is as vertical as possible',
      'Lock your arms and push your shoulders up toward your ears as you hold',
      'To come down, walk your feet down slowly, one at a time',
    ],
    tips: [
      'Brace your abs and glutes so your lower back doesn\'t arch',
      'At first, going up to about 45 degrees is plenty',
    ],
    warnings: ['Skip this if you have high blood pressure or an eye condition', 'Make sure there\'s nothing nearby you could hit'],
    voiceCoaching: ['Push your shoulders up', 'Abs tight!', 'Hold it!', 'Almost there'],
  },
  wall_slide: {
    name: 'Wall Slides',
    guide: [
      'Stand with your back, hips, and the back of your head against a wall',
      'Form a W with your arms, with your elbows and the backs of your hands on the wall',
      'Keeping your arms on the wall, slide them up into a Y',
      'Pull your shoulder blades down and slide back into a W',
    ],
    tips: [
      'Also great as a shoulder warm-up before training',
      'Pull your ribs down so your lower back stays on the wall',
    ],
    warnings: ['Only raise your arms as far as they stay on the wall'],
    voiceCoaching: ['Stay on the wall', 'Slide up', 'Shoulder blades down', 'Slowly!'],
  },
  prone_swimmer: {
    name: 'Prone Swimmers',
    guide: [
      'Lie face down, reach your arms overhead, and lift your chest and arms slightly',
      'Sweep your arms around to the sides and bring your hands together behind your lower back (like a breaststroke)',
      'Sweep your arms back overhead along the same path',
      'Keep your arms off the floor the entire time',
    ],
    tips: ['Strengthens your rear delts and rotator cuff together'],
    warnings: ['If your shoulders feel pinched, reduce the range of motion'],
    voiceCoaching: ['Big sweep', 'Hands together', 'Back to the front', 'Arms up!'],
  },
  arm_circles: {
    name: 'Arm Circles',
    guide: [
      'Stand with feet shoulder-width apart and arms out to the sides at shoulder height',
      'Make small forward circles for 15 seconds',
      'Switch direction and circle backward for 15 seconds',
      'Keep your arms up until your shoulders burn',
    ],
    tips: [
      'Make the circles bigger to increase the intensity',
      'Hold water bottles to make it harder',
    ],
    warnings: ['Don\'t shrug your shoulders'],
    voiceCoaching: ['Keep your arms up!', 'Switch direction', 'Just a little more!', 'Nice!'],
  },
  wall_walk: {
    name: 'Wall Walk',
    guide: [
      'Get into a push-up position with your feet against the wall behind you',
      'Walk your feet up the wall while walking your hands toward it, one step at a time',
      'Climb until your chest is close to the wall (as far as you can)',
      'Walk back down slowly in the same order (1 rep)',
    ],
    tips: ['Keep your torso tight so your lower back doesn\'t arch'],
    warnings: ['At first, only go halfway up', 'Avoid this if you have high blood pressure or an eye condition'],
    voiceCoaching: ['One step at a time', 'Abs tight!', 'Walk down slowly', 'Nice!'],
  },
};
