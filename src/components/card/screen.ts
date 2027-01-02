import { CanvasTexture, ShaderMaterial, type Texture } from "three";
import { centeredText, makeCanvas, roundedRect, type Fonts } from "@/lib/canvas";
import { clamp } from "@/lib/ease";
import { GO, PICTURE, PROMPT } from "./layout";

/*
 * The card's screen: a picture, and under it the line people type on. Pictures roll by like on an old TV. What they
 * are is up to show.ts.
 */

const HEIGHT = PICTURE.height + PROMPT.height;
/** Seconds one picture takes to make way for the next, and the screen to come on. */
const ROLL = 0.62;
const WARM = 0.5;
/** Where the line starts, and the size of its letters. */
const [LEFT, TEXT] = [84, 60];

const VERTEX = /* glsl */ `
varying vec2 at;
void main() {
  at = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
}`;

const FRAGMENT = /* glsl */ `
uniform sampler2D before, after, prompt;
uniform float roll, power, time, turn;
varying vec2 at;

const vec2 SIZE = vec2(${PICTURE.width}., ${HEIGHT}.);
const float SPLIT = ${(PICTURE.height / HEIGHT).toFixed(5)};
const float GAP = .09;               // the dark bar between two pictures, as a share of their height

float noise(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 look(sampler2D picture, vec2 p) {
  p = clamp(p, 0., 1.);
  return texture2D(picture, vec2(p.x, 1. - p.y)).rgb;
}

// Both pictures on their way up. The last value is 0 in the dark bar between them.
vec4 rolling(vec2 p) {
  float span = 1. + GAP;
  float a = p.y + roll * roll * (3. - 2. * roll) * span;
  float b = a - span;
  float inA = step(0., a) * step(a, 1.);
  float inB = step(0., b) * step(b, 1.);
  vec3 color = mix(vec3(.05, .033, .02), look(after, vec2(p.x, b)), inB);
  return vec4(mix(color, look(before, vec2(p.x, a)), inA), max(inA, inB));
}

void main() {
  vec2 p = vec2(at.x, 1. - at.y);

  // It comes on as a line of light that opens up.
  float open = smoothstep(.35, 1., power);
  float line = smoothstep(0., .4, power);
  vec2 from = abs(p - .5);
  float lit = step(from.x, .5 * line) * step(from.y, max(.004, .5 * open)) * step(.001, power);
  p.y = clamp((p.y - .5) / max(.008, open) + .5, 0., 1.);

  vec2 pixel = p * SIZE;
  vec3 color;
  if (p.y > SPLIT) {
    color = look(prompt, vec2(p.x, (p.y - SPLIT) / (1. - SPLIT)));
  } else {
    p.y /= SPLIT;
    if (roll < 1.) {
      // Torn lines, colors coming apart and a little snow, strongest halfway through.
      float n = sin(roll * 3.1416);
      float beat = floor(time * 30.);
      p.x += (noise(vec2(floor(pixel.y / 12.), beat)) - .5) * .07 * n * n + sin(p.y * 9. + time * 40.) * .012 * n;
      vec2 apart = vec2(.008 * n, 0.);
      vec4 middle = rolling(p);
      color = vec3(rolling(p + apart).r, middle.g, rolling(p - apart).b);
      float snow = noise(floor(pixel / vec2(12., 7.)) + beat);
      color = mix(color, vec3(snow, snow * .93, snow * .83) * .75, .16 * n + .5 * (1. - middle.a));
    } else {
      color = look(after, p);
    }
  }
  color = mix(color, vec3(1., .96, .88), (1. - open) * .9) * lit;

  // Scan lines, except where they would be too fine to draw cleanly.
  float scan = pixel.y / 7.;
  color *= 1. - .13 * mix(.5, .5 - .5 * cos(6.2832 * scan), 1. - smoothstep(.25, .55, fwidth(scan)));

  // The glass: darker toward its rim, with the light of a window on it that moves as the card turns.
  vec2 corner = max(abs(at - .5) * SIZE - (SIZE * .5 - 150.), 0.);
  color *= 1. - .42 * smoothstep(60., 165., length(corner));
  float shine = at.x * .8 - at.y * .36 + turn * .9;
  float window = smoothstep(.02, .1, shine) * smoothstep(.34, .26, shine);
  color += vec3(1., .97, .9) * (window * .045 + .022 * smoothstep(.2, 1., at.y));
  gl_FragColor = vec4(color + vec3(.028, .022, .017), 1.);
}`;

/** What's on the line. */
export type Prompt = {
  text: string;
  /** What's there while there's no text. */
  hint: string;
  /** Somebody is typing: where the cursor is, or from where to where they've picked letters. */
  cursor?: [from: number, to: number];
  /** The button at the end of it. */
  go?: string;
};

export type CardScreen = ReturnType<typeof createScreen>;

/** `scale` is how many real pixels go into one of the screen's. */
export function createScreen({ fonts, scale }: { fonts: Fonts; scale: number }) {
  const sharp = (canvas: HTMLCanvasElement) => {
    const texture = new CanvasTexture(canvas);
    texture.anisotropy = 8;
    return texture;
  };
  const [blank] = makeCanvas(4, 4);
  const [line, pen] = makeCanvas(PROMPT.width * scale, PROMPT.height * scale);
  const nothing = sharp(blank);
  const prompt = sharp(line);

  // Drawn as it is, like a real screen: no lighting and no color conversion.
  const material = new ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    toneMapped: false,
    extensions: { derivatives: true },
    uniforms: {
      before: { value: nothing },
      after: { value: nothing },
      prompt: { value: prompt },
      roll: { value: 1 },
      power: { value: 0 },
      time: { value: 0 },
      turn: { value: 0 },
    },
  });
  const u = material.uniforms as Record<"before" | "after" | "prompt", { value: Texture }> &
    Record<"roll" | "power" | "time" | "turn", { value: number }>;

  let on = false;
  let shown: Prompt = { text: "", hint: "" };
  let painted = "";

  /* ---------- the line ---------- */

  function paintPrompt(now: number) {
    const { text, hint, cursor, go } = shown;
    const blink = Math.floor(now / 530) % 2 === 0;
    const key = JSON.stringify([text, hint, cursor, go, blink]);
    if (key === painted) return;
    painted = key;

    pen.setTransform(scale, 0, 0, scale, 0, 0);
    pen.fillStyle = "#17110c";
    pen.fillRect(0, 0, PROMPT.width, PROMPT.height);
    pen.fillStyle = "#3a2c20";
    pen.fillRect(0, 0, PROMPT.width, 4);
    const middle = PROMPT.height / 2 - 3;
    const end = go ? PROMPT.width - GO.width - 70 : PROMPT.width - 60;
    if (go) {
      pen.fillStyle = "#e2be74";
      roundedRect(pen, end + 20, middle - GO.height / 2, GO.width, GO.height, 20);
      pen.fill();
      centeredText(pen, go, end + 20 + GO.width / 2, middle + 3, `600 56px ${fonts.mono}`, "#1c1510");
    }

    pen.font = `500 ${TEXT}px ${fonts.mono}`;
    pen.textAlign = "left";
    pen.textBaseline = "middle";
    const wide = (words: string) => pen.measureText(words).width;
    const letter = wide("0");
    pen.fillStyle = "#e2be74";
    pen.fillText(">", LEFT, middle + 3);
    const start = LEFT + letter * 1.6;
    pen.save();
    pen.beginPath();
    pen.rect(start - 4, 0, end - start + 4, PROMPT.height);
    pen.clip();
    // Keeps the end of a long name in view while somebody types it, and its start once they're done.
    const [from, to] = cursor ?? [text.length, text.length];
    const over = cursor ? Math.max(0, wide(text.slice(0, to)) + letter - (end - start)) : 0;
    const x = start - over;
    const block = (from: number, wide: number) => pen.fillRect(from, middle - TEXT * 0.56, wide, TEXT * 1.12);
    const says = text || hint;
    pen.fillStyle = text ? "#f6e6c2" : cursor ? "#8d7a63" : "#d3bf9f";
    pen.fillText(cursor || wide(says) < end - start ? says : shortened(says, end - start, wide), x, middle + 3);
    pen.fillStyle = "#f1dcad";
    if (cursor && from !== to) {
      const left = x + wide(text.slice(0, from));
      const marked = text.slice(from, to);
      block(left, wide(marked));
      pen.fillStyle = "#17110c";
      pen.fillText(marked, left, middle + 3);
    } else if (blink && (cursor || !text)) {
      block(x + (cursor ? wide(text.slice(0, to)) : wide(says)), letter * (cursor && text ? 0.16 : 0.9));
    }
    pen.restore();
    prompt.needsUpdate = true;
  }

  return {
    material,

    /** Comes on, slowly like an old one or all at `once`, or goes off. */
    switch(to: boolean, once = false) {
      on = to;
      if (!on || once) u.power.value = on ? 1 : 0;
    },

    /** Changes the line under the picture. */
    say(next: Prompt) {
      shown = next;
    },

    /** Shows another picture, which comes up from below. */
    show(picture: HTMLCanvasElement, cut = false) {
      if (u.before.value !== u.after.value) u.before.value.dispose();
      u.before.value = u.after.value;
      u.after.value = sharp(picture);
      u.roll.value = cut ? 1 : 0;
    },

    /** The picture has changed. */
    refresh() {
      u.after.value.needsUpdate = true;
    },

    get rolling() {
      return u.roll.value < 1;
    },

    update(now: number, dt: number, turn: number) {
      if (on) u.power.value = Math.min(1, u.power.value + dt / WARM);
      u.roll.value = Math.min(1, u.roll.value + dt / ROLL);
      u.time.value = (now / 1000) % 64;
      u.turn.value = clamp(turn, -1.5, 1.5);
      paintPrompt(now);
    },
  };
}

/** A text that ends in "…" if it's too long. */
function shortened(text: string, room: number, wide: (words: string) => number) {
  let end = text.length;
  while (end && wide(`${text.slice(0, end)}…`) > room) end--;
  return `${text.slice(0, end).trimEnd()}…`;
}
