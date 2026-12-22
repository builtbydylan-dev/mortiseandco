import { loadPicture, makeCanvas, roundedRect, type Fonts } from "./draw";
import { clamp } from "./ease";
import type { Site } from "./sites";

/*
 * The library's screen: our sites as strips in an endless loop. They are drawn on an ordinary canvas,
 * which a shader then shows as a big curved monitor. Without WebGL the canvas is shown as it is.
 */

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
  q *= 1. + dot(q, q) * .06;         // the curve of the glass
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

export function createLibraryScreen({
  frame,
  sites,
  fonts,
  start,
  still,
  onCurrent,
}: {
  /** The element to fill. */
  frame: HTMLElement;
  sites: Site[];
  fonts: Fonts;
  /** The site to start at. */
  start: number;
  /** For visitors who prefer less motion: no noise, no moving light. */
  still: boolean;
  /** The site at the top of the screen has changed. */
  onCurrent: (index: number) => void;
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
  let noise = still ? 0 : 1;
  let hand: { y: number; speed: number; moved: number } | undefined;
  let current = -1;
  let request = 0;
  const opened = performance.now();
  let last = opened;

  const siteAt = (y: number) => {
    const i = Math.floor((offset + y) / strip) % sites.length;
    return i < 0 ? i + sites.length : i;
  };

  function drawStrip(index: number, y: number) {
    const site = sites[index];
    const narrow = width < 640;
    const pad = Math.max(16, width * 0.05);
    pen.fillStyle = index % 2 ? "#130e0b" : "#1a1410";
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
      offset += speed * dt * 60;
      speed *= 0.9 ** (dt * 60);
      if (Math.abs(speed) < 0.4) {
        // Nearly still: settle on the closest site.
        speed = 0;
        offset += (Math.round(offset / strip) * strip - offset) * Math.min(1, dt * 6);
      }
    }
    const wanted = still ? 0 : clamp(Math.abs(hand ? hand.speed : speed) / (strip * 0.12));
    noise += (wanted - noise) * Math.min(1, dt * 6);

    pen.fillStyle = "#0c0907";
    pen.fillRect(0, 0, width, height);
    const first = Math.floor(offset / strip);
    for (let i = first; i * strip - offset < height; i++) drawStrip(siteAt(i * strip - offset + 1), i * strip - offset);

    const top = siteAt(strip / 2);
    if (top !== current) {
      current = top;
      onCurrent(current);
    }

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
      speed += pixels * 0.1;
    },

    /** Moves on by one site (or back, with -1). */
    step(by: number) {
      speed += by * strip * 0.087;
    },

    /** Dragging: the list follows the finger, and keeps going when it lets go. */
    grab(y: number) {
      hand = { y, speed: 0, moved: 0 };
      speed = 0;
    },
    drag(y: number) {
      if (!hand) return;
      hand.speed = hand.y - y;
      hand.moved += Math.abs(hand.speed);
      hand.y = y;
      offset += hand.speed;
    },
    /** Returns the site under the finger if this was a tap rather than a drag. */
    drop() {
      if (!hand) return;
      const { y, moved } = hand;
      speed = moved < 6 ? 0 : hand.speed;
      hand = undefined;
      return moved < 6 ? siteAt(y - frame.getBoundingClientRect().top) : undefined;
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
