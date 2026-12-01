import { describe, expect, it } from 'vitest';
import {
  BALL_DIAMETER,
  bounceWithSide,
  bouncePath,
  contactGeometry,
  cushionRoute,
  type Contact,
} from '../src/programme/table.ts';

const straightUp: Contact = {
  cue: [889, 2000],
  object: [889, 1500],
  thickness: 1,
  side: 'left',
  after: 'stun',
  cueRun: 100,
  objectRun: 500,
};

describe('contactGeometry', () => {
  it('sends the object ball straight on after a full contact', () => {
    const { contact, objectPath } = contactGeometry(straightUp);
    expect(contact[0]).toBeCloseTo(889);
    expect(contact[1]).toBeCloseTo(1500 + BALL_DIAMETER);
    expect(objectPath.at(-1)![0]).toBeCloseTo(889);
    expect(objectPath.at(-1)![1]).toBeCloseTo(1000);
  });

  it('sends the object ball away from the side that is struck', () => {
    const thin = { ...straightUp, thickness: 0.25 };
    const struckRight = contactGeometry({ ...thin, side: 'right' });
    expect(struckRight.contact[0]).toBeGreaterThan(889);
    expect(struckRight.objectPath.at(-1)![0]).toBeLessThan(889);
    expect(struckRight.cuePath.at(-1)![0]).toBeGreaterThan(889);
  });
});

describe('cushionRoute', () => {
  it('leaves each cushion at the angle it arrived', () => {
    const [cue, bounce, target] = cushionRoute([600, 2200], [500, 1200], ['left']);
    const slope = (a: readonly number[]) => Math.abs((a[1]! - bounce![1]) / (a[0]! - bounce![0]));
    expect(bounce![0]).toBeCloseTo(27);
    expect(slope(cue!)).toBeCloseTo(slope(target!));
  });

  it('visits two cushions in order', () => {
    const route = cushionRoute([900, 2000], [1200, 500], ['left', 'top']);
    expect(route).toHaveLength(4);
    expect(route[1]![0]).toBeCloseTo(27);
    expect(route[2]![1]).toBeCloseTo(27);
  });
});

describe('bounceWithSide', () => {
  const plain = bouncePath([1300, 2400], [-1273, -750], 2900);
  const rise = (path: typeof plain) => {
    const [, cushion, next] = path;
    return (cushion![1] - next![1]) / (next![0] - cushion![0]);
  };

  it('widens the rebound with running side and narrows it with check side', () => {
    // Travelling up the table into the left cushion, right-hand side is running side.
    expect(rise(bounceWithSide(plain, 'right', 0.35))).toBeGreaterThan(rise(plain));
    expect(rise(bounceWithSide(plain, 'left', 0.35))).toBeLessThan(rise(plain));
  });

  it('throws a ball played straight at the end cushion towards the side struck', () => {
    const straight = bouncePath([889, 2000], [0, -1], 3000);
    expect(bounceWithSide(straight, 'right', 0.1).at(-1)![0]).toBeGreaterThan(889);
    expect(bounceWithSide(straight, 'left', 0.1).at(-1)![0]).toBeLessThan(889);
  });
});
