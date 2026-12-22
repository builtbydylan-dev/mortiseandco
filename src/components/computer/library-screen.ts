import { loadPicture, makeCanvas, roundedRect, type Fonts } from "@/lib/canvas";
import { clamp } from "@/lib/ease";
import type { Site } from "./sites";

/*
 * The library's screen: our sites as strips in an endless loop. They are drawn on an ordinary canvas,
 * which a shader then shows as a big curved monitor. Without WebGL the canvas is shown as it is.
 */

/** How much the glass bends the picture. */
const CURVE = 0.06;

const VERTEX = `
attribute vec2 corner;
varying vec2 at;
void main() {
  at = corner * .5 + .5;
  gl_Position = vec4(corner, 0., 1.);
}`;

const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D list;
uniform vec2 size;
uniform float time, noise;           // noise: 0 at rest, up to 1 when the list flies past
varying vec2 at;

float random(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void main() {
  vec2 q = at * 2. - 1.;
  q *= 1. + dot(q, q) * ${CURVE};
  vec2 p = q * .5 + .5;
  if (p.x < 0. || p.x > 1. || p.y < 0. || p.y > 1.) {
    gl_FragColor = vec4(0., 0., 0., 1.);
    return;
  }
  float line = floor(p.y * size.y / 4.);
  p.x += (random(vec2(line, floor(time * 24.))) - .5) * .04 * noise * noise + sin(p.y * 38. + time * 11.) * .005 * noise;
  // Colors come apart toward the edges: about a pixel at rest, so small type stays readable.
  vec2 apart = vec2((min(.0016, 1.1 / size.x) + .009 * noise) * (.35 + length(q)), 0.);
  vec3 color = vec3(texture2D(list, p + apart).r, texture2D(list, p).g, texture2D(list, p - apart).b);

  // Scan lines, and the red, green and blue stripes of an old tube.
  color *= .8 + .2 * sin(gl_FragCoord.y * 2.0944);
  float stripe = mod(gl_FragCoord.x, 3.);
  color *= vec3(stripe < 1. ? 1. : .82, stripe >= 1. && stripe < 2. ? 1. : .82, stripe >= 2. ? 1. : .82) * 1.32;

  // A slow band of light, some grain, dark corners and a reflection.
  float band = fract(p.y * .55 - time * .08);
  color += vec3(.06, .045, .03) * smoothstep(0., .08, band) * (1. - smoothstep(.08, .2, band));
  color += (random(p * size + fract(time)) - .5) * (.05 + .4 * noise);
  vec2 middle = p - .5;
  color *= 1. - dot(middle, middle) * .8;
  color *= smoothstep(1., .96, max(abs(q.x), abs(q.y)));
  color += vec3(.08, .065, .045) * (1. - smoothstep(0., .5, length(q - vec2(-.5, .55))));
  gl_FragColor = vec4(color, 1.);
}`;

/** Sets a canvas up to show the list through the shader. Returns undefined where that isn't possible. */
function curvedGlass(canvas: HTMLCanvasElement, list: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { antialias: false });
  if (!gl) return;
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);

  // One triangle, big enough to cover the canvas.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "corner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const [size, time, noise] = ["size", "time", "noise"].map((name) => gl.getUniformLocation(program, name));
  return {
    draw(seconds: number, amount: number) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, list);
      gl.uniform2f(size, canvas.width, canvas.height);
      gl.uniform1f(time, seconds);
      gl.uniform1f(noise, amount);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    release: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}

export type LibraryScreen = ReturnType<typeof createLibraryScreen>;

/** The button on every site, in the same words as elsewhere on our pages. */
const VISIT = "Visit the site";

export function createLibraryScreen({
  frame,
  sites,
  fonts,
  start,
  still,
  onCurrent,
  onAim,
}: {
  /** The element to fill. */
  frame: HTMLElement;
  sites: Site[];
  fonts: Fonts;
  /** The site to start at. */
  start: number;
  /** For visitors who prefer less motion: no noise, no moving light. */
  still: boolean;
  /** Another site is at the top of the screen, or on its way there. */
  onCurrent: (index: number) => void;
  /** The site under the mouse or the finger. */
  onAim: (index: number) => void;
}) {
  const [list, pen] = makeCanvas(1, 1);
  let canvas = document.createElement("canvas");
  let glass = curvedGlass(canvas, list);
  // A canvas that has been used for WebGL can't be drawn on any other way, so start over with a new one.
  const goFlat = () => {
    glass = undefined;
    canvas = document.createElement("canvas");
    frame.replaceChildren(canvas);
    resize();
  };

  const pictures: HTMLImageElement[] = [];
  sites.forEach((site, i) => {
    loadPicture(site.thumb).then(
      (picture) => (pictures[i] = picture),
      () => {}, // its color stands in
    );
  });

  let width = 1;
  let height = 1;
  /** How tall each strip is, how far down the list we are, and how fast it's moving, in pixels. */
  let strip = 200;
  let offset = 0;
  let speed = 0;
  /** The strip it's on its way to, after an arrow key. */
  let goal: number | undefined;
  let noise = still ? 0 : 1;
  /** A drag: where it began, where it is now, and how far away it has been. */
  let hand: { from: { x: number; y: number }; y: number; speed: number; far: number } | undefined;
  /** What the mouse or the finger is on, in pixels from the top of the list as drawn. */
  let aim: number | undefined;
  /** The keyboard is on the site at the top. */
  let keys = false;
  let current = -1;
  let aimed = -1;
  let request = 0;
  const opened = performance.now();
  let last = opened;

  const stripAt = (y: number) => Math.floor((offset + y) / strip);
  const siteOf = (i: number) => ((i % sites.length) + sites.length) % sites.length;
  const topStrip = () => goal ?? Math.round(offset / strip);

  /** Tells the page which site is at the top. */
  function report() {
    const index = siteOf(topStrip());
    if (index !== current) onCurrent((current = index));
  }

  function drawStrip(index: number, y: number, lit: boolean) {
    const site = sites[index];
    const narrow = width < 640;
    const pad = Math.max(16, width * 0.05);
    pen.fillStyle = lit ? "#33261b" : index % 2 ? "#130e0b" : "#1a1410";
    pen.fillRect(0, y, width, strip);
    pen.fillStyle = "#2e241c";
    pen.fillRect(0, y, width, 1);

    // The screenshot, on the right.
    const w = narrow ? width * 0.4 : Math.min(strip * 1.152, width * 0.42);
    const h = w / 1.6;
    const left = width - pad - w;
    const top = narrow ? y + strip * 0.12 : y + (strip - h) / 2;
    const picture = pictures[index];
    pen.save();
    roundedRect(pen, left, top, w, h, 8);
    pen.clip();
    if (picture) {
      pen.drawImage(picture, left, top, w, (w * picture.height) / picture.width);
    } else {
      pen.fillStyle = site.accent;
      pen.fillRect(left, top, w, h);
    }
    pen.restore();
    if (lit) {
      pen.strokeStyle = site.accent;
      pen.lineWidth = 3;
      roundedRect(pen, left, top, w, h, 8);
      pen.stroke();
    }

    // What a click does: a button, which lights up with the strip. It goes beside the screenshot, or
    // under the number where the name needs that room.
    const type = Math.max(12.5, Math.min(16, strip * 0.055));
    pen.font = `500 ${type}px ${fonts.mono}`;
    const buttonWidth = pen.measureText(VISIT).width + type * 3.3;
    const buttonHeight = type * 2.3;
    const roomy = left - pad > strip * 2.1 + buttonWidth;
    const buttonLeft = roomy ? left - pad * 0.6 - buttonWidth : pad;
    const buttonTop = roomy ? top + h - buttonHeight : y + strip * 0.35;
    pen.lineWidth = 1.5;
    pen.strokeStyle = pen.fillStyle = site.accent;
    roundedRect(pen, buttonLeft, buttonTop, buttonWidth, buttonHeight, 4);
    if (lit) pen.fill();
    pen.stroke();
    pen.strokeStyle = pen.fillStyle = lit ? "#130e0b" : site.accent;
    pen.textBaseline = "middle";
    pen.fillText(VISIT, buttonLeft + type, buttonTop + buttonHeight / 2 + 1);
    const [arrowLeft, arrowTop] = [buttonLeft + buttonWidth - type * 1.75, buttonTop + buttonHeight / 2 - type * 0.36];
    pen.beginPath();
    pen.moveTo(arrowLeft, arrowTop + type * 0.72);
    pen.lineTo(arrowLeft + type * 0.72, arrowTop);
    pen.moveTo(arrowLeft + type * 0.1, arrowTop);
    pen.lineTo(arrowLeft + type * 0.72, arrowTop);
    pen.lineTo(arrowLeft + type * 0.72, arrowTop + type * 0.62);
    pen.stroke();

    // Number, name (made smaller if it's too long), then what kind of business and the year.
    const room = narrow ? width - pad * 2 : left - pad * 2;
    pen.textBaseline = "top";
    pen.fillStyle = site.accent;
    pen.font = `italic 400 ${Math.round(strip * 0.19)}px ${fonts.serif}`;
    pen.fillText(String(index + 1).padStart(2, "0"), pad, y + strip * 0.1);
    pen.textBaseline = "alphabetic";
    pen.fillStyle = "#f5efe4";
    const name = (size: number) => (pen.font = `400 ${size}px ${fonts.serif}`);
    name(strip * 0.2);
    name(strip * 0.2 * Math.min(1, room / pen.measureText(site.name).width));
    pen.fillText(site.name, pad, y + strip * 0.74);
    pen.fillStyle = "#c4b39c";
    pen.font = `500 ${Math.max(12, strip * 0.06)}px ${fonts.mono}`;
    pen.fillText(`${site.kind}  ·  ${site.year}`, pad, y + strip * 0.89, room);
  }

  function draw(now: number) {
    request = requestAnimationFrame(draw);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    if (!hand) {
      if (goal !== undefined) speed = (goal * strip - offset) * 0.1; // just enough to end up there
      offset += speed * dt * 60;
      speed *= 0.9 ** (dt * 60);
      if (Math.abs(speed) < 0.4) {
        // Nearly still: settle on the closest site.
        goal = undefined;
        speed = 0;
        offset += (Math.round(offset / strip) * strip - offset) * Math.min(1, dt * 6);
      }
    }
    const wanted = still ? 0 : clamp(Math.abs(hand ? hand.speed : speed) / (strip * 0.12));
    noise += (wanted - noise) * Math.min(1, dt * 6);

    pen.fillStyle = "#0c0907";
    pen.fillRect(0, 0, width, height);
    const lit = aim !== undefined ? stripAt(aim) : keys ? topStrip() : undefined;
    for (let i = stripAt(0); i * strip - offset < height; i++) drawStrip(siteOf(i), i * strip - offset, i === lit);
    report();
    // The list may have moved under a mouse that didn't.
    if (aim !== undefined && siteOf(stripAt(aim)) !== aimed) onAim((aimed = siteOf(stripAt(aim))));

    if (glass) return glass.draw(still ? 0 : (now - opened) / 1000, noise);
    const flat = canvas.getContext("2d");
    flat?.drawImage(list, 0, 0, canvas.width, canvas.height);
  }

  function resize() {
    width = Math.max(1, frame.clientWidth);
    height = Math.max(1, frame.clientHeight);
    list.width = width;
    list.height = height;
    const sharpness = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * sharpness);
    canvas.height = Math.round(height * sharpness);
    const before = offset / strip;
    strip = Math.round(Math.max(height * 0.3, 190));
    offset = before * strip;
  }

  if (!glass) goFlat();
  else {
    frame.replaceChildren(canvas);
    canvas.addEventListener("webglcontextlost", goFlat);
  }
  resize();
  offset = start * strip;
  const size = new ResizeObserver(resize);
  size.observe(frame);
  request = requestAnimationFrame(draw);

  return {
    /** Scrolls the list by a number of pixels, as with a mouse wheel. */
    scroll(pixels: number) {
      goal = undefined;
      speed += pixels * 0.1;
    },

    /** Moves on by one site (or back, with -1). */
    step(by: number) {
      goal = topStrip() + by;
      aim = undefined;
      report();
    },

    /** Goes to a site, the short way round. */
    show(index: number) {
      const by = siteOf(index - topStrip());
      if (by) this.step(by > sites.length / 2 ? by - sites.length : by);
    },

    /** Whether the keyboard is on the site at the top, which lights it up. */
    keyboard(on: boolean) {
      keys = on;
    },

    /** The mouse or the finger is here (in the window). While it holds on to the list, that drags it along. */
    point(x: number, y: number) {
      const box = frame.getBoundingClientRect();
      const across = ((x - box.left) / box.width) * 2 - 1;
      const down = ((y - box.top) / box.height) * 2 - 1;
      const bend = glass ? 1 + (across ** 2 + down ** 2) * CURVE : 1;
      aim = clamp((down * bend + 1) / 2) * (height - 1);
      if (hand) {
        hand.speed = hand.y - y;
        hand.y = y;
        hand.far = Math.max(hand.far, Math.hypot(x - hand.from.x, y - hand.from.y));
        offset += hand.speed;
      }
      onAim((aimed = siteOf(stripAt(aim))));
    },
    /** It has left the screen. */
    leave() {
      aim = undefined;
    },

    /** Holds on to the list. Let go of while moving, it keeps going. */
    grab(x: number, y: number) {
      goal = undefined;
      speed = 0;
      hand = { from: { x, y }, y, speed: 0, far: 0 };
    },
    /** Lets go. Returns whether it was a drag, rather than a click. */
    drop() {
      const dragged = !!hand && hand.far > 8;
      if (hand && dragged) speed = hand.speed;
      hand = undefined;
      return dragged;
    },

    close() {
      cancelAnimationFrame(request);
      size.disconnect();
      canvas.removeEventListener("webglcontextlost", goFlat);
      glass?.release();
      frame.replaceChildren();
    },
  };
}
