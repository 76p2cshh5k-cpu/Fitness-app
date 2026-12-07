// Demonstration frames from https://github.com/yuhonas/free-exercise-db
export const exercises = {
  'Dumbbell press': ['Dumbbell_Bench_Press', 'Lie on a flat bench with feet planted and a dumbbell beside each side of your chest.', 'Press upward until your arms extend, then lower the weights under control.'],
  'Seated row': ['Seated_Cable_Rows', 'Sit tall with knees slightly bent and grasp the cable handle.', 'Pull toward your lower ribs with elbows close. Extend your arms without swinging your torso.'],
  'Shoulder press': ['Dumbbell_Shoulder_Press', 'Sit against the upright bench with dumbbells at shoulder height.', 'Press overhead with wrists above elbows. Lower to the starting position.'],
  'Goblet squat': ['Goblet_Squat', 'Hold one weight close to your chest with both hands and plant your feet.', 'Bend your knees and hips together. Keep your heels down and stand back up.'],
  'Romanian deadlift': ['Romanian_Deadlift', 'Stand with the bar close to your thighs and soften your knees.', 'Send your hips back, keeping the bar close. Stand tall when you reach the limit of your comfortable hinge.'],
  'Standing calf raise': ['Standing_Calf_Raises', 'Set your shoulders under the machine pads and place the balls of your feet on the platform.', 'Rise onto your toes, pause, then lower your heels slowly.'],
  'Lat pulldown': ['Wide-Grip_Lat_Pulldown', 'Secure your thighs under the pads and take an overhand grip.', 'Pull your elbows down until the bar approaches your upper chest. Let your arms extend smoothly.'],
  'Dumbbell curl': ['Dumbbell_Bicep_Curl', 'Stand tall with a dumbbell in each hand and elbows near your sides.', 'Bend your elbows and turn your palms upward. Lower without swinging.'],
  'Lateral raise': ['Side_Lateral_Raise', 'Stand with weights beside your thighs and elbows slightly bent.', 'Lift your arms out to the sides toward shoulder height, then lower slowly.'],
  'Face pull': ['Face_Pull', 'Face a high cable with a rope attachment and step back until the rope is taut.', 'Pull the rope toward your face, separating your hands. Return with control.'],
  'Pallof press': ['Pallof_Press', 'Stand side-on to a chest-height cable with the handle at your sternum.', 'Press straight forward and draw the handle back while keeping your torso facing ahead.'],
  'Zottman curl': ['Zottman_Curl', 'Stand with a dumbbell in each hand and elbows beside your ribs.', 'Curl palms up, turn palms down at the top, then lower slowly before resetting your grip.'],
  'Single-leg glute bridge': ['Single_Leg_Glute_Bridge', 'Lie on your back, plant one foot and lift the other leg.', 'Press through the planted heel to lift your hips. Keep them level as you lower.']
};

const coaching = {
  'Dumbbell press': ['Chest, triceps', 'Incline push-up'],
  'Seated row': ['Mid-back, biceps', 'Resistance band row'],
  'Shoulder press': ['Shoulders, triceps', 'Landmine press'],
  'Goblet squat': ['Quads, glutes', 'Bodyweight squat'],
  'Romanian deadlift': ['Hamstrings, glutes', 'Dumbbell hip hinge'],
  'Standing calf raise': ['Calves', 'Seated calf raise'],
  'Lat pulldown': ['Lats, biceps', 'Assisted pull-up'],
  'Dumbbell curl': ['Biceps', 'Band curl'],
  'Lateral raise': ['Side delts', 'Cable lateral raise'],
  'Face pull': ['Rear delts, upper back', 'Band face pull'],
  'Pallof press': ['Abdominals, obliques', 'Side plank'],
  'Zottman curl': ['Biceps, forearms', 'Hammer curl'],
  'Single-leg glute bridge': ['Glutes, hamstrings', 'Glute bridge']
};

const bodyweightExamples = [
  {
    name: 'Incline push-up',
    muscles: 'Chest, triceps',
    setup: 'Place your hands on a stable bench or counter and step back until your body forms a straight line.',
    motion: 'Lower your chest toward the edge with elbows angled back. Press away without letting your hips sag.',
    alternative: 'Dumbbell press'
  },
  {
    name: 'Bodyweight squat',
    muscles: 'Quads, glutes',
    setup: 'Stand with feet about shoulder-width apart and your toes angled slightly out.',
    motion: 'Bend your hips and knees together. Keep your whole foot grounded as you lower and stand back up.',
    alternative: 'Goblet squat'
  },
  {
    name: 'Side plank',
    muscles: 'Abdominals, obliques',
    setup: 'Lie on your side with your elbow below your shoulder. Stack your feet or bend your knees for support.',
    motion: 'Lift your hips into a straight line and breathe steadily. Keep your chest facing forward.',
    alternative: 'Pallof press'
  },
  {
    name: 'Glute bridge',
    muscles: 'Glutes, hamstrings',
    setup: 'Lie on your back with knees bent and both feet flat on the floor.',
    motion: 'Press through your feet to lift your hips until your shoulders, hips and knees line up. Lower slowly.',
    alternative: 'Single-leg glute bridge'
  }
];

export function exerciseLibrary(s) {
  const examples = Object.entries(exercises).map(([name,[file,setup,motion]]) => ({
    name,file,setup,motion,muscles:coaching[name][0],alternative:coaching[name][1]
  }));
  const custom = s.customExercises || [];
  const customNames = new Set(custom.map(exercise => exercise.name.toLowerCase()));
  return examples.concat(bodyweightExamples.filter(exercise => !customNames.has(exercise.name.toLowerCase())), custom);
}
