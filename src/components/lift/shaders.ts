import { DEPTH, DOOR, PANE, SKY_SPAN, SUN, TRACK, TRIM, WALL } from "./plan";

/*
 * What scene.ts draws with. The cabin is lit by its ceiling, and by the day outside as far as the doors are open.
 * Both are worked out for each point.
 */

const number = (v: number) => (Number.isInteger(v) ? `${v}.0` : String(v));
const vec = (values: readonly number[]) => `vec${values.length}(${values.map(number).join(", ")})`;

/** Kinds of surfaces. */
export const KIND = {
  wall: 0,
  floor: 1,
  ceiling: 2,
  trim: 3,
  door: 4,
  jamb: 5,
  steel: 6,
  stencil: 7,
  rope: 8,
  sky: 9,
};

/** How many boxes can throw a shadow. */
export const CASTERS = 14;

const NEAR = 0.05;
const FAR = 60;

export const attributes = ["aAt", "aNormal", "aUv", "aKind"];

export const lift = {
  attributes,
  vertex: `
uniform vec3 uEye;
uniform vec4 uLens;
/** For things that move: where they go, and how far they turn (around y, then z). */
uniform vec3 uMove;
uniform vec2 uTurn;
in vec3 aAt;
in vec3 aNormal;
in vec2 aUv;
in float aKind;
out vec3 vAt;
out vec3 vNormal;
out vec2 vUv;
flat out int vKind;
vec3 turned(vec3 v) {
  vec2 c = cos(uTurn), s = sin(uTurn);
  v.xy = vec2(c.y * v.x - s.y * v.y, s.y * v.x + c.y * v.y);
  v.xz = vec2(c.x * v.x + s.x * v.z, c.x * v.z - s.x * v.x);
  return v;
}
void main() {
  vKind = int(aKind);
  vUv = aUv;
  vNormal = turned(aNormal);
  vAt = turned(aAt) + uMove;
  if (vKind == ${KIND.sky}) {
    gl_Position = vec4(aAt.xy, 0.99999, 1);
    vAt = vec3((aAt.xy - uLens.xy) / uLens.zw, 0);
    return;
  }
  // The camera looks straight ahead. It moves, but never turns, so the doors stay square to the page.
  vec3 to = vec3(vAt.xy - uEye.xy, uEye.z - vAt.z);
  gl_Position = vec4(uLens.xy * to.z + uLens.zw * to.xy, to.z * ${number((FAR + NEAR) / (FAR - NEAR))} - ${number((2 * FAR * NEAR) / (FAR - NEAR))}, to.z);
}`,

  fragment: `
in vec3 vAt;
in vec3 vNormal;
in vec2 vUv;
flat in int vKind;
out vec4 color;

const vec3 SUN = ${vec(SUN)};
const vec3 SUNLIGHT = vec3(1.0, 0.74, 0.48) * 4.2;
const vec3 LAMPLIGHT = vec3(1.0, 0.82, 0.6);
const vec4 SPAN = ${vec(SKY_SPAN)};

uniform vec3 uEye;
uniform sampler2D uSky;
uniform sampler2D uGrain;
uniform sampler2D uStone;
uniform sampler2D uStencil;
/** The cabin's left and right wall, and how high it is. */
uniform vec2 uSides;
uniform float uHeight;
/** Half the width of the doors, and the edges of the opening between them. */
uniform float uHalf;
uniform vec2 uGap;
/** The lamp, the day outside, and the light of the floors passing by behind the doors' windows. */
uniform float uLamp;
uniform float uDay;
uniform float uPassing;
uniform float uSpeed;
uniform float uTime;
/** What the doors open onto: the sky (0), or the page the visitor picked (1), and its color. */
uniform float uThere;
uniform vec3 uPage;
uniform float uGone;
uniform vec3 uWall;
uniform vec3 uBrass;
uniform vec3 uSteel;
/** Boxes that throw shadows: the steel outside. */
uniform vec3 uLow[${CASTERS}];
uniform vec3 uHigh[${CASTERS}];

float ease(float v) {
  v = clamp(v, 0.0, 1.0);
  return v * v * (3.0 - 2.0 * v);
}
float within(float v, float from, float to, float soft) {
  return ease((v - from) / soft + 0.5) - ease((v - to) / soft + 0.5);
}

/* ---------- light ---------- */

float side(vec3 a, vec3 b, vec3 normal) {
  vec3 c = cross(a, b);
  float s = length(c);
  return s < 1e-4 ? 0.0 : dot(c, normal) / s * acos(clamp(dot(a, b), -1.0, 1.0));
}
/** How much of what a point sees is taken up by a flat shape with four corners. */
float sees(vec3 at, vec3 normal, vec3 a, vec3 b, vec3 c, vec3 d) {
  a = normalize(a - at);
  b = normalize(b - at);
  c = normalize(c - at);
  d = normalize(d - at);
  return abs(side(a, b, normal) + side(b, c, normal) + side(c, d, normal) + side(d, a, normal)) / 6.2832;
}

/** Whether the steel is in the way between a point and the sun. */
float sunny(vec3 at, vec3 normal) {
  vec3 from = at + normal * 0.004;
  for (int i = 0; i < ${CASTERS}; i++) {
    vec3 a = (uLow[i] - from) / SUN, b = (uHigh[i] - from) / SUN;
    vec3 low = min(a, b), high = max(a, b);
    float enter = max(low.x, max(low.y, low.z)), leave = min(high.x, min(high.y, high.z));
    if (leave > max(enter, 0.0)) return 0.0;
  }
  return 1.0;
}

vec3 daylight() {
  return mix(vec3(0.98, 0.93, 0.88), uPage * 1.06, uThere) * uDay;
}

/** The sun shining in through the open doors. */
vec3 sunIn(vec3 at, vec3 normal) {
  float facing = dot(normal, SUN);
  if (facing <= 0.0 || uDay * (1.0 - uThere) < 0.01) return vec3(0);
  vec3 on = at - SUN * (at.z - (${number(TRACK.front)})) / SUN.z;
  float soft = 0.012 + 0.02 * (at.z + 0.2);
  float lit = within(on.x, uGap.x, uGap.y, soft) * within(on.y, -9.0, ${number(DOOR)}, soft);
  if (lit > 0.001) lit *= sunny(on, vec3(0));
  return SUNLIGHT * facing * lit * uDay * (1.0 - uThere);
}

/** The soft light in the cabin: the ceiling, what bounces around, and the day outside. */
vec3 lightIn(vec3 at, vec3 normal) {
  float lamp = sees(at, normal, vec3(uSides.x, uHeight, 0), vec3(uSides.y, uHeight, 0), vec3(uSides.y, uHeight, ${number(DEPTH)}), vec3(uSides.x, uHeight, ${number(DEPTH)}));
  vec3 light = LAMPLIGHT * uLamp * (lamp * 1.75 + 0.12);
  float open = (uGap.y - uGap.x) / (2.0 * uHalf);
  if (open < 0.001) return light;
  float day = sees(at, normal, vec3(uGap.x, 0, 0), vec3(uGap.y, 0, 0), vec3(uGap.y, ${number(DOOR)}, 0), vec3(uGap.x, ${number(DOOR)}, 0));
  // The floor in front of the doors throws light back up.
  vec3 near = at - vec3(-0.4, 0, 0.8);
  return light + daylight() * (day * 1.15 + open * (0.1 + 0.16 / (1.0 + dot(near, near) * 0.5)));
}

/* ---------- what's seen in a mirror ---------- */

vec3 skyAt(vec2 ray, float soft) {
  // The clouds drift, slowly.
  ray.x += 0.1 * sin(uTime * 0.045);
  vec2 uv = (ray - SPAN.xy) / (SPAN.zw - SPAN.xy);
  uv.y = 1.0 - uv.y;
  vec3 shown = textureLod(uSky, uv, soft).rgb;
  vec3 light = shown * shown * (shown * 0.305 + 0.695);
  return mix(light, uPage * uPage * (uPage * 0.305 + 0.695), uThere);
}

/** What the visitor's surroundings look like from a point, blurred. */
vec3 seen(vec3 from, vec3 along, float soft) {
  vec3 to = vec3((along.x < 0.0 ? uSides.x : uSides.y) - from.x, (along.y < 0.0 ? 0.0 : uHeight) - from.y, (along.z < 0.0 ? 0.0 : ${number(DEPTH)}) - from.z) / along;
  float reach = min(to.x, min(to.y, to.z));
  vec3 at = from + along * reach;
  if (reach == to.y) {
    if (along.y < 0.0) return vec3(0.5, 0.42, 0.33) * lightIn(at, vec3(0, 1, 0)) * 0.8;
    return LAMPLIGHT * uLamp * 1.5;
  }
  vec3 normal = reach == to.x ? vec3(-sign(along.x), 0, 0) : vec3(0, 0, -sign(along.z));
  vec3 wall = uWall * lightIn(at, normal);
  if (reach == to.x || along.z > 0.0) return wall;
  float door = within(at.x, -uHalf, uHalf, soft) * within(at.y, -9.0, ${number(DOOR)}, soft);
  float open = within(at.x, uGap.x, uGap.y, soft) * within(at.y, -9.0, ${number(DOOR)}, soft);
  vec3 metal = uBrass * 0.42 * uLamp;
  return mix(mix(wall, metal, door), skyAt(along.xy / max(-along.z, 0.2), 3.0 + soft * 6.0) * uDay, open);
}

/* ---------- materials ---------- */

/**
 * Brushed metal. Its scratches smear what it mirrors into bands of light and dark: the floor, the walls, and the
 * ceiling with the lamp in it.
 */
vec3 brushed(vec3 at, vec3 normal, vec3 along, vec3 tint, vec2 grain) {
  float fine = texture(uGrain, vec2(grain.x * 5.0, grain.y * 0.021)).r - 0.5;
  vec3 back = reflect(along, normalize(normal + vec3(0, fine * 0.03, 0)));
  // How high up it hits something, on the other side of the cabin.
  float far = abs(normal.z) > 0.5 ? (${number(DEPTH)} - at.z) / max(abs(back.z), 0.25) : 2.4 / max(length(back.xz), 0.25);
  float high = at.y + back.y * far;
  float glow = mix(0.2, 0.52, smoothstep(-1.4, 0.4, high));
  glow = mix(glow, 0.3, smoothstep(0.5, 1.7, high));
  glow = mix(glow, 1.6, smoothstep(1.9, 4.4, high));
  float open = clamp((uGap.y - uGap.x) / (2.0 * uHalf), 0.0, 1.0);
  vec3 light = mix(LAMPLIGHT, vec3(1.0, 0.92, 0.8), 0.5) * uLamp * glow + daylight() * open * 0.14;
  // A little of the color of the walls, where it's darkest.
  light += uWall * 0.3 * uLamp * (1.0 - smoothstep(0.2, 0.6, glow));
  return tint * (light + lightIn(at, normal) * 0.34) * (1.0 + fine * 0.22);
}

/** Bright colors fade to white instead of clipping. */
vec3 develop(vec3 light) {
  float low = min(light.r, min(light.g, light.b));
  light -= low < 0.08 ? low - 6.25 * low * low : 0.04;
  float peak = max(light.r, max(light.g, light.b));
  if (peak < 0.76) return light;
  float pressed = 1.0 - 0.0576 / (peak - 0.52);
  light *= pressed / peak;
  return mix(vec3(pressed), light, 1.0 / (0.15 * (peak - pressed) + 1.0));
}

/** Distance to the edge of a rounded rectangle around the origin. */
float rounded(vec2 at, vec2 size, float r) {
  vec2 q = abs(at) - size + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

/** The light in the doors' windows: floors that pass by, or the day outside. */
vec3 behindGlass(vec3 at) {
  float floors = at.y * 0.36 + uPassing;
  float soft = 0.05 + uSpeed * 0.3;
  float lit = within(fract(floors), 0.12, 0.72, soft) + within(fract(floors) - 1.0, 0.12, 0.72, soft) + within(fract(floors) + 1.0, 0.12, 0.72, soft);
  vec3 landing = mix(vec3(0.02, 0.015, 0.012), vec3(1.0, 0.76, 0.46) * 0.95, lit);
  // The daylight comes in from above on the way up, and the light of a page from below on the way down.
  float reach = mix(-0.4, 1.4, uDay) - (uThere > 0.5 ? at.y / ${number(DOOR)} : 1.0 - at.y / ${number(DOOR)});
  return mix(landing, daylight() * 1.02 / max(uDay, 0.01), smoothstep(-0.12, 0.12, reach));
}

/** Two materials in the lacquered walls: ribs, with thin lines of brass through them. */
vec3 wall(vec3 at, vec3 normal, vec3 along) {
  float across = abs(normal.x) > 0.5 ? at.z : at.x;
  vec3 aside = abs(normal.x) > 0.5 ? vec3(0, 0, 1) : vec3(1, 0, 0);
  float edge = fwidth(at.y);
  float line = 0.0;
  for (int i = 0; i < 3; i++) line += within(at.y, 0.3 + float(i) * 0.045, 0.318 + float(i) * 0.045, max(edge, 0.004));
  float foot = 1.0 - smoothstep(0.17 - edge, 0.17 + edge, at.y);
  float top = smoothstep(uHeight - 0.03 - edge, uHeight - 0.03 + edge, at.y);
  float metal = clamp(line + foot + top, 0.0, 1.0);
  // Half-round ribs, side by side.
  float wide = 0.052;
  float rib = fract(across / wide) * 2.0 - 1.0;
  float crisp = smoothstep(0.6, 0.18, fwidth(across) / wide);
  vec3 n = normalize(normal + aside * rib * 0.85 * crisp * (1.0 - metal));
  float groove = mix(1.0, 1.0 - 0.62 * pow(abs(rib), 6.0), crisp);
  vec3 soft = lightIn(at, n);
  vec3 lacquer = uWall * (soft * groove + 0.4 * sunIn(at, n));
  vec3 back = reflect(along, n);
  if (normal.z > 0.5) back.z = abs(back.z);
  float shine = 0.03 + 0.5 * pow(1.0 - max(dot(-along, n), 0.0), 5.0);
  if (normal.z > 0.5) {
    // The ceiling, in each of the ribs.
    float high = at.y + back.y * (${number(DEPTH * 0.7)} - at.z) / max(back.z, 0.1);
    lacquer += LAMPLIGHT * uLamp * 0.045 * smoothstep(uHeight - 0.9, uHeight + 1.4, high) * groove;
  } else {
    lacquer = mix(lacquer, seen(at, back, 0.6), shine * groove);
  }
  if (metal < 0.01) return lacquer;
  return mix(lacquer, brushed(at, normal, along, uBrass, vec2(across, at.y)) + uBrass * sunIn(at, normal) * 0.4, metal);
}

/** Light as it's stored in a picture, with a little noise against bands. */
vec4 picture(vec3 light) {
  vec3 shown = mix(12.92 * light, 1.055 * pow(max(light, 0.0031308), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, light));
  float noise = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  return vec4(mix(shown + (noise - 0.5) / 255.0, uPage, uGone), 1);
}

void main() {
  if (vKind == ${KIND.sky}) {
    color = picture(skyAt(vAt.xy, 0.0) * uDay);
    return;
  }
  vec3 along = normalize(vAt - uEye);
  vec3 normal = normalize(vNormal);
  vec3 light = vec3(0);

  if (vKind == ${KIND.wall}) {
    light = wall(vAt, normal, along);
  } else if (vKind == ${KIND.floor}) {
    vec3 stone = texture(uStone, vAt.xz / 0.86).rgb;
    stone *= stone;
    light = stone * (lightIn(vAt, normal) + sunIn(vAt, normal));
    vec3 back = reflect(along, normal);
    float shine = 0.05 + 0.6 * pow(1.0 - max(-along.y, 0.0), 5.0);
    light = mix(light, seen(vAt, back, 0.12 + vAt.z * 0.25), shine);
  } else if (vKind == ${KIND.ceiling}) {
    vec2 pane = ${vec(PANE)};
    vec2 to = pane * (0.5 - abs(fract(vAt.xz / pane + vec2(0.5, 0)) - 0.5));
    vec2 edge = fwidth(vAt.xz);
    vec2 bar = smoothstep(vec2(0.01) + edge, vec2(0.01) - edge * 0.5, to);
    vec2 middle = fract(vAt.xz / pane + vec2(0.5, 0)) - 0.5;
    light = LAMPLIGHT * uLamp * (1.5 - 1.1 * dot(middle, middle));
    light = mix(light, uBrass * LAMPLIGHT * uLamp * 0.95, max(bar.x, bar.y) * 0.62);
  } else if (vKind == ${KIND.trim}) {
    // A molding, brushed along its length: it falls away from its highest line on both sides.
    vec2 beyond = vec2(abs(vAt.x) - uHalf, vAt.y - ${number(DOOR)});
    bool over = beyond.y > beyond.x;
    float across = (over ? beyond.y : beyond.x) / ${number(TRIM.width)};
    vec2 grain = over ? vec2(vAt.y * 1.7 + 2.0, vAt.x) : vec2(vAt.x + vAt.z * 0.6, vAt.y);
    vec3 n = normal;
    if (abs(normal.z) > 0.5) {
      float slope = across < 0.16 ? -0.9 : across < 0.24 ? 0.0 : across < 0.3 ? 0.9 : across > 0.93 ? 1.1 : (across - 0.62) * 1.1;
      n = normalize(normal + (over ? vec3(0, slope, 0) : vec3(slope * sign(vAt.x), 0, 0)));
    }
    light = brushed(vAt, n, along, uBrass, grain) + uBrass * sunIn(vAt, normal) * 0.4;
    // Sides that face the ceiling, or the other way, are lighter or darker.
    light *= 1.0 + 0.55 * n.y - 0.22 * abs(n.x) * step(0.5, abs(normal.z));
    // Where two pieces meet at the corner.
    light *= 1.0 - 0.45 * smoothstep(0.004, 0.0015, abs(beyond.x - beyond.y)) * step(0.0, min(beyond.x, beyond.y));
  } else if (vKind == ${KIND.door}) {
    // vUv: from the edge where the doors meet, in meters.
    vec2 at = vec2(vUv.x - uHalf * 0.5, vUv.y - 1.32);
    vec2 size = vec2(min(0.105, uHalf * 0.12), 0.46);
    float glass = rounded(at, size, size.x);
    float edge = fwidth(glass);
    vec3 n = normal;
    // A panel pressed into the metal.
    vec2 middle = vec2(at.x, vUv.y - ${number(DOOR / 2)});
    vec2 inner = vec2(uHalf * 0.5 - 0.09, ${number(DOOR / 2 - 0.11)});
    float panel = rounded(middle, inner, 0.05);
    vec2 corner = abs(middle) - inner + 0.05;
    vec2 outward = normalize(max(corner, 0.0) + (corner.x > corner.y ? vec2(1e-4, 0) : vec2(0, 1e-4))) * sign(middle);
    n = normalize(n - vec3(outward, 0) * smoothstep(0.012, 0.0, abs(panel)) * 0.45);
    light = brushed(vAt, n, along, uBrass, vUv);
    light *= 1.0 - 0.3 * smoothstep(-0.04, 0.0, panel) * step(panel, 0.0);
    // The rim around the window is a tube, bent into a ring.
    float ring = (glass - 0.016) / 0.016;
    vec2 to = normalize(at - vec2(0, clamp(at.y, size.x - size.y, size.y - size.x)) + 1e-5);
    vec3 tube = normalize(vec3(to * clamp(ring, -1.0, 1.0), 0.75));
    light *= 1.0 - 0.6 * smoothstep(0.06, 0.0, glass - 0.03) * step(0.0, glass);
    light = mix(light, brushed(vAt, tube, along, uBrass * 1.1, vUv) * (0.75 + 0.5 * tube.y), smoothstep(1.0 + edge / 0.016, 1.0, abs(ring)));
    vec3 behind = behindGlass(vAt) * (0.86 + 0.14 * texture(uGrain, vUv * 3.0).g) + 0.035 * LAMPLIGHT * uLamp;
    behind *= 1.0 - 0.55 * smoothstep(-0.02, 0.0, glass);
    light = mix(light, behind, smoothstep(edge, 0.0, glass));
    // The rubber where the doors meet.
    light = mix(light, vec3(0.012) * (1.0 + uLamp), smoothstep(0.014 + fwidth(vUv.x), 0.014, vUv.x));
    // The wall in front of the doors keeps some of the light off them.
    float frame = min(${number(DOOR)} - vAt.y, uHalf - abs(vAt.x));
    light *= 1.0 - 0.5 * exp(-max(frame, 0.0) / 0.06);
  } else if (vKind == ${KIND.jamb}) {
    // Between the cabin and the outside. The day comes from one side, the lamp from the other.
    float outer = clamp((${number(TRACK.back)} - vAt.z) / 0.02, 0.0, 1.0);
    float open = step(uGap.x + 0.01, vAt.x) * step(vAt.x, uGap.y - 0.01);
    if (abs(normal.x) > 0.5) open = clamp((uGap.y - uGap.x) / (2.0 * uHalf) * 12.0 - 11.0, 0.0, 1.0);
    vec3 inside = lightIn(vAt, normal);
    vec3 day = daylight() * (0.34 + 0.4 * clamp(-vAt.z / ${number(WALL)}, 0.0, 1.0)) * max(open, outer);
    float sun = max(dot(normal, SUN), 0.0) * open * uDay * (1.0 - uThere);
    if (sun > 0.0) sun *= sunny(vAt, normal);
    vec3 metal = mix(vec3(0.3, 0.24, 0.18), uBrass * 0.6, 0.5);
    float grooves = abs(normal.y) > 0.5 ? 1.0 - 0.45 * within(fract(vAt.z / 0.05), 0.3, 0.55, 0.15) : 1.0;
    light = metal * grooves * (inside + day + SUNLIGHT * sun * 0.8);
  } else if (vKind == ${KIND.rope}) {
    light = vec3(0.05, 0.042, 0.04) * 2.0 + SUNLIGHT * 0.03 * max(dot(normal, SUN), 0.0);
  } else {
    // Steel, with primer on it. The sky lights it from above, and the clouds from below.
    vec3 paint = uSteel;
    vec3 grain = texture(uGrain, (abs(normal.y) > 0.5 ? vAt.xz : abs(normal.x) > 0.5 ? vAt.zy : vAt.xy) * 0.9).rgb;
    paint *= 0.9 + 0.2 * grain.b;
    if (vKind == ${KIND.stencil}) paint = mix(paint, vec3(0.92, 0.86, 0.75), texture(uStencil, vUv).r * (0.86 + 0.14 * grain.g));
    vec3 around = mix(vec3(0.62, 0.5, 0.42), vec3(0.66, 0.74, 0.86), 0.5 + 0.5 * normal.y) * 0.78;
    around += vec3(0.4, 0.3, 0.2) * max(dot(normal, normalize(vec3(0.7, 0.1, -0.3))), 0.0) * 0.5;
    float sun = max(dot(normal, SUN), 0.0);
    if (sun > 0.0) sun *= sunny(vAt, normal);
    light = paint * (around + SUNLIGHT * sun) * uDay;
    vec3 back = reflect(along, normal);
    light += 0.06 * skyAt(back.xy / max(abs(back.z), 0.4), 5.0) * uDay;
    // The air between.
    float far = 1.0 - exp(-max(-vAt.z - 1.0, 0.0) * 0.022);
    light = mix(light, vec3(0.93, 0.8, 0.68) * uDay, far);
  }

  color = picture(develop(light));
}`,
};

const random = `
uniform float uSize;
out vec4 color;
vec3 random(vec2 cell, float period, float seed) {
  cell = mod(cell, period);
  vec3 p = fract(vec3(cell.xyx + seed) * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yzx + 33.33);
  return fract((p.xxy + p.yzz) * p.zyx);
}
float noise(vec2 at, float period, float seed) {
  at *= period;
  vec2 cell = floor(at), f = at - cell, u = f * f * (3.0 - 2.0 * f);
  return mix(mix(random(cell, period, seed).x, random(cell + vec2(1, 0), period, seed).x, u.x), mix(random(cell + vec2(0, 1), period, seed).x, random(cell + vec2(1, 1), period, seed).x, u.x), u.y);
}`;

/** Noise that repeats: fine (red), blotches (green) and broad (blue). */
export const grain = `${random}
void main() {
  vec2 at = gl_FragCoord.xy / uSize;
  float fine = 0.5 * noise(at, 256.0, 1.0) + 0.3 * noise(at, 128.0, 2.0) + 0.2 * noise(at, 64.0, 3.0);
  float blotches = 0.5 * noise(at, 16.0, 4.0) + 0.3 * noise(at, 32.0, 5.0) + 0.2 * noise(at, 64.0, 6.0);
  float broad = 0.55 * noise(at, 5.0, 7.0) + 0.3 * noise(at, 11.0, 8.0) + 0.15 * noise(at, 27.0, 9.0);
  color = vec4(clamp((vec3(fine, blotches, broad) - 0.5) * 1.5 + 0.5, 0.0, 1.0), 1);
}`;

/** Terrazzo: chips of stone in cement, ground flat. */
export const stone = `${random}
vec3 chips(vec3 under, vec2 at, float period, float seed, float share, float gap) {
  vec2 cell = floor(at * period), f = fract(at * period);
  float one = 9.0, two = 9.0;
  vec3 who = vec3(0);
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec3 r = random(cell + vec2(i, j), period, seed);
    float d = length(vec2(i, j) + r.xy * 0.9 + 0.05 - f);
    if (d < one) {
      two = one;
      one = d;
      who = random(cell + vec2(i, j), period, seed + 40.0);
    } else two = min(two, d);
  }
  if (who.x > share) return under;
  vec3 chip = who.y < 0.3 ? vec3(0.52, 0.36, 0.26) : who.y < 0.5 ? vec3(0.8, 0.6, 0.4) : who.y < 0.66 ? vec3(0.66, 0.36, 0.3) : who.y < 0.86 ? vec3(0.95, 0.91, 0.84) : vec3(0.58, 0.54, 0.5);
  chip = mix(chip, vec3(0.86, 0.79, 0.69), 0.22 + 0.3 * who.z);
  float edge = 1.4 * period / uSize;
  return mix(under, chip, smoothstep(gap - edge, gap + edge, two - one));
}
void main() {
  vec2 at = gl_FragCoord.xy / uSize;
  vec3 c = vec3(0.86, 0.79, 0.69) * (0.97 + 0.06 * noise(at, 200.0, 3.0));
  c = chips(c, at, 46.0, 11.0, 0.5, 0.16);
  c = chips(c, at, 22.0, 12.0, 0.34, 0.14);
  c = chips(c, at, 11.0, 13.0, 0.26, 0.16);
  color = vec4(c, 1);
}`;
