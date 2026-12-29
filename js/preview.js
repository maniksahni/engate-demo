// Preview copy: pages are fixed, so forms explain themselves and searches filter what is on the page
const box = document.createElement('dialog');
box.className = 'preview-note';
box.innerHTML = '<p></p><button type="button">OK</button>';
document.body.append(box);
box.querySelector('button').addEventListener('click', () => box.close());
const say = (text) => { box.querySelector('p').textContent = text; box.showModal(); };
const style = document.createElement('link');
style.rel = 'stylesheet';
style.href = '/engate-demo/css/preview.css';
document.head.append(style);
document.addEventListener('submit', (e) => {
  const f = e.target;
  if (f.elements.question && f.closest('[data-ask]')) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  if (/logout/.test(f.getAttribute('action') || '') || /log out/i.test(f.textContent)) { location.href = '/engate-demo/login/'; return; }
  const q = f.querySelector('input[type=search]');
  if (f.classList.contains('tools') && q) {
    const words = [q.value, ...[...f.querySelectorAll('select')].filter((s) => s.value).map((s) => s.selectedOptions[0].textContent)].map((w) => w.trim().toLowerCase()).filter(Boolean);
    document.querySelectorAll('tbody').forEach((b) => b.classList.remove('short'));
    document.querySelectorAll('tbody tr').forEach((r) => { r.style.display = words.every((w) => r.textContent.toLowerCase().includes(w)) ? '' : 'none'; });
    return;
  }
  say(location.pathname.includes('/demo/') ? 'This is a preview, so nothing is saved here. In the full website this works.' : 'This is a preview, so forms are not sent. To talk to En-Gate Academy, call +91 8448167702.');
}, true);
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-preview]')) { e.preventDefault(); say('This part works in the full website. It is switched off in this preview.'); }
}, true);
HTMLFormElement.prototype.submit = function () { this.requestSubmit(); };
window.fetch = async () => new Response(JSON.stringify({ text: 'This is a preview, so live help is switched off here. Please call or WhatsApp +91 8448167702.', links: [], call: false }), { status: 200, headers: { 'Content-Type': 'application/json' } });
