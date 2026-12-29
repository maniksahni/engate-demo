// Sidebar on phones
const app = document.querySelector('.app');
document.querySelector('.menu')?.addEventListener('click', (e) => {
  e.currentTarget.setAttribute('aria-expanded', app.classList.toggle('open'));
});
document.querySelector('.menu-tab')?.addEventListener('click', () => app.classList.toggle('open'));
document.querySelector('.scrim')?.addEventListener('click', () => app.classList.remove('open'));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') app?.classList.remove('open'); });

// Dark and light mode, remembered on this device
const label = document.querySelector('.theme span');
const paint = () => { if (label) label.textContent = document.documentElement.dataset.theme === 'light' ? 'Dark mode' : 'Light mode'; };
paint();
document.querySelector('.theme')?.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  document.documentElement.dataset.theme = next;
  localStorage.setItem('engate-theme', next);
  paint();
});

// Ask before anything is deleted
document.querySelectorAll('form[data-confirm]').forEach((f) => f.addEventListener('submit', (e) => {
  if (!confirm(f.dataset.confirm)) e.preventDefault();
}));
document.querySelectorAll('select[data-go]').forEach((s) => s.addEventListener('change', () => s.form.submit()));

// Uploaded class: mark it done when the video ends
const video = document.querySelector('video[data-done]');
video?.addEventListener('ended', async () => {
  const r = await fetch(video.dataset.done, { method: 'POST', headers: { 'X-CSRF-TOKEN': video.dataset.token, Accept: 'application/json' } });
  if (r.ok) location.reload();
}, { once: true });

// Timed test: sends itself when the time is over
const timer = document.querySelector('[data-seconds]');
if (timer) {
  const end = Date.now() + timer.dataset.seconds * 1000;
  const form = document.querySelector('#test');
  let sent = false;
  form.addEventListener('submit', () => { sent = true; });
  const tick = () => {
    const left = Math.max(0, Math.round((end - Date.now()) / 1000));
    timer.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    if (!left && !sent) { sent = true; form.submit(); } else if (left) setTimeout(tick, 500);
  };
  tick();
}

// Voice recorder for speaking tasks
const rec = document.querySelector('.rec');
if (rec) {
  const [start, stop] = rec.querySelectorAll('button');
  const note = rec.querySelector('p');
  const input = document.querySelector('input[name=audio]');
  let recorder; let clock;
  if (!navigator.mediaDevices || !window.MediaRecorder) { rec.hidden = true; } else {
    start.addEventListener('click', async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const chunks = [];
        const type = ['audio/webm', 'audio/mp4'].find((t) => MediaRecorder.isTypeSupported(t));
        recorder = new MediaRecorder(stream, type ? { mimeType: type } : {});
        recorder.ondataavailable = (e) => chunks.push(e.data);
        recorder.onstop = () => {
          clearInterval(clock);
          stream.getTracks().forEach((t) => t.stop());
          const blob = new Blob(chunks, { type: recorder.mimeType });
          const files = new DataTransfer();
          files.items.add(new File([blob], `answer.${recorder.mimeType.includes('mp4') ? 'm4a' : 'webm'}`, { type: recorder.mimeType.split(';')[0] }));
          input.files = files.files;
          let player = rec.querySelector('audio');
          if (!player) { player = document.createElement('audio'); player.controls = true; rec.append(player); }
          player.src = URL.createObjectURL(blob);
          start.hidden = false; stop.hidden = true; start.lastChild.textContent = ' Record again';
          note.textContent = 'Listen once, then press Send to trainer.';
        };
        recorder.start();
        let s = 0;
        note.textContent = 'Recording 0:00';
        clock = setInterval(() => { s += 1; note.textContent = `Recording ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; if (s >= 300) recorder.stop(); }, 1000);
        start.hidden = true; stop.hidden = false;
      } catch {
        note.textContent = 'The microphone is blocked. Allow it in your browser, or upload an audio file below.';
      }
    });
    stop.addEventListener('click', () => recorder.stop());
  }
}

// Phones: table rows open on tap, and long lists show four items first
document.querySelectorAll('.stack-m tbody tr').forEach((row) => {
  if (row.cells.length < 3) return;
  const name = row.cells[0].innerText.trim().split('\n')[0];
  const cell = document.createElement('td');
  cell.className = 'fold';
  cell.innerHTML = '<button type="button" class="fold" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>';
  const button = cell.firstElementChild;
  button.setAttribute('aria-label', `Details of ${name}`);
  row.append(cell);
  row.addEventListener('click', (e) => {
    if (e.target.closest('a,form,input,select,button:not(.fold)')) return;
    button.setAttribute('aria-expanded', row.classList.toggle('open'));
  });
});
const shorten = (list, after) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'more-items';
  button.textContent = `Show all ${list.children.length}`;
  list.classList.add('short');
  button.addEventListener('click', () => { list.classList.remove('short'); button.remove(); });
  after.after(button);
};
document.querySelectorAll('.list:not(.people,.roster)').forEach((list) => {
  if (list.children.length > 5 && !list.parentElement.querySelector(':scope > .card-h .link')) shorten(list, list);
});
document.querySelectorAll('.stack-m tbody').forEach((list) => {
  if (list.children.length > 11) shorten(list, list.closest('.scroll') ?? list.parentElement);
});

// A half-width field with nothing beside it takes the whole row
if (matchMedia('(max-width: 640px)').matches) {
  document.querySelectorAll('.form').forEach((form) => {
    const fields = [...form.children].filter((el) => el.offsetWidth);
    fields.filter((el) => el.offsetWidth < form.clientWidth * 0.6 && !fields.some((o) => o !== el && Math.abs(o.offsetTop - el.offsetTop) < 8))
      .forEach((el) => { el.style.gridColumn = '1 / -1'; });
  });
}

document.querySelector('[data-print]')?.addEventListener('click', () => print());

// Class videos: say at once when a file is too big, and show that a long upload is running
document.querySelectorAll('input[type=file][data-max]').forEach((input) => {
  input.addEventListener('change', () => {
    const big = input.files[0]?.size > Number(input.dataset.max);
    input.setCustomValidity(big ? 'This video is too big. Upload it to YouTube as Unlisted and paste the link instead.' : '');
    if (big) input.reportValidity();
  });
  input.form.addEventListener('submit', () => {
    if (!input.files.length) return;
    const button = input.form.querySelector('button[type=submit]');
    button.disabled = true;
    button.textContent = 'Uploading. Keep this page open';
  });
});
