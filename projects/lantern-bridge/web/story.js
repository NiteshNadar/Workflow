import { Vector3 } from './lib/three.module.js';
import { drawLanternCast } from './toon.js';
import { words } from './timing.js';

const FPS = 30;
const V = p => new Vector3(...p);
const clamp = x => Math.max(0, Math.min(1, x));
const ease = x => (x = clamp(x), x * x * (3 - 2 * x));
const mix = (a, b, x) => a + (b - a) * x;
// Each line is a spoken cue, a subject, an offset from it and a vertical lens angle.
const plan = [
  ['she sends', 'release', [0.64, 0.56, 3.35], 51],
  ['to lift', 'bridge', [6.6, 4.3, 10], 47],
  ['you see the bridge', 'bridge', [1.4, 1.92, 6.3], 51],
  ['last ferry', 'boat', [0.98, 2.1, 6.1], 51],
  ['keeper yanks', 'keeper', [-0.79, 0.38, 3.48], 48],
  ['it snaps', 'crank', [-0.25, 0.36, 2.0], 42],
  ['mara lowers', 'release', [0.25, 0.84, 3.42], 51],
  ['keeper laughs', 'people', [-0.97, 0.68, 4.45], 51],
  ['maybe the bridge', 'keeper', [-0.56, 0.16, 2.8], 47],
  ['birthday candle', 'lantern', [0.3, 0.45, 1.85], 48],
  ['but a thread', 'lantern', [1.0, 0.55, 2.8], 45],
  ['slips past', 'lantern', [-1.71, 0.95, 1.96], 47],
  ['ferryman scoops', 'boat', [1.13, 1.08, 3.38], 51],
  ['mara points', 'mara', [-0.41, 0.66, 3.8], 52],
  ['he pulls', 'boat', [-2.5, 0.6, 3.55], 48],
  ['a cord comes', 'line', [-0.97, 0.84, 1.28], 50],
  ['then a rope', 'line', [0.05, 1.6, 2.5], 46],
  ['wait how', 'boat', [-0.48, 0.64, 2.82], 51],
  ["it doesn't", 'demo', [2.3, 2.25, 4.1], 39],
  ['the thread pulls', 'demo', [0.4, 1.8, 2.5], 43],
  ['the cord pulls', 'demo', [-0.7, 1.3, 2.4], 44],
  ['threading a needle', 'needle', [0.45, 1.05, 1.8], 44],
  ['to pull a shoelace', 'needle', [-1.02, 0.78, 1.6], 45],
  ['he loops', 'winch', [-1.7, 0.62, 2.25], 48],
  ['and cranks', 'boat', [1.3, 0.45, 3.42], 49],
  ['the gears turn', 'gear', [0.50, 0.44, 1.96], 46],
  ['the bridge climbs', 'bridge', [4.0, 3.2, 9.8], 50],
  ['the ferry slips', 'boat', [2.1, 1.9, 5.7], 53],
  ['inches to spare', 'clearance', [1.0, 0.82, 4.1], 50],
  ['and on the far bank', 'people', [-0.82, 0.9, 4.45], 53],
  ['hangs that little', 'final', [-0.56, 0.48, 3.65], 50],
  ['his crank used', 'final', [0.12, 0.64, 4.46], 53],
];

const normalized = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
const tokens = words.map(w => normalized(w.w));
const cues = {};
let cursor = 0;
const starts = plan.map(([phrase], i) => {
  const pieces = phrase.split(' ');
  const found = tokens.findIndex((w, at) => at >= cursor && pieces.every((part, j) => part === tokens[at + j]));
  if (found < 0) throw new Error('Missing spoken cue ' + phrase);
  cursor = found + pieces.length;
  return cues[phrase] = i === 0 ? 0 : Math.round(words[found].s * FPS);
});
const at = (phrase, offset = 0) => {
  if (!(phrase in cues)) throw new Error('Undefined cue ' + phrase);
  return cues[phrase] / FPS + offset;
};
export const TOTAL = Math.ceil((words.at(-1).e + 0.31) * FPS);
export const XF = 0;
export const SHOTS = plan.map(([phrase], i) => ({
  id: String(i), a: starts[i], b: (starts[i + 1] ?? TOTAL) - 1,
  set: i >= 18 && i <= 22 ? 'table' : 'canal', phrase,
}));
if (SHOTS.some(s => s.b < s.a) || SHOTS.at(-1).b + 1 !== TOTAL) throw new Error('Invalid shot ranges');
export const shotAt = f => SHOTS.find(s => f <= s.b) ?? SHOTS.at(-1);

export function actionState(t) {
  const release = at('mara lowers', 0.22);
  const across = ease((t - at('birthday candle', -0.2)) / (at('ferryman scoops', 0.4) - at('birthday candle', -0.2)));
  const ferryZ = mix(-16, -5.65, ease((t - at('last ferry', -0.8)) / 8.2)) + 10.0 * ease((t - at('the ferry slips', -0.55)) / 4.0);
  let lantern = [-2.8 + 1.50 * across, mix(0.75, -0.23, ease((t - release) / 1.05)), 2 - 7.3 * across];
  if (t < at('you see the bridge')) {
    const u = clamp(0.22 + t * 0.68);
    lantern = [-3.0 + 0.83 * u, 0.62 - 0.81 * ease(u), 2.0 - 1.2 * u];
  }
  if (t >= at('ferryman scoops', 0.25)) {
    const u = ease((t - at('ferryman scoops', 0.25)) / 0.90);
    lantern = [mix(-1.30, 0.26, ease((u - 0.50) * 2)), mix(-0.23, 0.86, u), mix(-5.3, ferryZ + 0.70, u)];
  }
  if (t >= at('and on the far bank')) {
    const u = ease((t - at('hangs that little', -0.4)) / 1.7);
    lantern = [-3.76 + 0.38 * u, 1.04 + 0.46 * u, 0.68 + 0.20 * u];
  }
  const lift = ease((t - at('the gears turn', 0.45)) / 3.05);
  const opening = t < at('you see the bridge') ? 0.20 * (1 - ease(t / 1.6)) : lift;
  return { lantern, ferryZ, opening, lift };
}

function subject(name, t) {
  const { lantern, ferryZ, lift } = actionState(t);
  return V({
    release: [-3.36, 1.22, 1.82], bridge: [0.0, 1.15 + 1.25 * lift, -0.50],
    boat: [0.53, 1.12, ferryZ + 0.40], winch: [0.25, 0.64, ferryZ + 0.78],
    crank: [-3.70, 1.11, 0.72], gear: [-3.26, 0.94, 0.77],
    people: [-4.31, 1.53, 0.97], keeper: [-4.53, 1.72, 0.66],
    mara: [-3.72, 1.52, 1.76], final: [-3.75, 1.56, 0.84],
    clearance: [0.56, 1.42, Math.min(ferryZ + 0.75, 1.75)],
    lantern, line: [-0.17, 0.49, ferryZ + 2.20],
    demo: [30.0, 1.04, 0.05], needle: [30.57, 1.05, 0.14],
  }[name]);
}
function composition(i, t) {
  const [, name, offset, fov] = plan[i];
  const target = subject(name, t);
  const base = V(offset);
  const motion = (t - SHOTS[i].a / FPS);
  const tabletop = SHOTS[i].set === 'table';
  const arc = 0.15 * Math.sin(motion * 2.8 + i * 0.9) + 0.25 * motion * (i % 2 ? -1 : 1)
    + (tabletop ? 0.46 * Math.sin(motion * 2.55 + i) : 0);
  base.applyAxisAngle(new Vector3(0, 1, 0), arc);
  const dezoom = i === 1 || i === 26 ? 0.31 * (ease(motion / 1.1) - 0.5) : 0;
  base.multiplyScalar(1.05 + (i % 3 === 1 ? -0.18 : 0.15) * Math.sin(2.2 * motion + 0.45)
    + (tabletop ? 0.22 * Math.sin(3.5 * motion) : 0) + dezoom);
  const pos = target.clone().add(base);
  return { pos, target: target.clone().add(new Vector3(0.08 * Math.sin(t * 1.9), 0.06 * Math.sin(t * 2.4), 0)), fov };
}
export function camAt(f, id) {
  const i = Number(id), t = f / FPS;
  const curr = composition(i, t);
  if (i > 0 && SHOTS[i - 1].set === SHOTS[i].set) {
    const u = ease((f - SHOTS[i].a + 4) / 22);
    if (u < 1) {
      const before = composition(i - 1, t);
      curr.pos = before.pos.lerp(curr.pos, u);
      curr.target = before.target.lerp(curr.target, u);
      curr.fov = mix(before.fov, curr.fov, u);
    }
  }
  curr.pos.y = Math.max(0.12, curr.pos.y);
  if (SHOTS[i].set === 'canal' && curr.pos.z < -1.8) {
    curr.pos.x = Math.max(-2.78, Math.min(2.78, curr.pos.x));
  }
  return {
    pos: curr.pos.toArray(), look: curr.target.toArray(), fov: curr.fov,
    roll: 2.2 * Math.sin(t * 1.38) + 0.25 * Math.sin(t * 12) + 1.1 * Math.exp(-9 * Math.abs(t - at('it snaps', 0.2))),
  };
}
export const dofAt = (f, id) => {
  const c = camAt(f, id);
  return { focus: V(c.pos).distanceTo(V(c.look)), cinf: 2 };
};
const cast = [
  ['Mara', -3.68, 0.34, 1.80, 0.97],
  ['Keeper', -4.49, 0.34, 0.61, 1.08],
  ['Porter', -5.72, 0.34, 0.47, 0.90],
  ['Passenger', -5.05, 0.34, -0.15, 0.92],
  ['Ferryman', 0.55, 0.27, 0.45, 1.04],
  ['Passenger', -0.42, 0.27, -0.60, 0.86],
  ['Porter', 0.41, 0.27, -1.68, 0.84],
];
export function actorsAt(f, _toon, id) {
  if (SHOTS[Number(id)].set === 'table') return [];
  const t = f / FPS, { ferryZ } = actionState(t);
  const pulse = (cue, length = 1.4) => {
    const u = clamp((t - at(cue, -0.12)) / length);
    return Math.sin(u * Math.PI);
  };
  const between = (a, b) => t >= at(a) && t < at(b);
  return cast.map(([who, x, y, z, s], i) => {
    let expr = 'neutral', L = 'hang', R = 'hang', gesture = 0, lean = 0, talk = 0;
    if (i === 0) {
      gesture = Math.max(pulse('she sends', 1.2), pulse('mara lowers', 1.65), pulse('mara points', 2));
      R = between('mara points', 'he pulls') ? 'point' : 'hold';
      L = 'hold'; lean = 8 * gesture;
      expr = between('keeper laughs', 'but a thread') ? 'sly' : t >= at('the gears turn') ? 'grin' : 'think';
    } else if (i === 1) {
      gesture = Math.max(pulse('keeper yanks', 1.45), pulse('it snaps', 1.15), pulse('keeper laughs', 2.5), pulse('hangs that little', 2.4));
      R = between('hangs that little', 'his crank used') ? 'up' : between('keeper laughs', 'but a thread') ? 'point' : 'holdUp';
      L = 'hip'; lean = -10 * pulse('it snaps') + 7 * pulse('keeper laughs');
      expr = between('it snaps', 'mara lowers') ? 'shock' : between('keeper laughs', 'but a thread') ? 'laugh' : t > at('the bridge climbs') ? 'smile' : 'stern';
      if (between('keeper laughs', 'but a thread')) talk = Math.floor(t * 8) % 3 / 2;
    } else if (i === 4) {
      gesture = Math.max(pulse('ferryman scoops', 2), pulse('he pulls', 2.6), pulse('he loops', 1.95), pulse('and cranks', 1.8));
      R = 'hold'; L = 'holdUp'; lean = -11 * gesture;
      expr = t > at('the ferry slips') ? 'beam' : gesture > 0.3 ? 'stern' : 'nervous';
    } else {
      gesture = Math.max(pulse('it snaps'), pulse('keeper laughs', 2.4), pulse('the bridge climbs', 3.3));
      L = t > at('the bridge climbs') ? 'wave' : 'mouth'; R = 'hip';
      expr = gesture > 0.32 ? (t < at('keeper laughs') ? 'shock' : 'grin') : 'think';
    }
    const q = Math.round(gesture * 5) / 5;
    const tilt = Math.round((lean + 4 * Math.sin(2.7 * t + i * 2)) / 4) * 4;
    const blink = (t + i * 0.71) % 2.9 < 0.10;
    const look = Math.sign(Math.sin(t * 2.2 + i * 1.89));
    const arm = b => ({ a: 'hang', b, t: q });
    const key = JSON.stringify([who, expr, L, R, q, tilt, blink, look, talk]);
    const stepAside = i === 0 ? ease((t - at('and on the far bank')) / 1.3) : 0;
    return {
      key, x: x + 0.19 * Math.sin(t * 1.6 + i) * gesture - 0.23 * stepAside, y: y + 0.036 * Math.sin(t * 3 + i),
      z: z + (i >= 4 ? ferryZ : 0) + 0.06 * Math.sin(t * 2.0 + i) - 0.76 * stepAside, s,
      draw: ({ g }) => drawLanternCast(g, who, { expr, L: arm(L), R: arm(R), headTilt: tilt, look, blink, talk }),
    };
  });
}

export function propsAt(f) {
  const t = f / FPS, state = actionState(t);
  return {
    ...state,
    broken: ease((t - at('it snaps', 0.14)) / 0.50),
    wrench: Math.sin((t - at('keeper yanks')) * 11) * Math.sin(Math.PI * clamp((t - at('keeper yanks')) / 1.3)),
    thread: ease((t - at('but a thread')) / 0.7),
    cord: ease((t - at('he pulls', 0.45)) / 1.4),
    rope: ease((t - at('then a rope', 0.08)) / 1.4),
    hook: Math.sin(Math.PI * clamp((t - at('ferryman scoops', -0.35)) / 1.8)),
    pull: ease((t - at('and cranks', -0.5)) / 2.6),
    needle: ease((t - at('threading a needle', -0.33)) / 2.3),
    demo: clamp((t - at("it doesn't", -0.2)) / (at('he loops') - at("it doesn't") + 0.2)),
    end: ease((t - at('the bridge climbs')) / 2.5),
  };
}
