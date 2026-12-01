import { POT_STEP, ZONE_STEP, countDrill, shotDrill } from '../drills.ts';
import { baulkLine, layoutDiagram, upAndDownSpots } from '../diagrams.ts';
import type { TeachingWeek } from '../types.ts';

export const FOUNDATIONS: TeachingWeek[] = [
  {
    number: 2,
    title: 'Grip and bridge',
    coachingPoints: [
      'Spread the fingers, heel of the hand down, thumb raised to make a firm V.',
      'Hold the butt lightly with thumb and first two fingers.',
      'Forearm hangs straight down when the tip is at the cue ball.',
    ],
    techniques: ['grip', 'straight'],
    drills: [
      countDrill(
        'Cueing along the baulk line',
        baulkLine,
        'Rest the cue over the baulk line. No balls.',
        ['One try is 5 smooth swings.', 'It counts if the cue never leaves the line.'],
        8,
        'Straight tries',
      ),
      shotDrill(
        'Straight red pot',
        { at: [450, 450], pocket: 'TL', cut: 0, distance: 350 },
        [POT_STEP],
        7,
      ),
    ],
  },
  {
    number: 3,
    title: 'Backswing, pause and delivery',
    coachingPoints: [
      'Take the cue back slowly.',
      'Pause for one count at the back.',
      'Accelerate through the ball and finish still.',
    ],
    techniques: ['cueing', 'cueing'],
    drills: [
      countDrill(
        'Pause cueing up and down',
        upAndDownSpots,
        'Cue ball on the brown spot.',
        ['Say "pause" at the back of the final swing.', 'Count each return to your tip.'],
        4,
        'Hit the tip',
      ),
      shotDrill(
        'Straight pot with a pause',
        { at: [500, 500], pocket: 'TL', cut: 0, distance: 500 },
        ['Pause before every strike.', POT_STEP],
        6,
      ),
    ],
  },
  {
    number: 4,
    title: 'Sighting and pre-shot routine',
    coachingPoints: [
      'Choose pot and cue ball finish while standing.',
      'Eyes on the object ball for the final delivery.',
      'Same routine on every shot. Restart if you feel unsure.',
    ],
    techniques: ['routine', 'routine'],
    drills: [
      shotDrill(
        'Routine on a short pot',
        { at: [350, 350], pocket: 'TL', cut: 0, distance: 300 },
        ['Do the full routine every time.', POT_STEP],
        8,
      ),
      shotDrill(
        'Routine on the blue',
        { ball: 'blue', pocket: 'ML', cut: 0, distance: 350 },
        ['Do the full routine every time.', POT_STEP],
        7,
      ),
    ],
  },
  {
    number: 5,
    title: 'Long straight potting',
    coachingPoints: [
      'Build distance only after the short shot is solid.',
      'Same tempo as a short shot. Do not hit harder.',
      'Stay down until the ball drops.',
    ],
    techniques: ['long', 'long'],
    drills: [
      shotDrill(
        'Long straight blue',
        { ball: 'blue', pocket: 'TL', cut: 0, distance: 800 },
        [POT_STEP],
        4,
      ),
      shotDrill(
        'Long red from distance',
        { at: [600, 900], pocket: 'TL', cut: 0, distance: 1200 },
        [POT_STEP],
        3,
      ),
    ],
  },
  {
    number: 6,
    title: 'Half-ball and three-quarter angles',
    coachingPoints: [
      'Half-ball: aim the centre of the cue ball at the edge of the object ball.',
      'Three-quarter: aim midway between centre and edge.',
      'Look at the contact point standing up, then trust your line.',
    ],
    techniques: ['angles', 'angles'],
    drills: [
      shotDrill(
        'Half-ball blue to middle',
        { ball: 'blue', pocket: 'ML', cut: 30, distance: 500 },
        [POT_STEP],
        5,
      ),
      shotDrill(
        'Three-quarter pink',
        { ball: 'pink', pocket: 'TL', cut: 15, distance: 500 },
        [POT_STEP],
        6,
      ),
    ],
  },
  {
    number: 7,
    title: 'The stun shot',
    coachingPoints: [
      'Strike below centre so the ball is sliding at contact.',
      'The longer the distance, the lower you strike.',
      'Straight shot: the cue ball stops. Angled shot: it leaves at 90 degrees.',
    ],
    techniques: ['stun', 'stun'],
    drills: [
      shotDrill(
        'Stop on the blue',
        { ball: 'blue', pocket: 'ML', cut: 0, distance: 450, after: 'stun', zone: 80 },
        [ZONE_STEP],
        6,
      ),
      shotDrill(
        'Stun at an angle',
        { ball: 'blue', pocket: 'ML', cut: 30, distance: 450, after: 'stun', run: 450 },
        [ZONE_STEP],
        4,
      ),
    ],
  },
  {
    number: 8,
    title: 'Screw back',
    coachingPoints: [
      'Bridge low and cue as level as you can.',
      'Strike near the bottom of the ball.',
      'Accelerate through. Do not jab.',
    ],
    techniques: ['screw', 'screw'],
    drills: [
      shotDrill(
        'Short screw back',
        { ball: 'blue', pocket: 'ML', cut: 0, distance: 600, after: 'screw', run: 300, zone: 110 },
        ['Screw the cue ball back about 30 cm towards you.', ZONE_STEP],
        5,
        'Good screws',
      ),
      shotDrill(
        'Screw at an angle',
        { ball: 'blue', pocket: 'ML', cut: 25, distance: 400, after: 'screw', run: 500, zone: 220 },
        [ZONE_STEP],
        4,
      ),
    ],
  },
  {
    number: 9,
    title: 'Follow-through (top spin)',
    coachingPoints: [
      'Strike above centre.',
      'Keep the cue moving through the ball.',
      'Smooth pace beats force.',
    ],
    techniques: ['follow', 'follow'],
    drills: [
      shotDrill(
        'Follow in towards the pocket',
        { ball: 'blue', pocket: 'TL', cut: 8, distance: 400, after: 'follow', run: 500, zone: 220 },
        [ZONE_STEP],
        5,
      ),
      shotDrill(
        'Follow at half-ball',
        {
          ball: 'blue',
          pocket: 'ML',
          cut: 30,
          distance: 450,
          after: 'follow',
          run: 700,
          zone: 250,
        },
        [ZONE_STEP],
        4,
      ),
    ],
  },
  {
    number: 10,
    title: 'Pace control',
    coachingPoints: [
      'Length of backswing sets the pace.',
      'Keep the same rhythm for slow and fast shots.',
      'Watch where the ball stops and adjust once.',
    ],
    techniques: ['pace', 'pace'],
    drills: [
      countDrill(
        'Lag to baulk',
        layoutDiagram([], {
          colours: [],
          cue: [600, 2832],
          paths: [
            [
              [
                [600, 2832],
                [600, 30],
              ],
              'cueBall',
            ],
            [
              [
                [640, 30],
                [640, 3250],
              ],
              'objectBall',
            ],
          ],
          zones: [[[640, 3320], 240]],
        }),
        'Cue ball on the baulk line.',
        ['Hit to the top cushion and back.', 'It counts if it stops in the blue zone.'],
        5,
        'Stopped in zone',
      ),
      countDrill(
        'Roll to the middle',
        layoutDiagram([], {
          colours: [],
          cue: [1100, 2832],
          paths: [
            [
              [
                [1100, 2832],
                [1100, 1784],
              ],
              'cueBall',
            ],
          ],
          zones: [[[1100, 1784], 180]],
        }),
        'Cue ball on the baulk line.',
        ['Roll it to stop level with the middle pockets.'],
        6,
        'Stopped in zone',
      ),
    ],
  },
  {
    number: 11,
    title: 'Potting from the black spot',
    coachingPoints: [
      'The black is worth 7: learn it from both sides.',
      'Set the same angle left and right.',
      'Favour a smooth stun before adding anything.',
    ],
    techniques: ['black', 'black'],
    drills: [
      shotDrill(
        'Black from the right',
        { ball: 'black', pocket: 'TL', cut: 30, distance: 450, after: 'stun', run: 350 },
        [POT_STEP, ZONE_STEP],
        5,
      ),
      shotDrill(
        'Black from the left',
        { ball: 'black', pocket: 'TR', cut: -30, distance: 450, after: 'stun', run: 350 },
        [POT_STEP, ZONE_STEP],
        5,
      ),
    ],
  },
  {
    number: 12,
    title: 'Rest play',
    coachingPoints: [
      'Lay the rest flat and hold its end on the cloth.',
      'Cue with the thumb underneath, elbow out to the side.',
      'Sight along the cue and keep the head still.',
    ],
    techniques: ['rest', 'rest'],
    drills: [
      shotDrill(
        'Pink with the rest',
        { ball: 'pink', pocket: 'TL', cut: 15, distance: 550 },
        ['Use the rest for every try, even if you could reach.', POT_STEP],
        5,
      ),
      shotDrill(
        'Blue with the rest',
        { ball: 'blue', pocket: 'MR', cut: -15, distance: 550 },
        ['Use the rest for every try.', POT_STEP],
        5,
      ),
    ],
  },
];
