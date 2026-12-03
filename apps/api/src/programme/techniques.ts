/**
 * How to play each technique, with tutorial videos. The videos belong to their creators and are
 * only embedded, never copied.
 */
import type { HowTo } from '@snooker365/shared';

export const TECHNIQUES = {
  stance: {
    steps: [
      'Stand behind the shot and look along the line.',
      'Right foot on the line, left foot forward and out (mirror if left-handed).',
      'Go down in one movement, chin on the cue.',
      'Stay still until the balls stop.',
    ],
    videos: [
      { youtubeId: '3PJQMCh0f0U', title: 'The Snooker Stance - World Snooker Coach Lessons' },
    ],
  },
  /** The stance on its own, with no balls on the table. */
  walkin: {
    steps: [
      'Stand behind the line and look along it.',
      'Right foot on the line, left foot forward and out (mirror if left-handed).',
      'Go down in one movement, chin on the cue.',
      'Hold still for two seconds, then stand up and go again.',
    ],
    videos: [
      { youtubeId: '3PJQMCh0f0U', title: 'The Snooker Stance - World Snooker Coach Lessons' },
    ],
  },
  /** Cueing along a line on the cloth, with no balls on the table. */
  lineCueing: {
    steps: [
      'Bridge on the baulk line so the cue lies along it.',
      'Take two or three smooth feathers, tip just above the line.',
      'Pause, draw back slowly, then push through.',
      'Finish with the cue still over the line and hold still.',
    ],
    videos: [
      { youtubeId: 'lDgEBIKQJI8', title: 'Snooker Cue Action - Snooker Coaching Lesson' },
      { youtubeId: '6HjCB6s0txY', title: 'The "pause": Is it magic?' },
    ],
  },
  grip: {
    steps: [
      'Spread the bridge fingers and press the pads into the cloth.',
      'Raise the thumb against the forefinger to make a V.',
      'Hold the butt lightly with thumb and first two fingers.',
      'Check the forearm hangs straight down at address.',
    ],
    videos: [
      { youtubeId: 'bBPifLdmaN8', title: '04. The Bridge Hand - Straight Cueing in Snooker' },
      { youtubeId: '9r4Tllvo8l8', title: 'Snooker Cue Grip Technique' },
    ],
  },
  cueing: {
    strike: { height: 0, side: 0 },
    pace: 3,
    steps: [
      'Line the tip up with the centre of the cue ball.',
      'Take two or three smooth feathers.',
      'Pause, draw back slowly, then accelerate.',
      'Finish with the cue straight and hold still.',
    ],
    videos: [
      { youtubeId: 'lDgEBIKQJI8', title: 'Snooker Cue Action - Snooker Coaching Lesson' },
      { youtubeId: '6HjCB6s0txY', title: 'The "pause": Is it magic?' },
    ],
  },
  routine: {
    steps: [
      'Decide the pot and the cue ball finish while standing.',
      'See the line, then step into it.',
      'Feather, pause at the cue ball, look at the object ball.',
      'If anything feels wrong, stand up and restart.',
    ],
    videos: [{ youtubeId: 'zjjbAkWoHWo', title: '40. Pre-Shot Routine - Develop your own' }],
  },
  straight: {
    strike: { height: 0, side: 0 },
    pace: 2,
    steps: [
      'Stand behind the balls so all three line up.',
      'Aim the cue ball at the centre of the object ball.',
      'Strike dead centre at an easy pace.',
      'Watch whether the cue ball follows the same line.',
    ],
    videos: [
      {
        youtubeId: 'sqa-JizwLiI',
        title: 'Pre shot routine, straight potting and potting angles basics',
      },
    ],
  },
  long: {
    strike: { height: 0, side: 0 },
    pace: 3,
    steps: [
      'Take extra care finding the line standing up.',
      'Use your normal tempo. Do not hit harder.',
      'Keep the cue level and the grip relaxed.',
      'Stay down until the ball drops or misses.',
    ],
    videos: [
      { youtubeId: 'h6H4sSf4vZ0', title: '43. Long Potting - Practice for success' },
      {
        youtubeId: 'N0-spzUXgYo',
        title: '70. Corner Pocket Potting - Controlling the long potting',
      },
    ],
  },
  angles: {
    strike: { height: 0, side: 0 },
    pace: 2,
    steps: [
      'Picture a line from the pocket through the object ball.',
      'See where the cue ball must be at contact.',
      'Half-ball: aim the cue ball centre at the object ball edge.',
      'Check from standing, then trust the line.',
    ],
    videos: [
      { youtubeId: 'tPzu_jhYiBg', title: 'Snooker - Potting angles - how to find them' },
      { youtubeId: 'wSXZ7s0GOtU', title: 'Blue Spot Angles: Drill for Beginners' },
    ],
  },
  stun: {
    strike: { height: -0.3, side: 0 },
    pace: 3,
    straightShotRoll: 0,
    effect: 'Stops dead on a straight pot. At an angle it leaves at about 90 degrees.',
    steps: [
      'Bridge a little lower than for a centre strike.',
      'Strike below centre so the ball slides into contact.',
      'Farther away or slower needs a lower strike.',
      'Push the cue through. Do not stab.',
    ],
    videos: [
      { youtubeId: 'Hx0R01_SaO8', title: '34. Stun for Control - Improve stun shot play' },
      { youtubeId: 'PBSUbhVew7g', title: '11. Topspin, Stun and Screw shots (beginners)' },
    ],
  },
  runthrough: {
    strike: { height: -0.15, side: 0 },
    pace: 2,
    straightShotRoll: 105,
    effect: 'Rolls forward only a short way after contact.',
    steps: [
      'First find your stop-shot strike for this distance.',
      'Strike a fraction higher than that, often just below centre.',
      'The backspin wears off just before contact, so the ball has a little forward roll.',
      'Control the distance mainly with pace.',
    ],
    videos: [
      { youtubeId: 'hAL3tqqUNQw', title: '39. Potting Technique - Stun run through' },
      { youtubeId: '2s9kfxzy5co', title: 'Snooker How to Play the Stun Run Through' },
    ],
  },
  screw: {
    strike: { height: -0.45, side: 0 },
    pace: 3,
    straightShotRoll: -170,
    effect: 'Comes back towards you after contact.',
    steps: [
      'Lower the bridge and keep the cue as level as you can.',
      'Chalk, then strike low on the ball.',
      'Accelerate through the cue ball with a loose grip.',
      'Finish the follow-through. Do not jab or lift.',
    ],
    videos: [{ youtubeId: 'Okdjl4Rv3ow', title: 'How To Play Screw Back Shot in Snooker' }],
  },
  deepscrew: {
    strike: { height: -0.5, side: 0 },
    pace: 4,
    straightShotRoll: -240,
    effect: 'Comes back a long way after contact.',
    steps: [
      'Strike low, but not so low that you miscue.',
      'Use a long, smooth backswing.',
      'Time the acceleration through the ball.',
      'Stay still. Extra effort usually loses accuracy.',
    ],
    videos: [
      { youtubeId: 'Z8kfltnnDyM', title: 'The Deep Screw Shot - Snooker' },
      { youtubeId: 'Okdjl4Rv3ow', title: 'How To Play Screw Back Shot in Snooker' },
    ],
  },
  stunscrew: {
    strike: { height: -0.35, side: 0 },
    pace: 3,
    straightShotRoll: -80,
    effect: 'Pulls back a short way, or wider than a plain stun.',
    steps: [
      'Start from your stun strike.',
      'Go a touch lower for a short pull back.',
      'Keep the pace controlled.',
      'Compare the finish with a plain stun.',
    ],
    videos: [{ youtubeId: 'fVtD28TrR-Y', title: '134. Stun & Screw Snooker Practice' }],
  },
  follow: {
    strike: { height: 0.4, side: 0 },
    pace: 2,
    straightShotRoll: 190,
    effect: 'Rolls forward after contact.',
    steps: [
      'Raise the bridge and keep the cue level.',
      'Strike above centre.',
      'Follow through smoothly.',
      'Control distance with pace.',
    ],
    videos: [{ youtubeId: 'DBBlhGogZ6k', title: 'How to Play Snooker Topspin / Follow Through' }],
  },
  natural: {
    strike: { height: 0.2, side: 0 },
    pace: 2,
    straightShotRoll: 150,
    effect: 'Rolls naturally. At half-ball it turns about 34 degrees from its first line.',
    steps: [
      'Strike just above centre with no side.',
      'Use medium pace so the ball is rolling at contact.',
      'Predict the path before you play.',
      'Compare the finish with your prediction.',
    ],
    videos: [{ youtubeId: '6PylTobAEdA', title: '21. Cue Ball Control - Practice Exercise' }],
  },
  pace: {
    strike: { height: 0.2, side: 0 },
    pace: 1,
    steps: [
      'Choose where the cue ball should stop.',
      'Match the backswing length to the distance.',
      'Keep the same rhythm on every shot.',
      'Adjust once from what you saw.',
    ],
    videos: [{ youtubeId: 'wrdCETjd-90', title: '93. Pace Practice - Develop your touch' }],
  },
  black: {
    steps: [
      'Choose the finish before you get down.',
      'Leave a small angle for the next red.',
      'Use stun first, then add height only if needed.',
      'Pot the black before thinking about the split.',
    ],
    videos: [
      { youtubeId: 'k4q5-8CKrq4', title: '75. Black ball from its spot' },
      { youtubeId: '7V3z9KUB3Xk', title: '3 Essential Break Building Shots: High on the Black' },
    ],
  },
  rest: {
    steps: [
      'Lay the rest flat and hold its end down on the cloth.',
      'Hold the cue between thumb and fingers, elbow out.',
      'Get your head behind the cue.',
      'Push straight through with a short, smooth swing.',
    ],
    videos: [
      { youtubeId: 'l57RjLfD3pM', title: '12. Using the Rest in Snooker' },
      { youtubeId: 'tF-kPbZFtr4', title: 'Snooker Lesson: Rest Play' },
    ],
  },
  cushion: {
    steps: [
      'Pick the exact point on the cushion.',
      'Play plain ball so the rebound is predictable.',
      'Use enough pace to reach the zone, no more.',
      'Note the finish and adjust the cushion point.',
    ],
    videos: [
      { youtubeId: 'W6-_uPwIsmg', title: 'How to Control Cue Ball Off Cushions (Simple System)' },
    ],
  },
  alongcushion: {
    strike: { height: 0, side: 0 },
    pace: 2,
    steps: [
      'Bridge firmly and check the line carefully.',
      'Strike centre ball to avoid unwanted side.',
      'Use a smooth, medium pace.',
      'Stay still through the shot.',
    ],
    videos: [{ youtubeId: 'gxRrGPO_mUo', title: 'Potting Along The Cushion In Snooker' }],
  },
  side: {
    strike: { height: 0, side: 0.35, eitherSide: true },
    pace: 2,
    effect: 'Changes the angle the cue ball takes off a cushion.',
    steps: [
      'Strike left or right of centre, with a level cue.',
      'Running side widens the rebound; check side narrows it.',
      'Allow for the ball pushing off line when aiming.',
      'Use as little side as the shot needs.',
    ],
    videos: [{ youtubeId: 'Ab-xw7QxLJo', title: 'How To Aim With Side Correctly' }],
  },
  position: {
    steps: [
      'Name the next ball before you play.',
      'Find the area that leaves it comfortably.',
      'Choose a path that runs into that area.',
      'Pick stun, follow or screw to take that path.',
    ],
    videos: [
      { youtubeId: '56YA6Q4oUhA', title: 'Precise Positional Play from a Blue Pot' },
      { youtubeId: 'jt1hQ7OYkkw', title: 'Simple Drill: Cue Ball Control & Position Play' },
    ],
  },
  colours: {
    steps: [
      'Plan at least two colours ahead.',
      'Take care on brown to blue.',
      'Leave an angle on each ball, not a straight shot.',
      'Reset your routine before the black.',
    ],
    videos: [
      { youtubeId: 'n3IBvWCM87Y', title: '58. Clearing the Colours - Practice from their spots' },
      { youtubeId: 'BnLJ2znIFh4', title: 'Clearing The Colours - Key Shots' },
    ],
  },
  lineup: {
    steps: [
      'Start with the reds that are easiest to reach.',
      'Stay near the black and pink.',
      'Move the cue ball as little as you can.',
      'Pause and plan whenever position changes.',
    ],
    videos: [{ youtubeId: '3CKs5pmfss4', title: 'The Line Up (practice routine)' }],
  },
  tdrill: {
    steps: [
      'Clear reds that give you room first.',
      'Use black and pink to hold position.',
      'Avoid running the cue ball into the row.',
      'Plan the last three reds early.',
    ],
    videos: [{ youtubeId: 'oU3-Cl-N59I', title: '131. Snooker T Practice Routine' }],
  },
  breaks: {
    steps: [
      'Look at the whole table before the first shot.',
      'Deal with problem balls early.',
      'Take the simplest next shot.',
      'Think in small blocks, not the final score.',
    ],
    videos: [{ youtubeId: 'bKgDwfVpsrk', title: 'Cue Ball Spin Control Break Building Tips' }],
  },
  splitblack: {
    steps: [
      'Check the pot is safe to take with pace.',
      'Find where the cue ball path meets the pack.',
      'Aim into the side of the reds.',
      'Keep a loose red available afterwards.',
    ],
    videos: [{ youtubeId: 'HiVAPhOXsOM', title: 'Snooker How To Split The Reds (from the black)' }],
  },
  splitblue: {
    steps: [
      'Leave yourself high on the blue.',
      'Pot first; the split comes second.',
      'Let the natural path carry into the pack.',
      'Use controlled pace.',
    ],
    videos: [{ youtubeId: '8n-fE-QfjLk', title: 'Splitting The Pack From The Blue' }],
  },
  plant: {
    steps: [
      'Look along the line through the two reds.',
      'Check whether the far red points at the pocket.',
      'Aim the near red as if it were a normal pot.',
      'Use a smooth, medium pace.',
    ],
    videos: [{ youtubeId: '9Lt14akBMys', title: '32. Plant and Set - Aiming and playing' }],
  },
  double: {
    steps: [
      'Picture the pocket mirrored beyond the cushion.',
      'Aim the object ball at that mirror pocket.',
      'Use a consistent medium pace.',
      'Watch for a second contact with the cue ball.',
    ],
    videos: [{ youtubeId: '3SkmVSZpMhs', title: 'Snooker Angles, Escapes and Doubles' }],
  },
  rightside: {
    strike: { height: 0, side: 0.35 },
    pace: 2,
    effect: 'The cue ball starts slightly left of the cue line, then may curve back.',
    steps: [
      'Keep the cue level and move your whole bridge across to the right.',
      'Cue parallel to your line. Do not swivel the cue across the ball.',
      'Allow a touch to the right: the ball pushes off to the left.',
      'Slow shots curve back, so they need less allowance.',
    ],
    videos: [
      { youtubeId: 'Ab-xw7QxLJo', title: 'How To Aim With Side Correctly' },
      { youtubeId: 'kiJOB5Yx1X4', title: '88. Aiming with Side - Adjustment' },
    ],
  },
  leftside: {
    strike: { height: 0, side: -0.35 },
    pace: 2,
    effect: 'The cue ball starts slightly right of the cue line, then may curve back.',
    steps: [
      'Keep the cue level and move your whole bridge across to the left.',
      'Cue parallel to your line. Do not swivel the cue across the ball.',
      'Allow a touch to the left: the ball pushes off to the right.',
      'Slow shots curve back, so they need less allowance.',
    ],
    videos: [
      { youtubeId: 'Ab-xw7QxLJo', title: 'How To Aim With Side Correctly' },
      { youtubeId: 'kiJOB5Yx1X4', title: '88. Aiming with Side - Adjustment' },
    ],
  },
  runningside: {
    strike: { height: 0, side: 0.35 },
    pace: 3,
    effect: 'Widens the angle off the cushion and keeps the ball moving.',
    steps: [
      'First play the path with no side and remember where it goes.',
      'Add side on the same side as the way the ball travels after the cushion.',
      'Aim at the same cushion point with a level cue.',
      'Compare the two finishes before changing anything.',
    ],
    videos: [
      { youtubeId: '6oKMHW9cEhQ', title: '17. Effect of Side Part 1' },
      { youtubeId: 'lVGR4eKAGW8', title: 'Running Side and Check Side' },
    ],
  },
  checkside: {
    strike: { height: 0, side: -0.35 },
    pace: 3,
    effect: 'Narrows the angle off the cushion and takes pace off the ball.',
    steps: [
      'First play the path with no side and remember where it goes.',
      'Add side against the way the ball travels after the cushion.',
      'Use a little more pace: check side slows the rebound.',
      'Compare the two finishes before changing anything.',
    ],
    videos: [
      { youtubeId: '6oKMHW9cEhQ', title: '17. Effect of Side Part 1' },
      { youtubeId: '7L6P6jGfefI', title: '54. Using Side - Experience will teach you' },
    ],
  },
  safety: {
    steps: [
      'Decide where both balls should finish.',
      'Control the thickness of contact first, then pace.',
      'Send the cue ball to baulk behind a colour if you can.',
      'Do not catch the red too thick.',
    ],
    videos: [
      { youtubeId: 'SeMdNakonfA', title: '80. Safety Play - Scenarios to consider' },
      { youtubeId: '190nfKvSY4M', title: '22. Safety - Practice Exercises' },
    ],
  },
  thinsafety: {
    strike: { height: 0, side: 0 },
    pace: 3,
    steps: [
      'Choose how thin to hit while standing behind the shot.',
      'Aim at the edge of the object ball and trust it.',
      'Accelerate smoothly. Slowing down makes the contact thicker.',
      'Thinner sends the cue ball farther and the object ball less.',
    ],
    videos: [
      { youtubeId: '190nfKvSY4M', title: '22. Safety - Practice Exercises' },
      { youtubeId: 'SeMdNakonfA', title: '80. Safety Play - Scenarios to consider' },
    ],
  },
  breakoff: {
    pace: 3,
    steps: [
      'Place the cue ball in the D, between the brown and the yellow or green.',
      'Pick the end red of the back row and aim for a thin contact.',
      'Play the same pace every time, then adjust one thing at a time.',
      'Check where the cue ball finished and how far the reds opened.',
    ],
    videos: [
      { youtubeId: 'hnXuMjXs4hc', title: '124. The Break Off Shot - Hints and tips' },
      { youtubeId: 'iktakibvDA4', title: '44. Breaking Off - Practice for success' },
    ],
  },
  rollup: {
    strike: { height: 0.2, side: 0 },
    pace: 1,
    steps: [
      'Shorten your bridge and backswing for very soft shots.',
      'Strike just above centre so the ball rolls from the start.',
      'Let the cue go through. Do not stop it at the ball.',
      'In a match, the cue ball must still reach a ball that is on.',
    ],
    videos: [
      { youtubeId: 'SgCKw2zoOHQ', title: '25. Snooker Technique - Rolling up to the ball' },
      { youtubeId: '3uNJ94kxFzk', title: 'Roll Up Snookers: Two Techniques' },
    ],
  },
  snooker: {
    pace: 2,
    steps: [
      'Decide which colour you will hide behind before you get down.',
      'Control the cue ball first; the object ball can go anywhere safe.',
      'Finish close to the blocking ball: close snookers are harder to escape.',
      'Check from the finish whether any edge of a red can be seen.',
    ],
    videos: [
      { youtubeId: 'SgCKw2zoOHQ', title: '25. Snooker Technique - Rolling up to the ball' },
      { youtubeId: 'SeMdNakonfA', title: '80. Safety Play - Scenarios to consider' },
    ],
  },
  escape: {
    strike: { height: 0.2, side: 0 },
    pace: 2,
    steps: [
      'Picture the target ball the same distance beyond the cushion.',
      'Aim at that mirror image and note the point where you meet the cushion.',
      'Play plain ball at a steady pace. Hard shots rebound differently.',
      'If you miss, move the cushion point by the amount you missed and halve it.',
    ],
    videos: [
      { youtubeId: 'I64unGWC87c', title: 'How to Play a One Cushion Snooker' },
      { youtubeId: 'J-NZHx-QjYw', title: '26. Snooker Escapes - Angles and Slide' },
      { youtubeId: '-XpGJlSIfTc', title: 'The EASY Way To Escape Snookers' },
    ],
  },
  escape2: {
    strike: { height: 0.2, side: 0 },
    pace: 3,
    steps: [
      'Work backwards: find the point on the second cushion first.',
      'Then find the first cushion point that sends the ball there.',
      'Play plain ball with the same pace every time.',
      'Learn your table: note where each attempt arrives and correct once.',
    ],
    videos: [
      { youtubeId: 'V0XCCgOJPAY', title: 'Snooker escapes - Mastering 1, 2, 3 cushion escapes' },
      {
        youtubeId: 'k9uqBbBn8NE',
        title: 'The EASY Way To Escape The Most CHALLENGING Snookers',
      },
    ],
  },
  swerve: {
    strike: { height: -0.2, side: 0.35 },
    pace: 2,
    effect: 'Starts left of the line, then curves back to the right.',
    steps: [
      'Raise the butt of the cue and make a firm, high bridge.',
      'Strike down on the side you want the ball to curve towards.',
      'Start gently. The curve needs time to take hold.',
      'Check the cloth first and never force the tip down into it.',
    ],
    videos: [
      { youtubeId: '4jfoSoh1JA4', title: '50. Swerve - Part 1 When and how' },
      { youtubeId: 'xjQ0x01F-8o', title: '51. Swerve - Part 2 Gentle swerve and masse' },
    ],
  },
} satisfies Record<string, HowTo>;

export type TechniqueId = keyof typeof TECHNIQUES;
