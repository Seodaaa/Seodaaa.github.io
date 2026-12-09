// Suggestions / questions / bugs box at the bottom of every page.
// Messages go to Skye's inbox through Formspree. Until FORM_ID is set,
// "send" falls back to opening an email draft.
(function () {
  var FORM_ID = 'myejkpel'; // e.g. 'xyzabcd' from formspree.io/f/xyzabcd
  var EMAIL = 'jyhuang.skye@gmail.com';
  var page = (location.pathname.split('/').pop() || 'index.html').replace('.html', '') || 'index';

  function ev(p) { try { window.__mx && window.__mx.ev(p); } catch (e) {} }

  var css = document.createElement('style');
  css.textContent =
    '.fb-line{max-width:900px;margin:48px auto 28px;padding:0 24px;font-size:12px;color:var(--soft)}' +
    '.fb-line.in-flow{max-width:none;margin:28px 0 0;padding:0}.fb-open{font:inherit;color:var(--soft);background:none;border:0;padding:0;cursor:pointer;text-decoration:underline;text-underline-offset:3px}' +
    '.fb-open:hover{color:var(--ink)}' +
    '.fb-wrap{position:fixed;inset:0;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.25);padding:20px}' +
    '.fb-wrap.on{display:flex}' +
    '.fb-box{width:100%;max-width:420px;background:var(--paper);color:var(--ink);border:1px solid var(--line);padding:22px;font-size:13px}' +
    '.fb-box p{margin:0 0 12px;color:var(--soft)}' +
    '.fb-box textarea,.fb-box input{display:block;width:100%;box-sizing:border-box;margin:0 0 10px;padding:9px;font:inherit;color:var(--ink);background:transparent;border:1px solid var(--line)}' +
    '.fb-box textarea{min-height:110px;resize:vertical}' +
    '.fb-row{display:flex;gap:14px;align-items:center;justify-content:flex-end;margin-top:6px}' +
    '.fb-row button{font:inherit;cursor:pointer;background:none;border:0;color:var(--soft);padding:6px 0}' +
    '.fb-row .fb-send{color:var(--ink);border-bottom:1px solid var(--ink)}' +
    '.fb-hp{position:absolute;left:-9999px}';
  document.head.appendChild(css);

  var openBtn = document.createElement('button');
  openBtn.type = 'button';
  openBtn.className = 'fb-open';
  openBtn.textContent = 'suggestions, questions, bugs';

  // Rain page: add it to the bottom-left line. Other pages: a quiet line at the end.
  var who = document.querySelector('.bottom .who');
  if (who) {
    who.appendChild(document.createTextNode(' · '));
    who.appendChild(openBtn);
  } else {
    var line = document.createElement('div');
    line.className = 'fb-line';
    line.appendChild(openBtn);
    var place = function () {
      var flow = document.querySelector('footer.flow');
      if (flow) { line.classList.add('in-flow'); flow.appendChild(line); }
      else document.body.insertBefore(line, document.querySelector('body > script'));
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', place); else place();
  }

  var wrap = document.createElement('div');
  wrap.className = 'fb-wrap';
  wrap.innerHTML =
    '<form class="fb-box" role="dialog" aria-modal="true" aria-label="Send a suggestion, question or bug">' +
    '<p>suggestions, questions, bugs</p>' +
    '<textarea name="message" required aria-label="Message"></textarea>' +
    '<input name="email" type="email" placeholder="your email (optional)" aria-label="Your email (optional)">' +
    '<input class="fb-hp" name="_gotcha" tabindex="-1" autocomplete="off">' +
    '<div class="fb-row"><button type="button" class="fb-cancel">cancel</button><button type="submit" class="fb-send">send</button></div>' +
    '</form>';
  document.body.appendChild(wrap);

  var form = wrap.querySelector('form');
  var msg = form.message;
  var row = form.querySelector('.fb-row');
  var rowHTML = row.innerHTML;

  function open() { wrap.classList.add('on'); msg.focus(); ev('feedback/opened/' + page); }
  function close() { wrap.classList.remove('on'); openBtn.focus(); }

  openBtn.addEventListener('click', open);
  form.querySelector('.fb-cancel').addEventListener('click', close);
  wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && wrap.classList.contains('on')) close(); });

  function done(text) {
    row.innerHTML = '<span style="color:var(--soft)">' + text + '</span>';
    setTimeout(function () { close(); form.reset(); row.innerHTML = rowHTML; form.querySelector('.fb-cancel').addEventListener('click', close); }, 1800);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var text = msg.value.trim();
    if (!text) return;
    if (!FORM_ID) {
      location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Website note (' + page + ')') +
        '&body=' + encodeURIComponent(text);
      ev('feedback/mailto/' + page);
      return;
    }
    var data = new FormData(form);
    data.append('page', page);
    data.append('_subject', 'skyehuang.com: note from ' + page);
    fetch('https://formspree.io/f/' + FORM_ID, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
      .then(function (r) {
        if (!r.ok) throw 0;
        ev('feedback/sent/' + page);
        done('sent. thank you!');
      })
      .catch(function () { done('couldn’t send. email ' + EMAIL + ' instead?'); });
  });
})();
