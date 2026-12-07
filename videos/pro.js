// Motor de animación "pro": todo se calcula con __seek(t) para grabar cuadro por cuadro.
const ease = {
  expo: x => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x)),
  inout: x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
};
const clamp = x => Math.max(0, Math.min(1, x));
const FADE = 0.35;

window.__seek = function (t) {
  document.querySelectorAll('.sc').forEach(s => {
    const a = +s.dataset.in, b = +s.dataset.out;
    const o = clamp((t - a) / FADE) * clamp((b - t) / FADE);
    s.style.opacity = o;
    s.style.visibility = o > 0 ? 'visible' : 'hidden';
    const lt = t - a;
    // leve movimiento de cámara en toda la escena
    if (s.dataset.drift !== undefined) s.style.transform = `scale(${1 + 0.035 * clamp(lt / (b - a))})`;
    s.querySelectorAll('[data-fx]').forEach(el => {
      const d = +(el.dataset.d || 0), dur = +(el.dataset.dur || 0.7);
      const p = clamp((lt - d) / dur), e = ease.expo(p), io = ease.inout(p);
      switch (el.dataset.fx) {
        case 'rise': el.style.transform = `translateY(${(1 - e) * 70}px)`; el.style.opacity = e; break;
        case 'fade': el.style.opacity = io; break;
        case 'scale': el.style.transform = `scale(${0.9 + 0.1 * e})`; el.style.opacity = e; break;
        case 'mask': el.style.transform = `translateY(${(1 - e) * 105}%)`; break; // dentro de .ln (overflow hidden)
        case 'wipe': el.style.clipPath = `inset(0 ${(1 - io) * 100}% 0 0)`; break;
        case 'slide': { const x = +(el.dataset.x || 120); el.style.transform = `translateX(${(1 - e) * x}px)`; el.style.opacity = e; break; }
        case 'count': {
          const v = +el.dataset.to * io, dec = +(el.dataset.dec || 0);
          el.textContent = (el.dataset.pre || '') + v.toLocaleString('es-MX', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + (el.dataset.suf || '');
          break;
        }
        case 'grow': { const f = +(el.dataset.from || 0), to = +el.dataset.to; el.style[el.dataset.prop || 'width'] = (f + (to - f) * io) + '%'; break; }
        case 'type': { const f = el.dataset.text; el.textContent = f.slice(0, Math.round(f.length * p)); break; }
        case 'scroll': el.style.transform = `translateY(${-(+el.dataset.to) * io}px)`; break;
        case 'cursor': { // mueve un cursor de (x0,y0) a (x1,y1) y hace "clic" al final
          const [x0, y0, x1, y1] = el.dataset.path.split(',').map(Number);
          el.style.transform = `translate(${x0 + (x1 - x0) * io}px, ${y0 + (y1 - y0) * io}px) scale(${p >= 1 && lt - d - dur < 0.18 ? 0.85 : 1})`;
          el.style.opacity = clamp((lt - d + 0.3) / 0.3);
          break;
        }
      }
    });
  });
  const pr = document.getElementById('prog');
  if (pr) pr.style.transform = `scaleX(${t / window.DUR})`;
};

window.addEventListener('load', () => {
  if (window.__recording) return;
  const st = performance.now();
  (function f() { __seek(((performance.now() - st) / 1000) % window.DUR); requestAnimationFrame(f); })();
});
