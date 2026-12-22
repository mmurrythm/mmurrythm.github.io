/* Lightweight depth-map parallax. White depth values are nearer the viewer. */
function initDepthPortrait() {
  'use strict';
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.depth-portrait[data-depth-src]').forEach(stage => {
    const photo = stage.querySelector('img');
    if (!photo) return;
    const depth = new Image();
    let canvas, ctx, source, depths, output, frame = 0, ready = false;
    let x = 0, y = 0, tx = 0, ty = 0, last = 0;
    const size = 480;
    function stop() {
      if (frame) cancelAnimationFrame(frame);
      frame = 0; x = y = tx = ty = 0;
      if (canvas) canvas.hidden = true;
    }
    function draw(time) {
      if (motion.matches || !ready || document.hidden) { stop(); return; }
      if (time - last >= 32) {
        last = time;
        x += (tx - x) * .14; y += (ty - y) * .14;
        const w = size, h = size, scale = 1.035, offset = (1 - 1 / scale) * w / 2;
        const dx = x * 6, dy = y * 6;
        const dst = output.data, src = source.data;
        for (let py = 0; py < h; py++) {
          for (let px = 0; px < w; px++) {
            const i = py * w + px, d = depths[i];
            const sx = Math.max(0, Math.min(w - 1, Math.round(px / scale + offset - dx * d)));
            const sy = Math.max(0, Math.min(h - 1, Math.round(py / scale + offset - dy * d)));
            const a = (sy * w + sx) * 4, b = i * 4;
            dst[b] = src[a]; dst[b+1] = src[a+1]; dst[b+2] = src[a+2]; dst[b+3] = src[a+3];
          }
        }
        ctx.putImageData(output, 0, 0);
        canvas.hidden = false;
      }
      frame = requestAnimationFrame(draw);
    }
    function start() {
      if (!ready || motion.matches || document.hidden || frame) return;
      last = 0; frame = requestAnimationFrame(draw);
    }
    function point(e) {
      if (motion.matches || e.pointerType === 'touch') return;
      const r = stage.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width * 2 - 1));
      ty = Math.max(-1, Math.min(1, (e.clientY - r.top) / r.height * 2 - 1));
    }
    stage.addEventListener('pointermove', point, {passive:true});
    stage.addEventListener('pointerleave', () => { tx = ty = 0; });
    document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
    motion.addEventListener('change', () => motion.matches ? stop() : start());
    function prepare() {
      if (!photo.complete || !photo.naturalWidth || !depth.complete || !depth.naturalWidth || ready) return;
      try {
        const buffer = document.createElement('canvas'); buffer.width = buffer.height = size;
        const b = buffer.getContext('2d', {willReadFrequently:true});
        b.drawImage(photo, 0, 0, size, size); source = b.getImageData(0, 0, size, size);
        b.clearRect(0, 0, size, size); b.drawImage(depth, 0, 0, size, size);
        const pixels = b.getImageData(0, 0, size, size).data;
        depths = new Float32Array(size * size);
        for (let i = 0; i < depths.length; i++) depths[i] = (pixels[i*4] * .2126 + pixels[i*4+1] * .7152 + pixels[i*4+2] * .0722) / 255;
        canvas = document.createElement('canvas'); canvas.width = canvas.height = size;
        canvas.setAttribute('aria-hidden','true'); canvas.hidden = true;
        ctx = canvas.getContext('2d'); output = ctx.createImageData(size, size);
        stage.appendChild(canvas); ready = true; start();
      } catch (_) { stop(); } // Keep the original portrait if canvas or the map is unavailable.
    }
    photo.addEventListener('load', prepare, {once:true});
    depth.addEventListener('load', prepare, {once:true});
    depth.src = stage.dataset.depthSrc; prepare();
  });
}
initDepthPortrait();
document.addEventListener('portfolio:pagechange',initDepthPortrait);
