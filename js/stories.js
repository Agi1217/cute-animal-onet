/**
 * 萌寵連連看 Cute Animal Onet — 100 關連續冒險故事（每 4 關一段，共 25 段 · 加長搞笑劇場版）
 * 每段升級為 6–7 句生動有戲劇張力的對白！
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
      { speaker: "left", text: "汪汪！！緊急警報！全體萌寵注意！野餐墊上發生重大案件啦！" },
      { speaker: "right", text: "哼哼～大驚小怪的，春天風這麼大，難道是櫻花瓣掉了嗎？" },
      { speaker: "left", text: "比櫻花還嚴重一百倍！我排隊買的「三層豪華草莓大蛋糕」離奇蒸發啦！" },
      { speaker: "right", text: "（眼神飄向天花板）天啊太可怕了……一定是風太大把它吹去外太空了！" },
      { speaker: "left", text: "等一下！你嘴角那坨白白的鮮奶油、還有鼻頭那顆草莓籽要怎麼解釋？" },
      { speaker: "right", text: "嗚……那、那是人家為了攔截外星人，不小心用嘴巴接住的啦！" },
      { speaker: "left", text: "噗哈哈！這個藉口也太可愛了，下次記得叫上我一起「攔截」好嗎～" },
    ],
  },
  8: {
    chapter: "🌸 第 1 章 · 春櫻野餐會",
    title: "曬太陽的哲學家",
    left: "animal_01",
    right: "animal_18",
    lines: [
      { speaker: "left", text: "喵～水豚哥哥，我已經盯著你頭上那顆橘子整整兩個小時了……" },
      { speaker: "right", text: "喔，辛苦你了，這顆橘子很害羞，被盯太久會更甜。" },
      { speaker: "left", text: "不對啦！剛才一隻蝴蝶停在上面，你居然連眉毛都沒動一下！" },
      { speaker: "right", text: "蝴蝶覺得這裡風景好，我就讓牠多坐一會兒。人生何必這麼著急？" },
      { speaker: "left", text: "可是如果橘子滾掉怎麼辦？我可以幫你用肉球接住喔！" },
      { speaker: "right", text: "滾掉了……就吃掉呀。（順手遞出另一顆橘子）來，你也放空一下吧。" },
      { speaker: "left", text: "（頭頂橘子瞬間癱平）喵呼嚕嚕……原來宇宙的真理就是當一顆軟爛橘貓！" },
    ],
  },
  12: {
    chapter: "🌸 第 1 章 · 春櫻野餐會",
    title: "小鴨的搖擺舞",
    left: "animal_04",
    right: "animal_09",
    lines: [
      { speaker: "left", text: "呱呱！狐狸快看！我特訓三天三夜的「終極屁股搖擺舞」要首演囉！" },
      { speaker: "right", text: "哇～我已經準備好墨鏡跟爆米花了，請問今天門票收幾顆松果？" },
      { speaker: "left", text: "免費！只要你看到一半不要笑到滾地就行！看招——左搖搖、右抖抖！" },
      { speaker: "right", text: "（死命憋笑中）噗……唔……你這節奏感，根本像一顆快滑下盤子的芒果布丁！" },
      { speaker: "left", text: "呱！！你竟然笑出來了！這招可是連池塘裡的荷葉看了都會拍手耶！" },
      { speaker: "right", text: "好啦好啦！布丁超好吃、小鴨超帥氣！來，配我的蓬鬆尾巴一起跳雙人舞！" },
      { speaker: "left", text: "嘿嘿！這就對了嘛～下一關派對輪到我們稱霸舞台！呱呱！" },
    ],
  },
  16: {
    chapter: "🌸 第 1 章 · 春櫻野餐會",
    title: "零食怪盜出沒！",
    left: "animal_23",
    right: "animal_25",
    lines: [
      { speaker: "left", text: "（壓低聲音）噓——黑夜中的優雅怪盜「小浣熊」華麗登場！" },
      { speaker: "right", text: "嘰嘰！現在明明是大白天，而且你眼罩戴反了吧！" },
      { speaker: "left", text: "咳、那是戰術視覺迷惑！話說你臉頰鼓得像兩顆湯圓，裡面藏了什麼？" },
      { speaker: "right", text: "休想！這是我辛苦存了七天的向日葵瓜子，一顆都不會交出來！" },
      { speaker: "left", text: "哎呀別這麼小氣嘛～我都幫你把旁邊的櫻花糖擦得亮晶晶了，要交換嗎？" },
      { speaker: "right", text: "（耳朵豎超直）……嗯？是草莓口味的櫻花糖嗎？" },
      { speaker: "left", text: "賓果！五顆瓜子換兩顆糖，成交！怪盜今天也是大豐收啦嘿嘿！" },
    ],
  },
  20: {
    chapter: "🌸 第 1 章終章 · 春櫻野餐會",
    title: "向大海出發囉！",
    left: "animal_12",
    right: "animal_06",
    lines: [
      { speaker: "left", text: "嗚——！！遠方傳來海風的味道囉！春櫻野餐會完美落幕啦！" },
      { speaker: "right", text: "啾啾！我已經把胡蘿蔔造型泳圈吹到飽了！順便戴上三副墨鏡！" },
      { speaker: "left", text: "咦？你只有兩隻眼睛，幹嘛帶三副墨鏡呀？" },
      { speaker: "right", text: "多出來的一副是給我的長耳朵防曬用的啊！時尚兔子絕不曬黑！" },
      { speaker: "left", text: "哇哈哈哈！那我的彩虹噴泉也要幫大家開好冷氣水霧啦！" },
      { speaker: "right", text: "太棒了！快吹響貝殼汽笛，大家坐穩鯨魚特快車——" },
      { speaker: "left", text: "下一站【蔚藍海島冒險】！全體萌寵，準備衝浪啟航囉～" },
    ],
  },
  24: {
    chapter: "🌊 第 2 章 · 蔚藍海島冒險",
    title: "企鵝衝浪特訓",
    left: "animal_20",
    right: "animal_22",
    lines: [
      { speaker: "left", text: "唧唧！聽好了小海豹，穿燕尾服衝浪最重要的就是「優雅」兩個字！" },
      { speaker: "right", text: "歐歐～（啪啪拍手）那你今天有記得把領結綁正嗎？" },
      { speaker: "left", text: "當然！看我迎向這道十公尺高的海浪，華麗起乘——咦？我的板子怎麼飛走了！" },
      { speaker: "right", text: "哇啊！快抓住——（噗通一聲把滑下來的企鵝抱個滿懷）" },
      { speaker: "left", text: "（暈乎乎轉圈）……剛才那一招，在我們南極叫做「企鵝飛撲式登陸」！" },
      { speaker: "right", text: "歐歐歐！雖然水花濺得滿臉都是，但我給滿分一百分喔，超可愛的！" },
      { speaker: "left", text: "咳嗯……那我們再來一次，這次你當我的專屬衝浪板好不好？" },
    ],
  },
  28: {
    chapter: "🌊 第 2 章 · 蔚藍海島冒險",
    title: "牽手手睡午覺",
    left: "animal_24",
    right: "animal_28",
    lines: [
      { speaker: "left", text: "啾咿～小海龜，等一下你睡午覺的時候，可不可以借我牽一下手？" },
      { speaker: "right", text: "咕嘟～當然可以啊，不過你為什麼每次睡覺都要牽著呢？" },
      { speaker: "left", text: "因為我上次沒牽手，醒來發現自己一路漂到冰淇淋攤旁邊了！" },
      { speaker: "right", text: "哇……聽起來好像是「不小心漂去超棒的地方」呢？" },
      { speaker: "left", text: "重點是沒帶零錢啊！老闆還以為我是偷聞甜筒味道的可疑海獺！" },
      { speaker: "right", text: "哈哈哈放心吧！我的龜殼超穩，就算漂走也會順便幫你帶一份草莓聖代！" },
      { speaker: "left", text: "海浪輕輕搖、好朋友牽緊緊……晚安囉，連作夢都甜甜的呢～" },
    ],
  },
  32: {
    chapter: "🌊 第 2 章 · 蔚藍海島冒險",
    title: "紅鶴的時尚教室",
    left: "animal_07",
    right: "animal_11",
    lines: [
      { speaker: "left", text: "嘎！小樹蛙同學，歡迎來到「粉紅時尚伸展台」第一堂課！" },
      { speaker: "right", text: "呱嚕！老師好！請問第一課要穿亮晶晶的荷葉斗篷嗎？" },
      { speaker: "left", text: "比斗篷更重要的就是姿勢！把左腳抬起來，眼神看遠方，保持十秒鐘！" },
      { speaker: "right", text: "好、好簡單嘛！看我一二三抬腳——哇啊身體往左歪了——噗通！！" },
      { speaker: "left", text: "（驚呼）呀！救生圈快丟過去！怎麼一秒就變成蛙式自由泳啦！" },
      { speaker: "right", text: "（頂著荷葉冒出水面）呱哈哈！老師你看，我發明了「水中伸展台」！" },
      { speaker: "left", text: "噗！雖然完全歪樓，但這可愛程度確實是本季流行冠軍呢～" },
    ],
  },
  36: {
    chapter: "🌊 第 2 章 · 蔚藍海島冒險",
    title: "彩虹貝殼的秘密",
    left: "animal_12",
    right: "animal_14",
    lines: [
      { speaker: "left", text: "嗚—！小恐龍快過來看！我在珊瑚礁後面撈到一顆會閃七彩光的大貝殼！" },
      { speaker: "right", text: "嗷！！（眼睛瞪超大）裡面一定藏著傳說中「古代巨型雞腿骨」的藏寶圖！" },
      { speaker: "left", text: "哈哈你滿腦子都是吃的耶！數到三我們一起打開看看——一、二、三！" },
      { speaker: "right", text: "（期待搓手手）閃閃發光……咦？怎麼飄出一張橘紅色的香香紙片？" },
      { speaker: "left", text: "上面寫著：「誠摯邀請 30 位萌寵參加【金秋楓林營地】烤棉花糖大會！」" },
      { speaker: "right", text: "雖然不是雞腿骨，但烤棉花糖也超讚的啦！我一次要串十顆！" },
      { speaker: "left", text: "那我們快把消息告訴大家，這張貝殼邀請函就是下一章的鑰匙囉！" },
    ],
  },
  40: {
    chapter: "🌊 第 2 章終章 · 蔚藍海島冒險",
    title: "下一站，楓葉森林！",
    left: "animal_03",
    right: "animal_15",
    lines: [
      { speaker: "left", text: "（把脖子伸到最高）喔喔！我從海島這裡就看到遠方的楓葉山囉！" },
      { speaker: "right", text: "怎麼樣怎麼樣？整座山看起來像什麼？紅豆餅嗎？還是蜜糖地瓜？" },
      { speaker: "left", text: "整片紅通通閃閃發光，超像一杯冒泡的夕陽橘子汽水耶！" },
      { speaker: "right", text: "那最關鍵的問題來了：那裡有沒有鮮嫩多汁、脆口彈牙的竹子？" },
      { speaker: "left", text: "我看見山腰上有一大片超級竹林，每根都比我的耳朵還肥美喔！" },
      { speaker: "right", text: "（兩秒塞好行李）出發！！誰都別攔我，我現在就要用熊貓滾球衝過去！" },
      { speaker: "left", text: "慢一點啦～大家背好小背包，【金秋楓林營地】我們來囉！" },
    ],
  },
  44: {
    chapter: "🍁 第 3 章 · 金秋楓林營地",
    title: "刺蝟的小秘密",
    left: "animal_19",
    right: "animal_08",
    lines: [
      { speaker: "left", text: "那個……無尾熊，等一下大家擠在一起搭帳篷，我還是坐外面好了。" },
      { speaker: "right", text: "嚕嚕？外面秋風涼涼的，怎麼一個人縮在楓葉堆旁邊呀？" },
      { speaker: "left", text: "因為……我怕轉身的時候不小心用刺刺扎破帳篷，或是弄痛大家。" },
      { speaker: "right", text: "（輕輕靠過去微笑）你知不知道，你縮起來的樣子像什麼？" },
      { speaker: "left", text: "像……像一顆危險的大海膽嗎？" },
      { speaker: "right", text: "才不是！像一顆剛出爐、圓滾滾又香噴噴的焦糖栗子球呀！" },
      { speaker: "left", text: "（臉紅到冒煙）嗚……太犯規了啦！謝謝你，今晚我的栗子全分你吃！" },
    ],
  },
  48: {
    chapter: "🍁 第 3 章 · 金秋楓林營地",
    title: "草原雙霸主之爭",
    left: "animal_02",
    right: "animal_21",
    lines: [
      { speaker: "left", text: "嗷嗚！小老虎站住！森林裡面只能有一個最帥的霸主！" },
      { speaker: "right", text: "嗷吼！講得太對了！看看我額頭正中央這顆天生的「王」字印記！" },
      { speaker: "left", text: "哼！看看我這頭風一吹就會自動飄逸的黃金大爆炸鬃毛！" },
      { speaker: "right", text: "連秋天的楓葉都想飛到我頭頂當皇冠，這就是王者的氣場！" },
      { speaker: "left", text: "才怪！剛才明明有一片葉子黏在你鼻子上害你連打三個噴嚏！" },
      { speaker: "right", text: "哈、哈啾！！少囉嗦！敢不敢比誰先幫玩家消除 10 對萌寵卡牌！" },
      { speaker: "left", text: "一言為定！輸的那隻要負責替大家烤一百顆焦脆棉花糖喔！" },
    ],
  },
  52: {
    chapter: "🍁 第 3 章 · 金秋楓林營地",
    title: "貓頭鷹說故事時間",
    left: "animal_13",
    right: "animal_06",
    lines: [
      { speaker: "left", text: "咕咕～營火升起來囉，今晚由博學的貓頭鷹博士來說一段神祕故事。" },
      { speaker: "right", text: "啾啾！（乖巧坐正＋耳朵豎超直）我最喜歡聽睡前故事了！" },
      { speaker: "left", text: "從前在古老的森林裡，住著一顆會自己跳起來跳舞的神奇大胡蘿蔔……" },
      { speaker: "right", text: "哇！！那牠後來一定遇到一隻又帥又聰明的兔子，然後「卡滋」一口吃掉對不對！" },
      { speaker: "left", text: "（推眼鏡愣住）……咳，牠其實還先學了魔術、交了三個好朋友、拯救了王國——" },
      { speaker: "right", text: "對嘛！然後最後還是被兔子加了起司一口吃掉對不對！（雙眼閃閃發光）" },
      { speaker: "left", text: "……我準備了三天的史詩大結局，被你兩秒鐘劇透成美食節目啦！" },
    ],
  },
  56: {
    chapter: "🍁 第 3 章 · 金秋楓林營地",
    title: "小熊的蜂蜜失蹤案",
    left: "animal_27",
    right: "animal_30",
    lines: [
      { speaker: "left", text: "吼嚕……不得了啦小蜜蜂！我的特大號蜂蜜罐突然輕了一半！" },
      { speaker: "right", text: "嗡嗡！怎麼會！昨晚營地不是有派守夜員巡邏嗎？" },
      { speaker: "left", text: "就是說呀！一定是森林裡出現了一隻神出鬼沒的「蜂蜜大怪盜」！" },
      { speaker: "right", text: "（歪頭飛到小熊面前）可是……你現在抱著的毛毯上全是金黃色糖漿耶？" },
      { speaker: "left", text: "咦？！真的嗎！啊……怪盜連我的毛毯都陷害嗎！" },
      { speaker: "right", text: "嗡哈哈！我昨晚明明親眼看到你閉著眼睛喊「這朵雲好甜」狂舔罐子！" },
      { speaker: "left", text: "（羞到遮住眼睛）原來夢遊怪盜就是我自己……明天畫朵超大向日葵賠罪！" },
    ],
  },
  60: {
    chapter: "🍁 第 3 章終章 · 金秋楓林營地",
    title: "下雪囉！泡溫泉去！",
    left: "animal_17",
    right: "animal_26",
    lines: [
      { speaker: "left", text: "咩咩～羊駝快抬頭！天上飄下好多白白軟軟的小雪花喔！" },
      { speaker: "right", text: "嗯咩！跟我們身上剛洗完澡的毛一樣蓬鬆耶——咦？這片雪怎麼冰冰的！" },
      { speaker: "left", text: "當然啦，冬天正式來報到囉！剛好楓林也逛完一整圈了呢。" },
      { speaker: "right", text: "聽說翻過前面那座雪丘，有一座冒著熱呼呼白煙的祕境暖泉小鎮！" },
      { speaker: "left", text: "裡面是不是還有柚子風味跟草莓牛奶風味的泡泡浴池？" },
      { speaker: "right", text: "沒錯！而且泡完出來還有水豚店長親自熬的熱可可喔！" },
      { speaker: "left", text: "快把毛線圍巾打好結！下一站【冬雪暖泉小鎮】，暖呼呼出發啦！" },
    ],
  },
  64: {
    chapter: "❄️ 第 4 章 · 冬雪暖泉小鎮",
    title: "溫泉店長水豚",
    left: "animal_18",
    right: "animal_16",
    lines: [
      { speaker: "left", text: "歡迎光臨「水豚暖泉屋」～今天的水溫是剛剛好的療癒 41 度。" },
      { speaker: "right", text: "哞～太舒服啦！我覺得我身上的黑白斑點都要暖到漂起來了！" },
      { speaker: "left", text: "慢慢泡別著急，泡完記得喝一杯溫溫的招牌鮮奶補充元氣喔。" },
      { speaker: "right", text: "嘿嘿，店長你知道嗎？你店裡的牛奶根本是我本人產地直送的耶！" },
      { speaker: "left", text: "……原來如此，怪不得喝起來有一股特別溫柔的幸福味道呢。" },
      { speaker: "right", text: "（害羞搖尾巴）那我再多附贈一顆新鮮香柚丟進湯池裡當加料！" },
      { speaker: "left", text: "啊……這下真的舒服到連思考都停機了，今天全場免費多泡一小時～" },
    ],
  },
  68: {
    chapter: "❄️ 第 4 章 · 冬雪暖泉小鎮",
    title: "雪球大戰開始！",
    left: "animal_10",
    right: "animal_09",
    lines: [
      { speaker: "left", text: "汪汪！宣戰啦！冬天不打一場雪球大戰怎麼行！接招吧狐狸！" },
      { speaker: "right", text: "嗷！好大的膽子！看我用靈巧的身法閃開——（咻地一個側翻）" },
      { speaker: "left", text: "哇哈哈！你躲得太早了，我手上其實是一顆「愛心造型巨型雪球」！" },
      { speaker: "right", text: "既然你出大招，我也不客氣囉！秘技——蓬鬆尾巴旋風掃雪砲！" },
      { speaker: "left", text: "（一秒被白雪淹到只剩鼻頭）……噗、咳咳！好冷喔全掉我頭上了！" },
      { speaker: "right", text: "哈哈哈！現在你從柴犬變成一隻超稀有的「北極白毛小柴」囉！" },
      { speaker: "left", text: "可惡！快來合照一張，我也要變身成雪國限量版萌寵啦汪！" },
    ],
  },
  72: {
    chapter: "❄️ 第 4 章 · 冬雪暖泉小鎮",
    title: "會飛的雲朵瀏海",
    left: "animal_26",
    right: "animal_01",
    lines: [
      { speaker: "left", text: "嗯咩……完了完了，今天的雪風好大，我的瀏海全飛到眼前啦！" },
      { speaker: "right", text: "喵？難怪你剛剛一直對著一顆雪球說「你好可愛，請問要配對嗎」。" },
      { speaker: "left", text: "什麼？！我以為那是剛洗完澡的綿羊耶！難怪牠一動也不動！" },
      { speaker: "right", text: "別慌，交給本社區首席造型師「橘貓總監」！坐好別亂動喔。" },
      { speaker: "left", text: "（閉眼緊張）你要怎麼弄？不要把我剪成禿頭啦嗯咩！" },
      { speaker: "right", text: "（肉球啪啪撥兩下）登愣！超蓬鬆時尚飛機頭，完成！" },
      { speaker: "left", text: "哇！！鏡子裡這隻也太帥了吧！今天拍團體照我絕對要站 C 位！" },
    ],
  },
  76: {
    chapter: "❄️ 第 4 章 · 冬雪暖泉小鎮",
    title: "暖心熱可可派對",
    left: "animal_27",
    right: "animal_25",
    lines: [
      { speaker: "left", text: "吼嚕～外頭下大雪囉，大家快進木屋喝一杯剛煮好的蜂蜜熱可可！" },
      { speaker: "right", text: "嘰嘰！！好香喔！但總覺得上面少了一點軟綿綿的白雲裝飾耶～" },
      { speaker: "left", text: "糟糕，棉花糖罐子剛才不小心被誰吃光光了……" },
      { speaker: "right", text: "哼哼，幸好你遇上未卜先知的天才！看我的神奇腮幫子魔法——" },
      { speaker: "left", text: "哇！你從左邊臉頰變出一顆、右邊臉頰又變出兩顆超完整棉花糖！" },
      { speaker: "right", text: "（得意挺胸）這叫做「全自動恆溫防潮零食口袋」，隨時為大家服務！" },
      { speaker: "left", text: "哈哈你真的太可愛了！碰杯吧，祝大家的愛心跟熱可可一樣暖暖的！" },
    ],
  },
  80: {
    chapter: "❄️ 第 4 章終章 · 冬雪暖泉小鎮",
    title: "彩虹之梯出現啦！",
    left: "animal_29",
    right: "animal_04",
    lines: [
      { speaker: "left", text: "嘶嘶～✨ 大家快抬頭！我剛剛用彩虹小角施展了一個超級大魔法！" },
      { speaker: "right", text: "呱呱！哇——雪地正中央居然升起一道閃閃發亮的七彩階梯耶！" },
      { speaker: "left", text: "沒錯！只要順著這道階梯往上走，就能直達傳說中的雲端國度喔！" },
      { speaker: "right", text: "真的假的！就是那座有無限棉花糖、彩虹煙火跟大舞台的嘉年華嗎？" },
      { speaker: "left", text: "賓果！而且聽說最後第 100 關還有「終極大慶典」等著大家呢！" },
      { speaker: "right", text: "呱嗚～我腿雖然短短的，但只要搖著屁股衝刺一定第一個登頂！" },
      { speaker: "left", text: "最後 20 關！抓緊我的彩虹披風，【雲端彩虹嘉年華】出發啦！" },
    ],
  },
  84: {
    chapter: "🌈 第 5 章 · 雲端彩虹嘉年華",
    title: "蜜糖煙火總監",
    left: "animal_30",
    right: "animal_05",
    lines: [
      { speaker: "left", text: "嗡嗡！歡迎來到嘉年華後台！我剛研發出「蜂蜜香香彩虹煙火」！" },
      { speaker: "right", text: "哼哼～等一下！煙火怎麼會有蜂蜜香味？那炸開以後能吃嗎？" },
      { speaker: "left", text: "是讓整片雲端空氣變香香用的啦，你不要一直對著發射管深呼吸！" },
      { speaker: "right", text: "可是聞起來超像我夢裡那塊比房子還大的焦糖蜂蜜鬆餅耶……" },
      { speaker: "left", text: "（趕緊張開小翅膀擋住）不行！你現在咬下去，煙火就會在你嘴裡劈啪響啦！" },
      { speaker: "right", text: "哇哈哈那不是變成會冒彩虹泡泡的小豬了嗎！聽起來有點酷耶！" },
      { speaker: "left", text: "別鬧啦～忍耐到第 100 關大通關，我一定為你放一場超豪華的點心煙火！" },
    ],
  },
  88: {
    chapter: "🌈 第 5 章 · 雲端彩虹嘉年華",
    title: "雲朵上的彈跳床",
    left: "animal_06",
    right: "animal_17",
    lines: [
      { speaker: "left", text: "啾啾！大家快來看！我發現這朵白雲比游樂園的彈簧床還要 Q 彈！" },
      { speaker: "right", text: "咩……等、等一下喔……拜託你先不要再跳第五下了……" },
      { speaker: "left", text: "為什麼？彈起來超舒壓的耶！看我一個兔子大迴旋跳——咻！" },
      { speaker: "right", text: "因為我今天剛做完 SPA，這裡不是雲朵，是我蓬鬆的背啊咩——！" },
      { speaker: "left", text: "（瞬間僵在空中）……哇啊對不起！！難怪這朵雲還自帶暖氣！" },
      { speaker: "right", text: "噗，好啦看你嚇到耳朵都打結的份上，原諒你啦！" },
      { speaker: "left", text: "謝謝綿羊哥哥！作為賠禮，這整串超大雲朵棉花糖全部請你吃！" },
    ],
  },
  92: {
    chapter: "🌈 第 5 章 · 雲端彩虹嘉年華",
    title: "終極連擊應援團",
    left: "animal_14",
    right: "animal_22",
    lines: [
      { speaker: "left", text: "嗷！報數啦大家！我們竟然一路過關斬將來到第 92 關了！" },
      { speaker: "right", text: "歐歐！（瘋狂拍鰭）拍手拍到我的圓肚子都在震動啦，太厲害了！" },
      { speaker: "left", text: "我剛才看到播放器主人的眼神在發光，連擊 combo 根本停不下來！" },
      { speaker: "right", text: "連小炸彈跟許願流星都用得超順手，簡直是傳說中的連連看大師！" },
      { speaker: "left", text: "別忘了把加油聲喊到最大聲，讓整個雲端都聽見我們的應援！" },
      { speaker: "right", text: "歐歐！萌寵戰隊——加油加油加油！只剩最後幾關就能衝線囉！" },
      { speaker: "left", text: "看到前面那座閃著金光的彩虹大拱門了嗎？全體衝啊！" },
    ],
  },
  96: {
    chapter: "🌈 第 5 章 · 雲端彩虹嘉年華",
    title: "最後衝刺前夕",
    left: "animal_10",
    right: "animal_01",
    lines: [
      { speaker: "left", text: "汪汪……從春天的野餐墊開始，一轉眼已經第 96 關了呢。" },
      { speaker: "right", text: "喵～我還記得第一關大家有點緊張，結果現在每個都變消除高手了。" },
      { speaker: "left", text: "一路上偷吃草莓蛋糕、企鵝飛撲衝浪、夢遊舔蜂蜜，真的好好玩！" },
      { speaker: "right", text: "最開心的，還是有人一直陪著我們 30 隻萌寵笑到最後呀。" },
      { speaker: "left", text: "（偷偷擦掉一滴感動小眼淚）說好了喔，最後 4 關要拿出最帥的實力！" },
      { speaker: "right", text: "放心！我的肉球已經擦亮準備好了，一起迎接最強的彩虹終極大魔王吧！" },
      { speaker: "left", text: "出發！讓我們用最閃耀的發光粒子雷射，寫下最棒的傳說吧！汪！" },
    ],
  },
  100: {
    chapter: "👑 最終章 · 雲端彩虹嘉年華",
    title: "全 100 關萌寵大慶典！",
    left: "animal_29",
    right: "animal_18",
    lines: [
      { speaker: "left", text: "嘶嘶～✨ 全場煙火齊放！恭喜你制霸全 100 關萌寵連連看大冒險！！" },
      { speaker: "right", text: "太不可思議了……我感動到連頭頂的橘子都在發出七彩金光呢。" },
      { speaker: "left", text: "春櫻、海島、楓林、冬雪、雲端彩虹——每一段回憶都是因為你而閃亮！" },
      { speaker: "right", text: "30 位小夥伴現在正圍成大圓圈，一起為你拍手、唱歌、撒滿花瓣雨喔！" },
      { speaker: "left", text: "這座「榮耀三星傳奇王冠」現在正式頒發給最厲害、最溫柔的你！👑" },
      { speaker: "right", text: "玩累了隨時回首頁牧場摸摸我們，或是泡杯熱茶放空一下再玩一局。" },
      { speaker: "left", text: "快把挑戰連結分享給你的好朋友吧，我們永遠在這裡等你回來同樂喔！🎉" },
    ],
  },
};

export function getStoryForLevel(level) {
  return STORIES[level] || null;
}

const CUSTOM_STORY_CHOICES = {
  4: {
    prompt: "你覺得這塊草莓蛋糕該怎麼辦？",
    options: [
      { label: "🍰 幫小豬一起保守秘密", reply: "小豬感動到鼻頭又沾到奶油：「下次分你最大那塊草莓！」", bonusText: "＋1 ⭐ 秘密謝禮", coins: 1 },
      { label: "🐶 幫柴犬重買一塊豪華版", reply: "柴犬開心轉圈圈：「汪汪！你真是全牧場最講義氣的朋友！」", bonusText: "＋5 秒應援時間", extraSec: 5 },
    ],
  },
  8: {
    prompt: "你要加入橘貓和水豚的發呆大賽嗎？",
    options: [
      { label: "🍊 頭頂橘子一起泡太陽", reply: "水豚滿意點頭：「恭喜你，你已經領悟慢活奧義了。」", bonusText: "＋1 ⭐ 禪意獎勵", coins: 1 },
      { label: "🐱 偷摸橘貓的軟呼呼肉球", reply: "橘貓呼嚕呼嚕：「喵～再摸十秒，Fever 給你加滿氣！」", bonusText: "＋5 秒應援時間", extraSec: 5 },
    ],
  },
  12: {
    prompt: "萌寵們正在吵下一個目的地去哪裡！",
    options: [
      { label: "🌸 留在櫻花樹下繼續野餐", reply: "花瓣飄滿頭頂，大家拍了一張超萌合照！", bonusText: "＋1 ⭐ 合照獎勵", coins: 1 },
      { label: "🧺 先把零食籃全部清空", reply: "小豬立刻舉雙手贊成：「這個決策太有智慧了！」", bonusText: "＋5 秒應援時間", extraSec: 5 },
    ],
  },
  20: {
    prompt: "第 1 章畢業啦！你想送大家什麼紀念品？",
    options: [
      { label: "💐 櫻花編織的友誼手環", reply: "30 隻萌寵興奮舉手：「我們要一起戴著出發去海島！」", bonusText: "＋2 ⭐ 章節大禮", coins: 2 },
      { label: "📸 全員搞怪鬼臉大合照", reply: "結果柴犬眨眼、企鵝滑倒，反而變成最可愛的照片！", bonusText: "＋2 ⭐ 章節大禮", coins: 2 },
    ],
  },
  40: {
    prompt: "海島冒險迎來大高潮，你選擇？",
    options: [
      { label: "🐚 把心願裝進漂流瓶", reply: "鯨魚噴出彩虹水柱：「願望收到啦，一路順風！」", bonusText: "＋2 ⭐ 海島大禮", coins: 2 },
      { label: "🍉 先切一顆冰鎮大西瓜", reply: "海豹拍手歐歐叫：「這才是夏天的靈魂啊！」", bonusText: "＋2 ⭐ 海島大禮", coins: 2 },
    ],
  },
  60: {
    prompt: "秋楓營火夜要加碼什麼表演？",
    options: [
      { label: "🍡 大家圍圈烤棉花糖", reply: "小浣熊不小心把棉花糖烤成黑炭，笑翻全場！", bonusText: "＋2 ⭐ 營火大禮", coins: 2 },
      { label: "🎸 聽狐狸彈秋楓吉他", reply: "溫柔旋律飄過森林，星星也跟著閃爍起來～", bonusText: "＋2 ⭐ 營火大禮", coins: 2 },
    ],
  },
  80: {
    prompt: "暖泉小鎮的最後一夜，怎麼度過？",
    options: [
      { label: "♨️ 邊看雪花邊泡暖呼呼溫泉", reply: "頭頂橘子的水豚大師給了你 100 分！", bonusText: "＋2 ⭐ 暖泉大禮", coins: 2 },
      { label: "⛄ 堆一隻超巨大的萌寵雪人", reply: "羊駝貢獻了最蓬鬆的圍巾，雪人可愛爆表！", bonusText: "＋2 ⭐ 暖泉大禮", coins: 2 },
    ],
  },
  100: {
    prompt: "全 100 關大通關！最想對萌寵們說？",
    options: [
      { label: "🎉 謝謝你們陪我闖完 100 關！", reply: "所有萌寵齊聲歡呼：「我們永遠是最好的連連看夥伴！」", bonusText: "＋3 ⭐ 傳奇謝禮", coins: 3 },
      { label: "🌈 下次還要一起刷滿 300 顆星！", reply: "彩虹獨角獸眨眼：「好呀！傳說中的三星派對等你來～」", bonusText: "＋3 ⭐ 傳奇謝禮", coins: 3 },
    ],
  },
};

export function getStoryChoiceForLevel(level) {
  if (CUSTOM_STORY_CHOICES[level]) return CUSTOM_STORY_CHOICES[level];
  return {
    prompt: "你會怎麼鼓勵這兩隻可愛的萌寵？",
    options: [
      { label: "💖 給牠們一個大大的擁抱", reply: "兩隻萌寵害羞地蹭蹭你，元氣滿滿地準備下一關啦！", bonusText: "＋1 ⭐ 暖心小禮", coins: 1 },
      { label: "👏 鼓掌大喊：你們最棒了！", reply: "萌寵們開心蹦跳：「收到應援！下一關一定更順利！」", bonusText: "＋5 秒應援時間", extraSec: 5 },
    ],
  };
}
