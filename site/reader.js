const page = document.documentElement;
function apply(key,value) {
  page.dataset[key]=value;
  try { localStorage.setItem('weijin-'+key,value) } catch {}
}
for (const key of ['theme','size','font']) {
  try { page.dataset[key]=localStorage.getItem('weijin-'+key)||'' } catch {}
}
const FONTS = {
  song: { note: '默认' },
  wenkai: { note: 'SIL OFL', family: '"LXGW WenKai"', url: 'https://fontsapi.zeoseven.com/292/main/result.css' },
  zhuque: { note: 'SIL OFL', family: '"Zhuque Fangsong (technical preview)"', url: 'https://fontsapi.zeoseven.com/7/main/result.css' },
  huiwen: { note: '开源免费', family: '"Huiwen-mincho"', url: 'https://fontsapi.zeoseven.com/256/main/result.css' }
};
function loadFont(id, onReady) {
  const info = FONTS[id];
  if (!info || !info.url) { if (onReady) onReady(); return; }
  if (!document.querySelector('link[data-font-css="' + id + '"]')) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = info.url;
    link.dataset.fontCss = id;
    document.head.appendChild(link);
  }
  if (onReady && document.fonts && document.fonts.load) {
    document.fonts.load('20px ' + info.family, '林默关东煮').then(onReady, onReady);
  } else if (onReady) {
    onReady();
  }
}
if (page.dataset.font && FONTS[page.dataset.font]) loadFont(page.dataset.font);
document.querySelector('.mode').onclick=()=>apply('theme',page.dataset.theme==='dark'?'light':'dark');
const settings = document.querySelector('#reading-settings');
if (settings) {
  const trigger = document.querySelector('.size');
  function showSettings(open) {
    settings.hidden = !open;
    trigger.setAttribute('aria-expanded', String(open));
  }
  function closeSettings() {
    showSettings(false);
    trigger.focus({preventScroll:true});
  }
  const number = settings.querySelector('#point-size');
  const slider = settings.querySelector('#size-slider');
  const steps = settings.querySelectorAll('[data-step]');
  const fontButtons = settings.querySelectorAll('[data-font]');
  const faceNote = settings.querySelector('#face-note');
  const narrow = matchMedia('(max-width:850px)');
  function syncFont() {
    const active = FONTS[page.dataset.font] ? page.dataset.font : 'song';
    for (const btn of fontButtons) {
      btn.setAttribute('aria-pressed', String(btn.dataset.font === active));
    }
    if (faceNote) faceNote.textContent = FONTS[active].note;
  }
  function setFont(id) {
    if (!FONTS[id]) return;
    apply('font', id);
    syncFont();
    if (FONTS[id].url) {
      if (faceNote) faceNote.textContent = '加载中…';
      loadFont(id, () => {
        if ((page.dataset.font || 'song') === id && faceNote) faceNote.textContent = FONTS[id].note;
      });
    }
  }
  function syncSettings() {
    const base = narrow.matches ? 18 : 20;
    const legacy = {small:0.88, normal:1, large:1.17, xlarge:1.35};
    const saved = page.dataset.size;
    const size = /^\d+$/.test(saved) ? Number(saved) : Math.round(base * (legacy[saved] || 1));
    slider.value = size;
    number.value = slider.value;
    steps[0].disabled = slider.value === slider.min;
    steps[1].disabled = slider.value === slider.max;
    document.querySelector('article').style.fontSize = slider.value + 'px';
    syncFont();
  }
  function setSize(value) {
    slider.value = value;
    apply('size', slider.value);
    syncSettings();
  }
  syncSettings();
  narrow.addEventListener('change', syncSettings);
  window.addEventListener('pageshow', syncSettings);
  slider.oninput = () => setSize(slider.value);
  number.onchange = () => number.value ? setSize(number.value) : syncSettings();
  number.onkeydown = event => {
    if (event.key === 'Enter') number.blur();
  };
  for (const step of steps) {
    step.onclick = () => setSize(Number(slider.value) + Number(step.dataset.step));
  }
  for (const btn of fontButtons) {
    btn.onclick = () => setFont(btn.dataset.font);
  }
  trigger.onclick = () => showSettings(settings.hidden);
  settings.querySelector('.settings-head button').onclick = closeSettings;
  function dismiss({target}) {
    if (!settings.hidden && !settings.contains(target) && target !== trigger) showSettings(false);
  }
  document.addEventListener('click', dismiss);
  document.addEventListener('focusin', dismiss);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !settings.hidden) closeSettings();
  });
}

const $ = selector => document.querySelector(selector);
const eye = $('.eye');
if (eye) {
  function syncEye() {
    try { page.dataset.eye = localStorage.getItem('weijin-eye') || 'off' } catch {}
    eye.setAttribute('aria-pressed', page.dataset.eye === 'on');
  }
  syncEye();
  window.addEventListener('pageshow', syncEye);
  eye.onclick = () => {
    apply('eye', page.dataset.eye === 'on' ? 'off' : 'on');
    eye.setAttribute('aria-pressed', page.dataset.eye === 'on');
  };
}

// 等用户触发后再加载，文件缺失时保留文字互动。
function soundtrack(file) {
  const audio = new Audio();
  audio.preload = 'none';
  audio.src = 'assets/audio/' + file + '.mp3';
  audio.loop = true;
  audio.volume = .42;
  window.addEventListener('pagehide', () => audio.pause());
  return audio;
}
