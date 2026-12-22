import {
  LinearFilter,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector4,
  WebGLRenderTarget,
  type Camera,
  type WebGLRenderer,
} from "three";

/*
 * The soft shadow the books throw on the page behind them: their outline, drawn very small, blurred, and
 * laid under the scene a little lower and to the right.
 */

/** How many times smaller than the canvas the outline is drawn. */
const SHRINK = 8;

const vertexShader = "varying vec2 at; void main() { at = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }";

const blurShader = `
  uniform sampler2D map;
  uniform vec2 along;
  varying vec2 at;
  void main() {
    float sum = texture2D(map, at).a * 0.1486;
    sum += (texture2D(map, at + along).a + texture2D(map, at - along).a) * 0.1353;
    sum += (texture2D(map, at + along * 2.0).a + texture2D(map, at - along * 2.0).a) * 0.1066;
    sum += (texture2D(map, at + along * 3.0).a + texture2D(map, at - along * 3.0).a) * 0.0752;
    sum += (texture2D(map, at + along * 4.0).a + texture2D(map, at - along * 4.0).a) * 0.0467;
    sum += (texture2D(map, at + along * 5.0).a + texture2D(map, at - along * 5.0).a) * 0.0268;
    sum += (texture2D(map, at + along * 6.0).a + texture2D(map, at - along * 6.0).a) * 0.0351;
    gl_FragColor = vec4(0.0, 0.0, 0.0, sum);
  }`;

const layShader = `
  uniform sampler2D map;
  uniform vec2 shift;
  uniform vec4 ink;
  varying vec2 at;
  void main() {
    float dark = ink.a * texture2D(map, at - shift).a;
    gl_FragColor = vec4(ink.rgb * dark, dark);
  }`;

export function createSilhouette(renderer: WebGLRenderer) {
  const options = { minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: true };
  const outline = new WebGLRenderTarget(1, 1, options);
  const spare = new WebGLRenderTarget(1, 1, { ...options, depthBuffer: false });
  const solid = new MeshBasicMaterial({ color: 0 });

  const flat = new OrthographicCamera();
  const plane = new PlaneGeometry(2, 2);
  const blur = new ShaderMaterial({
    vertexShader,
    fragmentShader: blurShader,
    uniforms: { map: { value: null }, along: { value: new Vector2() } },
    depthTest: false,
    depthWrite: false,
  });
  const blurring = new Scene().add(new Mesh(plane, blur));

  const lay = new ShaderMaterial({
    vertexShader,
    fragmentShader: layShader,
    uniforms: {
      map: { value: outline.texture },
      shift: { value: new Vector2() },
      ink: { value: new Vector4(0.16, 0.08, 0.03, 0.3) },
    },
    depthTest: false,
    depthWrite: false,
  });
  /** Goes behind everything, so it's drawn first. */
  const shadow = new Mesh(plane, lay);
  shadow.frustumCulled = false;
  shadow.renderOrder = -1;

  return {
    /** Draws the outline of everything in the scene. `spread` is how soft and how far off it is, in pixels. */
    draw(scene: Scene, camera: Camera, width: number, height: number, spread: number) {
      const w = Math.max(1, Math.round(width / SHRINK));
      const h = Math.max(1, Math.round(height / SHRINK));
      if (outline.width !== w || outline.height !== h) {
        outline.setSize(w, h);
        spare.setSize(w, h);
      }
      const { shadowMap } = renderer;
      const { autoUpdate } = shadowMap;
      shadowMap.autoUpdate = false;
      shadow.removeFromParent();
      scene.overrideMaterial = solid;
      renderer.setRenderTarget(outline);
      renderer.clear();
      renderer.render(scene, camera);
      scene.overrideMaterial = null;

      const reach = spread / 5;
      for (const [from, to, x, y] of [
        [outline, spare, reach / width, 0],
        [spare, outline, 0, reach / height],
      ] as const) {
        blur.uniforms.map.value = from.texture;
        blur.uniforms.along.value.set(x, y);
        renderer.setRenderTarget(to);
        renderer.clear();
        renderer.render(blurring, flat);
      }
      renderer.setRenderTarget(null);
      shadowMap.autoUpdate = autoUpdate;
      lay.uniforms.shift.value.set((spread * 0.7) / width, (-spread * 1.3) / height);
      scene.add(shadow);
    },
  };
}
