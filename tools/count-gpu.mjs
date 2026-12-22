/**
 * To be injected before the page runs: counts the graphics resources alive (`window.gpu.live`) and
 * those ever made (`window.gpu.made`). Used by the end-to-end tests and by the measuring tool.
 */
export function countGpu() {
  const kinds = ['Texture', 'Program', 'Buffer', 'Framebuffer', 'Renderbuffer', 'VertexArray'];
  const zero = () => Object.fromEntries(kinds.map((k) => [k, 0]));
  window.gpu = { live: zero(), made: zero() };
  for (const kind of kinds) {
    const { [`create${kind}`]: create, [`delete${kind}`]: remove } = WebGL2RenderingContext.prototype;
    WebGL2RenderingContext.prototype[`create${kind}`] = function () {
      window.gpu.live[kind]++;
      window.gpu.made[kind]++;
      return create.call(this);
    };
    WebGL2RenderingContext.prototype[`delete${kind}`] = function (object) {
      if (object) window.gpu.live[kind]--;
      return remove.call(this, object);
    };
  }
}
