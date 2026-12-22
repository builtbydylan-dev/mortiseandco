import { breathe } from "./canvas";

/*
 * The few WebGL chores the rooms (About page) and the lift (404 page) need. Both are mostly flat sides with one
 * kind of surface, so they do without a 3D library.
 */

export type GL = WebGL2RenderingContext;

export type Program = {
  use: () => void;
  /** Where a uniform is. Setting one that the shaders don't use does nothing. */
  at: (name: string) => WebGLUniformLocation | null;
};

/** Builds a program, letting the page carry on meanwhile where the browser can do that. */
export async function createProgram(
  gl: GL,
  { vertex, fragment, attributes = [] }: { vertex: string; fragment: string; attributes?: string[] },
): Promise<Program> {
  const program = gl.createProgram() as WebGLProgram;
  const shaders = ([gl.VERTEX_SHADER, gl.FRAGMENT_SHADER] as const).map((type, i) => {
    const shader = gl.createShader(type) as WebGLShader;
    gl.shaderSource(shader, `#version 300 es\nprecision highp float;\nprecision highp int;\n${i ? fragment : vertex}`);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    return shader;
  });
  attributes.forEach((name, i) => gl.bindAttribLocation(program, i, name));
  gl.linkProgram(program);
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  while (parallel && !gl.isContextLost() && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) {
    await breathe();
  }
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(
      [gl.getProgramInfoLog(program), ...shaders.map((shader) => gl.getShaderInfoLog(shader))].join("\n"),
    );
  }
  const places = new Map<string, WebGLUniformLocation | null>();
  return {
    use: () => gl.useProgram(program),
    at(name) {
      if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name));
      return places.get(name) ?? null;
    },
  };
}

/** Numbers for the vertices, `sizes` of them for each attribute. */
export function createShape(gl: GL, sizes: number[], numbers: number[]) {
  const total = sizes.reduce((a, b) => a + b);
  const shape = gl.createVertexArray();
  gl.bindVertexArray(shape);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(numbers), gl.STATIC_DRAW);
  let offset = 0;
  sizes.forEach((size, i) => {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, size, gl.FLOAT, false, total * 4, offset * 4);
    offset += size;
  });
  gl.bindVertexArray(null);
  return { shape, count: numbers.length / total };
}

/** A texture from a picture, or an empty one of a size to draw on. */
export function createTexture(
  gl: GL,
  picture: TexImageSource | { width: number; height: number },
  {
    repeat = false,
    small = false,
  }: { repeat?: boolean; /** Whether it's also drawn much smaller. */ small?: boolean } = {},
) {
  const texture = gl.createTexture() as WebGLTexture;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, small ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  if (picture instanceof Element || picture instanceof ImageBitmap) {
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, picture as TexImageSource);
    if (small) gl.generateMipmap(gl.TEXTURE_2D);
  } else {
    const { width, height } = picture as { width: number; height: number };
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  }
  return texture;
}

const EVERYWHERE = `void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  gl_Position = vec4(corner * 4.0 - 1.0, 0, 1);
}`;

/** Fills a texture of `size` × `size` with what a fragment shader draws. */
export async function paintTexture(
  gl: GL,
  size: number,
  fragment: string,
  { from, repeat = false }: { from?: WebGLTexture; repeat?: boolean } = {},
) {
  const program = await createProgram(gl, { vertex: EVERYWHERE, fragment });
  const texture = createTexture(gl, { width: size, height: size }, { repeat, small: true });
  const target = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, target);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  gl.viewport(0, 0, size, size);
  program.use();
  gl.activeTexture(gl.TEXTURE0);
  if (from) gl.bindTexture(gl.TEXTURE_2D, from);
  gl.uniform1i(program.at("uFrom"), 0);
  gl.uniform1f(program.at("uSize"), size);
  gl.bindVertexArray(null);
  gl.disable(gl.DEPTH_TEST);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.deleteFramebuffer(target);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.generateMipmap(gl.TEXTURE_2D);
  return texture;
}
