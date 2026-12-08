// A calm "all done" empty state for Mantis's My Work page. When nothing is
// assigned, Mantis shows a plain dashed box ("Nothing active — grab one from
// Unassigned."). This hides that box (Mantis's markup stays in place, only
// display:none) and shows a card with an illustration and a relaxing message
// next to it. Each page load picks a message at random, avoiding the ones shown
// most recently (remembered in the page's localStorage). Livewire may redraw
// the page; the card keeps the same message until the next load or navigation.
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

  // Picks a message index, skipping the most recently shown ones.
  // `recent` is newest-first; `random` returns [0, 1).
  function pick(recent, count = MESSAGES.length, random = Math.random) {
    const avoid = new Set((recent || []).slice(0, Math.max(1, Math.floor(count / 3))));
    const pool = [];
    for (let i = 0; i < count; i++) if (!avoid.has(i)) pool.push(i);
    const from = pool.length ? pool : [...Array(count).keys()];
    return from[Math.floor(random() * from.length)];
  }

  return { MESSAGES, pick };
})();

(() => {
  const RECENT_KEY = 'msq-my-work-calm-recent';
  const HIDDEN = 'data-msq-calm-hidden';
  const EMPTY_TEXT = /^\s*Nothing active\b/;
  const root = document.documentElement;
  let style = null;
  let card = null;
  let shownFor = null; // location.href the current message was picked for
  let message = '';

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

  function chooseMessage() {
    let recent = [];
    try { recent = JSON.parse(localStorage.getItem(RECENT_KEY)) || []; } catch { /* none yet */ }
    if (!Array.isArray(recent)) recent = [];
    const i = MyWorkCalm.pick(recent);
    try { localStorage.setItem(RECENT_KEY, JSON.stringify([i, ...recent.filter((r) => r !== i)].slice(0, 30))); } catch { /* storage blocked */ }
    return MyWorkCalm.MESSAGES[i];
  }

  function buildCard(unassignedHref) {
    const el = document.createElement('msq-my-work-calm');
    const shadow = el.attachShadow({ mode: 'open' });
    shadow.innerHTML = `<style>${CSS}</style>
      <section class="calm" aria-labelledby="msq-calm-title">
        ${ILLUSTRATION}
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
      message = chooseMessage();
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
      --edge: rgba(124, 58, 237, .14); --glow: #efe7ff; }
    :host-context(.dark) { --ink: #ecebf5; --muted: #a8a4bf; --accent: #b79cff; --accent-soft: rgba(183, 156, 255, .16);
      --leaf: #6fa58a; --leaf-deep: #8cc3a7; --mug: #2a2640; --card: linear-gradient(160deg, rgba(255,255,255,.05), rgba(183,156,255,.06));
      --edge: rgba(183, 156, 255, .18); --glow: rgba(183, 156, 255, .22); }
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
    @keyframes settle { from { opacity: 0; transform: translateY(6px); } }
    @keyframes rise { 0% { opacity: 0; transform: translateY(6px); } 35% { opacity: .9; } 100% { opacity: 0; transform: translateY(-10px); } }
    @keyframes twinkle { 0%, 100% { opacity: .25; transform: scale(.8); } 50% { opacity: 1; transform: scale(1); } }
    @keyframes sway { 0%, 100% { transform: rotate(-2deg); } 50% { transform: rotate(2deg); } }
    @media (prefers-reduced-motion: reduce) {
      .calm, .steam path, .twinkle, .sprig { animation: none; }
      .steam path { opacity: .7; }
    }
    @media (max-width: 480px) { .calm { padding: 32px 16px 28px; } .message { font-size: 19px; } svg { width: 160px; } }`;

  // A steaming mug with a check on it, a small sprig and a couple of soft stars.
  const ILLUSTRATION = `
    <svg viewBox="0 0 200 160" role="img" aria-label="A steaming mug with a check mark">
      <defs>
        <radialGradient id="msq-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stop-color="var(--glow)" stop-opacity="1"/>
          <stop offset="1" stop-color="var(--glow)" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <circle cx="100" cy="82" r="72" fill="url(#msq-glow)"/>
      <ellipse cx="102" cy="140" rx="64" ry="5" fill="var(--accent)" opacity=".1"/>
      <g class="sprig">
        <path d="M52 140 C 54 122 50 108 42 96" fill="none" stroke="var(--leaf-deep)" stroke-width="2" stroke-linecap="round"/>
        <path d="M50 118 C 38 116 32 106 34 98 C 44 100 50 108 50 118 Z" fill="var(--leaf)"/>
        <path d="M51 126 C 62 122 68 112 66 104 C 56 108 51 116 51 126 Z" fill="var(--leaf)" opacity=".85"/>
        <path d="M44 100 C 36 94 36 84 40 78 C 47 84 48 92 44 100 Z" fill="var(--leaf)" opacity=".7"/>
      </g>
      <g class="steam" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round" opacity=".55">
        <path d="M86 68 c-6 -7 6 -11 0 -20"/>
        <path d="M100 66 c-6 -7 6 -11 0 -22"/>
        <path d="M114 68 c-6 -7 6 -11 0 -20"/>
      </g>
      <path d="M128 92 h5 a11 11 0 0 1 0 22 h-6" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round"/>
      <path d="M72 80 h56 v36 a22 22 0 0 1 -22 22 h-12 a22 22 0 0 1 -22 -22 z" fill="var(--mug)" stroke="var(--accent)" stroke-width="3" stroke-linejoin="round"/>
      <path d="M86 106 l8 8 l16 -17" fill="none" stroke="var(--accent)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path class="twinkle" d="M156 46 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 l6 -2 z" fill="var(--accent)" opacity=".6"/>
      <path class="twinkle b" d="M146 74 l1.2 3.6 l3.6 1.2 l-3.6 1.2 l-1.2 3.6 l-1.2 -3.6 l-3.6 -1.2 l3.6 -1.2 z" fill="var(--accent)" opacity=".5"/>
      <circle class="twinkle b" cx="64" cy="54" r="2.5" fill="var(--accent)" opacity=".4"/>
    </svg>`;

  // Re-check whenever Livewire draws or navigates (callbacks run before the next frame).
  new MutationObserver(apply).observe(root, { childList: true, subtree: true, characterData: true });
  apply();
})();
