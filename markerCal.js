/* ════════════════════════════════════════════════════════════════════
   markerCal.js: ArUco marker size + the "?" menu calibration panel.
   Shared by fulllab.html and quickstart.html.

   Distance comes from   distance = markerSize × focalLength ÷ widthPx.
   This module owns markerSize:

   - Default, every new session: 20 cm (the printed PDFs, IDs 27/955/325/273,
     and any marker we don't recognise).
   - Screen markers from marker-display.html (IDs 69/84/152/252): 14 cm,
     measured on the class Chromebook screen.
   - Calibrated: the student holds the marker at a distance they measured
     and types it in. We solve for the size that makes the math come out
     to that distance. It becomes the active size for this browser session
     (sessionStorage, so it survives Quick Start <-> Full Lab switches but
     not a new session) and is saved on this laptop (localStorage) in the
     "ArUco marker sizes" list, so it can be picked again later.

   A calibrated "size" also absorbs any camera focal-length error, so a
   calibration fixes the reading even when the marker really is 20 cm.
   ════════════════════════════════════════════════════════════════════ */
window.MarkerCal = (function () {
  const PRINTED_CM  = 20;
  const SCREEN_CM   = 14;
  const SCREEN_IDS  = [69, 84, 152, 252];
  const SAVED_KEY   = 'gf_marker_sizes';   // localStorage: [{name, sizeCm}]
  const ACTIVE_KEY  = 'gf_marker_active';  // sessionStorage: {name, sizeCm}
  const SAMPLE_MS   = 1000;                // calibrate from the last 1 s of frames
  const MIN_SAMPLES = 5;

  // ── storage (every access guarded: private windows / blocked storage) ──
  function readJSON(store, key, fallback) {
    try { const v = store.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch (e) { return fallback; }
  }
  function writeJSON(store, key, val) {
    try { if (val == null) store.removeItem(key); else store.setItem(key, JSON.stringify(val)); }
    catch (e) {}
  }
  const getSaved  = () => { const s = readJSON(localStorage, SAVED_KEY, []); return Array.isArray(s) ? s : []; };
  const setSaved  = (list) => writeJSON(localStorage, SAVED_KEY, list);
  const getActive = () => readJSON(sessionStorage, ACTIVE_KEY, null);
  const setActive = (entry) => writeJSON(sessionStorage, ACTIVE_KEY, entry);

  // ── size lookup, called every frame ──
  function sizeFor(id) {
    const a = getActive();
    if (a && a.sizeCm > 0) return a.sizeCm;
    return SCREEN_IDS.includes(id) ? SCREEN_CM : PRINTED_CM;
  }

  // ── recent marker widths, for calibration ──
  let samples = [];   // {t, id, widthPx}
  function observe(id, widthPx) {
    const t = performance.now();
    samples.push({ t, id, widthPx });
    samples = samples.filter(s => t - s.t <= SAMPLE_MS);
  }
  function recentWidth() {
    const t = performance.now();
    const fresh = samples.filter(s => t - s.t <= SAMPLE_MS).map(s => s.widthPx).sort((a, b) => a - b);
    if (fresh.length < MIN_SAMPLES) return null;
    return fresh[Math.floor(fresh.length / 2)];   // median: one bad frame can't skew it
  }

  // ── UI ──
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  const CSS = `
    .mc-hidden { display: none !important; }
    .mc-wrap { position: relative; flex-shrink: 0; }
    .mc-menu {
      position: absolute; top: calc(100% + 6px); right: 0; z-index: 50;
      background: var(--surface); border: 1px solid var(--border); border-radius: 10px;
      padding: 6px; min-width: 230px; box-shadow: 0 8px 24px rgba(0,0,0,0.35);
      display: flex; flex-direction: column; gap: 2px;
    }
    .mc-menu a, .mc-menu button {
      font: 500 16px 'DM Sans', sans-serif; color: var(--text); text-align: left;
      background: none; border: none; border-radius: 7px; padding: 9px 12px;
      cursor: pointer; text-decoration: none;
    }
    .mc-menu a:hover, .mc-menu button:hover { background: var(--surface2); color: var(--accent); }
    .mc-panel {
      position: fixed; top: 64px; right: 16px; z-index: 60; width: min(400px, calc(100vw - 32px));
      max-height: calc(100vh - 80px); overflow-y: auto;
      background: var(--surface); color: var(--text); border: 1px solid var(--border);
      border-top: 3px solid var(--accent); border-radius: 12px; padding: 18px 20px;
      box-shadow: 0 12px 36px rgba(0,0,0,0.4); font: 400 16px/1.4 'DM Sans', sans-serif;
    }
    .mc-panel h2 { font: 700 18px 'Space Mono', monospace; color: var(--accent); letter-spacing: 1px; margin-bottom: 10px; }
    .mc-panel h3 { font: 700 16px 'Space Mono', monospace; color: var(--text); margin: 18px 0 8px; }
    .mc-close { position: absolute; top: 10px; right: 12px; background: none; border: none; color: var(--muted); font-size: 24px; cursor: pointer; line-height: 1; }
    .mc-close:hover { color: var(--accent); }
    .mc-now { padding: 10px 12px; background: var(--surface2); border-radius: 8px; }
    .mc-now b { color: var(--accent); }
    .mc-steps { margin: 0 0 10px 20px; }
    .mc-steps li { margin-bottom: 4px; }
    .mc-row { display: flex; gap: 8px; align-items: center; margin-bottom: 8px; flex-wrap: wrap; }
    .mc-row label { min-width: 84px; }
    .mc-panel input {
      font: 400 16px 'DM Sans', sans-serif; color: var(--text); background: var(--bg);
      border: 1px solid var(--border); border-radius: 7px; padding: 7px 10px; flex: 1; min-width: 0;
    }
    .mc-panel input:focus { outline: none; border-color: var(--accent); }
    .mc-btn {
      font: 700 16px 'Space Mono', monospace; color: var(--accent); background: none;
      border: 1px solid var(--accent); border-radius: 8px; padding: 6px 14px; cursor: pointer;
    }
    .mc-btn:hover { background: var(--surface2); }
    .mc-btn:disabled { opacity: 0.4; cursor: default; }
    .mc-btn.small { font-size: 16px; padding: 3px 10px; }
    .mc-btn.danger { color: var(--accent2); border-color: var(--accent2); }
    .mc-seen { font-weight: 600; }
    .mc-seen.ok { color: var(--accent3); }
    .mc-seen.no { color: var(--accent2); }
    .mc-msg { min-height: 1.4em; margin-top: 4px; }
    .mc-list { list-style: none; display: flex; flex-direction: column; gap: 6px; }
    .mc-list li { display: flex; align-items: center; gap: 8px; padding: 6px 8px; border-radius: 8px; border: 1px solid var(--border); }
    .mc-list li.active { border-color: var(--accent); }
    .mc-list .mc-name { flex: 1; min-width: 0; overflow-wrap: anywhere; }
    .mc-list .mc-size { color: var(--muted); white-space: nowrap; }
    .mc-tag { color: var(--accent); font-weight: 700; }
  `;

  /* mount({ getFocal, getUnit, enabled })
     Replaces the header's "?" link with a "?" button and a small menu:
     Help (the old link) and, when `enabled`, "Marker size & calibration". */
  function mount(opts) {
    const helpLink = document.querySelector('a.help-btn');
    if (!helpLink) return;

    const style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);

    const wrap = el('div', 'mc-wrap');
    const qBtn = el('button', 'hdr-btn help-btn', '?');
    qBtn.type = 'button'; qBtn.title = 'Help & marker calibration';
    qBtn.setAttribute('aria-haspopup', 'true');
    const menu = el('div', 'mc-menu mc-hidden');
    const helpItem = el('a', null, 'Help & resources');
    helpItem.href = helpLink.getAttribute('href'); helpItem.target = '_blank'; helpItem.rel = 'noopener';
    menu.appendChild(helpItem);
    let calItem = null;
    if (opts.enabled) {
      calItem = el('button', null, 'Marker size & calibration');
      calItem.type = 'button';
      menu.appendChild(calItem);
    }
    wrap.append(qBtn, menu);
    helpLink.replaceWith(wrap);

    qBtn.addEventListener('click', (e) => { e.stopPropagation(); menu.classList.toggle('mc-hidden'); });
    document.addEventListener('click', (e) => { if (!wrap.contains(e.target)) menu.classList.add('mc-hidden'); });

    if (!opts.enabled) return;

    // ── calibration panel ──
    const panel = el('div', 'mc-panel mc-hidden');
    panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Marker size and calibration');
    const close = el('button', 'mc-close', '×'); close.type = 'button'; close.title = 'Close';
    const nowBox = el('div', 'mc-now');

    const steps = el('ol', 'mc-steps');
    ['Hold the marker still, flat and facing the camera.',
     'Measure from the camera to the marker.',
     'Type that distance and press Calibrate.'].forEach(s => steps.appendChild(el('li', null, s)));

    const distRow = el('div', 'mc-row');
    const distLabel = el('label', null, 'Distance'); distLabel.htmlFor = 'mcDist';
    const distIn = el('input'); distIn.id = 'mcDist'; distIn.type = 'number'; distIn.min = '0'; distIn.step = 'any'; distIn.inputMode = 'decimal';
    const unitSpan = el('span');
    distRow.append(distLabel, distIn, unitSpan);

    const nameRow = el('div', 'mc-row');
    const nameLabel = el('label', null, 'Name'); nameLabel.htmlFor = 'mcName';
    const nameIn = el('input'); nameIn.id = 'mcName'; nameIn.type = 'text'; nameIn.maxLength = 40;
    nameRow.append(nameLabel, nameIn);

    const goRow = el('div', 'mc-row');
    const goBtn = el('button', 'mc-btn', 'Calibrate'); goBtn.type = 'button';
    const seen = el('span', 'mc-seen');
    goRow.append(goBtn, seen);
    const msg = el('div', 'mc-msg');

    const list = el('ul', 'mc-list');

    panel.append(close, el('h2', null, 'Marker size'), nowBox,
      el('h3', null, 'Calibrate'), steps, distRow, nameRow, goRow, msg,
      el('h3', null, 'ArUco marker sizes'), list);
    document.body.appendChild(panel);

    function fmtCm(cm) { return cm.toFixed(1) + ' cm'; }

    function renderNow() {
      const a = getActive();
      nowBox.innerHTML = '';
      nowBox.append('Now using: ');
      const b = el('b', null, a ? `${a.name} (${fmtCm(a.sizeCm)})` : `Default (${PRINTED_CM} cm printed marker)`);
      nowBox.appendChild(b);
    }

    function renderList() {
      const a = getActive();
      list.innerHTML = '';
      const rows = [{ name: `Default printed marker`, sizeCm: PRINTED_CM, isDefault: true }].concat(getSaved());
      rows.forEach((r, i) => {
        const isActive = r.isDefault ? !a : (a && a.name === r.name && a.sizeCm === r.sizeCm);
        const li = el('li', isActive ? 'active' : null);
        li.append(el('span', 'mc-name', r.name), el('span', 'mc-size', fmtCm(r.sizeCm)));
        if (isActive) {
          li.appendChild(el('span', 'mc-tag', 'In use'));
        } else {
          const use = el('button', 'mc-btn small', 'Use'); use.type = 'button';
          use.onclick = () => { setActive(r.isDefault ? null : { name: r.name, sizeCm: r.sizeCm }); msg.textContent = ''; render(); };
          li.appendChild(use);
        }
        if (!r.isDefault) {
          const del = el('button', 'mc-btn small danger', 'Delete'); del.type = 'button';
          del.title = `Delete ${r.name}`;
          del.onclick = () => {
            const saved = getSaved(); saved.splice(i - 1, 1); setSaved(saved);
            if (isActive) setActive(null);
            render();
          };
          li.appendChild(del);
        }
        list.appendChild(li);
      });
    }

    function nextName() {
      const names = new Set(getSaved().map(s => s.name));
      let n = 1; while (names.has('Marker ' + n)) n++;
      return 'Marker ' + n;
    }

    function render() {
      renderNow(); renderList();
      unitSpan.textContent = opts.getUnit();
      if (!nameIn.value) nameIn.placeholder = nextName();
    }

    let seenTimer = null;
    function tickSeen() {
      const w = recentWidth();
      seen.textContent = w ? '✓ Marker in view' : 'No marker in view';
      seen.className = 'mc-seen ' + (w ? 'ok' : 'no');
      goBtn.disabled = !w;
    }

    function open() {
      menu.classList.add('mc-hidden');
      msg.textContent = '';
      render();
      panel.classList.remove('mc-hidden');
      tickSeen(); clearInterval(seenTimer); seenTimer = setInterval(tickSeen, 250);
      distIn.focus();
    }
    function shut() { panel.classList.add('mc-hidden'); clearInterval(seenTimer); }

    calItem.addEventListener('click', open);
    close.addEventListener('click', shut);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.classList.contains('mc-hidden')) shut(); });
    // Keys typed into the panel must not reach page shortcuts (e.g. Space = start).
    panel.addEventListener('keydown', (e) => { if (e.key !== 'Escape') e.stopPropagation(); });

    goBtn.addEventListener('click', () => {
      const d = parseFloat(distIn.value);
      const unit = opts.getUnit();
      if (!(d > 0)) { msg.textContent = 'Type the distance first.'; distIn.focus(); return; }
      const w = recentWidth();
      if (!w) { msg.textContent = 'No marker in view. Hold it in front of the camera.'; return; }
      const distCm = Units.convert(d, unit, 'cm');
      const sizeCm = distCm * w / opts.getFocal();
      if (!(sizeCm > 1 && sizeCm < 200)) { msg.textContent = 'That result looks wrong. Check the distance and try again.'; return; }
      const name = (nameIn.value.trim() || nameIn.placeholder || nextName()).slice(0, 40);
      const entry = { name, sizeCm: Math.round(sizeCm * 10) / 10 };
      const saved = getSaved().filter(s => s.name !== name);
      saved.push(entry); setSaved(saved); setActive(entry);
      nameIn.value = ''; distIn.value = '';
      render();
      msg.textContent = `Calibrated: ${name} = ${fmtCm(entry.sizeCm)}. Using it this session.`;
    });
  }

  return { sizeFor, observe, mount, PRINTED_CM, SCREEN_CM, SCREEN_IDS };
})();
