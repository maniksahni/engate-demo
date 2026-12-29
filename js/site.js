// Mobile menu
const burger = document.querySelector('.burger');
burger?.addEventListener('click', () => {
  const open = document.querySelector('.nav').classList.toggle('open');
  burger.setAttribute('aria-expanded', open);
});

// Course and Instagram filters: show one category at a time
document.querySelectorAll('.chips button').forEach((b) => b.addEventListener('click', () => {
  document.querySelectorAll('.chips button').forEach((x) => x.setAttribute('aria-pressed', x === b));
  document.querySelectorAll('[data-cat]').forEach((c) => { c.hidden = b.dataset.show !== 'all' && c.dataset.cat !== b.dataset.show; });
}));

// The closing card takes whatever space is left in the last row
const fills = [...document.querySelectorAll('.fill')];
const stretch = () => fills.forEach((fill) => {
  const grid = fill.parentElement;
  const columns = getComputedStyle(grid).display === 'grid' ? getComputedStyle(grid).gridTemplateColumns.split(' ').length : 0;
  const left = columns ? [...grid.children].filter((c) => c !== fill && !c.hidden).length % columns : 0;
  fill.hidden = columns > 0 && left === 0;
  fill.style.gridColumn = columns ? `span ${columns - left}` : '';
});
stretch();
window.addEventListener('resize', stretch);
document.querySelector('.chips')?.addEventListener('click', stretch);

// Questions: opening one closes the rest (for browsers without <details name>)
document.querySelectorAll('.faq').forEach((faq) => faq.querySelectorAll('details').forEach((d) => d.addEventListener('toggle', () => {
  if (d.open) faq.querySelectorAll('details[open]').forEach((x) => { if (x !== d) x.open = false; });
})));

// Booking: the total follows the chosen session
document.querySelectorAll('.pick input').forEach((r) => r.addEventListener('change', () => { document.querySelector('[data-total]').textContent = r.dataset.price; }));

// Enquiry form: course and time matter only for a demo class
document.querySelectorAll('[data-type]').forEach((select) => {
  const show = () => select.form.querySelectorAll('[data-demo]').forEach((x) => { x.hidden = select.value !== 'demo'; x.querySelector('select').disabled = x.hidden; });
  select.addEventListener('change', show);
  show();
});

// Long pages: underline the part being read
const parts = [...document.querySelectorAll('.jump a')].map((a) => [a, document.querySelector(a.hash)]).filter((p) => p[1]);
if (parts.length) {
  const mark = () => {
    const now = parts.filter(([, part]) => part.getBoundingClientRect().top < 180).pop();
    parts.forEach(([a]) => a.classList.toggle('on', a === now?.[0]));
  };
  window.addEventListener('scroll', mark, { passive: true });
  mark();
}

// Speaking timer: 15 seconds to think, 60 to speak, then listen back. Nothing is uploaded.
document.querySelectorAll('.coach').forEach((coach) => {
  const topics = JSON.parse(coach.dataset.topics);
  const [topic, clock, note, bar, go, next, player] = ['.coach-topic', '.coach-clock strong', '.coach-clock span', '.coach-clock i', '[data-go]', '[data-next]', 'audio'].map((s) => coach.querySelector(s));
  let level = Object.keys(topics)[0];
  let at = 0;
  let ticking = null;
  let recorder = null;
  let run = 0;
  const label = (text, stop) => { go.querySelector('span').textContent = text; go.classList.toggle('stop', stop); };
  const face = (left, total) => { clock.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`; bar.style.setProperty('--left', left / total); };
  const end = (text) => {
    run += 1;
    clearInterval(ticking);
    ticking = null;
    if (recorder?.state === 'recording') recorder.stop();
    recorder = null;
    label('Start speaking', false);
    face(60, 60);
    note.textContent = text;
  };
  const count = (seconds, text, then) => {
    let left = seconds;
    note.textContent = text;
    face(left, seconds);
    clearInterval(ticking);
    ticking = setInterval(() => { left -= 1; face(Math.max(left, 0), seconds); if (left <= 0) then(); }, 1000);
  };
  const show = () => { if (ticking) end('Ready when you are'); topic.textContent = topics[level][at % topics[level].length]; };
  const listen = async () => {
    const mine = run;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (mine !== run) { stream.getTracks().forEach((t) => t.stop()); return; }
      const parts = [];
      recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (e) => parts.push(e.data);
      recorder.onstop = () => { stream.getTracks().forEach((t) => t.stop()); player.src = URL.createObjectURL(new Blob(parts, { type: parts[0]?.type })); player.hidden = false; };
      recorder.start();
      note.textContent = 'Speak now. Recording';
    } catch { /* without a microphone the timer still works */ }
  };
  go.addEventListener('click', () => {
    if (ticking) { end('Stopped. Try the same topic again'); return; }
    player.hidden = true;
    label('Stop', true);
    count(15, 'Think about your first sentence', () => { count(60, 'Speak now', () => end('Well done. Now say it once more, better')); listen(); });
  });
  next.addEventListener('click', () => { at += 1; show(); });
  coach.querySelectorAll('[data-level]').forEach((b) => b.addEventListener('click', () => {
    level = b.dataset.level;
    at = 0;
    coach.querySelectorAll('[data-level]').forEach((x) => x.setAttribute('aria-pressed', x === b));
    show();
  }));
});

// Stop double submits
document.querySelectorAll('form[method=post]').forEach((f) => f.addEventListener('submit', () => {
  setTimeout(() => f.querySelectorAll('button[type=submit]').forEach((b) => { b.disabled = true; }), 0);
}));
window.addEventListener('pageshow', () => document.querySelectorAll('button[type=submit]').forEach((b) => { b.disabled = false; }));

// Phones: a counter and arrows under every row of swipe cards
const arrow = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
document.querySelectorAll('.goals,.acts,.path,.offers,.reviews,.wall,.posts,.courses,.photos,.fame,.stories').forEach((rail) => {
  const cards = () => [...rail.children].filter((c) => !c.hidden);
  if (cards().length < 2) return;
  const bar = document.createElement('div');
  bar.className = 'swipe';
  bar.innerHTML = `<i></i><b></b><button type="button" aria-label="Previous card">${arrow('m15 18-6-6 6-6')}</button><button type="button" aria-label="Next card">${arrow('m9 18 6-6-6-6')}</button>`;
  rail.after(bar);
  const [prev, next] = bar.querySelectorAll('button');
  const update = () => {
    const list = cards();
    const step = list.length > 1 ? list[1].offsetLeft - list[0].offsetLeft : 1;
    const end = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 4;
    const at = end ? list.length : Math.min(list.length, Math.round(rail.scrollLeft / step) + 1);
    bar.querySelector('b').textContent = `${at} of ${list.length}`;
    bar.querySelector('i').style.setProperty('--p', at / list.length);
    prev.disabled = rail.scrollLeft < 4;
    next.disabled = end;
    bar.dataset.step = step;
  };
  let waiting = false;
  const queue = () => { if (!waiting) { waiting = true; requestAnimationFrame(() => { waiting = false; update(); }); } };
  rail.addEventListener('scroll', queue, { passive: true });
  prev.addEventListener('click', () => rail.scrollBy({ left: -bar.dataset.step, behavior: 'smooth' }));
  next.addEventListener('click', () => rail.scrollBy({ left: +bar.dataset.step, behavior: 'smooth' }));
  new ResizeObserver(queue).observe(rail);
  document.querySelector('.chips')?.addEventListener('click', () => { rail.scrollLeft = 0; queue(); });
});

// Catch the mistake: tap the wrong part, see the fix and the reason
const game = document.querySelector('.catch');
if (game) {
  const lines = JSON.parse(game.dataset.lines);
  const [line, note, count] = ['.catch-line', '.catch-foot p', '.count'].map((s) => game.querySelector(s));
  const [next, test] = game.querySelectorAll('.catch-foot .btn');
  let at = 0;
  let right = 0;
  let clean = true;
  const solve = (parts) => {
    const [, wrong, fix, why] = lines[at];
    if (clean) right += 1;
    const last = at === lines.length - 1;
    parts.forEach((b, i) => {
      const word = document.createElement('span');
      word.textContent = b.textContent;
      if (i === wrong) word.className = 'cut';
      b.replaceWith(word);
      if (i === wrong && fix) {
        const better = document.createElement('span');
        better.className = 'fix';
        better.textContent = fix;
        word.after(better);
      }
    });
    note.textContent = why + (last ? ` You caught ${right} of ${lines.length} on the first tap.` : '');
    next.hidden = last;
    test.hidden = !last;
    (last ? test : next).focus({ preventScroll: true });
  };
  const show = () => {
    clean = true;
    next.hidden = true;
    count.textContent = `${at + 1} of ${lines.length}`;
    const parts = lines[at][0].split('|').map((text, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = text;
      b.addEventListener('click', () => {
        if (i === lines[at][1]) { solve(parts); return; }
        clean = false;
        b.classList.add('no');
        note.textContent = `“${text.replace(/[.,]$/, '')}” is fine. Listen again and try another part.`;
      });
      return b;
    });
    line.replaceChildren(...parts);
  };
  next.addEventListener('click', () => { at += 1; note.textContent = 'Tap the part that does not sound right.'; show(); line.querySelector('button').focus({ preventScroll: true }); });
  show();
}

// Help: answers come from the website's own information; anything else goes to the team
const help = document.querySelector('.help');
if (help) {
  const open = document.querySelector('.help-open');
  const log = help.querySelector('.help-log');
  const ask = help.querySelector('.help-ask');
  const token = ask.querySelector('[name=_token]').value;
  let asked = '';
  const toggle = (on) => {
    help.hidden = !on;
    open.setAttribute('aria-expanded', on);
    if (on) { if (matchMedia('(min-width:561px)').matches) ask.question.focus(); } else open.focus();
  };
  const add = (node) => { log.append(node); log.scrollTop = log.scrollHeight; return node; };
  const say = (text, mine = false) => {
    const p = document.createElement('p');
    p.textContent = text;
    if (mine) p.className = 'me';
    return add(p);
  };
  const send = async (url, data) => {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-CSRF-TOKEN': token }, body: JSON.stringify(data) });
    const body = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(r.status === 422 ? Object.values(body.errors)[0][0] : r.status === 429 ? 'That was a lot of messages. Please wait a minute.' : 'That did not go through. Please call or use WhatsApp.');
    return body;
  };
  const callback = () => {
    log.querySelector('.help-call')?.remove();
    const form = add(help.querySelector('template').content.firstElementChild.cloneNode(true));
    const error = form.querySelector('.err');
    form.elements.name.focus({ preventScroll: true });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const button = form.querySelector('button');
      button.disabled = true;
      error.hidden = true;
      try {
        await send(help.dataset.call, { type: 'contact', name: form.elements.name.value, phone: form.elements.phone.value, message: asked ? `Asked in website help: ${asked}` : 'Asked for a call from website help' });
        form.remove();
        say('Done. The team has your number and will call you.');
      } catch (problem) {
        error.textContent = problem.message;
        error.hidden = false;
        button.disabled = false;
      }
    });
  };
  const question = async (text) => {
    const previous = asked;
    asked = text;
    say(text, true);
    const wait = say('');
    wait.className = 'wait';
    wait.setAttribute('aria-label', 'Writing a reply');
    try {
      const reply = await send(help.dataset.ask, { question: text, previous });
      wait.textContent = reply.text;
      log.scrollTop = log.scrollHeight;
      if (reply.links.length) {
        const row = document.createElement('div');
        row.className = 'help-links';
        reply.links.forEach(([label, url]) => { const a = document.createElement('a'); a.textContent = label; a.href = url; row.append(a); });
        add(row);
      }
      if (reply.call) callback();
    } catch (problem) { wait.textContent = problem.message; } finally { wait.className = ''; wait.removeAttribute('aria-label'); }
  };
  open.addEventListener('click', (e) => { e.preventDefault(); toggle(help.hidden); });
  help.querySelector('[data-close]').addEventListener('click', () => toggle(false));
  help.addEventListener('keydown', (e) => { if (e.key === 'Escape') toggle(false); });
  help.querySelector('[data-callback]').addEventListener('click', callback);
  help.querySelectorAll('[data-q]').forEach((b) => b.addEventListener('click', () => question(b.textContent)));
  ask.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = ask.question.value.trim();
    ask.reset();
    if (text) question(text);
  });
}

// Phones: the level test shows one question at a time and moves on after a choice
const quiz = document.querySelector('.quiz');
if (quiz && matchMedia('(max-width:820px)').matches) {
  const steps = [...quiz.querySelectorAll(':scope > .q'), quiz.querySelector(':scope > .box')];
  const nav = document.createElement('div');
  nav.className = 'quiz-nav';
  nav.innerHTML = '<button class="btn line small" type="button">Back</button><progress></progress><button class="btn small" type="button">Skip</button>';
  const [back, skip] = nav.querySelectorAll('button');
  const bar = nav.querySelector('progress');
  let at = quiz.querySelector('.err') ? steps.length - 1 : 0;
  const go = (to) => {
    at = Math.max(0, Math.min(steps.length - 1, to));
    steps.forEach((s, i) => s.classList.toggle('now', i === at));
    back.disabled = at === 0;
    skip.hidden = at === steps.length - 1;
    skip.textContent = steps[at].querySelector(':checked') ? 'Next' : 'Skip';
    bar.max = steps.length - 1;
    bar.value = at;
    bar.setAttribute('aria-label', `Question ${Math.min(at + 1, steps.length - 1)} of ${steps.length - 1}`);
  };
  quiz.append(nav);
  quiz.classList.add('steps');
  back.addEventListener('click', () => go(at - 1));
  skip.addEventListener('click', () => go(at + 1));
  // A tap moves on; arrow keys only change the choice, so keyboard users stay where they are.
  steps.slice(0, -1).forEach((s, i) => s.addEventListener('click', (e) => { if (e.detail && e.target.closest('label')) setTimeout(() => { if (at === i) go(i + 1); }, 250); }));
  go(at);
}

document.querySelector('[data-print]')?.addEventListener('click', () => print());
