/**
 * 萌寵連連看 Cute Animal Onet — 100 關連續冒險故事（每 4 關一段，共 25 段）
 * 五大篇章：
 *  - 第 1 章 (LV 1–20) ：🌸 春櫻野餐會
 *  - 第 2 章 (LV 21–40)：🌊 蔚藍海島冒險
 *  - 第 3 章 (LV 41–60)：🍁 金秋楓林營地
 *  - 第 4 章 (LV 61–80)：❄️ 冬雪暖泉小鎮
 *  - 第 5 章 (LV 81–100)：🌈 雲端彩虹嘉年華
 */

export const CHAPTERS = [
  { id: 1, title: "春櫻野餐會", icon: "🌸", range: [1, 20] },
  { id: 2, title: "蔚藍海島冒險", icon: "🌊", range: [21, 40] },
  { id: 3, title: "金秋楓林營地", icon: "🍁", range: [41, 60] },
  { id: 4, title: "冬雪暖泉小鎮", icon: "❄️", range: [61, 80] },
  { id: 5, title: "雲端彩虹嘉年華", icon: "🌈", range: [81, 100] },
];

export const STORIES = {
  4: {
    chapter: "🌸 第 1 章 · 春櫻野餐會",
    title: "誰偷吃了草莓蛋糕？",
    left: "animal_10",
    right: "animal_05",
    lines: [
      { speaker: "left", text: "汪汪！怪了，野餐墊上超大一塊草莓蛋糕怎麼不見了！" },
      { speaker: "right", text: "哼哼～人家才沒有吃呢……才怪啦！（嘴巴沾滿奶油）" },
      { speaker: "left", text: "噗！你鼻子上那顆草莓根本在出賣你啊！下次記得一起分喔～" },
    ],
  },
  8: {
    chapter: "🌸 第 1 章 · 春櫻野餐會",
    title: "曬太陽的哲學家",
    left: "animal_01",
    right: "animal_18",
    lines: [
      { speaker: "left", text: "喵～水豚哥哥，你頭上的橘子曬一下午都不會掉嗎？" },
      { speaker: "right", text: "秘訣就是……放空，連地球轉動都跟我們沒關係喔。" },
      { speaker: "left", text: "好厲害！那我也要靠著你睡個午覺，喵呼嚕嚕～" },
    ],
  },
  12: {
    chapter: "🌸 第 1 章 · 春櫻野餐會",
    title: "小鴨的搖擺舞",
    left: "animal_04",
    right: "animal_09",
    lines: [
      { speaker: "left", text: "呱呱！狐狸你看，我新練的屁股搖搖舞是不是超帥？" },
      { speaker: "right", text: "哇哈哈，你搖起來像一顆會跳舞的布丁耶！" },
      { speaker: "left", text: "哼～下一關派對輪到我領舞，小心被我萌暈喔！呱！" },
    ],
  },
  16: {
    chapter: "🌸 第 1 章 · 春櫻野餐會",
    title: "零食怪盜出沒！",
    left: "animal_23",
    right: "animal_25",
    lines: [
      { speaker: "left", text: "嘿嘿，我的眼罩造型是不是很像帥氣偵探？" },
      { speaker: "right", text: "嘰嘰！你明明是剛剛想偷我腮幫子裡瓜子的壞蛋！" },
      { speaker: "left", text: "啊……被發現了！那我用櫻花糖跟你交換三顆瓜子好不好？" },
    ],
  },
  20: {
    chapter: "🌸 第 1 章終章 · 春櫻野餐會",
    title: "向大海出發囉！",
    left: "animal_12",
    right: "animal_06",
    lines: [
      { speaker: "left", text: "嗚—！春天野餐圓滿成功，大家要不要跟我去海島玩呀？" },
      { speaker: "right", text: "啾啾！我要帶胡蘿蔔泳圈跟墨鏡！" },
      { speaker: "left", text: "坐穩囉～下一站「蔚藍海島冒險」，準備啟航！" },
    ],
  },
  24: {
    chapter: "🌊 第 2 章 · 蔚藍海島冒險",
    title: "企鵝衝浪特訓",
    left: "animal_20",
    right: "animal_22",
    lines: [
      { speaker: "left", text: "唧唧！看我穿著燕尾服帥氣衝浪——咦？板子呢！" },
      { speaker: "right", text: "歐歐！剛才那道浪把你推過來，你直接滑進我懷裡啦！" },
      { speaker: "left", text: "……這叫「企鵝飛撲式登陸」，給幾分？" },
    ],
  },
  28: {
    chapter: "🌊 第 2 章 · 蔚藍海島冒險",
    title: "牽手手睡午覺",
    left: "animal_24",
    right: "animal_28",
    lines: [
      { speaker: "left", text: "啾咿～小海龜，我睡覺的時候一定要牽著手，不然會漂走。" },
      { speaker: "right", text: "咕嘟～放心吧，我的小短手會幫你抓得緊緊的。" },
      { speaker: "left", text: "海浪搖啊搖的……感覺比枕頭還舒服呢！" },
    ],
  },
  32: {
    chapter: "🌊 第 2 章 · 蔚藍海島冒險",
    title: "紅鶴的時尚教室",
    left: "animal_07",
    right: "animal_11",
    lines: [
      { speaker: "left", text: "嘎！小樹蛙，想變時尚就得學會優雅地單腳站立！" },
      { speaker: "right", text: "呱嚕……我一抬腳就整隻「噗通」翻進水裡了耶！" },
      { speaker: "left", text: "噗，沒關係！會游泳也是一種可愛的時尚～" },
    ],
  },
  36: {
    chapter: "🌊 第 2 章 · 蔚藍海島冒險",
    title: "彩虹貝殼的秘密",
    left: "animal_12",
    right: "animal_14",
    lines: [
      { speaker: "left", text: "嗚—！我在海底發現一顆會發光的彩虹貝殼！" },
      { speaker: "right", text: "嗷！裡面是不是藏著古代恐龍的藏寶圖？" },
      { speaker: "left", text: "打開看看……居然是一張「金秋楓林野餐邀請函」耶！" },
    ],
  },
  40: {
    chapter: "🌊 第 2 章終章 · 蔚藍海島冒險",
    title: "下一站，楓葉森林！",
    left: "animal_03",
    right: "animal_15",
    lines: [
      { speaker: "left", text: "我從高高的脖子往遠處看，楓葉山已經紅得像橘子汽水囉！" },
      { speaker: "right", text: "那裡有竹子嗎？只要有竹子，我就衝第一個！" },
      { speaker: "left", text: "放心，滿山都是！大家背好小背包，出發前往楓林營地～" },
    ],
  },
  44: {
    chapter: "🍁 第 3 章 · 金秋楓林營地",
    title: "刺蝟的小秘密",
    left: "animal_19",
    right: "animal_08",
    lines: [
      { speaker: "left", text: "那個……大家搭帳篷時會不會不小心被我的刺刺扎到？" },
      { speaker: "right", text: "嚕嚕～不會呀，你其實像一顆剛烤好超香的栗子球呢。" },
      { speaker: "left", text: "害羞到縮成一團了啦……謝謝你，無尾熊！" },
    ],
  },
  48: {
    chapter: "🍁 第 3 章 · 金秋楓林營地",
    title: "草原雙霸主之爭",
    left: "animal_02",
    right: "animal_21",
    lines: [
      { speaker: "left", text: "嗷嗚！快說，我的爆炸頭帥還是你的額頭「王」字帥？" },
      { speaker: "right", text: "嗷吼！當然是我！連落葉都想停在我頭上當皇冠！" },
      { speaker: "left", text: "哼，那我們比賽誰先消除 10 組卡牌，輸的幫忙烤棉花糖！" },
    ],
  },
  52: {
    chapter: "🍁 第 3 章 · 金秋楓林營地",
    title: "貓頭鷹說故事時間",
    left: "animal_13",
    right: "animal_06",
    lines: [
      { speaker: "left", text: "咕咕～從前森林裡有一顆會自己跳起來的神奇大胡蘿蔔……" },
      { speaker: "right", text: "啾啾！（眼睛發光）牠最後被我吃掉了對不對！" },
      { speaker: "left", text: "……這故事的結局被你一秒劇透完畢啦！" },
    ],
  },
  56: {
    chapter: "🍁 第 3 章 · 金秋楓林營地",
    title: "小熊的蜂蜜失蹤案",
    left: "animal_27",
    right: "animal_30",
    lines: [
      { speaker: "left", text: "吼嚕～小蜜蜂，我的蜂蜜罐怎麼比昨天輕了一半？" },
      { speaker: "right", text: "嗡嗡！我剛剛看到你在夢遊的時候抱著罐子舔個不停喔！" },
      { speaker: "left", text: "啊哈哈……那一定是太香了，明天幫你畫朵超大向日葵道歉！" },
    ],
  },
  60: {
    chapter: "🍁 第 3 章終章 · 金秋楓林營地",
    title: "下雪囉！泡溫泉去！",
    left: "animal_17",
    right: "animal_26",
    lines: [
      { speaker: "left", text: "咩咩～天上飄下白白的雪花了，跟我們毛一樣蓬鬆！" },
      { speaker: "right", text: "嗯咩！聽說前面的雪國有一池超級舒服的暖暖溫泉喔！" },
      { speaker: "left", text: "走囉！把圍巾織好，一起去「冬雪暖泉小鎮」暖呼呼～" },
    ],
  },
  64: {
    chapter: "❄️ 第 4 章 · 冬雪暖泉小鎮",
    title: "溫泉店長水豚",
    left: "animal_18",
    right: "animal_16",
    lines: [
      { speaker: "left", text: "歡迎光臨～泡完溫泉記得喝一杯熱呼呼的鮮奶喔。" },
      { speaker: "right", text: "哞～我都自己產地直送了，泡得我連斑點都想融化啦！" },
      { speaker: "left", text: "那就再多加一顆柚子進去，香噴噴～" },
    ],
  },
  68: {
    chapter: "❄️ 第 4 章 · 冬雪暖泉小鎮",
    title: "雪球大戰開始！",
    left: "animal_10",
    right: "animal_09",
    lines: [
      { speaker: "left", text: "汪汪！狐狸吃我一記超大愛心雪球！" },
      { speaker: "right", text: "嗷！接招～我用蓬鬆尾巴打出一記旋風反擊！" },
      { speaker: "left", text: "哎呀全掉到我頭上了……看起來像不像一隻白毛柴犬？" },
    ],
  },
  72: {
    chapter: "❄️ 第 4 章 · 冬雪暖泉小鎮",
    title: "會飛的雲朵瀏海",
    left: "animal_26",
    right: "animal_01",
    lines: [
      { speaker: "left", text: "嗯咩～雪風一吹，我的瀏海蓋住眼睛都看不到卡牌了！" },
      { speaker: "right", text: "喵～別動，我幫你抓出一個超時尚的飛機頭！" },
      { speaker: "left", text: "哇！怎麼好像有點帥……今天拍照一定要站 C 位！" },
    ],
  },
  76: {
    chapter: "❄️ 第 4 章 · 冬雪暖泉小鎮",
    title: "暖心熱可可派對",
    left: "animal_27",
    right: "animal_25",
    lines: [
      { speaker: "left", text: "吼嚕～剛熬好的蜂蜜熱可可，小心燙口喔！" },
      { speaker: "right", text: "嘰嘰！我把棉花糖藏在腮幫子裡，吐出來放進去剛剛好！" },
      { speaker: "left", text: "哈哈，你這個行動零食口袋真的太可愛了！" },
    ],
  },
  80: {
    chapter: "❄️ 第 4 章終章 · 冬雪暖泉小鎮",
    title: "彩虹之梯出現啦！",
    left: "animal_29",
    right: "animal_04",
    lines: [
      { speaker: "left", text: "嘶嘶～✨ 我用彩虹小角在雪地上畫出通往雲端的階梯囉！" },
      { speaker: "right", text: "呱呱！終點站就是傳說中的「雲端彩虹嘉年華」嗎？" },
      { speaker: "left", text: "沒錯！最後 20 關，讓我們一起衝上雲端開最大派對吧！" },
    ],
  },
  84: {
    chapter: "🌈 第 5 章 · 雲端彩虹嘉年華",
    title: "蜜糖煙火總監",
    left: "animal_30",
    right: "animal_05",
    lines: [
      { speaker: "left", text: "嗡嗡！我調配了會飄出蜂蜜香味的彩虹煙火！" },
      { speaker: "right", text: "哼哼～煙火竟然有香味？那我可以張開嘴巴接著吃嗎？" },
      { speaker: "left", text: "別吃啦，等一下還要留著慶祝第 100 關大通關耶！" },
    ],
  },
  88: {
    chapter: "🌈 第 5 章 · 雲端彩虹嘉年華",
    title: "雲朵上的彈跳床",
    left: "animal_06",
    right: "animal_17",
    lines: [
      { speaker: "left", text: "啾啾！這朵雲跳起來比彈簧床還 Q 彈耶！" },
      { speaker: "right", text: "咩～等等，那不是雲朵，你剛剛踩到我剛洗完蓬鬆的背啦！" },
      { speaker: "left", text: "呀！難怪這麼暖呼呼的～對不起嘛，分你一口雲朵棉花糖！" },
    ],
  },
  92: {
    chapter: "🌈 第 5 章 · 雲端彩虹嘉年華",
    title: "終極連擊應援團",
    left: "animal_14",
    right: "animal_22",
    lines: [
      { speaker: "left", text: "嗷！已經來到第 92 關了，大家的手速都超神耶！" },
      { speaker: "right", text: "歐歐！拍手拍到鰭都要發熱啦！加油加油！" },
      { speaker: "left", text: "再撐一下，終點線的彩虹拱門就在眼前發光囉！" },
    ],
  },
  96: {
    chapter: "🌈 第 5 章 · 雲端彩虹嘉年華",
    title: "最後衝刺前夕",
    left: "animal_10",
    right: "animal_01",
    lines: [
      { speaker: "left", text: "汪汪！從春天野餐一路玩到雲端嘉年華，真是超棒的旅程！" },
      { speaker: "right", text: "喵～謝謝你一直陪著我們連線消除，連我都捨不得通關了。" },
      { speaker: "left", text: "準備好了嗎？最後 4 關，讓我們用最閃亮的彩虹雷射衝線吧！" },
    ],
  },
  100: {
    chapter: "👑 最終章 · 雲端彩虹嘉年華",
    title: "全 100 關萌寵大慶典！",
    left: "animal_29",
    right: "animal_18",
    lines: [
      { speaker: "left", text: "嘶嘶～✨ 恭喜你！全 100 關萌寵連連看大冒險完美通關啦！" },
      { speaker: "right", text: "太厲害了……我感動到連頭頂的橘子都在發光呢。" },
      { speaker: "left", text: "30 隻萌寵全體起立鼓掌！快把挑戰連結分享給朋友一起同樂吧！🎉" },
    ],
  },
};

export function getStoryForLevel(level) {
  return STORIES[level] || null;
}
