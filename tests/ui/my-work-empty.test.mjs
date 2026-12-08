// The calm empty state on My Work (my-work-empty.js), in headless Chrome on a
// stand-in My Work page shaped like Mantis's.

import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { findChrome, launch } from '../helpers/browser.mjs';

const ROOT = new URL('../../', import.meta.url);
const SCRIPT = fs.readFileSync(new URL('my-work-empty.js', ROOT), 'utf8');
const chromePath = findChrome();
let browser;

// ?tickets=1 shows a ticket instead of the empty box.
const PAGE = `<!doctype html><html><head><meta charset="utf-8"><title>My Work</title>
  <script src="/my-work-empty.js"></script></head>
  <body><main><div class="wrap">
    <h1>My Work</h1><p>Tickets assigned to you that still need work — finished and in-testing tickets are hidden.</p>
    <script>
      document.write(new URLSearchParams(location.search).get('tickets')
        ? '<ul><li><a href="/tickets/1">#1 Login loops</a></li></ul>'
        : '<div class="empty" style="border:1px dashed #ccc"><div><svg width="20" height="20"><circle cx="10" cy="10" r="8"/></svg></div><p>Nothing active — grab one from <a href="https://projects.webmavens.dev/tickets?unassigned=1">Unassigned</a>.</p></div>');
    </script>
  </div></main></body></html>`;

const routes = {
  'https://projects.webmavens.dev/': ({ url }) => (new URL(url).pathname === '/my-work-empty.js'
    ? { body: SCRIPT, headers: { 'Content-Type': 'text/javascript' } }
    : { body: PAGE }),
};

const state = `(() => {
  const card = document.querySelector('msq-my-work-calm');
  const box = document.querySelector('.empty');
  return {
    card: !!card,
    message: card?.shadowRoot.querySelector('.message').textContent || null,
    art: card?.shadowRoot.querySelector('svg').getAttribute('aria-label') || null,
    link: card?.shadowRoot.querySelector('.more').href || null,
    boxHidden: box ? getComputedStyle(box).display === 'none' : null,
    headingVisible: getComputedStyle(document.querySelector('h1')).display !== 'none',
  };
})()`;

describe('Pick', () => {
  const ctx = {};
  vm.runInNewContext(`${SCRIPT.split('\n(() => {')[0]}; this.MyWorkCalm = MyWorkCalm;`, ctx);
  const { MyWorkCalm } = ctx;

  test('has a large set of distinct messages', () => {
    assert.ok(MyWorkCalm.MESSAGES.length >= 60);
    assert.equal(new Set(MyWorkCalm.MESSAGES).size, MyWorkCalm.MESSAGES.length);
  });

  test('has several distinct illustrations', () => {
    assert.ok(MyWorkCalm.ILLUSTRATIONS.length >= 6);
    const labels = MyWorkCalm.ILLUSTRATIONS.map((it, i) => (MyWorkCalm.svg(i).match(/aria-label="([^"]+)"/) || [])[1]);
    assert.equal(new Set(labels).size, labels.length);
  });

  test('never repeats the recent messages', () => {
    const recent = [];
    for (let n = 0; n < 500; n++) {
      const i = MyWorkCalm.pick(recent);
      assert.ok(!recent.slice(0, Math.floor(MyWorkCalm.MESSAGES.length / 3)).includes(i));
      recent.unshift(i);
    }
  });

  test('still picks when every message is recent', () => {
    assert.equal(MyWorkCalm.pick([0, 1], 2, () => 0.99), 1);
    assert.equal(MyWorkCalm.pick([], 1), 0);
  });
});

describe('My Work empty state', { skip: !chromePath && 'no Chrome/Chromium found (set CHROME_PATH)' }, () => {
  before(async () => { browser = await launch(chromePath); });
  after(async () => { await browser?.close(); });

  test('replaces the plain empty box, keeps the heading and the Unassigned link', async () => {
    const page = await browser.open('https://projects.webmavens.dev/my-work', { routes });
    const r = await page.eval(state);
    assert.equal(r.card, true);
    assert.equal(r.boxHidden, true);
    assert.equal(r.headingVisible, true);
    assert.equal(r.link, 'https://projects.webmavens.dev/tickets?unassigned=1');
    assert.ok(r.message.length > 5);
    await page.close();
  });

  test('a different message and illustration on each reload', async () => {
    const page = await browser.open('https://projects.webmavens.dev/my-work', { routes });
    const seen = [await page.eval(state)];
    for (let n = 0; n < 5; n++) {
      const loaded = page.waitFor('Page.loadEventFired');
      await page.send('Page.reload');
      await loaded;
      seen.push(await page.eval(state));
    }
    const messages = seen.map((r) => r.message);
    assert.equal(new Set(messages).size, messages.length, `repeated: ${messages.join(' | ')}`);
    // Never the same picture as either of the two before it.
    seen.forEach((r, i) => assert.ok(i < 1 || (r.art !== seen[i - 1].art && (i < 2 || r.art !== seen[i - 2].art)), seen.map((x) => x.art).join(' | ')));
    await page.close();
  });

  test('comes back with the same message and picture after a redraw, and goes when tickets appear', async () => {
    const page = await browser.open('https://projects.webmavens.dev/my-work', { routes });
    const before = await page.eval(state);
    await page.eval(`(async () => {
      document.querySelector('msq-my-work-calm').remove();
      document.querySelector('.empty').removeAttribute('data-msq-calm-hidden');
      await new Promise((r) => setTimeout(r, 50));
    })()`);
    const redrawn = await page.eval(state);
    assert.deepEqual([redrawn.card, redrawn.boxHidden, redrawn.message, redrawn.art], [true, true, before.message, before.art]);
    await page.eval(`(async () => {
      document.querySelector('.empty').outerHTML = '<ul><li>#2 New ticket</li></ul>';
      await new Promise((r) => setTimeout(r, 50));
    })()`);
    assert.equal((await page.eval(state)).card, false);
    await page.close();
  });

  test('does nothing when tickets are listed or on other pages', async () => {
    for (const path of ['my-work?tickets=1', 'tickets']) {
      const page = await browser.open(`https://projects.webmavens.dev/${path}`, { routes });
      const r = await page.eval(state);
      assert.equal(r.card, false, path);
      if (path === 'tickets') assert.equal(r.boxHidden, false);
      await page.close();
    }
  });
});
