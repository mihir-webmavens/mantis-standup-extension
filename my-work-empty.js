// A calm "all done" empty state for Mantis's My Work page. When nothing is
// assigned, Mantis shows a plain dashed box ("Nothing active — grab one from
// Unassigned."). This hides that box (Mantis's markup stays in place, only
// display:none) and shows a card with an illustration and a relaxing message
// next to it. Each page load picks a message and an illustration at random, avoiding the ones shown
// most recently (remembered in the page's localStorage). Livewire may redraw
// the page; the card keeps the same message and picture until the next load or navigation.
// Runs at document_start so the plain box never flashes.

const MyWorkCalm = (() => {
  const MESSAGES = [
    'You did well.',
    'All done. Great work.',
    'Everything is complete. Time to relax.',
    'You’ve completed all your tasks. Take a break.',
    'You’ve done enough for today. Put your feet up.',
    'All caught up. Take a breath and enjoy the moment.',
    'Nothing pending. You’ve earned a little downtime.',
    'Work is wrapped up. Time to relax.',
    'You made great progress. Now take it easy.',
    'Inbox clear, mind clear. Enjoy your break.',
    'That’s everything for now. Well done.',
    'No tasks waiting. Take a moment to recharge.',
    'You can call it a day. Great work.',
    'Everything’s taken care of. Relax — you’ve earned it.',
    'All clear. Enjoy the quiet.',
    'Your list is empty, and that’s a good thing.',
    'Every task is finished. Give yourself a moment.',
    'Nothing left on your plate. Rest easy.',
    'You’ve cleared the deck. Time for a slow cup of tea.',
    'All your work is in good shape. Take it easy.',
    'Done and dusted. Enjoy a well-earned pause.',
    'Nothing needs you right now. Step away for a bit.',
    'A clean slate. Stretch, breathe, unwind.',
    'You showed up and got it done. Rest now.',
    'Everything is finished. Let your mind wander for a while.',
    'Quiet desk, calm mind. Well done.',
    'All tasks complete. Go grab a coffee.',
    'You’ve wrapped it all up. Time to slow down.',
    'Nothing urgent, nothing pending. Just breathe.',
    'Good work today. The rest can wait.',
    'Your to-do list is resting. You should too.',
    'All set. Take a short walk and clear your head.',
    'Everything’s done. Sit back and enjoy the calm.',
    'Nice and tidy. You’ve earned this break.',
    'You’re all caught up. Enjoy the stillness.',
    'Work’s done for now. Be gentle with yourself.',
    'The list is clear. Go do something you enjoy.',
    'Nothing more to tackle. Take a well-deserved rest.',
    'All finished. Look away from the screen for a while.',
    'You’ve handled everything. Relax your shoulders.',
    'That’s a wrap. Thank you for the steady work.',
    'Every ticket is taken care of. Enjoy a slower pace.',
    'Clear skies ahead. Take a moment for yourself.',
    'Nothing on the list. A perfect time to recharge.',
    'Your work is done. Let the rest of the day be easy.',
    'All complete. A quiet moment is yours to enjoy.',
    'You kept at it, and it’s all done. Well played.',
    'Empty list, full credit. Take a breather.',
    'Everything is handled. Unclench, unwind, relax.',
    'Job well done. Your future self says thanks.',
    'All your tasks are finished. Rest your eyes for a bit.',
    'No loose ends. Time to recharge.',
    'You’ve reached the end of the list. Enjoy the view.',
    'Calm waters today. You got everything done.',
    'Nothing left to chase. Settle in and relax.',
    'You’ve earned a pause. Make it a good one.',
    'All done for now. A glass of water and a stretch sound nice.',
    'Your queue is empty. Breathe in, breathe out.',
    'Steady work pays off. Everything is complete.',
    'All quiet here. Take the time to reset.',
    'Everything’s finished. Go be offline for a while.',
    'You finished what you set out to do. Well done.',
    'Nothing waiting on you. Enjoy the breathing room.',
    'Your work is wrapped up neatly. Relax.',
    'All clear on your side. Rest and recharge.',
    'That was good, focused work. Time to ease off.',
    'Nothing pending. Let this be a slow moment.',
    'Everything is in order. You can relax now.',
    'You’ve done your part. Enjoy the calm.',
    'A tidy list and a job well done. Take five.',
    'Done for now. Give yourself some credit.',
    'All tasks closed out. Time to recharge your batteries.',
    'Nothing needs your attention. Enjoy a peaceful break.',
    'You’re free for now. Take it slow.',
    'Everything is wrapped up. Put the kettle on.',
    'All caught up. The best kind of quiet.',
    'Your list is clear. Rest well — you’ve earned it.',
    'Work complete. Let your thoughts drift for a while.',
    'Nothing to do but relax. Nicely done.',
    'All finished and accounted for. Take a gentle break.',
    'You’ve put in the effort. Now enjoy the stillness.',
    'Mission complete. Time to slow things down.',
    'Every task is done. Take a deep, easy breath.',
    'Nothing left today. Close a few tabs and unwind.',
    'Quietly brilliant work. Enjoy the downtime.',
    'You’re all set. A short rest will do you good.',
    'All done. Let the calm settle in.',
  ];

  // Calm scenes for the card, one picked per load like the messages. Each is the
  // inside of a 200×160 SVG; colours come from the card's CSS variables.
  const S = 'stroke="var(--accent)" stroke-linecap="round" stroke-linejoin="round"';
  const star = (x, y, r, cls = '') => `<path class="twinkle ${cls}" d="M${x} ${y - r} L${x + r * 0.3} ${y - r * 0.3} L${x + r} ${y} L${x + r * 0.3} ${y + r * 0.3} L${x} ${y + r} L${x - r * 0.3} ${y + r * 0.3} L${x - r} ${y} L${x - r * 0.3} ${y - r * 0.3} Z" fill="var(--accent)" opacity=".6"/>`;
  const rays = (cx, cy, r1, r2, angles) => `<g class="pulse" stroke="var(--sun-deep)" stroke-width="3" stroke-linecap="round">${angles.map((a) => {
    const t = (a * Math.PI) / 180, c = Math.cos(t), s = Math.sin(t), f = (n) => Math.round(n * 10) / 10;
    return `<path d="M${f(cx + c * r1)} ${f(cy - s * r1)} L${f(cx + c * r2)} ${f(cy - s * r2)}"/>`;
  }).join('')}</g>`;
  const ILLUSTRATIONS = [
    { label: 'A steaming mug with a check mark', art: `
      <g class="sprig">
        <path d="M52 140 C 54 122 50 108 42 96" fill="none" stroke="var(--leaf-deep)" stroke-width="2" stroke-linecap="round"/>
        <path d="M50 118 C 38 116 32 106 34 98 C 44 100 50 108 50 118 Z" fill="var(--leaf)"/>
        <path d="M51 126 C 62 122 68 112 66 104 C 56 108 51 116 51 126 Z" fill="var(--leaf)" opacity=".85"/>
        <path d="M44 100 C 36 94 36 84 40 78 C 47 84 48 92 44 100 Z" fill="var(--leaf)" opacity=".7"/>
      </g>
      <g class="steam" fill="none" stroke-width="2.5" opacity=".55" ${S}>
        <path d="M86 68 c-6 -7 6 -11 0 -20"/><path d="M100 66 c-6 -7 6 -11 0 -22"/><path d="M114 68 c-6 -7 6 -11 0 -20"/>
      </g>
      <path d="M128 92 h5 a11 11 0 0 1 0 22 h-6" fill="none" stroke-width="3" ${S}/>
      <path d="M72 80 h56 v36 a22 22 0 0 1 -22 22 h-12 a22 22 0 0 1 -22 -22 z" fill="var(--mug)" stroke-width="3" ${S}/>
      <path d="M86 106 l8 8 l16 -17" fill="none" stroke-width="3.5" ${S}/>
      ${star(156, 52, 6)}${star(146, 78, 3.6, 'b')}<circle class="twinkle b" cx="64" cy="54" r="2.5" fill="var(--accent)" opacity=".4"/>` },
    { label: 'A crescent moon and stars', art: `
      <mask id="msq-moon"><rect width="200" height="160" fill="#fff"/><circle cx="116" cy="64" r="30" fill="#000"/></mask>
      <circle cx="98" cy="82" r="36" fill="var(--accent)" opacity=".8" mask="url(#msq-moon)"/>
      ${star(146, 46, 7)}${star(150, 92, 4, 'b')}${star(56, 44, 4, 'b')}<circle class="twinkle" cx="122" cy="30" r="2.5" fill="var(--accent)" opacity=".4"/>
      <path class="float" d="M118 130 a10 10 0 0 1 6 -17 a14 14 0 0 1 26 1 a9 9 0 0 1 4 16 z" fill="var(--mug)" stroke-width="2.5" ${S}/>` },
    { label: 'The sun setting behind soft hills', art: `
      ${rays(100, 104, 38, 46, [90, 130, 50, 165, 15])}
      <circle cx="100" cy="104" r="28" fill="var(--sun)"/>
      <path d="M26 140 C 56 104 94 110 120 126 C 140 112 160 110 178 140 Z" fill="var(--leaf)" opacity=".55"/>
      <path d="M18 140 C 50 120 80 118 104 132 C 126 122 152 122 186 140 Z" fill="var(--leaf)"/>
      <g class="drift" fill="none" stroke="var(--muted)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M138 50 q4 -4 8 0 q4 -4 8 0"/><path d="M156 66 q3 -3 6 0 q3 -3 6 0"/>
      </g>` },
    { label: 'A potted plant with a check mark', art: `
      <g class="sprig">
        <path d="M100 98 C 100 82 100 70 100 54" fill="none" stroke="var(--leaf-deep)" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M100 86 C 86 86 74 76 74 62 C 90 62 100 72 100 86 Z" fill="var(--leaf)"/>
        <path d="M100 76 C 114 76 126 66 126 52 C 110 52 100 62 100 76 Z" fill="var(--leaf)" opacity=".85"/>
        <path d="M100 58 C 93 50 93 40 100 30 C 107 40 107 50 100 58 Z" fill="var(--leaf)" opacity=".7"/>
      </g>
      <path d="M78 106 h44 l-5 32 h-34 z" fill="var(--mug)" stroke-width="3" ${S}/>
      <rect x="73" y="96" width="54" height="11" rx="3" fill="var(--mug)" stroke-width="3" ${S}/>
      <path d="M90 120 l6 6 l12 -12" fill="none" stroke-width="3.5" ${S}/>
      ${star(148, 52, 6)}${star(54, 66, 4, 'b')}` },
    { label: 'A sailboat on calm water', art: `
      <circle cx="54" cy="50" r="11" fill="var(--sun)"/>
      <g class="bob">
        <path d="M100 112 V44" fill="none" stroke-width="3" ${S}/>
        <path d="M104 50 L136 106 H104 Z" fill="var(--accent-soft)" stroke-width="2.5" ${S}/>
        <path d="M96 60 L72 106 H96 Z" fill="var(--mug)" stroke-width="2.5" ${S}/>
        <path d="M100 44 l10 4 l-10 4" fill="var(--accent)"/>
        <path d="M64 112 h72 l-10 16 h-52 z" fill="var(--mug)" stroke-width="3" ${S}/>
      </g>
      <path d="M36 134 q10 -4 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" fill="none" stroke-width="2.5" opacity=".35" ${S}/>
      <path d="M62 144 q10 -4 20 0 t20 0 t20 0 t20 0" fill="none" stroke-width="2" opacity=".2" ${S}/>
      ${star(150, 46, 5, 'b')}` },
    { label: 'An open book with a falling leaf', art: `
      <path d="M100 72 C 86 64 66 64 50 68 V 128 C 66 124 86 124 100 132 Z" fill="var(--mug)" stroke-width="3" ${S}/>
      <path d="M100 72 C 114 64 134 64 150 68 V 128 C 134 124 114 124 100 132 Z" fill="var(--mug)" stroke-width="3" ${S}/>
      <g fill="none" stroke-width="2" opacity=".35" ${S}>
        <path d="M60 84 C 70 81 80 81 90 85"/><path d="M60 96 C 70 93 80 93 90 97"/><path d="M60 108 C 70 105 78 105 84 108"/>
        <path d="M110 85 C 120 81 130 81 140 84"/><path d="M110 97 C 120 93 130 93 140 96"/>
      </g>
      <path d="M128 66 V 90 l5 -5 l5 5 V 66" fill="var(--accent)" opacity=".7"/>
      <path class="float" d="M158 56 C 148 56 142 48 144 40 C 154 42 158 48 158 56 Z" fill="var(--leaf)"/>
      ${star(52, 46, 5)}${star(80, 40, 3, 'b')}` },
    { label: 'Headphones with floating music notes', art: `
      <path d="M62 108 V 94 a38 38 0 0 1 76 0 V 108" fill="none" stroke-width="4" ${S}/>
      <rect x="52" y="98" width="20" height="32" rx="9" fill="var(--mug)" stroke-width="3" ${S}/>
      <rect x="128" y="98" width="20" height="32" rx="9" fill="var(--mug)" stroke-width="3" ${S}/>
      <g class="float" fill="var(--accent)">
        <circle cx="150" cy="62" r="5.5"/><path d="M155 62 V 38 l9 4" fill="none" stroke-width="2.5" ${S}/>
      </g>
      <g class="float b" fill="var(--accent)" opacity=".7">
        <circle cx="48" cy="70" r="4.5"/><path d="M52 70 V 52 l7 3" fill="none" stroke-width="2.2" ${S}/>
      </g>
      ${star(100, 40, 4, 'b')}` },
    { label: 'A cloud with a check mark and the sun behind it', art: `
      ${rays(122, 64, 30, 38, [90, 45, 135, 10])}
      <circle cx="122" cy="64" r="22" fill="var(--sun)"/>
      <g class="float">
        <path d="M64 126 a16 16 0 0 1 4 -31 a24 24 0 0 1 45 -6 a18 18 0 0 1 21 37 z" fill="var(--mug)" stroke-width="3" ${S}/>
        <path d="M86 110 l7 7 l14 -14" fill="none" stroke-width="3.5" ${S}/>
      </g>
      ${star(56, 52, 5, 'b')}${star(160, 104, 3.6)}` },
  ];

  // The full SVG for illustration i: a soft glow and ground shadow behind the scene.
  function svg(i) {
    const { label, art } = ILLUSTRATIONS[i];
    return `<svg viewBox="0 0 200 160" role="img" aria-label="${label}">
      <defs><radialGradient id="msq-glow" cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="var(--glow)" stop-opacity="1"/><stop offset="1" stop-color="var(--glow)" stop-opacity="0"/>
      </radialGradient></defs>
      <circle cx="100" cy="82" r="72" fill="url(#msq-glow)"/>
      <ellipse cx="102" cy="140" rx="64" ry="5" fill="var(--accent)" opacity=".1"/>${art}
    </svg>`;
  }

  // Picks an index (a message or an illustration), skipping the most recently shown ones.
  // `recent` is newest-first; `random` returns [0, 1).
  function pick(recent, count = MESSAGES.length, random = Math.random) {
    const avoid = new Set((recent || []).slice(0, Math.max(1, Math.floor(count / 3))));
    const pool = [];
    for (let i = 0; i < count; i++) if (!avoid.has(i)) pool.push(i);
    const from = pool.length ? pool : [...Array(count).keys()];
    return from[Math.floor(random() * from.length)];
  }

  return { MESSAGES, ILLUSTRATIONS, pick, svg };
})();

(() => {
  const RECENT_KEY = 'msq-my-work-calm-recent';
  const RECENT_ART_KEY = 'msq-my-work-calm-art-recent';
  const HIDDEN = 'data-msq-calm-hidden';
  const EMPTY_TEXT = /^\s*Nothing active\b/;
  const root = document.documentElement;
  let style = null;
  let card = null;
  let shownFor = null; // location.href the current message was picked for
  let message = '';
  let art = 0;

  function onMyWork() {
    return /\/my-work\/?$/.test(location.pathname);
  }

  // Mantis's empty box: the outermost element around "Nothing active …" that
  // holds no other text (its icon has none), so the "My Work" heading stays.
  function findEmptyBox() {
    const body = document.body;
    if (!body || !body.textContent.includes('Nothing active')) return null;
    const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (EMPTY_TEXT.test(n.data) && !n.parentElement.closest('msq-my-work-calm') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP),
    });
    const text = walker.nextNode();
    if (!text) return null;
    let box = text.parentElement;
    const own = box.textContent.trim();
    while (box.parentElement && box.parentElement !== body && box.parentElement.localName !== 'main'
      && box.parentElement.textContent.trim() === own) box = box.parentElement;
    return box;
  }

  // A random index into a list of `count`, avoiding the ones recently shown (kept under `key`).
  function choose(key, count) {
    let recent = [];
    try { recent = JSON.parse(localStorage.getItem(key)) || []; } catch { /* none yet */ }
    if (!Array.isArray(recent)) recent = [];
    const i = MyWorkCalm.pick(recent, count);
    try { localStorage.setItem(key, JSON.stringify([i, ...recent.filter((r) => r !== i)].slice(0, 30))); } catch { /* storage blocked */ }
    return i;
  }

  function buildCard(unassignedHref) {
    const el = document.createElement('msq-my-work-calm');
    const shadow = el.attachShadow({ mode: 'open' });
    shadow.innerHTML = `<style>${CSS}</style>
      <section class="calm" aria-labelledby="msq-calm-title">
        ${MyWorkCalm.svg(art)}
        <p class="eyebrow">All caught up</p>
        <h2 id="msq-calm-title" class="message"></h2>
        <p class="sub">Everything assigned to you is finished or in testing.</p>
        <a class="more" href="">Looking for something new? Browse Unassigned<span aria-hidden="true">→</span></a>
      </section>`;
    shadow.querySelector('.message').textContent = message;
    shadow.querySelector('.more').href = unassignedHref;
    return el;
  }

  function apply() {
    const box = onMyWork() ? findEmptyBox() : null;
    if (!box) {
      if (card?.isConnected) card.remove();
      for (const el of document.querySelectorAll(`[${HIDDEN}]`)) el.removeAttribute(HIDDEN);
      if (!onMyWork()) shownFor = null;
      return;
    }
    if (shownFor !== location.href) {
      shownFor = location.href;
      message = MyWorkCalm.MESSAGES[choose(RECENT_KEY, MyWorkCalm.MESSAGES.length)];
      art = choose(RECENT_ART_KEY, MyWorkCalm.ILLUSTRATIONS.length);
      card = null;
    }
    if (!style) {
      style = document.createElement('style');
      style.id = 'msq-my-work-calm';
      style.textContent = `[${HIDDEN}] { display: none !important; }`;
    }
    if (!style.isConnected) root.append(style);
    if (!card) card = buildCard(box.querySelector('a[href]')?.href || '/tickets?unassigned=1');
    if (card.nextElementSibling !== box) box.before(card);
    if (!box.hasAttribute(HIDDEN)) box.setAttribute(HIDDEN, '');
  }

  const CSS = `
    :host { display: block; --ink: #24203a; --muted: #6c6884; --accent: #7c3aed; --accent-soft: rgba(124, 58, 237, .12);
      --leaf: #7fb59a; --leaf-deep: #5e9a7d; --mug: #ffffff; --card: linear-gradient(160deg, rgba(255,255,255,.78), rgba(245,240,255,.62) 55%, rgba(234,244,255,.6));
      --edge: rgba(124, 58, 237, .14); --glow: #efe7ff; --sun: #ffd8a8; --sun-deep: #f4b26b; }
    :host-context(.dark) { --ink: #ecebf5; --muted: #a8a4bf; --accent: #b79cff; --accent-soft: rgba(183, 156, 255, .16);
      --leaf: #6fa58a; --leaf-deep: #8cc3a7; --mug: #2a2640; --card: linear-gradient(160deg, rgba(255,255,255,.05), rgba(183,156,255,.06));
      --edge: rgba(183, 156, 255, .18); --glow: rgba(183, 156, 255, .22); --sun: #e9b27a; --sun-deep: #c98d52; }
    .calm { box-sizing: border-box; display: flex; flex-direction: column; align-items: center; text-align: center;
      padding: 40px 24px 36px; border-radius: 18px; background: var(--card); border: 1px solid var(--edge);
      box-shadow: 0 1px 2px rgba(36, 32, 58, .04), 0 12px 40px -18px rgba(124, 58, 237, .25);
      color: var(--ink); animation: settle .7s cubic-bezier(.2, .7, .2, 1) both; }
    svg { width: 196px; height: auto; margin-bottom: 14px; overflow: visible; }
    .eyebrow { margin: 0 0 8px; font-size: 12px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; color: var(--accent); }
    .message { margin: 0; max-width: 40ch; font-size: 22px; line-height: 1.35; font-weight: 600; letter-spacing: -.01em; text-wrap: balance; }
    .sub { margin: 10px 0 0; max-width: 46ch; font-size: 14px; line-height: 1.5; color: var(--muted); }
    .more { display: inline-block; margin-top: 22px; padding: 6px 12px; border-radius: 999px;
      font-size: 13px; color: var(--muted); text-decoration: none; transition: color .2s, background-color .2s; }
    .more span { display: inline-block; margin-left: 6px; transition: transform .2s; }
    .more:hover, .more:focus-visible { color: var(--accent); background: var(--accent-soft); }
    .more:hover span { transform: translateX(2px); }
    .more:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
    .steam path { animation: rise 4.8s ease-in-out infinite; transform-box: fill-box; transform-origin: bottom; }
    .steam path:nth-child(2) { animation-delay: 1.6s; }
    .steam path:nth-child(3) { animation-delay: 3.2s; }
    .twinkle { animation: twinkle 5s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
    .twinkle.b { animation-delay: 2.5s; }
    .sprig { animation: sway 7s ease-in-out infinite; transform-box: fill-box; transform-origin: bottom center; }
    .float { animation: float 6s ease-in-out infinite; }
    .float.b { animation-delay: 3s; }
    .bob { animation: bob 5s ease-in-out infinite; transform-box: fill-box; transform-origin: bottom center; }
    .drift { animation: drift 9s ease-in-out infinite; }
    .pulse { animation: pulse 5s ease-in-out infinite; }
    @keyframes settle { from { opacity: 0; transform: translateY(6px); } }
    @keyframes rise { 0% { opacity: 0; transform: translateY(6px); } 35% { opacity: .9; } 100% { opacity: 0; transform: translateY(-10px); } }
    @keyframes twinkle { 0%, 100% { opacity: .25; transform: scale(.8); } 50% { opacity: 1; transform: scale(1); } }
    @keyframes sway { 0%, 100% { transform: rotate(-2deg); } 50% { transform: rotate(2deg); } }
    @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
    @keyframes bob { 0%, 100% { transform: translateY(0) rotate(-1.5deg); } 50% { transform: translateY(-3px) rotate(1.5deg); } }
    @keyframes drift { 0%, 100% { transform: translateX(0); } 50% { transform: translateX(-8px); } }
    @keyframes pulse { 0%, 100% { opacity: .55; } 50% { opacity: 1; } }
    @media (prefers-reduced-motion: reduce) {
      .calm, .steam path, .twinkle, .sprig, .float, .bob, .drift, .pulse { animation: none; }
      .steam path { opacity: .7; }
    }
    @media (max-width: 480px) { .calm { padding: 32px 16px 28px; } .message { font-size: 19px; } svg { width: 160px; } }`;

  // Re-check whenever Livewire draws or navigates (callbacks run before the next frame).
  new MutationObserver(apply).observe(root, { childList: true, subtree: true, characterData: true });
  apply();
})();
