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
        wave(desk);
      });
      row.append(bar);
    });
    gantt.append(row);
  });

  // ---------- El yeti de las ilustraciones ----------
  // Medidas en % de cada imagen: qué parte es brazo, dónde gira y dónde están los ojos.
  const RIGS = {
    enter: {
      body: 'polygon(0 0, 100% 0, 100% 30%, 67% 33%, 67% 50%, 75% 74%, 100% 74%, 100% 100%, 0 100%, 0 74%, 22% 74%, 30% 50%, 30.5% 33%, 0 30%)',
      arms: [['arm-l', 'polygon(0 30%, 34% 32%, 34% 50%, 23% 74%, 0 74%)'], ['arm-r', 'polygon(100% 30%, 63.5% 33%, 63.5% 50%, 74% 74%, 100% 74%)']],
      eyes: [[44.91, 23.05], [53.96, 23.37]], eye: 5.2, lids: true, door: true,
    },
  };
  const pics = [...document.querySelectorAll('[data-rig]')];
  const desk = document.querySelector('.desk');
  pics.forEach(y => {
    const rig = RIGS[y.dataset.rig], img = y.querySelector('img');
    const tilt = el('span', 'yp-tilt'), sway = el('span', 'yp-sway');
    img.classList.add('yp-body');
    img.style.clipPath = rig.body;
    rig.arms.forEach(([cls, clip]) => {
      const arm = img.cloneNode();
      arm.className = `yp-arm ${cls}`;
      arm.style.clipPath = clip;
      sway.append(arm);
    });
    sway.append(img);
    rig.eyes.forEach(([x, yy]) => {
      // Con "lids" se conservan los ojos del dibujo y solo se cierran al parpadear.
      const eye = el('span', rig.lids ? 'yp-lid' : 'yp-eye');
      eye.style.cssText = `left:${x}%;top:${yy}%;--s:${rig.eye}%`;
      sway.append(eye);
    });
    tilt.append(sway);
    if (rig.door) {
      // Puerta con canto, sombra y picaporte que gira; la luz de adentro cae al piso.
      const leaf = el('span', 'door-leaf'), knob = el('span', 'door-knob');
      knob.append(el('span', 'door-handle'));
      leaf.append(el('span', 'door-edge'), el('span', 'door-shade'), knob);
      const frame = el('span', 'doorway');
      frame.append(el('span', 'hinge'), el('span', 'hinge'));
      y.append(el('span', 'door-light'), frame, tilt, leaf);
    } else y.append(tilt);
  });
  const enterPic = document.querySelector('.yeti-enter');

  const later = (fn, ms) => setTimeout(fn, ms);
  const once = (y, cls, ms) => { y.classList.remove(cls); void y.offsetWidth; y.classList.add(cls); clearTimeout(y['t_' + cls]); y['t_' + cls] = later(() => y.classList.remove(cls), ms); };
  const wave = y => { if (!still.matches) { once(y, 'waving', 2900); once(y, 'happy', 2900); } };
  const hop = y => { if (!still.matches) { once(y, 'hop', 1300); once(y, 'happy', 1500); } };

  // Parpadeo a ritmo irregular, como una persona.
  [...pics, desk].forEach(y => {
    const blink = () => { once(y, 'blink', 140); if (Math.random() < .25) later(() => once(y, 'blink', 140), 260); later(blink, 2200 + Math.random() * 3800); };
    if (!still.matches) later(blink, 900 + Math.random() * 1500);
  });

  enterPic.addEventListener('click', () => { hop(enterPic); once(enterPic, 'welcome', 1300); });

  // La puerta se abre cuando la sección aparece y se vuelve a cerrar al salir de la pantalla.
  if (still.matches || !('IntersectionObserver' in window)) enterPic.classList.add('opened');
  else new IntersectionObserver(([e]) => {
    if (e.intersectionRatio > .45) enterPic.classList.add('opened');
    else if (!e.isIntersecting) enterPic.classList.remove('opened');
  }, { threshold: [0, .45] }).observe(enterPic);
  desk.addEventListener('click', () => wave(desk));
  later(() => wave(desk), 1200);
  setInterval(() => { if (!document.hidden && desk.getBoundingClientRect().bottom > 0) wave(desk); }, 7000);

  // ---------- El yeti que sostiene el reporte ----------
  const template = document.getElementById('yeti-template');
  const yetis = [...document.querySelectorAll('[data-yeti]')];
  yetis.forEach(y => {
    const clip = el('span', 'y-clip');
    clip.append(template.content.cloneNode(true));
    y.prepend(clip);
  });

  const timers = new WeakMap();
  function cheer(y, move, ms = move === 'wave' ? 2500 : 1200) {
    clearTimeout(timers.get(y));
    y.classList.remove('wave', 'hop', 'duck', 'happy');
    void y.offsetWidth; // reinicia la animación si se repite
    y.classList.add(move);
    if (move !== 'duck') y.classList.add('happy');
    timers.set(y, setTimeout(() => y.classList.remove('wave', 'hop', 'duck', 'happy'), ms));
  }

  // Asoma la mano cuando llegás a los reportes.
  const sheetYeti = document.querySelector('.yeti-sheet');

  // Saluda cuando aparece en pantalla y se alegra si vas a entrar.
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) cheer(e.target, 'wave'); }), { threshold: 0.6 }).observe(sheetYeti);
  }
  const enterBtn = document.getElementById('enter-btn');
  ['pointerenter', 'focus'].forEach(ev => enterBtn.addEventListener(ev, () => { hop(enterPic); once(enterPic, 'welcome', 1300); }));

  // Sigue el puntero con la mirada.
  let frame = 0;
  window.addEventListener('pointermove', e => {
    if (frame || still.matches || e.pointerType === 'touch') return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      yetis.forEach(y => {
        const box = y.getBoundingClientRect();
        const dx = e.clientX - (box.left + box.width * 0.37), dy = e.clientY - (box.top + box.height * 0.5);
        const far = Math.hypot(dx, dy) || 1, reach = Math.min(1, far / 120);
        y.style.setProperty('--ex', `${(dx / far * 5 * reach).toFixed(1)}px`);
        y.style.setProperty('--ey', `${(dy / far * 4 * reach).toFixed(1)}px`);
      });
      // Los ojos de las ilustraciones miran al puntero y el cuerpo se inclina hacia él.
      document.querySelectorAll('.yp-eye').forEach(eye => {
        const r = eye.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        const far = Math.hypot(dx, dy) || 1, reach = Math.min(1, far / 140) * r.width * .2;
        eye.style.setProperty('--px', `${(dx / far * reach).toFixed(1)}px`);
        eye.style.setProperty('--py', `${(dy / far * reach).toFixed(1)}px`);
      });
      pics.forEach(y => {
        const r = y.getBoundingClientRect();
        const lean = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / 600));
        y.style.setProperty('--tilt', `${(lean * 4).toFixed(2)}deg`);
      });
    });
  }, { passive: true });
});
