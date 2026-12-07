// Mini motor de animación por tiempo: cada cuadro se calcula con __seek(t) → grabación exacta.
const E = {
  out: x => 1 - Math.pow(1 - x, 3),
  back: x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
};
const cl = x => Math.max(0, Math.min(1, x));

window.__seek = function (t) {
  document.querySelectorAll('.sc').forEach(s => {
    const a = +s.dataset.in, b = +s.dataset.out;
    const o = cl((t - a) / 0.2) * cl((b - t) / 0.2);
    s.style.opacity = o; s.style.visibility = o > 0 ? 'visible' : 'hidden';
    const lt = t - a;
    s.querySelectorAll('[data-fx]').forEach(el => {
      const d = +(el.dataset.d || 0), dur = +(el.dataset.dur || 0.45), p = cl((lt - d) / dur);
      switch (el.dataset.fx) {
        case 'pop': el.style.transform = `scale(${E.back(p)})`; el.style.opacity = p > 0 ? 1 : 0; break;
        case 'up': el.style.transform = `translateY(${(1 - E.out(p)) * 140}px)`; el.style.opacity = p; break;
        case 'left': el.style.transform = `translateX(${(1 - E.out(p)) * -400}px)`; el.style.opacity = p; break;
        case 'right': el.style.transform = `translateX(${(1 - E.out(p)) * 400}px)`; el.style.opacity = p; break;
        case 'type': { const f = el.dataset.text; el.textContent = f.slice(0, Math.round(f.length * p)); break; }
        case 'count': el.textContent = (el.dataset.pre || '') + Math.round(+el.dataset.to * E.out(p)).toLocaleString('es-MX'); break;
        case 'bar': { const f0 = +(el.dataset.from || 0); el.style.width = (f0 + (+el.dataset.to - f0) * E.out(p)) + '%'; break; }
        case 'shake': { const k = lt > d ? Math.sin((lt - d) * 38) * 10 * Math.max(0, 1 - (lt - d) / 1.4) : 0; el.style.transform = `rotate(${k}deg)`; break; }
        case 'float': el.style.transform = `translateY(${Math.sin(lt * 3 + d) * 16}px)`; break;
        case 'spin': el.style.transform = `rotate(${lt * 360}deg)`; break;
        case 'zoom': el.style.transform = `scale(${1 + E.out(p) * 0.25})`; break;
      }
    });
  });
  const pr = document.getElementById('prog'); if (pr) pr.style.width = (t / window.DUR * 100) + '%';
};

// Vista previa en el navegador (cuando no se está grabando)
window.addEventListener('load', () => {
  if (window.__recording) return;
  const st = performance.now();
  (function f() { __seek(((performance.now() - st) / 1000) % window.DUR); requestAnimationFrame(f); })();
});
