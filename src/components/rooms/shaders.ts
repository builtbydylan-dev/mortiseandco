import { DOOR, FRONT_SUN, LIGHT, POOL, SKY, SLOT, SUN, WALL } from "./plan";

/*
 * What scene.ts draws with. Every wall and floor gets the light worked out beforehand (rooms-light.mjs), and on
 * top of that the sun, which is worked out here for each point: straight lines from the sun to the wall you're
 * reading, through openings that move.
 */

const number = (v: number) => (Number.isInteger(v) ? `${v}.0` : String(v));
const vec = (values: number[]) => `vec${values.length}(${values.map(number).join(", ")})`;

/** How many rectangles of sunlight a room can have. */
export const PATCHES = 6;
/** How many drops can be making rings in the pool at once. */
export const DROPS = 5;

/** Kinds of surfaces. */
export const KIND = { wall: 0, floor: 1, air: 2, frame: 3, photo: 4 };

const NEAR = 0.05;
const FAR = 60;

/** The camera looks straight ahead. It only ever moves, and never turns, so walls stay square to the page. */
const camera = `
uniform vec3 uEye;
uniform vec4 uLens;
vec4 project(vec3 at) {
  vec3 to = vec3(at.xy - uEye.xy, uEye.z - at.z);
  return vec4(uLens.xy * to.z + uLens.zw * to.xy, to.z * ${number((FAR + NEAR) / (FAR - NEAR))} - ${number((2 * FAR * NEAR) / (FAR - NEAR))}, to.z);
}`;

const shared = `
const vec3 SUN = ${vec(SUN.toward)};
uniform float uWalls[4];
uniform vec4 uRects[${PATCHES * 3}];
uniform vec3 uTints[${PATCHES * 3}];
uniform float uTime;
float ease(float v) {
  v = clamp(v, 0.0, 1.0);
  return v * v * (3.0 - 2.0 * v);
}
float within(float v, float from, float to, float soft) {
  return ease((v - from) / soft + 0.5) - ease((v - to) / soft + 0.5);
}
float within(vec2 v, vec4 rect, float soft) {
  return within(v.x, rect.x, rect.z, soft) * within(v.y, rect.y, rect.w, soft);
}`;

export const rooms = {
  attributes: ["aAt", "aNormal", "aLight", "aPaint", "aWhat"],
  vertex: `${camera}
in vec3 aAt;
in vec3 aNormal;
in vec2 aLight;
in vec3 aPaint;
in vec2 aWhat;
out vec3 vAt;
out vec2 vLight;
flat out vec3 vNormal;
flat out vec3 vPaint;
flat out ivec2 vWhat;
void main() {
  vAt = aAt;
  vNormal = aNormal;
  vLight = aLight;
  vPaint = aPaint;
  vWhat = ivec2(aWhat);
  gl_Position = project(aAt);
}`,

  fragment: `${shared}
in vec3 vAt;
in vec2 vLight;
flat in vec3 vNormal;
flat in vec3 vPaint;
flat in ivec2 vWhat;
out vec4 color;

const vec3 SUNLIGHT = ${vec(SUN.light)};
const vec3 FRONT = ${vec(FRONT_SUN.toward)};
const vec3 FRONTLIGHT = ${vec(FRONT_SUN.light)};
const vec2 DOOR = ${vec([DOOR.width / 2, DOOR.height])};
const vec3 DAYLIGHT = ${vec([1.02, 1, 0.95].map((v) => v * SKY.daylight))};

uniform vec3 uEye;
uniform sampler2D uLight;
uniform sampler2D uPlaster;
uniform sampler2D uLeaves;
uniform sampler2D uPhoto;
/** The room: how far it reaches left and right, how high it is, and how deep. */
uniform vec4 uSize;
/** How bright the light worked out beforehand is in each room, and how much of the sun's share has arrived. */
uniform float uCalm[4];
uniform float uSunny[4];
/** Where the light of each room's far, left and right walls and ceiling is in the picture, and their paint. */
uniform vec4 uCharts[12];
uniform vec3 uPaints[12];
/** The part of the front wall that the leaves' shadows fall on. */
uniform vec4 uTree;
/** The picture on the wall, with its frame. */
uniform vec4 uPicture;
/** Rings in the pool: where, how long ago, and how strong. */
uniform vec4 uDrops[${DROPS}];
/** The last door on the canvas, and how far its glare reaches. */
uniform vec4 uGlare;
uniform float uReach;
/** The color of the page, and how much of the picture has turned into it. */
uniform vec3 uPage;
uniform float uGone;

vec3 lightAt(vec2 uv, int room) {
  vec3 calm = texture(uLight, uv * vec2(0.5, 1)).rgb;
  vec3 sunny = texture(uLight, uv * vec2(0.5, 1) + vec2(0.5, 0)).rgb;
  vec3 light = ${number(LIGHT.most)} * (calm * calm * uCalm[room] + sunny * sunny * uSunny[room]);
  // Light picks up color from every wall it touches. Half of that is plenty.
  return mix(vec3(dot(light, vec3(0.3, 0.55, 0.15))), light, 0.5);
}

/** The sun in one of the rooms. It comes in from behind, high on the right, as the patches it leaves on the wall. */
vec3 sunIn(int room, vec3 at, vec3 normal, float soft) {
  float facing = dot(normal, SUN);
  if (facing <= 0.0) return vec3(0);
  vec2 on = at.xy - (at.z - uWalls[room]) / SUN.z * SUN.xy;
  vec3 sum = vec3(0);
  for (int i = room * ${PATCHES} - ${PATCHES}; i < room * ${PATCHES}; i++) sum += uTints[i] * within(on, uRects[i], soft);
  return sum * facing * SUNLIGHT;
}

/** The sun outside, through the leaves of a tree. A little of it falls in at the front door. */
vec3 sunOutside(vec3 at, vec3 normal) {
  float facing = dot(normal, FRONT);
  if (facing <= 0.0 || at.z < -2.8) return vec3(0);
  vec2 on = at.xy - at.z / FRONT.z * FRONT.xy;
  float lit = facing;
  if (at.z < -0.001) {
    lit *= within(on.x, -DOOR.x, DOOR.x, 0.03) * within(on.y, -9.0, DOOR.y, 0.03);
    vec2 back = at.xy - (at.z + ${number(WALL)}) / FRONT.z * FRONT.xy;
    if (at.z < ${number(-WALL)}) lit *= within(back.x, -DOOR.x, DOOR.x, 0.03) * within(back.y, -9.0, DOOR.y, 0.03);
  }
  // The leaves sway, the ends of the branches more than where they start (at the top right).
  vec2 uv = (on - uTree.xy) / uTree.zw;
  uv.y = 1.0 - uv.y;
  vec2 hang = vec2(1.0 - uv.x, uv.y);
  float loose = 0.3 + dot(hang, hang);
  float t = uTime;
  vec2 near = uv + loose * vec2(sin(t * 0.62 + uv.y * 3.0) + 0.5 * sin(t * 1.13), 0.6 * sin(t * 0.81 + uv.x * 4.0)) * 0.0042;
  vec2 deep = uv + loose * vec2(sin(t * 0.47 + 2.0 + uv.y * 2.0), 0.7 * sin(t * 0.58 + uv.x * 3.0)) * 0.0065;
  float past = smoothstep(1.0, 0.94, uv.x); // on the ground, the shadow ends where the picture does
  float shade = (1.0 - texture(uLeaves, near).r * 0.9 * past) * (1.0 - texture(uLeaves, deep).g * 0.7 * past);
  return lit * shade * FRONTLIGHT;
}

/** What you'd see in a mirror on the floor: the walls and ceiling of the room, looking from a point. */
vec3 seen(int room, vec3 from, vec3 along, float soft) {
  int i = room * 4 - 4;
  vec3 far = vec3(((along.x < 0.0 ? -uSize.x : uSize.y) - from.x) / along.x, (uSize.z - from.y) / along.y, (uWalls[room] - from.z) / along.z);
  float reach = min(far.x, min(far.y, far.z));
  vec3 at = from + along * reach;
  float across = (at.x + uSize.x) / (uSize.x + uSize.y);
  float deep = (at.z - uWalls[room]) / uSize.w;
  vec3 normal = vec3(0, 0, 1);
  vec2 uv = vec2(across, at.y / uSize.z);
  if (reach == far.x) {
    i += along.x < 0.0 ? 1 : 2;
    uv.x = deep;
    normal = vec3(-sign(along.x), 0, 0);
  } else if (reach == far.y) {
    i += 3;
    uv.y = deep;
    normal = vec3(0, -1, 0);
    if (at.z < uWalls[room] + ${number(SLOT.width)}) return vec3(${number(SKY.slots[1])}) * uCalm[room];
  }
  vec3 there = uPaints[i] * max(lightAt(uCharts[i].xy + uv * uCharts[i].zw, room) + sunIn(room, at, normal, soft), 0.0);
  if (reach != far.z) return there;
  float door = within(at.x, -DOOR.x, DOOR.x, soft) * within(at.y, -9.0, DOOR.y, soft);
  int next = i + 4;
  vec3 beyond = room == 3 ? DAYLIGHT : uPaints[next] * lightAt(uCharts[next].xy + vec2(0.7, 0.35) * uCharts[next].zw, room + 1);
  return mix(there, beyond, door);
}

/** How much the pool's surface leans: hardly, as nothing moves in here, but for rings where a drop has fallen. */
vec2 ripples(vec2 at) {
  vec2 lean = (textureLod(uPlaster, at * 0.11 + uTime * vec2(0.004, 0.0027), 5.0).rg - 0.5) * 0.0055;
  lean += (textureLod(uPlaster, at.yx * 0.19 - uTime * vec2(0.0034, 0.0047), 5.0).rg - 0.5) * 0.0035;
  for (int i = 0; i < ${DROPS}; i++) {
    if (uDrops[i].w <= 0.0) continue;
    vec2 to = at - uDrops[i].xy;
    float r = length(to) + 0.001;
    float wave = r - uDrops[i].z * 0.62;
    float ring = exp(-wave * wave * 14.0) * sin(wave * 27.0) / (1.0 + r * 1.6);
    lean += to / r * ring * uDrops[i].w * exp(-uDrops[i].z * 0.55) * 0.075;
  }
  return lean;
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

void main() {
  int room = vWhat.x;
  int kind = vWhat.y;
  vec3 light;
  if (kind == ${KIND.air}) {
    // The sky through the skylights, and the daylight at the end: the color of the pages.
    color = vec4(uPage, 1);
    return;
  } else {
    vec3 paint = vPaint;
    vec3 along = normalize(vAt - uEye);
    bool level = abs(vNormal.y) > 0.5;
    vec2 flat2 = abs(vNormal.x) > 0.5 ? vAt.zy : level ? vAt.xz : vAt.xy;

    // Plaster: put on by hand, so it's never quite flat or quite even.
    vec4 grain = texture(uPlaster, flat2 / 2.9);
    vec4 sweep = texture(uPlaster, flat2.yx / 7.7 + 0.37);
    vec2 lean = (grain.rg - 0.5) * 0.09 + (sweep.rg - 0.5) * 0.05;
    float tone = 1.0 + (grain.b - 0.5) * 0.06 + (sweep.b - 0.5) * 0.1 + (grain.a - 0.5) * 0.045;
    if (kind == ${KIND.floor}) lean *= 0.35;
    if (kind >= ${KIND.frame}) {
      lean = vec2(0);
      tone = 1.0;
    }
    vec3 normal = normalize(vNormal - (abs(vNormal.x) > 0.5 ? vec3(0, lean.y, lean.x) : level ? vec3(lean.x, 0, lean.y) : vec3(lean, 0)));

    // Skylight comes from above, so what leans up is a little brighter.
    vec3 calm = lightAt(vLight, room) * (1.0 - lean.y * 0.9);
    vec3 sun = room == 0 ? sunOutside(vAt, normal) : sunIn(room, vAt, normal, 0.045);
    if (room == 1) sun += sunOutside(vAt, normal);

    if (kind == ${KIND.photo}) {
      vec2 uv = (vAt.xy - uPicture.xy) / (uPicture.zw - uPicture.xy);
      paint = texture(uPhoto, vec2(uv.x, 1.0 - uv.y)).rgb;
      paint = paint * paint * (paint * 0.305 + 0.695);
    } else if (room == 2 && kind == ${KIND.wall} && vNormal.z > 0.5) {
      // The frame's shadow.
      vec4 frame = uPicture + vec4(-0.05, -0.05, 0.05, 0.05);
      sun *= 1.0 - within(vAt.xy, frame - vec4(0.05 * SUN.xy / SUN.z, 0, 0), 0.03);
      calm *= 1.0 - 0.3 * within(vAt.xy, frame + vec4(-0.05, -0.09, 0.05, 0.02), 0.16);
    }

    // Light off the water, playing on the walls.
    if (room == 3 && kind == ${KIND.wall}) {
      vec2 at = flat2 * vec2(0.13, 0.2);
      float one = textureLod(uPlaster, at + uTime * vec2(0.0062, 0.0041), 4.0).b;
      float two = textureLod(uPlaster, at.yx * 1.13 + 0.4 - uTime * vec2(0.0055, 0.0036), 4.0).b;
      float lines = pow(max(0.0, 1.0 - abs(one - two) * 4.0), 3.0);
      calm += SUNLIGHT * lines * uSunny[3] * 0.045 * exp(-vAt.y * 0.5);
    }
    light = paint * tone * max(calm + sun, vec3(0.03));

    if (kind == ${KIND.floor} && room > 0) {
      vec3 mirror = vec3(along.x, -along.y, along.z);
      float edge = fwidth(vAt.x) * 1.2;
      float wet = room < 3 ? 0.0 : smoothstep(-edge, edge, abs(vAt.x) - ${number(POOL.path)}) * smoothstep(-edge, edge, uWalls[3] + uSize.w - ${number(POOL.strip)} - vAt.z);
      if (wet < 1.0) {
        float gloss = 0.05 + 0.5 * pow(1.0 + along.y, 5.0);
        mirror.xz += lean * 0.25;
        light = mix(light, seen(room, vAt, mirror, 0.4), gloss);
      }
      if (wet > 0.0) {
        vec2 ripple = ripples(vAt.xz);
        vec3 up = normalize(vec3(-ripple.x, 1, -ripple.y));
        vec3 back = reflect(along, up);
        back.y = abs(back.y);
        float shine = 0.42 + 0.58 * pow(1.0 - max(0.0, dot(up, -along)), 2.0);
        vec3 bed = vec3(0.24, 0.33, 0.27) * calm;
        vec3 water = mix(bed, seen(3, vAt, back, 0.1), shine);
        // The path and the dry strip stand a little higher than the water, which mirrors their sides.
        float rim = min(abs(vAt.x) - ${number(POOL.path)}, uWalls[3] + uSize.w - ${number(POOL.strip)} - vAt.z);
        light = mix(light, water * (1.0 - 0.45 * smoothstep(0.045, 0.03, rim)), wet);
      }
    }
  }

  // The brightness of the open air behind the last door spills over its edges.
  vec2 away = max(max(uGlare.xy - gl_FragCoord.xy, gl_FragCoord.xy - uGlare.zw), 0.0);
  float glare = exp(-length(away) / uReach);
  light += vec3(1.0, 0.93, 0.8) * glare * glare * 0.22 * uCalm[3];

  vec3 shown = develop(light);
  shown = mix(12.92 * shown, 1.055 * pow(max(shown, 0.0031308), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, shown));
  // A little noise, so slow gradients don't turn into bands.
  float noise = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  color = vec4(mix(shown + (noise - 0.5) / 255.0, uPage, uGone), 1);
}`,
};

/** Plaster, as a square that repeats: which way it leans (red and green), its tone (blue) and its grain (alpha). */
export const plaster = `
uniform float uSize;
out vec4 color;
vec2 random(vec2 cell, float period, float seed) {
  cell = mod(cell, period);
  vec3 p = fract(vec3(cell.xyx + seed) * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yzx + 33.33);
  return fract((p.xx + p.yz) * p.zy) * 2.0 - 1.0;
}
float noise(vec2 at, float period, float seed) {
  at *= period;
  vec2 cell = floor(at), f = at - cell, u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = dot(random(cell, period, seed), f);
  float b = dot(random(cell + vec2(1, 0), period, seed), f - vec2(1, 0));
  float c = dot(random(cell + vec2(0, 1), period, seed), f - vec2(0, 1));
  float d = dot(random(cell + vec2(1, 1), period, seed), f - vec2(1, 1));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
/** The strokes of a trowel: shallow, and in all directions. */
float strokes(vec2 at) {
  vec2 bend = vec2(noise(at, 4.0, 11.0), noise(at, 4.0, 27.0)) * 0.05;
  return noise(at + bend, 6.0, 3.0) + noise(at.yx - bend, 13.0, 8.0) * 0.45 + noise(at + bend, 31.0, 5.0) * 0.16 + noise(at, 73.0, 6.0) * 0.07;
}
void main() {
  vec2 at = gl_FragCoord.xy / uSize;
  float step = 1.0 / uSize;
  float here = strokes(at);
  vec2 lean = vec2(strokes(at + vec2(step, 0)) - here, strokes(at + vec2(0, step)) - here) * uSize * 0.055;
  float tone = noise(at, 5.0, 40.0) * 0.8 + noise(at, 11.0, 50.0) * 0.5 + here * 0.3;
  float grain = noise(at, 190.0, 60.0) + 0.6 * noise(at, 90.0, 70.0);
  color = vec4(clamp(lean + 0.5, 0.0, 1.0), clamp(tone * 0.8 + 0.5, 0.0, 1.0), clamp(grain * 0.6 + 0.5, 0.0, 1.0));
}`;

/** Softens the shadows of the leaves the way the sun does: every edge blurred by a little sun. */
export const penumbra = `
uniform sampler2D uFrom;
uniform float uSize;
out vec4 color;
void main() {
  vec2 at = gl_FragCoord.xy / uSize;
  vec2 sum = vec2(0);
  for (int i = 0; i < 64; i++) {
    float r = sqrt((float(i) + 0.5) / 64.0);
    float turn = float(i) * 2.39996;
    vec2 to = vec2(cos(turn), sin(turn)) * r;
    sum += vec2(texture(uFrom, at + to * 0.0032).r, texture(uFrom, at + to * 0.0088).g);
  }
  color = vec4(sum / 64.0, 0, 1);
}`;
