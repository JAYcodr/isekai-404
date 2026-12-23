// 用本章独有的短句定位，批注始终是段落的同级元素。
const reviews = !location.pathname.match(/\/01(\.html)?$/) ? [] : [
  ['「强力保鲜膜封印」', '封魔王算加班，封萝卜算本职。两头都没加班费。'],
  ['头顶三寸处', '说好是节能灯。电倒是省了，飞蛾的伙食费谁出？'],
  ['牛皮纸圆筒', '送货上门，没敲门。下次能不能走个干的管道？'],
  ['塞进了马桶旁边', '四亿八千万，终于把桌脚垫平了。']
];
for (const p of document.querySelectorAll('article p')) {
  const review = reviews.find(([key]) => p.textContent.includes(key));
  if (!review) continue;
  const note = document.createElement('aside');
  note.className = 'audit';
  note.textContent = '林默追评 · ' + review[1];
  p.after(note);
}

$('#order').onclick = () => {
  const paper = $('#paper');
  paper.hidden = !paper.hidden;
  $('#order').setAttribute('aria-expanded', !paper.hidden);
  $('#order').textContent = paper.hidden ? '查看下一章返工工单' : '收起返工工单';
  if (!paper.hidden) paper.scrollIntoView({block:'nearest'});
};
const replies = ['催一次，水表走一格。', '先交房租，再谈进度。', '别按了，冲水键不管打印。', '你急？我还等着抢鸡蛋呢。', '工单走的是下水道，没走加急。'];
let count = 0, previous = 0, index = -1;
$('#urge').onclick = () => {
  const now = Date.now();
  count = now - previous < 1800 ? count + 1 : 1;
  previous = now;
  index = (index + 1 + Math.floor(Math.random() * (replies.length - 1))) % replies.length;
  $('#quote').value = '林默：“' + replies[index] + '”';
  if (count === 3) {
    count = 0;
    $('#urge').disabled = true;
    $('#penalty').hidden = false;
    setTimeout(() => {
      $('#penalty').hidden = true;
      $('#urge').disabled = false;
    }, 3000);
  }
  $('#paper').scrollIntoView({block:'nearest'});
};

const music = $('#music');
const night = soundtrack('night-store');
music.onclick = async () => {
  if (!night.paused) return night.pause();
  try { await night.play(); }
  catch { music.textContent = '待放入'; music.disabled = true; }
};
night.onplay = () => music.setAttribute('aria-pressed', 'true');
night.onpause = () => music.setAttribute('aria-pressed', 'false');

const current = location.pathname.split('/').pop().replace(/\.html$/, '');
const position = book.chapters.findIndex(c => c.file.split('.')[0] === current);
const next = position >= 0 && book.chapters[position + 1];
if (next) {
  const link = document.createElement('a');
  link.className = 'next';
  link.href = next.file;
  link.textContent = '下一章 · ' + next.title + ' →';
  $('#order').replaceWith(link);
}
