// PWA registration + username-only "login".
// ponytail: client-side name in localStorage, personalization only, not security.

// Beta pages (*.v2.html) only for armin; everyone else gets the original page.
// ponytail: v2 URLs are still openable by anyone who types them; this is routing, not access control.
(() => {
  const V2 = ['index', 'jozve-amar', 'jozve-mabani', 'jozve-eslami', 'jozve-mis-km'];
  let u = ''; try { u = (localStorage.getItem('phd-user') || '').toLowerCase(); } catch (e) {}
  const m = location.pathname.match(/([^/]*?)(\.v2)?\.html$/) || (location.pathname.endsWith('/') && ['', 'index', undefined]);
  if (!m || !V2.includes(m[1])) return;
  const want = u === 'armin';
  if (want === !!m[2]) return;
  const dir = location.pathname.replace(/[^/]*$/, '');
  location.replace(dir + m[1] + (want ? '.v2' : '') + '.html' + location.search + location.hash);
})();
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js');
  // New deploy → new sw.js → takes over; offer a reload so the fresh files show now.
  const hadSW = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadSW || document.getElementById('phd-update')) return;
    const b = document.createElement('button');
    b.id = 'phd-update';
    b.textContent = 'نسخهٔ جدید آماده است — بارگذاری مجدد';
    b.style.cssText = 'position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:10000;background:#1f2328;color:#fff;border:0;border-radius:999px;padding:8px 16px;font:inherit;cursor:pointer';
    b.onclick = () => location.reload();
    document.body.append(b);
  });
}

(() => {
  const KEY = 'phd-user';
  const USERS = ['mj', 'armin', 'ahmadreza']; // ponytail: public allowlist, visible in source; not security.
  const css = `
#phd-login{position:fixed;inset:0;z-index:9999;background:rgba(251,250,247,.97);display:flex;align-items:center;justify-content:center;font-family:inherit}
#phd-login form{background:#fff;border:1px solid #e4e2dc;border-radius:14px;padding:24px;width:min(340px,90vw);display:grid;gap:12px;text-align:center}
#phd-login input,#phd-login button{font:inherit;padding:10px 12px;border-radius:10px;border:1px solid #e4e2dc}
#phd-login button{background:#1f2328;color:#fff;border:0;cursor:pointer}
#phd-user{position:fixed;bottom:12px;inset-inline-start:12px;z-index:9998;background:#fff;border:1px solid #e4e2dc;border-radius:999px;padding:4px 12px;font:inherit;font-size:.85rem;cursor:pointer}`;
  document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);

  function badge(name) {
    const b = document.createElement('button');
    b.id = 'phd-user';
    b.title = 'خروج';
    b.textContent = `👤 ${name}`;
    b.onclick = () => { if (confirm('خروج از حساب؟')) { localStorage.removeItem(KEY); location.reload(); } };
    document.body.append(b);
  }

  function login() {
    const d = document.createElement('div');
    d.id = 'phd-login';
    d.innerHTML = `<form><b>ورود</b><label for="phd-name">نام کاربری</label>
      <input id="phd-name" required minlength="2" maxlength="30" autocomplete="username" autofocus>
      <small id="phd-err" style="color:#c4302b" hidden>نام کاربری نامعتبر است</small>
      <button>ورود</button></form>`;
    d.querySelector('form').onsubmit = e => {
      e.preventDefault();
      const name = d.querySelector('input').value.trim();
      if (!USERS.includes(name.toLowerCase())) { d.querySelector('#phd-err').hidden = false; return; }
      localStorage.setItem(KEY, name);
      location.reload(); // pages load progress per user at startup
    };
    document.body.append(d);
  }

  const go = () => { const n = localStorage.getItem(KEY); n && USERS.includes(n.toLowerCase()) ? badge(n) : login(); };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', go) : go();
})();
