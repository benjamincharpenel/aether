import { DataUtils, HalfFloatType, Mesh, OrthographicCamera, Scene, WebGLRenderTarget, type Material, type WebGLRenderer } from 'three';
import { createFullscreenGeometry } from '@/core/gpu/FullscreenPass';

const [WIDTH, HEIGHT] = [64, 36];

/** Mean luminance of a fullscreen material, from a picture of a few thousand pixels. */
export class LightMeter {
  private readonly target = new WebGLRenderTarget(WIDTH, HEIGHT, { type: HalfFloatType, depthBuffer: false });
  private readonly geometry = createFullscreenGeometry();
  private readonly scene = new Scene();
  private readonly camera = new OrthographicCamera();
  private readonly raw = new Uint16Array(WIDTH * HEIGHT * 4);
  private busy = false;
  private gone = false;

  constructor(private readonly material: Material) {
    const mesh = new Mesh(this.geometry, material);
    mesh.frustumCulled = false;
    this.scene.add(mesh);
  }

  private draw(gl: WebGLRenderer): void {
    const before = gl.getRenderTarget();
    gl.setRenderTarget(this.target);
    gl.render(this.scene, this.camera);
    gl.setRenderTarget(before);
  }

  /** Gives the mean a few frames later, without holding the picture back. */
  read(gl: WebGLRenderer, found: (mean: number) => void): void {
    if (this.busy) return;
    this.busy = true;
    this.draw(gl);
    void gl
      .readRenderTargetPixelsAsync(this.target, 0, 0, WIDTH, HEIGHT, this.raw)
      .then(() => !this.gone && found(this.mean()))
      .catch((error: unknown) => console.warn('[aether] light not measured', error))
      .finally(() => (this.busy = false));
  }

  /** At once, for a picture that is drawn alone. */
  readNow(gl: WebGLRenderer): number {
    this.draw(gl);
    gl.readRenderTargetPixels(this.target, 0, 0, WIDTH, HEIGHT, this.raw);
    return this.mean();
  }

  /**
   * Has the card compile the material, in the background when it can. False when it refuses. The program is asked
   * itself: three.js would find out while drawing, with a picture already lost.
   */
  async accepted(gl: WebGLRenderer): Promise<boolean> {
    if (gl.extensions.has('KHR_parallel_shader_compile')) await gl.compileAsync(this.scene, this.camera);
    else gl.compile(this.scene, this.camera);
    if (this.gone) return false;
    const context = gl.getContext();
    const { currentProgram } = gl.properties.get(this.material) as { currentProgram?: { program: WebGLProgram } };
    if (!currentProgram) return false;
    if (context.getProgramParameter(currentProgram.program, context.LINK_STATUS)) return true;
    console.warn('[aether] the engine in preparation is refused by this graphics card', context.getProgramInfoLog(currentProgram.program) ?? '');
    return false;
  }

  dispose(): void {
    this.gone = true;
    this.target.dispose();
    this.geometry.dispose();
  }

  private mean(): number {
    let sum = 0;
    for (let i = 0; i < this.raw.length; i += 4) {
      const [r = 0, g = 0, b = 0] = this.raw.subarray(i, i + 3);
      sum += 0.2126 * DataUtils.fromHalfFloat(r) + 0.7152 * DataUtils.fromHalfFloat(g) + 0.0722 * DataUtils.fromHalfFloat(b);
    }
    return sum / (WIDTH * HEIGHT);
  }
}
