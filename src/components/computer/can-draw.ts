/**
 * Whether this browser can draw the computer (quickly), and the visitor isn't saving data.
 * hero.tsx also puts this function in the page's HTML as it is, so it can't use anything from outside.
 */
export function canDraw() {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  if (connection?.saveData) return false;
  try {
    const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    if (!gl) return false;
    // The name of the graphics card. Chrome and Safari only tell through an extension.
    let card = String(gl.getParameter(gl.RENDERER));
    const info = card === "WebKit WebGL" ? gl.getExtension("WEBGL_debug_renderer_info") : null;
    if (info) card = String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    // These draw without a graphics card, which is too slow for this.
    return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(card);
  } catch {
    return false;
  }
}
