export const categories = [
  { id: "luxury", name: "奢品", desc: "轻奢 / 奢侈品配饰" },
  { id: "beauty", name: "美妆", desc: "护肤 / 彩妆 / 香氛" },
  { id: "fashion", name: "服饰", desc: "服装 / 鞋包 / 运动" },
  { id: "home", name: "家居", desc: "家居 / 家电 / 母婴" },
  { id: "general", name: "综合", desc: "节日营销 / 跨品类" },
];

export const priceRanges = [
  { id: "low", label: "< ¥200", desc: "高频低价" },
  { id: "mid-low", label: "¥200-500", desc: "性价比" },
  { id: "mid-high", label: "¥500-1000", desc: "品质优选" },
  { id: "high", label: "> ¥1000", desc: "高端 / 奢品" },
];

export const audiences = [
  { id: "young", label: "年轻女性", desc: "18-25 岁" },
  { id: "white-collar", label: "都市白领", desc: "26-35 岁" },
  { id: "housewife", label: "家庭主妇", desc: "36+ 岁" },
];

export const cities = [
  "北京", "上海", "广州", "深圳", "杭州", "成都", "南京", "苏州",
  "武汉", "西安", "重庆", "天津", "青岛", "宁波", "厦门", "长沙",
  "郑州", "济南", "合肥", "福州", "昆明", "大连", "沈阳", "其他",
];

export const ageGroups = [
  { id: "18-25", label: "18-25 岁" },
  { id: "26-35", label: "26-35 岁" },
  { id: "36-45", label: "36-45 岁" },
  { id: "46+", label: "46 岁以上" },
];

export const samplePersona = {
  code: "MZ-ZD-WB",
  name: "Mia 阿敏",
  positioning: "Shanghai · 混油皮 · skincare notes · 只写自己试过的",
  dimensions: [
    { label: "内容方向", value: "专业测评 + 成分解析", iconKey: "content" },
    { label: "视觉风格", value: "明亮高饱和 + 梳妆台场景", iconKey: "visual" },
    { label: "话术语气", value: "闺蜜款 · 真诚亲切", iconKey: "tone" },
    { label: "更新频率", value: "每周 3-5 条", iconKey: "schedule" },
  ],
  platformWeight: [
    { name: "小红书", weight: 40 },
    { name: "抖音", weight: 35 },
    { name: "视频号", weight: 15 },
    { name: "微信", weight: 10 },
  ],
  nicknames: [
    { text: "小敏的成分笔记", reason: "代号 + 「成分笔记」契合专业人设" },
    { text: "敏敏护肤实验室", reason: "「实验室」强化专业感" },
    { text: "敏 · 成分党", reason: "极简风,适合年轻白领" },
  ],
  bios: [
    { text: "爱琢磨成分的打工人 · 护肤只信自己试出来的", reason: "兴趣标签 + 语气自然" },
    { text: "坐标上海 · 混油皮 · 记录空瓶和踩雷", reason: "城市与肤质增加真实感" },
    { text: "慢更 · 把复杂配方翻译成能听懂的话", reason: "内容预期不说教、不喊买" },
  ],
};

export const sampleProducts = [
  {
    id: "P001", name: "XX 烟酰胺精华液 30ml", brand: "XX",
    originalPrice: 580, outletsPrice: 298, discount: 49, matchScore: 92,
    reasons: ["品类完美匹配", "价格在区间", "近7天热度TOP10"],
    glyph: "droplet",
  },
  {
    id: "P002", name: "YY 视黄醇晚霜 50ml", brand: "YY",
    originalPrice: 880, outletsPrice: 458, discount: 48, matchScore: 88,
    reasons: ["成分匹配人设", "适合白领", "复购率高"],
    glyph: "moon",
  },
  {
    id: "P003", name: "ZZ 玻尿酸面膜套盒", brand: "ZZ",
    originalPrice: 360, outletsPrice: 198, discount: 45, matchScore: 85,
    reasons: ["新人易入手", "礼盒装", "节日热销"],
    glyph: "sparkles",
  },
  {
    id: "P004", name: "AA 维C精华液 15ml", brand: "AA",
    originalPrice: 680, outletsPrice: 358, discount: 47, matchScore: 81,
    reasons: ["成分热度高", "客单合适"],
    glyph: "citrus",
  },
  {
    id: "P005", name: "BB 氨基酸洁面 120ml", brand: "BB",
    originalPrice: 280, outletsPrice: 158, discount: 44, matchScore: 78,
    reasons: ["高频复购品", "敏感肌适用"],
    glyph: "flask",
  },
];

export const sampleContent = {
  xiaohongshu: {
    title: "成分党必入!这瓶烟酰胺让我重新爱上肌肤",
    coverGlyph: "droplet",
    body: "姐妹们!最近真的被这瓶 XX 烟酰胺精华惊艳到了!作为一个常年研究成分的打工人,我太懂选对一瓶精华有多重要了。这瓶 5% 烟酰胺浓度刚刚好,既能温和提亮,又不会让敏感肌闹脾气~这次入手价挺友好,算是我今年最值的一笔护肤开销!\n\n使用感受:\n· 质地清爽不黏腻,夏天也能用\n· 上脸 2 周肤色明显匀亮\n· 痘印淡化速度肉眼可见",
    tags: ["#护肤", "#成分党", "#烟酰胺", "#空瓶记", "#敏感肌"],
  },
  douyin: {
    duration: "30 秒",
    hook: "这瓶精华我盲买都不亏",
    scenes: [
      "0-3s · 手持产品特写,直击镜头",
      "3-10s · 翻转产品看成分表,旁白:5% 浓度刚刚好",
      "10-20s · 上脸过程 + 前后对比",
      "20-27s · 价格对比图:日常价 ¥580 vs 这次入手 ¥298",
      "27-30s · 点关注,看个人主页",
    ],
    bgm: "轻快电子风 / 90BPM",
  },
  wechat: {
    style1: {
      tag: "产品款",
      text: "刚到的烟酰胺精华,5% 浓度配方,温和又有效。我这边到手价比专柜温柔不少,有想了解的姐妹可以留言问我怎么挑的。",
    },
    style2: {
      tag: "故事款",
      text: "今天来了一位老客户,说用了上次推荐的烟酰胺精华三周,同事都夸她气色变好了。这种被信任的感觉真的太治愈了~",
    },
    style3: {
      tag: "活动款",
      text: "这周五打算整理一波近期爱用,XX 烟酰胺精华也在清单里,叠完券后价格还不错,需要的姐妹可以蹲一下我晚上的图文。",
    },
  },
  shipinhao: {
    text: "成分党的快乐就这么简单!同一瓶东西,这次入手价比专柜温柔一截,效果还是那套配方~",
  },
};

export const aiDisclosureText = "本内容由 AI 辅助生成,发布前请按各平台规则完成必要的身份与利益相关说明";

export const dashboardStats = [
  { label: "我的账号", value: "8", trend: "+2 本月" },
  { label: "累计粉丝", value: "12.4k", trend: "+1.2k 本周" },
  { label: "本月内容", value: "86", trend: "+38% 环比" },
  { label: "成交订单", value: "47", trend: "+15 本周" },
];

export const recentPersonas = [
  { code: "MZ-ZD-WB", name: "成分顾问", category: "美妆", createdAt: "今天 14:32", status: "active" },
  { code: "FS-ZD-WB", name: "通勤穿搭师", category: "服饰", createdAt: "昨天 09:15", status: "active" },
  { code: "JJ-DD-JT", name: "家庭好物管家", category: "家居", createdAt: "3 天前", status: "draft" },
];
