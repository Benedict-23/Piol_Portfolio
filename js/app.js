const EDIT_BUTTON = true;       
const KEY = 'piol-portfolio-data-v1';
const PAGES = [['home','index.html','Home'],['about','about.html','About'],['skills','skills.html','Skills'],['projects','projects.html','Projects'],['contact','contact.html','Contact']];
const page = document.body.dataset.page;
let editing = false, data;

try { data = JSON.parse(localStorage.getItem(KEY)); } catch (e) { data = null; }
if (!data) data = JSON.parse(JSON.stringify(window.SITE_DEFAULT));

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const get = p => p.split('.').reduce((o, k) => o?.[k], data);
const set = (p, v) => { const k = p.split('.'), l = k.pop(); k.reduce((o, x) => o[x], data)[l] = v; };
const E = (p, ml) => `<span data-path="${p}"${ml ? ' data-ml' : ''}>${esc(get(p))}</span>`;
const X = (arr, i, cls = '') => `<button class="x edit-only ${cls}" data-act="del" data-arr="${arr}" data-i="${i}" title="Remove">×</button>`;
const ADD = (arr, label) => `<button class="addbtn edit-only" data-act="add" data-arr="${arr}">+ ${label}</button>`;
const chips = (arr, label) => `<div class="chips">${get(arr).map((c, i) => `<span class="chip"><span data-path="${arr}.${i}">${esc(c)}</span>${X(arr, i)}</span>`).join('')}${ADD(arr, label)}</div>`;
const head = p => `<div class="eyebrow">${E(p + '.eyebrow')}</div><h2 class="title">${E(p + '.title')}</h2>`;

const BLANK = {
  'about.cards': () => ({ title: 'New card', text: 'Write something here.' }),
  'skills.technical': () => ({ name: 'New skill', label: 'Beginner', level: 40 }),
  'skills.software': () => 'New tool',
  'skills.soft': () => 'New skill',
  'projects.list': () => ({ title: 'New project', desc: 'Describe your project.', tags: ['Tag'], url: '', image: '' }),
  'projects.achievements': () => ({ title: 'New achievement', text: 'Describe it here.' }),
  'contact.links': () => ({ label: 'New link', url: '' })
};

const VIEWS = {
  home: () => `<section class="hero"><div class="wrap"><div>
      <div class="eyebrow">${E('home.eyebrow')}</div>
      <h1>${E('name')}</h1>
      <p>${E('tagline', 1)}</p>
      <div class="btns"><a class="btn" href="projects.html">View my work</a><a class="btn ghost" href="contact.html">Get in touch</a></div>
    </div>
    <div class="avatar" id="avatar">${data.photo ? `<img src="${esc(data.photo)}" alt="Profile photo">` : '<div class="ph">👤</div>'}<span class="hint edit-only">📷 Click to change photo</span></div>
  </div></section>`,

  about: () => `<section class="wrap">${head('about')}<div class="grid2">${data.about.cards.map((c, i) =>
    `<div class="card">${X('about.cards', i, 'del-card')}<h3>${E(`about.cards.${i}.title`)}</h3><p>${E(`about.cards.${i}.text`, 1)}</p></div>`).join('')}</div>
    <div style="margin-top:26px">${ADD('about.cards', 'Add card')}</div></section>`,

  skills: () => `<section class="wrap">${head('skills')}<div class="grid3">
    <div class="card"><h3>${E('skills.t1')}</h3>${data.skills.technical.map((s, i) => `<div class="skill">
        <div class="row"><span>${E(`skills.technical.${i}.name`)}</span><span>${E(`skills.technical.${i}.label`)}${X('skills.technical', i)}</span></div>
        <div class="track"><div class="fill" data-level="${s.level}"></div></div>
        <input type="range" class="slider edit-only" min="0" max="100" value="${s.level}" data-level-path="skills.technical.${i}.level"></div>`).join('')}
      ${ADD('skills.technical', 'Add skill')}</div>
    <div class="card"><h3>${E('skills.t2')}</h3>${chips('skills.software', 'Add')}</div>
    <div class="card"><h3>${E('skills.t3')}</h3>${chips('skills.soft', 'Add')}</div>
  </div></section>`,

  projects: () => `<section class="wrap">${head('projects')}<div class="grid3">${data.projects.list.map((p, i) => `
    <article class="card project">${X('projects.list', i, 'del-card')}
      ${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.title)}">` : `<div class="thumb t${i % 3 + 1}"></div>`}
      <div class="edit-only imgbtns"><button class="mini" data-act="img" data-i="${i}">🖼 Change image</button>${p.image ? `<button class="mini" data-act="noimg" data-i="${i}">Remove image</button>` : ''}</div>
      <h3>${E(`projects.list.${i}.title`)}</h3><p>${E(`projects.list.${i}.desc`, 1)}</p>
      ${chips(`projects.list.${i}.tags`, 'Tag')}
      ${p.url || editing ? `<a class="link" href="${esc(p.url || '#')}" target="_blank" rel="noopener">View project →</a>` : ''}
      <button class="mini edit-only" data-act="url" data-arr="projects.list" data-i="${i}">🔗 Set project link</button>
    </article>`).join('')}</div>
    <div style="margin-top:26px">${ADD('projects.list', 'Add project')}</div>
    <h2 class="sub">${E('projects.achTitle')}</h2>
    <div class="grid3">${data.projects.achievements.map((a, i) =>
      `<div class="card ach">${X('projects.achievements', i, 'del-card')}<h3>${E(`projects.achievements.${i}.title`)}</h3><p>${E(`projects.achievements.${i}.text`, 1)}</p></div>`).join('')}</div>
    <div style="margin-top:26px">${ADD('projects.achievements', 'Add achievement')}</div></section>`,

  contact: () => `<section class="wrap">${head('contact')}<div class="contact"><div>
      <p class="lead">${E('contact.lead', 1)}</p>
      <div class="card"><h3>Email</h3><p><a href="mailto:${esc(data.contact.email)}">${E('contact.email')}</a></p></div>
      <div class="chips">${data.contact.links.map((l, i) => `<span class="chip">
        <a href="${esc(l.url || '#')}" ${l.url ? 'target="_blank" rel="noopener"' : ''}>${E(`contact.links.${i}.label`)}</a>
        <button class="x edit-only" data-act="url" data-arr="contact.links" data-i="${i}" title="Set link">🔗</button>${X('contact.links', i)}</span>`).join('')}
        ${ADD('contact.links', 'Add link')}</div>
    </div>
    <form id="contact-form" class="card">
      <div class="field"><label for="name">Name</label><input id="name" name="name" placeholder="Your name" required></div>
      <div class="field"><label for="email">Email</label><input id="email" name="email" type="email" placeholder="you@example.com" required></div>
      <div class="field"><label for="message">Message</label><textarea id="message" name="message" placeholder="Write your message..." required></textarea></div>
      <button class="btn" type="submit">Send message</button><p class="msg" role="status"></p>
    </form></div></section>`
};

function render() {
  document.title = `${data.name} | ${PAGES.find(p => p[0] === page)[2]}`;
  document.getElementById('nav').innerHTML = `<div class="nav-inner">
    <a class="logo" href="index.html">${E('brand.main')} | <span class="acc">${E('brand.accent')}</span></a>
    <button class="burger" aria-label="Toggle menu">&#9776;</button>
    <ul class="menu">${PAGES.map(p => `<li><a href="${p[1]}"${p[0] === page ? ' class="active"' : ''}>${p[2]}</a></li>`).join('')}</ul></div>`;
  document.getElementById('app').innerHTML = VIEWS[page]();
  document.getElementById('foot').innerHTML = E('footer');
  applyEditable();
  requestAnimationFrame(() => requestAnimationFrame(() => document.querySelectorAll('.fill').forEach(b => b.style.width = b.dataset.level + '%')));
}
function applyEditable() {
  document.body.classList.toggle('editing', editing);
  document.querySelectorAll('[data-path]').forEach(el => {
    try { el.contentEditable = editing ? 'plaintext-only' : 'false'; } catch (e) { el.contentEditable = editing ? 'true' : 'false'; }
  });
  const fab = document.getElementById('fab'); if (fab) fab.textContent = editing ? '✔ Done' : '✏️ Edit';
}

let toastT;
function toast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 1600); }
function save() { try { localStorage.setItem(KEY, JSON.stringify(data)); toast('Saved ✓'); } catch (e) { toast('Storage full — try a smaller image'); } }

function pickFile(accept, cb) { const f = document.getElementById('file'); f.accept = accept; f.value = ''; f.onchange = () => f.files[0] && cb(f.files[0]); f.click(); }
function readImg(file, max, cb) {
  const r = new FileReader();
  r.onload = () => { const im = new Image(); im.onload = () => { const s = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * s; c.height = im.height * s; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); cb(c.toDataURL('image/jpeg', .85)); }; im.src = r.result; };
  r.readAsDataURL(file);
}

document.addEventListener('input', e => {
  const el = e.target;
  if (el.dataset?.path) { set(el.dataset.path, el.innerText.replace(/\n$/, '')); save(); }
  if (el.dataset?.levelPath) { const v = +el.value; set(el.dataset.levelPath, v); el.parentElement.querySelector('.fill').style.width = v + '%'; save(); }
});
document.addEventListener('keydown', e => {
  if (editing && e.key === 'Enter' && e.target.dataset?.path && !('ml' in e.target.dataset)) { e.preventDefault(); e.target.blur(); }
});
document.addEventListener('paste', e => {
  if (editing && e.target.dataset?.path) { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); }
});
document.addEventListener('click', e => {
  const t = e.target;
  if (t.closest('.burger')) return document.querySelector('.menu').classList.toggle('open');
  if (editing && t.closest('a[href]:not(.menu a):not(.logo)') && !t.closest('.menu')) e.preventDefault();
  if (editing && t.closest('.logo')) e.preventDefault();
  if (editing && t.closest('#avatar')) return pickFile('image/*', f => readImg(f, 900, d => { data.photo = d; save(); render(); }));
  const b = t.closest('[data-act]'); if (!b) return;
  const act = b.dataset.act, arrPath = b.dataset.arr, i = +b.dataset.i;
  if (act === 'del') { if (confirm('Remove this?')) { get(arrPath).splice(i, 1); save(); render(); } }
  if (act === 'add') { get(arrPath).push((BLANK[arrPath] || (arrPath.endsWith('.tags') ? () => 'Tag' : () => 'New'))()); save(); render(); }
  if (act === 'url') { const item = get(arrPath)[i]; const u = prompt('Paste the link (leave empty to remove):', item.url || ''); if (u !== null) { item.url = u.trim(); save(); render(); } }
  if (act === 'img') pickFile('image/*', f => readImg(f, 800, d => { data.projects.list[i].image = d; save(); render(); }));
  if (act === 'noimg') { data.projects.list[i].image = ''; save(); render(); }
  if (act === 'done') { editing = false; applyEditable(); render(); }
  if (act === 'download') {
    const blob = new Blob(['window.SITE_DEFAULT = ' + JSON.stringify(data, null, 2) + ';\n'], { type: 'text/javascript' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'data.js'; a.click(); toast('Downloaded data.js');
  }
  if (act === 'import') pickFile('.js,.json', f => f.text().then(txt => {
    try { const j = txt.includes('SITE_DEFAULT') ? txt.slice(txt.indexOf('=') + 1).replace(/;\s*$/, '') : txt; data = JSON.parse(j); save(); render(); toast('Imported ✓'); } catch (err) { alert('That file could not be read.'); }
  }));
  if (act === 'reset') { if (confirm('Erase all your browser edits and go back to js/data.js?')) { localStorage.removeItem(KEY); location.reload(); } }
});

document.addEventListener('submit', e => {
  const f = e.target; if (f.id !== 'contact-form') return; e.preventDefault();
  const subject = encodeURIComponent('Portfolio message from ' + f.name.value.trim());
  const body = encodeURIComponent(f.message.value.trim() + '\n\n- ' + f.name.value.trim() + ' (' + f.email.value.trim() + ')');
  location.href = 'mailto:' + data.contact.email + '?subject=' + subject + '&body=' + body;
  f.querySelector('.msg').textContent = 'Opening your email app... thank you for reaching out!'; f.reset();
});

if (EDIT_BUTTON) {
  const ui = document.createElement('div');
  ui.innerHTML = `<button id="fab" class="fab">✏️ Edit</button>
    <div class="toolbar"><span>Edit mode — click any text to change it. Changes save automatically.</span>
      <button data-act="download">⬇ Download data.js</button><button data-act="import">⬆ Import</button><button data-act="reset">↺ Reset</button></div>`;
  document.body.append(ui);
  document.getElementById('fab').onclick = () => { editing = !editing; render(); };
}
render();
