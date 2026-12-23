// 按连载顺序追加。余额、天界债务均为最新已公开进度。
const book = {
  ledger: { balance: 1340, rent: 1100, days: 12, debt: 480000000, reduced: 0 },
  residents: [
    { id:'linmo', name:'林默', title:'临期关东煮守护者', status:'好邻居便利店 · 夜班' },
    { id:'elena', name:'艾富贵', alias:'艾琳娜', title:'3% 应急充电神', status:'节能灯光环 · 接触不良', charge:3 },
    { id:'celestine', name:'赛春梅', alias:'塞蕾丝汀', title:'禁言平底锅大魔导', status:'降噪耳机 · 创可贴封口' },
    { id:'livia', name:'王铁梅', alias:'莉维娅', title:'26℃ 空调潜伏者', status:'次卧空调 · 潜伏中', temperature:26 }
  ],
  chapters: [
    { file: '01.html', number: '第一章', title: '临期关东煮与马桶红头文件', words: 6379 }
  ]
};
