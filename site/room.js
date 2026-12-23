const number = n => n.toLocaleString('en-US');
const ledger = book.ledger;
$('#balance').textContent = '¥' + number(ledger.balance) + '.00';
$('#rent').textContent = '¥' + number(ledger.rent);
$('#days').textContent = ledger.days + ' 天';
$('#debt').textContent = number(ledger.debt) + ' 金币';
$('#reduced').textContent = ledger.reduced + '%';
$('#chapters small').textContent = '共 ' + book.chapters.length + ' 章';
for (const chapter of book.chapters) {
  const row = document.createElement('a');
  row.className = 'row';
  row.href = chapter.file;
  row.innerHTML = '<strong></strong><span></span><small></small> →';
  row.children[0].textContent = chapter.number;
  row.children[1].textContent = chapter.title;
  row.children[2].textContent = number(chapter.words) + ' 字';
  const note = document.createElement('i');
  note.className = 'audit';
  note.textContent = '含水量 0%，无注水。';
  row.children[2].append(note);
  $('#list').append(row);
}

function artwork(path) {
  const img = new Image();
  img.alt = '';
  img.src = 'assets/' + path + '.png';
  return img.decode().then(() => img);
}
const still = matchMedia('(prefers-reduced-motion: reduce)');
function motion(node, move, reset) {
  let start;
  node.addEventListener('pointerdown', e => { start = [e.clientX,e.clientY]; });
  node.addEventListener('pointermove', e => {
    if (still.matches) return;
    const box = node.getBoundingClientRect();
    move((e.clientX-box.left)/box.width-.5, (e.clientY-box.top)/box.height-.5);
  });
  node.addEventListener('click', e => {
    if (e.detail && start && Math.hypot(e.clientX-start[0], e.clientY-start[1]) > 12) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, true);
  for (const type of ['pointerleave','pointercancel','pointerup']) node.addEventListener(type, reset);
}

const scene = $('.scene');
const stars = artwork('hero/hero-galaxy');
Promise.all([stars, artwork('hero/hero-bg'),artwork('hero/hero-fg')]).then(layers => {
  scene.prepend(...layers);
  scene.classList.add('ready');
  const shift = (x,y) => {
    scene.style.setProperty('--dx', x*12+'px');
    scene.style.setProperty('--dy', y*10+'px');
  };
  motion($('.cover'),shift,()=>shift(0,0));
}).catch(() => scene.remove());

for (const resident of book.residents) {
  const {id,name,alias,title,status} = resident;
  const card = document.createElement('div');
  card.className = 'card';
  card.innerHTML = `
    <div class="faces">
      <button class="front" aria-label="翻开${name}的门禁卡">
        <img loading="lazy" src="assets/card-${id}.webp" alt="${name} · ${title}">
        <span class="foil"></span>
      </button>
      <section class="reverse" inert>
        <button class="return" aria-label="翻回${name}正面">↶</button>
        <small>602 室社区门禁登记表</small>
        <h4>${name} <small>${alias || ''}</small></h4>
        <div class="status">${status}</div>
      </section>
    </div>`;
  const front = card.querySelector('.front');
  const back = card.querySelector('.reverse');
  back.id = id;
  back.append($('#'+id).content.cloneNode(true));
  $('.cards').append(card);
  function flip(open) {
    card.classList.toggle('open',open);
    if (open && matchMedia('(max-width:960px)').matches) {
      card.scrollIntoView({block:'nearest',inline:'center',behavior:still.matches?'instant':'smooth'});
    }
    front.inert = open;
    back.inert = !open;
    (open ? back.querySelector('.return') : front).focus({preventScroll:true});
  }
  motion(front, (x,y) => {
    front.style.transform = `rotateX(${-12*y}deg) rotateY(${12*x}deg)`;
    front.style.setProperty('--spot', `${50+x*100}% ${50+y*100}%`);
  }, () => { front.style.transform = ''; });
  front.onclick = () => flip(true);
  back.onclick = e => { if (!e.target.closest('button') || e.target.closest('.return')) flip(false); };
  const foil = front.querySelector('.foil');
  artwork('card-'+id+'-mask').then(img => {
    const maskVal = 'url("' + img.src + '") center / cover';
    foil.style.webkitMask = maskVal;
    foil.style.mask = maskVal;
    foil.classList.add('laser');
  }).catch(() => {}); // 无遮罩时只保留柔光
}
$('#rentDue').textContent = '距交房租还有 ' + ledger.days + ' 天 · ¥' + number(ledger.rent);
const halo = soundtrack('halo-bgm');
const step = book.residents.find(r=>r.id==='elena').charge;
let charges = 0, power = 0;
$('#charge').onclick = () => {
  power = Math.min(100,power+step);
  $('#power').hidden = false;
  $('#power').value = '⚡ ' + power + '%';
  $('#exhaust').value = '电量 +' + step + '%';
  if (++charges === 3) {
    $('#charge').disabled = true;
    $('#radish').hidden = false;
    $('#exhaust').value = '神力枯竭，折合不到两毛钱。请投喂白萝卜！';
    halo.play().catch(()=>{});
  }
};
$('#radish').onclick = () => {
  halo.pause();
  halo.currentTime = 0;
  charges = 0;
  $('#charge').disabled = false;
  $('#radish').hidden = true;
  $('#exhaust').value = '咔嚓。光环恢复静音。';
};
$('#tear').onclick = () => {
  $('#tear').disabled = true;
  $('#celestine').className = 'reverse alarm';
  $('#celestine .status').textContent = '降噪耳机 · 封印解除';
  $('#spell').value = '检测到高危施法声纹波动！';
  setTimeout(() => {
    $('#celestine').className = 'reverse film';
    $('#celestine .status').textContent = '降噪耳机 + 强力保鲜膜 · 情绪稳定';
    $('#spell').value = '林默：“房子炸了押金你退啊？”';
    $('#tear').textContent = '撕下保鲜膜';
    $('#tear').disabled = false;
  }, 1000);
};
let degrees = book.residents.find(r=>r.id==='livia').temperature;
adjust(0);
function adjust(delta) {
  degrees += delta;
  $('#temp').value = degrees + '℃';
  $('#minus').disabled = degrees <= 16;
  $('#plus').disabled = degrees >= 32;
  const hot = degrees >= 28;
  $('#livia').classList.toggle('alarm', hot);
  $('#warning').value = hot ? '红温警告！魔王军第四席即将解除停战协议，请调回 26℃ 并投喂冰可乐。' : '';
}
$('#minus').onclick = () => adjust(-1);
$('#plus').onclick = () => adjust(1);

const dialog = $('dialog');
$('#toy').onclick = () => dialog.showModal();
$('#close').onclick = () => dialog.close();
// 单位为 0.1 斤，避免浮点误差。林默默认穿戴合计 121.4 斤。
const loads = [
  { base: 1198, items: [['便利店马甲',8],['9.9 元拖鞋',6],['硬币钥匙',2]] },
  { base: 880, items: [['大药房无纺布袋',2],['冰镇大可乐 ×6',240],['临期便当 ×8',80],['泡椒凤爪 ×4',16]] }
];
const machine = $('.machine');
stars.then(img => $('.drum').style.setProperty('--galaxy', 'url("'+img.src+'")')).catch(()=>{});
artwork('washer-e4').then(img => {
  img.className = 'fault';
  machine.append(img);
  machine.dataset.variant = 'yes';
}).catch(()=>{});
const result = $('#result');
const person = $('#person');
const jin = n => (n / 10).toFixed(1) + ' 斤';
let weight, locked = false, lastTap = 0;
function weigh() {
  weight = loads[person.selectedIndex].base;
  for (const item of $('#items').querySelectorAll(':checked')) weight += Number(item.value);
  $('#weight').value = jin(weight);
  $('#weight').classList.toggle('over', weight > 1200);
  if (locked) return;
  machine.className = 'machine';
  $('#screen').value = '15:00';
  result.value = weight > 1200 ? '超重 ' + jin(weight - 1200) + '，建议卸货。' : '过秤合格，可以启动。';
}
function pack() {
  $('#items').replaceChildren();
  for (const [name, mass] of loads[person.selectedIndex].items) {
    const label = document.createElement('label');
    const item = document.createElement('input');
    item.type = 'checkbox';
    item.checked = person.selectedIndex === 0;
    item.value = mass;
    const unit = document.createElement('span');
    unit.textContent = jin(mass);
    label.append(item, name, unit);
    $('#items').append(label);
  }
  weigh();
}
person.onchange = pack;
$('#items').onchange = weigh;
pack();
$('#wash').onclick = () => {
  if (weight > 1200) {
    locked = true;
    lastTap = 0;
    machine.className = 'machine alarm';
    $('#screen').value = 'E4';
    $('#wash').disabled = true;
    result.value = '按林默便签：连续拍打洗衣机顶盖 2 下物理重启';
    $('#lid').focus({preventScroll:true});
    dialog.scrollTop = 0;
    return;
  }
  machine.className = 'machine spinning';
  $('#screen').value = '0404';
  const sock = ['灰色短袜', '破洞白袜', '条纹长袜'][Math.floor(Math.random()*3)];
  result.value = '异界通道已开启！附魔：廉价薰衣草洗衣液味 + 头顶挂了一只' + sock + '。';
};
$('#lid').onclick = () => {
  if (!locked) return;
  const now = Date.now();
  if (now - lastTap > 1800) {
    lastTap = now;
    result.value = '咚！再拍一下顶盖。';
    return;
  }
  locked = false;
  $('#wash').disabled = false;
  weigh();
  machine.classList.add('reset');
  result.value = '嘀。物理重启成功。' + result.value;
};
