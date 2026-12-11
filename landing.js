document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');

  // ---------- Tema (compartido con el login y el panel) ----------
  document.getElementById('theme').addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('roomdesk_theme', next); } catch (e) { }
  });

  // ---------- Calendario de ejemplo ----------
  const days = 7, start = -2; // empieza anteayer
  const date = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d; };
  const short = d => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
  const weekday = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  // [huésped, entra, sale, canal, clase] con días contados desde hoy
  const rooms = [
    ['101', 'Doble', [['Sofía Méndez', 0, 3, 'Directo Web', '']]],
    ['201', 'Triple', [['María Castillo', -2, 0, 'Booking.com', ''], ['Diego Paz', 1, 4, 'Airbnb', 'next']]],
    ['302', 'Cuádruple', [['Carlos Ramírez', -1, 2, 'Airbnb', '']]],
    ['S1', 'Suite', [['Paola Hernández', 2, 4, 'Directo Web', 'wait']]],
    ['D1', 'Dorm', [['Ana Morales', 0, 1, 'Directo Web', '']]],
  ];
  const state = { '': 'estadía confirmada', next: 'reservación confirmada', wait: 'pendiente de confirmar' };
  const gantt = document.getElementById('gantt'), stay = document.getElementById('stay');
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

  const head = el('div', 'g-row g-head');
  head.append(el('div', 'g-room', 'Habitación'));
  for (let i = 0; i < days; i++) {
    const d = date(start + i), cell = el('span', start + i === 0 ? 'today' : '');
    cell.style.gridColumn = i + 2;
    cell.append(el('small', '', start + i === 0 ? 'Hoy' : weekday[d.getDay()]), String(d.getDate()));
    head.append(cell);
  }
  gantt.append(head);

  let order = 0;
  rooms.forEach(([number, type, stays]) => {
    const row = el('div', 'g-row'), label = el('div', 'g-room', number);
    label.append(el('small', '', type));
    row.append(label);
    for (let i = 0; i < days; i++) {
      const cell = el('span', start + i === 0 ? 'today' : '');
      cell.style.gridColumn = i + 2;
      row.append(cell);
    }
    stays.forEach(([guest, from, to, channel, cls]) => {
      const bar = el('button', `g-bar ${cls}`, guest);
      bar.type = 'button';
      bar.setAttribute('aria-pressed', 'false');
      // Cada barra cubre los días con noche; la salida se lee en el detalle.
      bar.style.gridColumn = `${from - start + 2} / ${to - start + 2}`;
      bar.style.setProperty('--i', order++);
      bar.addEventListener('click', () => {
        gantt.querySelectorAll('.g-bar').forEach(b => b.setAttribute('aria-pressed', String(b === bar)));
        stay.replaceChildren(el('b', '', guest), ` en la habitación ${number}: entra el ${short(date(from))} y sale el ${short(date(to))}. Reservó por ${channel}, ${state[cls]}.`);
        cheer(heroYeti, 'hop');
      });
      row.append(bar);
    });
    gantt.append(row);
  });

  // ---------- El yeti ----------
  const template = document.getElementById('yeti-template');
  const yetis = [...document.querySelectorAll('[data-yeti]')];
  yetis.forEach(y => {
    const clip = el('span', 'y-clip');
    clip.append(template.content.cloneNode(true));
    y.prepend(clip);
  });
  const heroYeti = document.querySelector('.yeti-hero');
  const enterYeti = document.querySelector('.yeti-enter');

  const timers = new WeakMap();
  function cheer(y, move, ms = move === 'wave' ? 2500 : 1200) {
    clearTimeout(timers.get(y));
    y.classList.remove('wave', 'hop', 'duck', 'happy');
    void y.offsetWidth; // reinicia la animación si se repite
    y.classList.add(move);
    if (move !== 'duck') y.classList.add('happy');
    timers.set(y, setTimeout(() => y.classList.remove('wave', 'hop', 'duck', 'happy'), ms));
  }

  // Se esconde y vuelve a saludar al tocarlo.
  [heroYeti, enterYeti].forEach(y => y.addEventListener('click', () => {
    cheer(y, 'duck', 700);
    setTimeout(() => cheer(y, 'wave'), 520);
  }));
  setTimeout(() => cheer(heroYeti, 'wave'), 1500);

  // Saluda cuando aparece en pantalla y se alegra si vas a entrar.
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) cheer(e.target, 'wave'); }), { threshold: 0.6 }).observe(enterYeti);
  }
  const enterBtn = document.getElementById('enter-btn');
  ['pointerenter', 'focus'].forEach(ev => enterBtn.addEventListener(ev, () => cheer(enterYeti, 'hop')));

  // Sigue el puntero con la mirada.
  let frame = 0;
  window.addEventListener('pointermove', e => {
    if (frame || still.matches) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      yetis.forEach(y => {
        const box = y.getBoundingClientRect();
        const dx = e.clientX - (box.left + box.width * 0.37), dy = e.clientY - (box.top + box.height * 0.5);
        const far = Math.hypot(dx, dy) || 1, reach = Math.min(1, far / 120);
        y.style.setProperty('--ex', `${(dx / far * 5 * reach).toFixed(1)}px`);
        y.style.setProperty('--ey', `${(dy / far * 4 * reach).toFixed(1)}px`);
      });
    });
  }, { passive: true });
});
