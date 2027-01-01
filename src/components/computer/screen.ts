import { CanvasTexture, ShaderMaterial, Texture, Vector3, Vector4, type WebGLRenderer } from "three";
import { breathe, drawIcon, makeCanvas, type Fonts } from "@/lib/canvas";
import { STARTUP_LINES, type Screen } from "./player";
import { SCREEN, type Moving, type Point, type Reel } from "./reel";

/* What the computer's screen looks like: the startup lines, the sites rolling by, and the name tag. */

const { width: WIDTH, height: HEIGHT } = SCREEN;
/** The dark bar between two sites as they roll by, as a share of the screen's height. */
const GAP = 0.09;
/** A website that takes longer than this to draw, in milliseconds, is drawn for every other frame. */
const HEAVY = 7;
/** The name tag's height, padding and text size, in its own pixels. */
const TAG = { height: 76, padding: 24, text: 44 };
/** Seconds before it starts typing itself out, and the seconds after which it goes away again, if it does. */
const TYPES = 0.45;
const LEAVES = 3.8;

const VERTEX = /* glsl */ `
varying vec2 at;
void main() {
  at = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
}`;

const FRAGMENT = /* glsl */ `
uniform sampler2D pictureA, pictureB, tag;
uniform vec4 partA, partB;           // the part of each picture in view: left, top, width, height
uniform float roll, direction, strength, time, tagWidth;
uniform vec3 tagAt;                  // left, top, scale
varying vec2 at;

float noise(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

vec3 look(sampler2D picture, vec4 part, vec2 p) {
  p = clamp(p, 0., 1.);
  return texture2D(picture, vec2(part.x + p.x * part.z, 1. - part.y - p.y * part.w)).rgb;
}

// Both sites on their way past. The last value is 0 in the dark bar between them.
vec4 rolling(vec2 p) {
  float span = ${(1 + GAP).toFixed(3)};
  float a = p.y + direction * roll * roll * (3. - 2. * roll) * span;
  float b = a - direction * span;
  float inA = step(0., a) * step(a, 1.);
  float inB = step(0., b) * step(b, 1.);
  vec3 color = mix(vec3(.05, .033, .02), look(pictureB, partB, vec2(p.x, b)), inB);
  return vec4(mix(color, look(pictureA, partA, vec2(p.x, a)), inA), max(inA, inB));
}

void main() {
  vec2 p = vec2(at.x, 1. - at.y);
  vec2 pixel = p * vec2(${WIDTH}., ${HEIGHT}.);
  vec3 color;

  if (roll < 1.) {
    // Torn lines, colors coming apart and a little snow, strongest halfway through.
    float n = sin(roll * 3.1416) * strength;
    float beat = floor(time * 30.);
    p.x += (noise(vec2(floor(pixel.y / 8.), beat)) - .5) * .07 * n * n + sin(p.y * 9. + time * 40.) * .012 * n;
    vec2 apart = vec2(.007 * n, 0.);
    vec4 middle = rolling(p);
    color = vec3(rolling(p + apart).r, middle.g, rolling(p - apart).b);
    float snow = noise(floor(pixel / vec2(9., 4.)) + beat);
    color = mix(color, vec3(snow, snow * .93, snow * .83) * .75, .16 * n + .5 * (1. - middle.a));
  } else {
    color = look(pictureB, partB, p);
  }

  vec2 t = (pixel - tagAt.xy) / tagAt.z;
  vec3 name = texture2D(tag, vec2(t.x / 1024., 1. - t.y / 128.)).rgb;
  color = mix(color, name, step(0., t.x) * step(t.x, tagWidth) * step(0., t.y) * step(t.y, ${TAG.height}.));

  // Scan lines, except where they would be too fine to draw cleanly.
  float line = pixel.y / 5.;
  color *= 1. - .15 * mix(.5, .5 - .5 * cos(6.2832 * line), 1. - smoothstep(.2, .5, fwidth(line)));
  gl_FragColor = vec4(color, 1.);
}`;

export function createScreen(renderer: WebGLRenderer, fonts: Fonts) {
  /** What's on. */
  let reel: Pick<Reel, "startup" | "sites"> = { startup: [], sites: [] };

  // Drawn as they are, like a real screen: no lighting and no color conversion.
  const sharp = <T extends Texture>(texture: T) => {
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    texture.needsUpdate = true;
    return texture;
  };

  const [startupCanvas, startupPen] = makeCanvas(WIDTH, HEIGHT);
  const startup = sharp(new CanvasTexture(startupCanvas));
  const [tagCanvas, tagPen] = makeCanvas(1024, 128);
  const tag = sharp(new CanvasTexture(tagCanvas));
  let pictures: { texture: Texture; move?: (dt: number, mouse?: Point) => void }[] = [];

  const material = new ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    toneMapped: false,
    extensions: { derivatives: true },
    uniforms: {
      pictureA: { value: startup },
      pictureB: { value: startup },
      partA: { value: new Vector4(0, 0, 1, 1) },
      partB: { value: new Vector4(0, 0, 1, 1) },
      roll: { value: 1 },
      direction: { value: 1 },
      strength: { value: 1 },
      time: { value: 0 },
      tag: { value: tag },
      tagAt: { value: new Vector3() },
      tagWidth: { value: 0 },
    },
  });
  const u = material.uniforms;

  /* ---------- startup ---------- */

  let painted = "";

  /** The first `count` lines and a blinking cursor. Below zero the screen is off. */
  function paintStartup(count: number, now: number) {
    const shown = Math.min(count, STARTUP_LINES);
    const cursor = Math.floor(now / 300) % 2 === 1;
    const key = count < 0 ? "off" : `${shown} ${cursor}`;
    if (key === painted) return;
    painted = key;

    const pen = startupPen;
    pen.fillStyle = "#17110c";
    pen.fillRect(0, 0, WIDTH, HEIGHT);
    if (count >= 0) {
      drawIcon(pen, WIDTH - 216, 84, 132);
      pen.font = `500 40px ${fonts.mono}`;
      pen.textBaseline = "top";
      const letter = pen.measureText("0").width;
      reel.startup.slice(0, shown).forEach(([text, result], i) => {
        const y = 96 + i * 72;
        // The first line is the computer's name, and one that starts with ">" is what a visitor typed.
        pen.fillStyle = text.startsWith(">") ? "#d6a957" : i ? "#e9dcc6" : "#f1dcad";
        pen.fillText(text, 84, y);
        if (!result) return;
        pen.fillStyle = "#7d6b57";
        pen.fillText(` ${".".repeat(24 - text.length)} `, 84 + text.length * letter, y);
        pen.fillStyle = "#d6a957";
        pen.fillText(result, 84 + 26 * letter, y);
      });
      if (cursor) {
        pen.fillStyle = "#f1dcad";
        pen.fillRect(84, 96 + shown * 72, letter, 42);
      }
    }
    startup.needsUpdate = true;
  }

  /* ---------- the name tag ---------- */

  let tagged = -1;
  let letters = 0;
  let letterWidth = 26;

  function paintTag(index: number) {
    if (index === tagged) return;
    tagged = index;
    const { name, accent, number } = reel.sites[index];
    const start = `${number}  `;
    const y = TAG.height / 2 + 3;
    tagPen.fillStyle = "#17110c";
    tagPen.fillRect(0, 0, 1024, 128);
    tagPen.font = `500 ${TAG.text}px ${fonts.mono}`;
    tagPen.textBaseline = "middle";
    letterWidth = tagPen.measureText("0").width;
    letters = start.length + name.length;
    tagPen.fillStyle = accent;
    tagPen.fillText(start, TAG.padding, y);
    tagPen.fillStyle = "#f5efe4";
    tagPen.fillText(name, TAG.padding + start.length * letterWidth, y);
    tag.needsUpdate = true;
  }

  /* ---------- drawing ---------- */

  /** Points one of the shader's two pictures at a site, scrolled `y` of the way down. */
  function place(picture: "pictureA" | "pictureB", part: "partA" | "partB", index: number, y: number) {
    const texture = pictures[index]?.texture;
    u[picture].value = texture ?? startup;
    if (!texture) return void u[part].value.set(0, 0, 1, 1);
    let width = 1;
    let height = ((texture.image.width / texture.image.height) * HEIGHT) / WIDTH;
    if (height > 1) {
      width = 1 / height;
      height = 1;
    }
    u[part].value.set((1 - width) / 2, y * (1 - height), width, height);
  }

  /** Keeps a website moving. Returns what to call on every frame it's in view. */
  function animate({ beat }: Moving, texture: Texture) {
    let cost = 0;
    let waiting = 0;
    return (dt: number, mouse?: Point) => {
      waiting += dt;
      if (!dt || (cost > HEAVY && waiting < 0.028)) return;
      const began = performance.now();
      beat(Math.min(0.05, waiting), mouse);
      cost += (performance.now() - began - cost) * 0.1;
      waiting = 0;
      texture.needsUpdate = true;
    };
  }

  paintStartup(-1, 0);

  return {
    material,

    /**
     * Changes what's on: the startup lines right away, and every site's picture once it has loaded. They're
     * handed to the graphics card ahead of time, so rolling never stutters. Rejects if they can't be loaded.
     */
    async load(next: Reel, phone: boolean) {
      reel = next;
      painted = "";
      tagged = -1;
      for (const { texture } of pictures) texture.dispose();
      const own: typeof pictures = (pictures = []);
      for (const it of await next.pictures(phone)) {
        if (own !== pictures) return; // something else is on by now
        const moving = "beat" in it ? it : undefined;
        const texture = sharp(new Texture(moving?.picture ?? (it as HTMLImageElement)));
        renderer.initTexture(texture);
        own.push({ texture, move: moving && animate(moving, texture) });
        await breathe();
      }
    },

    /**
     * Gets the screen ready for the next frame. `inView` is how much of the screen's height the view
     * takes in (more than 1 from a distance), `width` and `height` the view in CSS pixels, and `dive`
     * how far the camera has moved in. A website that moves goes on by `dt` seconds, and follows the `mouse`.
     */
    update(
      screen: Screen,
      { now, dt, dive, mouse }: { now: number; dt: number; dive: number; mouse?: Point },
      { inView, width, height }: { inView: number; width: number; height: number },
    ) {
      pictures[screen.to]?.move?.(dt, mouse);
      if (screen.roll < 1 && screen.from !== screen.to) pictures[screen.from]?.move?.(dt);
      if (screen.to < 0 || (screen.from < 0 && screen.roll < 1)) paintStartup(screen.line, now);
      if (screen.to >= 0) paintTag(screen.to);

      place("pictureA", "partA", screen.from, screen.fromY);
      place("pictureB", "partB", screen.to, screen.toY);
      u.roll.value = screen.roll;
      u.direction.value = screen.direction;
      u.time.value = (now / 1000) % 64;
      u.strength.value = 1 - 0.55 * dive; // gentler up close

      // The tag keeps to the lower left corner of what's in view, at a readable size.
      const viewHeight = inView * HEIGHT;
      const cssPixel = viewHeight / height;
      const viewWidth = width * cssPixel;
      const scale = Math.min(
        (WIDTH - 80) / (TAG.padding * 2 + letters * letterWidth),
        ((13 + 6 * dive) / TAG.text) * cssPixel,
      );
      u.tagAt.value.set(
        Math.max(40, (WIDTH - viewWidth) / 2 + 26 * cssPixel),
        Math.min(HEIGHT - 40, (HEIGHT + viewHeight) / 2 - 26 * cssPixel) - TAG.height * scale,
        scale,
      );
      let typed = screen.to < 0 ? 0 : Math.min(letters, Math.floor((screen.since - TYPES) / 0.035));
      // A website that moves has more going on, so it makes room there.
      if (reel.sites[screen.to]?.moves) typed = Math.min(typed, letters - Math.floor((screen.since - LEAVES) / 0.018));
      u.tagWidth.value = typed > 0 ? TAG.padding * 2 + typed * letterWidth : 0;
    },
  };
}
