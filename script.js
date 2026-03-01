"use strict";

const ui = {
  setupPanel: document.getElementById("setupPanel"),
  gamePanel: document.getElementById("gamePanel"),
  founderInput: document.getElementById("founderInput"),
  industrySelect: document.getElementById("industrySelect"),
  startBtn: document.getElementById("startBtn"),
  monthStage: document.getElementById("monthStage"),
  cashValue: document.getElementById("cashValue"),
  mrrValue: document.getElementById("mrrValue"),
  cashflowValue: document.getElementById("cashflowValue"),
  usersValue: document.getElementById("usersValue"),
  runwayValue: document.getElementById("runwayValue"),
  stageName: document.getElementById("stageName"),
  stageObjective: document.getElementById("stageObjective"),
  stageDeadline: document.getElementById("stageDeadline"),
  barsContainer: document.getElementById("barsContainer"),
  storyTitle: document.getElementById("storyTitle"),
  storyContent: document.getElementById("storyContent"),
  eventTitle: document.getElementById("eventTitle"),
  eventContent: document.getElementById("eventContent"),
  optionsContainer: document.getElementById("optionsContainer"),
  logList: document.getElementById("logList"),
  resultModal: document.getElementById("resultModal"),
  resultTitle: document.getElementById("resultTitle"),
  resultSummary: document.getElementById("resultSummary"),
  resultStats: document.getElementById("resultStats"),
  restartBtn: document.getElementById("restartBtn"),
};

const INDUSTRIES = {
  saas: {
    label: "B2B SaaS",
    arpu: 160,
    growthFactor: 1,
    salaryPerHead: 1.8,
    infraFactor: 1,
    launchThreshold: 34,
    seedUsers: 80,
    initialCash: 130,
    complianceBase: 72,
  },
  consumer: {
    label: "消费品牌 DTC",
    arpu: 72,
    growthFactor: 1.2,
    salaryPerHead: 1.5,
    infraFactor: 0.82,
    launchThreshold: 30,
    seedUsers: 140,
    initialCash: 120,
    complianceBase: 65,
  },
  hardtech: {
    label: "硬科技 / AI 硬件",
    arpu: 260,
    growthFactor: 0.75,
    salaryPerHead: 2.2,
    infraFactor: 1.25,
    launchThreshold: 42,
    seedUsers: 45,
    initialCash: 170,
    complianceBase: 75,
  },
};

const STAGES = [
  {
    name: "关卡1：立项生死线",
    deadline: 4,
    objective: "第4个月结束前，推出可用MVP并获得至少50名真实体验用户。",
    pass: (s) => s.launched && s.users >= 50,
  },
  {
    name: "关卡2：第一批付费用户",
    deadline: 9,
    objective: "第9个月结束前，用户数>=300，留存>=25%，口碑>=50。",
    pass: (s) => s.users >= 300 && s.retention >= 25 && s.reputation >= 50,
  },
  {
    name: "关卡3：PMF 验证",
    deadline: 14,
    objective: "第14个月结束前，用户数>=3000，连续2个月净现金流不为负。",
    pass: (s) => s.users >= 3000 && s.consecutivePositiveCashflow >= 2,
  },
  {
    name: "关卡4：融资审判日",
    deadline: 20,
    objective: "第20个月结束前，投资人信任>=68，合规>=60，现金跑道>=6个月。",
    pass: (s) => s.investorTrust >= 68 && s.compliance >= 60 && runwayMonths(s) >= 6,
  },
  {
    name: "终局关：规模化生存",
    deadline: 24,
    objective: "第24个月结束前，用户数>=15000，连续3个月正现金流，健康>=35，士气>=45。",
    pass: (s) =>
      s.users >= 15000 &&
      s.consecutivePositiveCashflow >= 3 &&
      s.health >= 35 &&
      s.morale >= 45,
  },
];

const BAR_DEFS = [
  { key: "health", label: "创始人健康", goodHigh: true },
  { key: "morale", label: "团队士气", goodHigh: true },
  { key: "product", label: "产品成熟度", goodHigh: true },
  { key: "reputation", label: "市场口碑", goodHigh: true },
  { key: "investorTrust", label: "投资人信任", goodHigh: true },
  { key: "compliance", label: "合规指数", goodHigh: true },
  { key: "retention", label: "用户留存", goodHigh: true },
  { key: "techDebt", label: "技术债务", goodHigh: false },
];

const STAGE_EVENTS = {
  0: [
    {
      id: "mvp_scope_creep",
      title: "需求膨胀夜",
      description:
        "凌晨 00:47，产品群里又冒出 11 条新需求。CTO看着我：\"再这样，MVP永远上线不了。\"",
      options: [
        {
          text: "砍掉80%需求，只保留核心闭环",
          impact: "进度 +11，士气 +4，口碑 -2，技术债务 -4",
          delta: { product: 11, morale: 4, reputation: -2, investorTrust: 2, techDebt: -4 },
          after: "我咬牙砍需求，告诉团队：先活下来，再谈完美。",
        },
        {
          text: "全部都做，追求一次惊艳",
          impact: "进度 +4，士气 -6，健康 -5，技术债务 +8",
          delta: { product: 4, morale: -6, health: -5, techDebt: 8, reputation: 2 },
          after: "我选择全做，会议室灯亮到天亮。",
        },
        {
          text: "临时招一位资深产品经理救火",
          impact: "现金 -12，进度 +7，士气 +3，团队 +1",
          delta: { cash: -12, product: 7, morale: 3, investorTrust: 1, teamSize: 1 },
          after: "我花了高价把人请来，赌他能帮我们少走弯路。",
        },
      ],
    },
    {
      id: "founder_salary",
      title: "工资条前的沉默",
      description:
        "财务把本月工资表推给我。账上钱不多，合伙人问：\"创始团队要不要先停薪？\"",
      options: [
        {
          text: "创始团队停薪 2 个月",
          impact: "现金 +5，士气 -3，健康 -2，投资人信任 +2",
          delta: { cash: 5, morale: -3, health: -2, investorTrust: 2 },
          after: "我先把自己的工资划掉，办公室里一阵沉默。",
        },
        {
          text: "保留基础薪资，稳住核心成员",
          impact: "现金 -4，士气 +2，健康 +1",
          delta: { cash: -4, morale: 2, health: 1 },
          after: "我决定保留底薪，至少别让伙伴觉得我在硬撑他们。",
        },
        {
          text: "找家里借钱补窟窿",
          impact: "现金 +18，债务 +10，投资人信任 -2",
          delta: { cash: 18, debt: 10, morale: 1, investorTrust: -2, reputation: -1 },
          after: "我给家里打了电话，挂断后盯着天花板很久。",
        },
      ],
    },
    {
      id: "user_interview",
      title: "去不去见真实用户",
      description:
        "本周原计划冲开发，但一个导师建议我：\"先去做20个深访，不然你可能在造没人要的东西。\"",
      options: [
        {
          text: "亲自去做线下深访",
          impact: "现金 -3，进度 +8，口碑 +4，留存 +3",
          delta: { cash: -3, product: 8, reputation: 4, retention: 3, health: -1 },
          after: "我背着电脑跑了几天，听到不少刺耳但有用的话。",
        },
        {
          text: "线上问卷替代，节省时间",
          impact: "现金 -1，进度 +3，口碑 +1",
          delta: { cash: -1, product: 3, reputation: 1 },
          after: "我选择了问卷，数据看起来漂亮，但温度不够。",
        },
        {
          text: "先写代码，访谈以后再说",
          impact: "进度 +5，口碑 -4，留存 -4，技术债务 +3",
          delta: { product: 5, reputation: -4, retention: -4, techDebt: 3 },
          after: "我压下调研，继续冲代码，心里却有点发虚。",
        },
      ],
    },
    {
      id: "outsource_shortcut",
      title: "外包捷径诱惑",
      description:
        "有外包团队承诺 3 周交完整原型，价格低得离谱。CTO提醒我：\"便宜往往是最贵的。\"",
      options: [
        {
          text: "接外包，先把版本做出来",
          impact: "现金 +2，进度 +6，士气 -4，技术债务 +10",
          delta: { cash: 2, product: 6, morale: -4, techDebt: 10 },
          after: "我走了捷径，速度有了，隐患也埋下了。",
        },
        {
          text: "内部硬扛，周末加班冲刺",
          impact: "进度 +8，健康 -4，士气 -3，技术债务 +3",
          delta: { product: 8, health: -4, morale: -3, techDebt: 3 },
          after: "我带队连轴转，进度上来了，人也快被榨干。",
        },
        {
          text: "放缓节奏，优先代码质量",
          impact: "进度 +5，技术债务 -6，投资人信任 -3",
          delta: { product: 5, techDebt: -6, investorTrust: -3, reputation: 1 },
          after: "我选择慢一点，但代码至少能撑住下一轮迭代。",
        },
      ],
    },
    {
      id: "registration_delay",
      title: "工商与合同卡点",
      description:
        "财务说资质流程卡住了，如果继续拖，后续签约和回款都会受影响。",
      options: [
        {
          text: "请专业法务团队尽快梳理",
          impact: "现金 -5，合规 +10，投资人信任 +3",
          delta: { cash: -5, compliance: 10, investorTrust: 3 },
          after: "我花钱买确定性，先把底层风险补齐。",
        },
        {
          text: "先让熟人帮忙处理",
          impact: "现金 -1，合规 +2",
          delta: { cash: -1, compliance: 2 },
          after: "我走了熟人通道，能过就过，先顶住。",
        },
        {
          text: "暂时不管，优先上线再说",
          impact: "合规 -10，投资人信任 -4",
          delta: { compliance: -10, investorTrust: -4 },
          after: "我把合规问题压后了，但心里知道这是颗雷。",
        },
      ],
    },
  ],
  1: [
    {
      id: "pricing_conflict",
      title: "收费策略争论",
      description:
        "首批用户愿意试用，但付费转化一般。团队在争论：先要增长，还是先要收入？",
      options: [
        {
          text: "改成低门槛免费试用",
          impact: "用户 +90，口碑 +3，ARPU -12%，现金 -2",
          delta: { users: 90, reputation: 3, arpuMultiplier: -0.12, cash: -2, retention: 2 },
          after: "我决定先把漏斗做大，账面收入只能先忍着。",
        },
        {
          text: "坚持订阅收费，过滤低意向用户",
          impact: "用户 -20，投资人信任 +2，ARPU +10%",
          delta: { users: -20, investorTrust: 2, arpuMultiplier: 0.1, reputation: -1 },
          after: "我把价格立住，接受增长放缓的代价。",
        },
        {
          text: "做分层套餐，给用户升级路径",
          impact: "用户 +35，进度 +3，ARPU +4%，技术债务 +2",
          delta: { users: 35, product: 3, arpuMultiplier: 0.04, techDebt: 2 },
          after: "我把套餐拆细，兼顾转化和单客价值。",
        },
      ],
    },
    {
      id: "first_outage",
      title: "第一次服务宕机",
      condition: (s) => s.launched && s.users > 120,
      description:
        "周一早高峰服务挂了 47 分钟，客户群里已经在刷屏。每一分钟都在掉信任。",
      options: [
        {
          text: "全员回滚，今晚修完核心稳定性",
          impact: "现金 -2，口碑 +3，士气 +2，健康 -3，技术债务 -5",
          delta: { cash: -2, reputation: 3, morale: 2, health: -3, techDebt: -5 },
          after: "我带着技术团队守在电脑前，一行行查日志。",
        },
        {
          text: "把责任归给云厂商，先止损公关",
          impact: "现金 +1，口碑 -8，投资人信任 -3",
          delta: { cash: 1, reputation: -8, investorTrust: -3 },
          after: "我试图甩锅，短期省事，但团队气氛更沉了。",
        },
        {
          text: "公开致歉并补偿受影响客户",
          impact: "现金 -4，口碑 +6，投资人信任 +2",
          delta: { cash: -4, reputation: 6, investorTrust: 2, morale: 1 },
          after: "我直接在群里道歉并给补偿，至少把诚意拿出来。",
        },
      ],
    },
    {
      id: "support_overload",
      title: "客服崩盘边缘",
      description:
        "工单量突然翻倍，回复延迟已经超过24小时。用户开始在社媒吐槽服务差。",
      options: [
        {
          text: "我亲自下场做客服，先稳情绪",
          impact: "留存 +6，口碑 +5，健康 -4",
          delta: { retention: 6, reputation: 5, health: -4, product: -1 },
          after: "我把自己拉进客服班表，第一次真切听见用户骂声。",
        },
        {
          text: "立即扩招2名客服",
          impact: "现金 -8，团队 +2，留存 +5，士气 +2",
          delta: { cash: -8, teamSize: 2, retention: 5, morale: 2 },
          after: "我决定先把服务面补上，哪怕短期更烧钱。",
        },
        {
          text: "用机器人自动回复先顶住",
          impact: "现金 -1，留存 -4，口碑 -5，技术债务 +2",
          delta: { cash: -1, retention: -4, reputation: -5, techDebt: 2 },
          after: "我选择自动化顶一顶，用户的不满也被放大了。",
        },
      ],
    },
    {
      id: "channel_partner",
      title: "渠道合作邀约",
      description:
        "一个头部渠道愿意给曝光，但要求排他条款。签了可能快速拉新，不签就慢慢爬。",
      options: [
        {
          text: "签排他协议，换取快速增长",
          impact: "用户 +160，现金 -3，合规 -4，口碑 +2",
          delta: { users: 160, cash: -3, compliance: -4, reputation: 2 },
          after: "我签了排他，增长拉起来了，控制权却少了一点。",
        },
        {
          text: "先做非排他试点合作",
          impact: "用户 +80，现金 -2，口碑 +2，投资人信任 +1",
          delta: { users: 80, cash: -2, reputation: 2, investorTrust: 1 },
          after: "我只签试点，先验证ROI再决定长期绑定。",
        },
        {
          text: "拒绝合作，继续靠自然增长",
          impact: "用户 +20，进度 +4，现金 +1，投资人信任 -1",
          delta: { users: 20, product: 4, cash: 1, investorTrust: -1 },
          after: "我选择慢一点，至少方向还在自己手里。",
        },
      ],
    },
    {
      id: "custom_demand",
      title: "大客户定制诱惑",
      description:
        "一个潜在大客户愿意立刻签单，但要求专属功能。团队担心主线会被拖偏。",
      options: [
        {
          text: "接定制单，先拿现金和背书",
          impact: "现金 +12，用户 +40，进度 +5，技术债务 +6",
          delta: { cash: 12, users: 40, product: 5, techDebt: 6, morale: -2 },
          after: "我接了大单，现金好看了，路线也开始分叉。",
        },
        {
          text: "拒绝定制，坚持产品路线",
          impact: "口碑 -2，投资人信任 +2，进度 +3，技术债务 -3",
          delta: { reputation: -2, investorTrust: 2, product: 3, techDebt: -3 },
          after: "我拒绝了订单，告诉团队我们不为单一客户重写未来。",
        },
        {
          text: "报高价做轻定制，控制范围",
          impact: "现金 +7，用户 +10，投资人信任 +1",
          delta: { cash: 7, users: 10, reputation: -1, investorTrust: 1 },
          after: "我抬高报价并缩小范围，尽量把风险框住。",
        },
      ],
    },
  ],
  2: [
    {
      id: "churn_alarm",
      title: "留存警报",
      condition: (s) => s.users >= 500,
      description:
        "数据组汇报：新增还在涨，但次月留存在下滑。团队开始担心只是\"漏斗幻觉\"。",
      options: [
        {
          text: "重做新手引导与激活路径",
          impact: "进度 +7，留存 +8，现金 -4",
          delta: { product: 7, retention: 8, cash: -4 },
          after: "我把拉新预算转向激活链路，先把漏水的桶补上。",
        },
        {
          text: "发优惠券补贴留存",
          impact: "现金 -6，留存 +5，用户 +90，ARPU -6%",
          delta: { cash: -6, retention: 5, users: 90, arpuMultiplier: -0.06 },
          after: "我用补贴换留存，知道这只是买时间。",
        },
        {
          text: "继续猛拉新，先做规模",
          impact: "用户 +150，留存 -7，口碑 -3，投资人信任 -2",
          delta: { users: 150, retention: -7, reputation: -3, investorTrust: -2 },
          after: "我继续冲规模，增长曲线好看了，产品根基却更虚。",
        },
      ],
    },
    {
      id: "sales_hire",
      title: "销售组织是否升级",
      description:
        "现在单靠创始人卖单已到极限。要不要花钱请有经验的销售负责人？",
      options: [
        {
          text: "高薪请一位资深销售负责人",
          impact: "现金 -10，团队 +1，用户 +120，投资人信任 +3",
          delta: { cash: -10, teamSize: 1, users: 120, investorTrust: 3, morale: 1 },
          after: "我下决心补齐销售中台，希望组织不再只靠我。",
        },
        {
          text: "内部提拔，低成本试错",
          impact: "现金 -2，用户 +40，士气 -1",
          delta: { cash: -2, users: 40, morale: -1 },
          after: "我先内部提拔，速度一般，但能先跑起来。",
        },
        {
          text: "不扩编，我继续亲自谈单",
          impact: "现金 +1，用户 +70，健康 -5，投资人信任 -1",
          delta: { cash: 1, users: 70, health: -5, investorTrust: -1 },
          after: "我继续亲自扛，成交还行，人却快透支了。",
        },
      ],
    },
    {
      id: "competitor_copy",
      title: "竞品复制并降价",
      description:
        "竞品上线了和我们几乎一样的功能，还公开降价 20%。市场一下子躁动起来。",
      options: [
        {
          text: "跟着降价，守住用户盘子",
          impact: "用户 +160，现金 -3，ARPU -10%",
          delta: { users: 160, cash: -3, arpuMultiplier: -0.1, reputation: 1 },
          after: "我跟了价格战，心里清楚这会拖慢盈利时间。",
        },
        {
          text: "坚持价格，主打服务与体验",
          impact: "留存 +6，口碑 +4，进度 +2",
          delta: { retention: 6, reputation: 4, product: 2 },
          after: "我把资源砸在体验上，打算靠价值而不是最低价。",
        },
        {
          text: "投放对比营销，正面反击",
          impact: "现金 -5，用户 +90，口碑 +2，合规 -2",
          delta: { cash: -5, users: 90, reputation: 2, investorTrust: 2, compliance: -2 },
          after: "我主动打公开战，声量上去了，合规风险也提高了。",
        },
      ],
    },
    {
      id: "enterprise_rfp",
      title: "企业级招标",
      condition: (s) => s.users >= 1000,
      description:
        "一家头部客户发来RFP，拿下就能大幅抬升收入，但要快速做不少企业能力。",
      options: [
        {
          text: "全力冲标，按客户要求定制",
          impact: "现金 +25，用户 +180，进度 +4，技术债务 +10",
          delta: { cash: 25, users: 180, product: 4, techDebt: 10, morale: -4, compliance: 2 },
          after: "我把团队压到招标线，换来了可观现金和背书。",
        },
        {
          text: "联合实施伙伴一起拿单",
          impact: "现金 +10，用户 +120，投资人信任 +3，口碑 +2",
          delta: { cash: 10, users: 120, investorTrust: 3, reputation: 2 },
          after: "我找了外部伙伴分担交付压力，收益更稳但毛利更薄。",
        },
        {
          text: "放弃招标，聚焦标准化产品",
          impact: "进度 +5，技术债务 -4，用户 +60，投资人信任 -2",
          delta: { product: 5, techDebt: -4, users: 60, investorTrust: -2 },
          after: "我放弃大单，换取产品路线的纯粹性。",
        },
      ],
    },
    {
      id: "marketing_roi",
      title: "投放ROI拐点",
      description:
        "增长团队说再加预算可以冲规模，但数据同学提醒：边际ROI已经在下滑。",
      options: [
        {
          text: "加倍投放，抢下窗口期",
          impact: "现金 -10，用户 +260，营销强度 +0.6",
          delta: { cash: -10, users: 260, marketingIntensity: 0.6, reputation: 1 },
          after: "我决定重注投放，曲线瞬间抬头，成本也陡起来了。",
        },
        {
          text: "做漏斗实验，按数据精细优化",
          impact: "现金 -4，用户 +170，进度 +4，留存 +3",
          delta: { cash: -4, users: 170, product: 4, retention: 3 },
          after: "我让团队把每一段漏斗都拆开看，增长没那么炸裂但更健康。",
        },
        {
          text: "先砍预算，保现金跑道",
          impact: "现金 +5，用户 -70，投资人信任 -3，营销强度 -0.5",
          delta: { cash: 5, users: -70, investorTrust: -3, marketingIntensity: -0.5 },
          after: "我收紧预算，数字不好看，但账面压力明显缓了。",
        },
      ],
    },
  ],
  3: [
    {
      id: "due_diligence",
      title: "尽调清单压顶",
      description:
        "意向投资方发来 120 项尽调清单。财务、合同、代码归属，任何一项都可能拖垮进程。",
      options: [
        {
          text: "补齐财务与法务体系，按标准来",
          impact: "现金 -6，合规 +10，投资人信任 +6",
          delta: { cash: -6, compliance: 10, investorTrust: 6, morale: -1 },
          after: "我决定硬着头皮把底账做干净，先把未来风险降下来。",
        },
        {
          text: "先美化数据，尽快过会",
          impact: "投资人信任 +2，口碑 -3，合规 -8",
          delta: { investorTrust: 2, reputation: -3, compliance: -8 },
          after: "我让报表更好看了一点，但知道这不是长久之计。",
        },
        {
          text: "请兼职CFO和律师团队托底",
          impact: "现金 -9，合规 +7，投资人信任 +5，团队 +1",
          delta: { cash: -9, compliance: 7, investorTrust: 5, teamSize: 1 },
          after: "我找了外部专业团队，代价不低，但明显更稳。",
        },
      ],
    },
    {
      id: "down_round_offer",
      title: "低估值救命钱",
      description:
        "市场转冷，有基金愿意投，但估值低于上一轮预期很多。签不签，都是痛。",
      options: [
        {
          text: "接受低估值，先活下来",
          impact: "现金 +120，投资人信任 -4，士气 -5",
          delta: { cash: 120, investorTrust: -4, morale: -5, reputation: -2 },
          after: "我签了低估值条款，心里很难受，但公司续命了。",
        },
        {
          text: "拒绝并收缩开支，争取更好窗口",
          impact: "团队 -1，现金 +4，健康 -2，投资人信任 +2",
          delta: { teamSize: -1, cash: 4, health: -2, investorTrust: 2, morale: -1 },
          after: "我拒绝了，开始勒紧裤腰带，赌市场会给我们第二次机会。",
        },
        {
          text: "走可转债，延后估值博弈",
          impact: "现金 +70，债务 +60，投资人信任 +1",
          delta: { cash: 70, debt: 60, investorTrust: 1, morale: -1 },
          after: "我选择可转债，把估值问题往后推了一步。",
        },
      ],
    },
    {
      id: "layoff_debate",
      title: "裁员还是共扛",
      description:
        "财务模型显示，若不降本，跑道会在半年内见底。管理层会上，空气像结了冰。",
      options: [
        {
          text: "裁掉20%团队，先保组织存活",
          impact: "团队减少，现金 +8，士气 -10，口碑 -3",
          delta: { cash: 8, morale: -10, reputation: -3, health: -2 },
          apply: (s) => {
            const cut = Math.max(1, Math.floor(s.teamSize * 0.2));
            s.teamSize -= cut;
          },
          after: "我签下裁员名单，那一刻我知道这辈子都忘不了。",
        },
        {
          text: "不裁员，创始团队继续停薪",
          impact: "现金 +4，士气 +3，健康 -3，投资人信任 -1",
          delta: { cash: 4, morale: 3, health: -3, investorTrust: -1 },
          after: "我决定不动团队，把压力先吃在自己身上。",
        },
        {
          text: "全员降薪 15%，争取共识",
          impact: "现金 +6，士气 -5，投资人信任 +1",
          delta: { cash: 6, morale: -5, reputation: -1, investorTrust: 1 },
          after: "我把真实情况摊开讲，大家接受了，但信任也受了伤。",
        },
      ],
    },
    {
      id: "media_exposure",
      title: "媒体深度采访",
      description:
        "知名媒体要做你的一期专访，问题会很尖锐：现金流、裁员、增长质量都会被问。",
      options: [
        {
          text: "正面回应所有问题，保持透明",
          impact: "口碑 +8，投资人信任 +4，健康 -2",
          delta: { reputation: 8, investorTrust: 4, health: -2 },
          after: "我决定把难题讲清楚，至少让外界看到我们的诚意。",
        },
        {
          text: "买软文包装，控制叙事",
          impact: "现金 -5，口碑 +4，投资人信任 +1",
          delta: { cash: -5, reputation: 4, investorTrust: 1 },
          after: "我选择了可控叙事，效果不错，但有些心虚。",
        },
        {
          text: "低调回绝，避免放大风险",
          impact: "口碑 -2，投资人信任 -3，士气 +1",
          delta: { reputation: -2, investorTrust: -3, morale: 1 },
          after: "我没有接采访，短期安静，外界却多了猜测。",
        },
      ],
    },
    {
      id: "clause_trap",
      title: "条款博弈",
      description:
        "Term Sheet 里有较重的清算优先权条款。法务提醒：这会影响你未来每一轮。",
      options: [
        {
          text: "坚持公平条款，慢一点也谈",
          impact: "投资人信任 +3，健康 -1",
          delta: { investorTrust: 3, health: -1 },
          after: "我咬住条款底线，不想把未来都抵押出去。",
        },
        {
          text: "直接签，换更大金额",
          impact: "现金 +180，投资人信任 -6，士气 -4",
          delta: { cash: 180, investorTrust: -6, morale: -4, reputation: -3 },
          after: "我签了重条款，账上变厚了，心里的不安也变厚了。",
        },
        {
          text: "让律师团队重新谈判",
          impact: "现金 -4，投资人信任 +5，合规 +4",
          delta: { cash: -4, investorTrust: 5, compliance: 4 },
          after: "我让律师反复打磨条款，慢一点，但后患更少。",
        },
      ],
    },
  ],
  4: [
    {
      id: "expansion_choice",
      title: "规模化扩张抉择",
      description:
        "增长曲线很漂亮，董事会催你开新城市。你知道扩张太快，现金和管理都会被拉扯。",
      options: [
        {
          text: "一次开3个城市，抢时间窗口",
          impact: "现金 -25，用户 +900，合规 -4，增长动量 +1",
          delta: { cash: -25, users: 900, compliance: -4, morale: -2, growthMomentum: 1 },
          after: "我踩下油门冲扩张，组织压力瞬间翻倍。",
        },
        {
          text: "分阶段扩张，先做样板市场",
          impact: "现金 -10，用户 +450，口碑 +4，投资人信任 +2",
          delta: { cash: -10, users: 450, reputation: 4, investorTrust: 2 },
          after: "我按阶段推进，把增长和执行风险都放在可控区间。",
        },
        {
          text: "暂停扩张，先打磨单位经济模型",
          impact: "现金 +6，用户 +120，进度 +3，投资人信任 -2",
          delta: { cash: 6, users: 120, product: 3, investorTrust: -2 },
          after: "我按住冲动，先把每单利润算明白。",
        },
      ],
    },
    {
      id: "culture_break",
      title: "文化断层",
      description:
        "团队从十几人扩到几十人后，协作明显变慢。老员工抱怨：\"公司不像以前了。\"",
      options: [
        {
          text: "做管理训练营，统一协作方式",
          impact: "现金 -6，士气 +10，留存 +4",
          delta: { cash: -6, morale: 10, retention: 4 },
          after: "我把管理机制补齐，虽然慢了点，但组织开始重新对齐。",
        },
        {
          text: "继续高压冲刺，结果导向优先",
          impact: "用户 +260，士气 -8，健康 -4",
          delta: { users: 260, morale: -8, health: -4 },
          after: "我继续压强度，数字涨了，人心却在掉。",
        },
        {
          text: "引入资深HRBP稳定团队",
          impact: "现金 -4，士气 +6，口碑 +2，团队 +1",
          delta: { cash: -4, morale: 6, reputation: 2, teamSize: 1 },
          after: "我补了组织能力，成本增加了，但团队明显更稳。",
        },
      ],
    },
    {
      id: "profit_vs_growth",
      title: "利润与增长冲突",
      description:
        "董事会希望尽快盈利，市场部却说再冲一个季度就能拿更大份额。你必须拍板。",
      options: [
        {
          text: "转向盈利优先，收缩投放",
          impact: "现金 +8，用户 -120，投资人信任 +2，营销强度 -0.5",
          delta: { cash: 8, users: -120, investorTrust: 2, marketingIntensity: -0.5 },
          after: "我把方向转向盈利，增长短期放慢，但现金压力明显下降。",
        },
        {
          text: "继续重投增长，做规模壁垒",
          impact: "现金 -12，用户 +420，营销强度 +0.7，士气 +1",
          delta: { cash: -12, users: 420, marketingIntensity: 0.7, morale: 1 },
          after: "我选择继续抢份额，账上更紧，曲线更陡。",
        },
        {
          text: "做混合策略：保ROI的前提下扩张",
          impact: "现金 -4，用户 +240，留存 +4，投资人信任 +3，进度 +3",
          delta: { cash: -4, users: 240, retention: 4, investorTrust: 3, product: 3 },
          after: "我要求所有增长动作必须看回收周期，宁可慢一点也不失控。",
        },
      ],
    },
    {
      id: "compliance_risk",
      title: "合规抽检风险",
      description:
        "法务收到通知：监管可能抽检你们的数据与合同流程。任何瑕疵都可能被放大。",
      options: [
        {
          text: "立即做全量内部审计",
          impact: "现金 -7，合规 +12，投资人信任 +4",
          delta: { cash: -7, compliance: 12, investorTrust: 4 },
          after: "我立刻停下部分项目做审计，先把底盘稳住。",
        },
        {
          text: "先修最明显问题，低成本应对",
          impact: "现金 -2，合规 -6，口碑 -4",
          delta: { cash: -2, compliance: -6, reputation: -4 },
          after: "我做了最低限度修补，短期省钱，风险并没真正消失。",
        },
        {
          text: "拖一拖再说，先冲业绩",
          impact: "现金 +1，合规 -14，投资人信任 -6，口碑 -6",
          delta: { cash: 1, compliance: -14, investorTrust: -6, reputation: -6 },
          after: "我把风险往后推，知道这迟早会回来找我。",
        },
      ],
    },
    {
      id: "founder_burnout",
      title: "创始人过载",
      condition: (s) => s.health < 70,
      description:
        "你连续两周睡眠不足 5 小时。联创提醒：\"你再这么撑，先倒下的会是你自己。\"",
      options: [
        {
          text: "强制休息3天，授权COO接管例会",
          impact: "健康 +9，士气 +4，用户 -80",
          delta: { health: 9, morale: 4, users: -80, investorTrust: 1 },
          after: "我第一次把手机调成勿扰，醒来后脑子清醒了很多。",
        },
        {
          text: "继续硬扛，关键节点不能停",
          impact: "健康 -8，用户 +130，士气 -3",
          delta: { health: -8, users: 130, morale: -3 },
          after: "我还是扛着往前冲，数字没掉，但身体明显在报警。",
        },
        {
          text: "请教练做压力管理，重排日程",
          impact: "现金 -3，健康 +5，士气 +3，投资人信任 +1",
          delta: { cash: -3, health: 5, morale: 3, investorTrust: 1 },
          after: "我开始系统管理自己的节奏，团队也看见我在改变。",
        },
      ],
    },
  ],
};

const GLOBAL_EVENTS = [
  {
    id: "key_employee_offer",
    condition: (s) => s.teamSize >= 5,
    title: "核心员工被挖角",
    description:
      "你的核心工程师拿到大厂 Offer，年薪几乎翻倍。今晚他约你单聊，等你表态。",
    options: [
      {
        text: "加薪并给期权，尽力留人",
        impact: "现金 -5，士气 +5，进度 +3",
        delta: { cash: -5, morale: 5, product: 3 },
        after: "我把期权池打开了一部分，赌在长期共识上。",
      },
      {
        text: "尊重离职，快速补位",
        impact: "团队 -1，现金 +2，进度 -4，士气 -4",
        delta: { teamSize: -1, cash: 2, product: -4, morale: -4 },
        after: "我放他走，祝福是真的，焦虑也是真的。",
      },
      {
        text: "重排职责，降低关键人依赖",
        impact: "士气 +2，健康 -1，进度 +1",
        delta: { morale: 2, health: -1, product: 1 },
        after: "我借这个机会做了能力分散，不再押单点。",
      },
    ],
  },
  {
    id: "family_pressure",
    title: "家庭与创业冲突",
    description:
      "家人问我：\"你多久没好好吃一顿饭了？\" 这句话比财务报表还让我难受。",
    options: [
      {
        text: "每周留一个晚上的家庭时间",
        impact: "健康 +4，士气 +2，用户 -40",
        delta: { health: 4, morale: 2, users: -40 },
        after: "我把一个晚上留给家人，节奏慢了点，人稳了些。",
      },
      {
        text: "再顶一阵，等这轮关键节点过去",
        impact: "健康 -4，士气 -1，用户 +60",
        delta: { health: -4, morale: -1, users: 60 },
        after: "我选择继续拼，挂断电话后心里空了一块。",
      },
      {
        text: "让联创分担我一半会议",
        impact: "健康 +2，士气 +3，投资人信任 +1",
        delta: { health: 2, morale: 3, investorTrust: 1 },
        after: "我开始真正授权，这比我想象中更难。",
      },
    ],
  },
  {
    id: "tax_spot_check",
    condition: (s) => s.stage >= 2,
    title: "税务抽查",
    description:
      "税务抽查通知到了，财务说有几笔历史报销流程并不规范，处理不好会影响后续融资。",
    options: [
      {
        text: "主动补税并补齐流程",
        impact: "现金 -6，合规 +8，投资人信任 +3",
        delta: { cash: -6, compliance: 8, investorTrust: 3 },
        after: "我选择把账补干净，不给未来埋雷。",
      },
      {
        text: "先拖一拖，争取时间",
        impact: "合规 -5，口碑 -3",
        delta: { compliance: -5, reputation: -3 },
        after: "我拖延了处理，短期喘口气，风险却更近了。",
      },
      {
        text: "走灰色操作压低当期成本",
        impact: "现金 +2，合规 -12，投资人信任 -5",
        delta: { cash: 2, compliance: -12, investorTrust: -5 },
        after: "我做了冒险操作，这笔账迟早要还。",
      },
    ],
  },
  {
    id: "cloud_cost_spike",
    condition: (s) => s.launched,
    title: "云资源费用暴涨",
    description:
      "云账单比上月高出 38%。如果不处理，成本结构会持续恶化。",
    options: [
      {
        text: "安排架构优化，压缩资源浪费",
        impact: "现金 -4，进度 +3，技术债务 -5",
        delta: { cash: -4, product: 3, techDebt: -5 },
        after: "我让技术团队优先做降本改造，短痛换长稳。",
      },
      {
        text: "先付钱顶住，下月再优化",
        impact: "现金 -8",
        delta: { cash: -8 },
        after: "我先把账单付了，问题暂时被延后。",
      },
      {
        text: "快速切低价供应商",
        impact: "现金 -2，口碑 -3，技术债务 +4",
        delta: { cash: -2, reputation: -3, techDebt: 4 },
        after: "我切了便宜方案，成本下来了，稳定性却开始摇摆。",
      },
    ],
  },
  {
    id: "macro_downturn",
    condition: (s) => s.month >= 10,
    title: "市场整体转冷",
    description:
      "外部资金与需求都在收缩，同行开始裁员。现在是防守，还是反向加速？",
    options: [
      {
        text: "砍掉非核心成本，保住跑道",
        impact: "现金 +6，团队 -1，士气 -5",
        delta: { cash: 6, teamSize: -1, morale: -5 },
        after: "我先保命，组织变轻了，氛围也冷了。",
      },
      {
        text: "维持节奏，等下一轮复苏",
        impact: "现金 -4，投资人信任 +2，口碑 +2",
        delta: { cash: -4, investorTrust: 2, reputation: 2 },
        after: "我没有剧烈动作，赌的是长期执行力。",
      },
      {
        text: "逆周期抢份额，重投增长",
        impact: "现金 -10，用户 +300，投资人信任 -2",
        delta: { cash: -10, users: 300, investorTrust: -2, marketingIntensity: 0.3 },
        after: "我决定逆风加仓，风险高，但也可能换来地位跃迁。",
      },
    ],
  },
  {
    id: "client_referral",
    condition: (s) => s.launched && s.reputation > 50,
    title: "老客户转介绍",
    description:
      "一个老客户愿意公开背书并转介绍同行，这是低成本高质量增长的机会。",
    options: [
      {
        text: "配专人做关键客户成功",
        impact: "现金 -3，用户 +180，留存 +4",
        delta: { cash: -3, users: 180, retention: 4 },
        after: "我把最稳的人放到客户成功上，口碑开始滚雪球。",
      },
      {
        text: "按标准流程承接转介绍",
        impact: "用户 +90，现金 +2",
        delta: { users: 90, cash: 2 },
        after: "我保持标准化处理，增长不爆发但稳定。",
      },
      {
        text: "降价快速签单",
        impact: "用户 +150，口碑 -1，ARPU -8%",
        delta: { users: 150, reputation: -1, arpuMultiplier: -0.08 },
        after: "我用价格换速度，签约速度快了，毛利空间变小。",
      },
    ],
  },
];

const FALLBACK_EVENT = {
  id: "steady_execution",
  title: "无大事发生的一月",
  description: "没有突发新闻。真正考验创业者的，是重复的执行与不被看见的坚持。",
  options: [
    {
      text: "按计划推进产品和交付",
      impact: "进度 +4，士气 +1",
      delta: { product: 4, morale: 1 },
      after: "我照着计划推进，平静但踏实。",
    },
    {
      text: "开一轮复盘会，修正流程问题",
      impact: "进度 +2，留存 +2，技术债务 -2",
      delta: { product: 2, retention: 2, techDebt: -2 },
      after: "我组织了深度复盘，问题不再被反复重演。",
    },
    {
      text: "冲刺销售，试着多拿一些单",
      impact: "用户 +80，健康 -2",
      delta: { users: 80, health: -2 },
      after: "我拉着团队冲销售，数据有了，人更累了。",
    },
  ],
};

const INTRO_LINES = [
  "我把公司写进了日历，也把压力写进了睡眠。",
  "创业不是爽文，是每个看似小决定累积出的命运曲线。",
  "从今天开始，我要对每一笔现金、每一个人、每一次增长负责。",
];

let state = null;
let currentEvent = null;

function createInitialState(founderName, industryKey) {
  const industry = INDUSTRIES[industryKey];
  return {
    founderName,
    industryKey,
    month: 1,
    stage: 0,
    launched: false,
    cash: industry.initialCash,
    debt: 0,
    teamSize: 6,
    product: 12,
    users: 0,
    retention: 0,
    reputation: 46,
    investorTrust: 42,
    compliance: industry.complianceBase,
    health: 84,
    morale: 72,
    techDebt: 28,
    marketingIntensity: 1,
    growthMomentum: 0,
    arpuMultiplier: 1,
    mrr: 0,
    monthlyCost: 0,
    netCashflow: 0,
    consecutivePositiveCashflow: 0,
    logs: [],
    recentEvents: [],
    story: "",
    gameEnded: false,
  };
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function formatWan(value) {
  return `${value.toFixed(1)} 万`;
}

function formatSignedWan(value) {
  const sign = value >= 0 ? "+" : "";
  return `${sign}${value.toFixed(1)} 万`;
}

function runwayMonths(s) {
  const burn = Math.max(0, s.monthlyCost - s.mrr);
  if (burn <= 0.2) {
    return 24;
  }
  return Math.max(0, s.cash / burn);
}

function toPercent(value) {
  return `${Math.round(value)}%`;
}

function getBarColor(value, goodHigh = true) {
  if (!goodHigh) {
    if (value > 70) return "var(--danger)";
    if (value > 45) return "var(--warning)";
    return "var(--ok)";
  }

  if (value >= 70) return "var(--ok)";
  if (value >= 40) return "var(--warning)";
  return "var(--danger)";
}

function addLog(text) {
  state.logs.unshift({ month: state.month, text });
  state.logs = state.logs.slice(0, 20);
}

function randomItem(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function prepareMonth() {
  if (state.gameEnded) return;
  currentEvent = pickEventForCurrentMonth();
  state.story = buildStoryForMonth();
  renderAll();
}

function buildStoryForMonth() {
  const stage = STAGES[state.stage];
  const runway = runwayMonths(state);
  const runwayText =
    runway >= 18
      ? "现金暂时不紧，但增长和效率都不能掉线。"
      : runway >= 8
        ? `财务模型显示公司还能跑约 ${runway.toFixed(1)} 个月。`
        : `我盯着报表，跑道只剩 ${runway.toFixed(1)} 个月，任何失误都可能致命。`;

  const productLine = state.launched
    ? `产品已上线，当前用户 ${state.users}，留存 ${toPercent(state.retention)}。`
    : "产品仍在打磨阶段，MVP 还差最后几步。";

  return [
    `第 ${state.month} 个月，${state.founderName}站在办公室窗边，城市的灯像一条看不到尽头的现金流曲线。`,
    `当前关卡：${stage.name}。`,
    runwayText,
    productLine,
  ].join("\n");
}

function pickEventForCurrentMonth() {
  const stagePool = (STAGE_EVENTS[state.stage] || []).filter(canUseEvent);
  const globalPool = GLOBAL_EVENTS.filter(canUseEvent);
  const pool = [...stagePool, ...globalPool];
  if (pool.length === 0) {
    return FALLBACK_EVENT;
  }

  const notRecent = pool.filter((event) => !state.recentEvents.includes(event.id));
  const candidates = notRecent.length > 0 ? notRecent : pool;
  const picked = randomItem(candidates);

  state.recentEvents.unshift(picked.id);
  state.recentEvents = state.recentEvents.slice(0, 5);
  return picked;
}

function canUseEvent(event) {
  if (!event.condition) return true;
  return Boolean(event.condition(state));
}

function renderAll() {
  renderStats();
  renderStage();
  renderBars();
  renderStory();
  renderEvent();
  renderLogs();
}

function renderStats() {
  const stage = STAGES[state.stage];
  ui.monthStage.textContent = `M${state.month} · ${stage.name}`;
  ui.cashValue.textContent = formatWan(state.cash);
  ui.mrrValue.textContent = formatWan(state.mrr);
  ui.usersValue.textContent = `${Math.round(state.users).toLocaleString("zh-CN")} 人`;
  ui.runwayValue.textContent = `${runwayMonths(state).toFixed(1)} 个月`;

  ui.cashflowValue.textContent = formatSignedWan(state.netCashflow);
  ui.cashflowValue.classList.remove("text-danger", "text-warning", "text-ok");
  if (state.netCashflow >= 0.3) {
    ui.cashflowValue.classList.add("text-ok");
  } else if (state.netCashflow <= -0.3) {
    ui.cashflowValue.classList.add("text-danger");
  } else {
    ui.cashflowValue.classList.add("text-warning");
  }
}

function renderStage() {
  const stage = STAGES[state.stage];
  ui.stageName.textContent = stage.name;
  ui.stageObjective.textContent = `目标：${stage.objective}`;
  ui.stageDeadline.textContent = `截止：第 ${stage.deadline} 个月结束`;
}

function renderBars() {
  ui.barsContainer.innerHTML = "";
  BAR_DEFS.forEach((def) => {
    const row = document.createElement("div");
    row.className = "bar-row";

    const top = document.createElement("div");
    top.className = "bar-topline";
    const label = document.createElement("span");
    label.textContent = def.label;
    const value = document.createElement("span");
    value.textContent = `${Math.round(state[def.key])}`;
    top.append(label, value);

    const track = document.createElement("div");
    track.className = "bar-track";
    const fill = document.createElement("div");
    fill.className = "bar-fill";
    fill.style.width = `${clamp(state[def.key], 0, 100)}%`;
    fill.style.background = getBarColor(state[def.key], def.goodHigh);
    track.appendChild(fill);

    row.append(top, track);
    ui.barsContainer.appendChild(row);
  });
}

function renderStory() {
  ui.storyTitle.textContent = `创业独白 · 第 ${state.month} 个月`;
  ui.storyContent.textContent = state.story;
}

function renderEvent() {
  if (!currentEvent) {
    ui.eventTitle.textContent = "本月事件";
    ui.eventContent.textContent = "暂无事件";
    ui.optionsContainer.innerHTML = "";
    return;
  }

  ui.eventTitle.textContent = currentEvent.title;
  ui.eventContent.textContent = currentEvent.description;
  ui.optionsContainer.innerHTML = "";

  currentEvent.options.forEach((option, index) => {
    const button = document.createElement("button");
    button.className = "option-btn";
    button.type = "button";
    button.innerHTML = `
      <span class="option-btn-title">${index + 1}. ${option.text}</span>
      <span class="option-btn-impact">影响：${option.impact}</span>
    `;
    button.addEventListener("click", () => onChooseOption(index));
    ui.optionsContainer.appendChild(button);
  });
}

function renderLogs() {
  ui.logList.innerHTML = "";
  state.logs.forEach((entry) => {
    const li = document.createElement("li");
    const time = document.createElement("span");
    time.className = "log-time";
    time.textContent = `[M${entry.month}]`;
    li.appendChild(time);
    li.appendChild(document.createTextNode(entry.text));
    ui.logList.appendChild(li);
  });
}

function disableOptions(disabled) {
  const buttons = ui.optionsContainer.querySelectorAll("button");
  buttons.forEach((btn) => {
    btn.disabled = disabled;
  });
}

function onChooseOption(index) {
  if (state.gameEnded || !currentEvent) return;
  disableOptions(true);

  const option = currentEvent.options[index];
  applyOption(option);
  const economics = simulateMonth();

  addLog(option.after || `我选择了：${option.text}`);
  addLog(
    `本月经营：新增 ${economics.newUsers.toLocaleString("zh-CN")}，流失 ${economics.churnUsers.toLocaleString(
      "zh-CN",
    )}，MRR ${formatWan(state.mrr)}，净现金流 ${formatSignedWan(state.netCashflow)}。`,
  );

  const criticalFailure = checkCriticalFailure();
  if (criticalFailure) {
    failGame(criticalFailure);
    renderAll();
    return;
  }

  evaluateStageProgress();
  if (state.gameEnded) {
    renderAll();
    return;
  }

  state.month += 1;
  if (state.month > 24) {
    failGame("24个月已结束，你的公司仍未达到终局关要求。");
    renderAll();
    return;
  }

  prepareMonth();
}

function applyOption(option) {
  applyDelta(option.delta || {});
  if (typeof option.apply === "function") {
    option.apply(state);
  }
  normalizeState();
}

function applyDelta(delta) {
  Object.entries(delta).forEach(([key, value]) => {
    if (typeof value !== "number") return;

    if (key in state) {
      state[key] += value;
    }
  });
}

function normalizeState() {
  state.cash = +state.cash.toFixed(1);
  state.debt = Math.max(0, +state.debt.toFixed(1));
  state.teamSize = clamp(Math.round(state.teamSize), 2, 80);
  state.product = clamp(state.product, 0, 100);
  state.users = Math.max(0, Math.round(state.users));
  state.retention = clamp(state.retention, 0, 100);
  state.reputation = clamp(state.reputation, 0, 100);
  state.investorTrust = clamp(state.investorTrust, 0, 100);
  state.compliance = clamp(state.compliance, 0, 100);
  state.health = clamp(state.health, 0, 100);
  state.morale = clamp(state.morale, 0, 100);
  state.techDebt = clamp(state.techDebt, 0, 100);
  state.marketingIntensity = clamp(state.marketingIntensity, 0, 3.5);
  state.growthMomentum = clamp(state.growthMomentum, -3, 4);
  state.arpuMultiplier = clamp(state.arpuMultiplier, 0.55, 1.8);
}

function maybeLaunchProduct() {
  const industry = INDUSTRIES[state.industryKey];
  if (!state.launched && state.product >= industry.launchThreshold) {
    state.launched = true;
    const seedUsers = Math.round(industry.seedUsers + state.reputation * 1.2);
    state.users = Math.max(state.users, seedUsers);
    state.retention = Math.max(state.retention, 18 + Math.round(state.product / 5));
    state.reputation = clamp(state.reputation + 3, 0, 100);
    addLog(`我把第一个可用版本推上线，首周来了 ${seedUsers} 名种子用户。`);
  }
}

function simulateMonth() {
  const industry = INDUSTRIES[state.industryKey];
  maybeLaunchProduct();

  let newUsers = 0;
  let churnUsers = 0;
  if (state.launched) {
    const baseRate =
      (0.04 +
        state.product / 560 +
        state.reputation / 1300 +
        state.marketingIntensity * 0.035 +
        state.growthMomentum * 0.02) *
      industry.growthFactor;
    const baseAcquire = 20 + state.marketingIntensity * 34 + Math.max(0, state.reputation - 45) * 1.5;
    newUsers = Math.max(0, Math.round(state.users * baseRate + baseAcquire));

    const churnRate = clamp(0.22 - state.retention / 140 + state.techDebt / 450, 0.03, 0.35);
    churnUsers = Math.min(state.users, Math.round(state.users * churnRate));
    state.users = Math.max(0, state.users + newUsers - churnUsers);

    const retentionShift =
      (state.product - 50) / 18 + (state.morale - 60) / 28 - (state.techDebt - 30) / 25;
    state.retention = clamp(state.retention + retentionShift, 8, 82);
  } else {
    state.retention = 0;
  }

  state.mrr = +(
    (state.users * industry.arpu * state.arpuMultiplier) /
    10000
  ).toFixed(1);

  const payrollCost = state.teamSize * industry.salaryPerHead;
  const infraCost = state.launched
    ? (1.2 + state.users / 2600) * industry.infraFactor
    : 0.9 * industry.infraFactor;
  const marketingCost = 2.5 + state.marketingIntensity * 4.2;
  const officeCost = 2.1 + state.teamSize * 0.08;
  const complianceOpsCost = state.stage >= 2 ? 1.8 : 0.9;
  const debtInterest = state.debt > 0 ? state.debt * 0.0075 : 0;

  state.monthlyCost = +(
    payrollCost +
    infraCost +
    marketingCost +
    officeCost +
    complianceOpsCost +
    debtInterest
  ).toFixed(1);

  state.netCashflow = +(state.mrr - state.monthlyCost).toFixed(1);
  state.cash = +(state.cash + state.netCashflow).toFixed(1);

  if (state.netCashflow >= 0) {
    state.consecutivePositiveCashflow += 1;
  } else {
    state.consecutivePositiveCashflow = 0;
  }

  const pressureLoss = state.netCashflow < 0 ? 1.6 : 0.7;
  state.health = clamp(
    state.health - pressureLoss - (state.teamSize > 14 ? 0.8 : 0.2) + (state.morale > 72 ? 0.2 : 0),
    0,
    100,
  );
  state.morale = clamp(
    state.morale - (state.netCashflow < 0 ? 1.2 : 0.3) - (state.health < 45 ? 0.6 : 0) + (state.reputation > 65 ? 0.3 : 0),
    0,
    100,
  );

  state.growthMomentum = clamp(state.growthMomentum + (newUsers > churnUsers ? 0.2 : -0.2), -3, 4);
  state.techDebt = clamp(
    state.techDebt +
      (state.marketingIntensity > 1.8 ? 0.6 : -0.3) +
      (state.product < 55 ? 0.4 : -0.2),
    0,
    100,
  );

  normalizeState();
  return { newUsers, churnUsers };
}

function checkCriticalFailure() {
  if (state.cash <= 0) {
    return "账上现金见底，发薪失败，公司被迫停止运营。";
  }
  if (state.health <= 5) {
    return "你的身体先撑不住了，创业被迫中止。";
  }
  if (state.morale <= 5) {
    return "团队士气崩盘，核心成员相继离开。";
  }
  if (state.compliance <= 5) {
    return "合规红线被触发，公司业务被监管叫停。";
  }
  const runway = runwayMonths(state);
  if (runway < 0.4 && state.netCashflow < 0) {
    return "现金跑道不足半个月，供应商与工资都无法按时支付。";
  }
  return "";
}

function evaluateStageProgress() {
  const stage = STAGES[state.stage];
  if (!stage) return;

  if (stage.pass(state)) {
    const cleared = stage;
    addLog(`我通过了「${cleared.name}」。`);
    applyStageReward(state.stage);
    state.stage += 1;

    if (state.stage >= STAGES.length) {
      winGame();
      return;
    }

    const next = STAGES[state.stage];
    addLog(`下一关开启：${next.name}。目标：${next.objective}`);
    return;
  }

  if (state.month >= stage.deadline) {
    failGame(`节点失败：第 ${stage.deadline} 个月未达成目标（${stage.objective}）。`);
  }
}

function applyStageReward(clearedStageIndex) {
  if (clearedStageIndex === 0) {
    const angel = state.investorTrust >= 50 ? 90 : 60;
    state.cash += angel;
    state.investorTrust = clamp(state.investorTrust + 5, 0, 100);
    addLog(`我拿到了 ${angel} 万天使轮，投资人开始认真听我的故事。`);
  } else if (clearedStageIndex === 1) {
    const bridge = state.reputation >= 55 ? 70 : 45;
    state.cash += bridge;
    state.users += 120;
    addLog(`我拿到 ${bridge} 万过桥资金，并借口碑新增了一批高质量用户。`);
  } else if (clearedStageIndex === 2) {
    const preA = state.investorTrust >= 60 ? 220 : 140;
    state.cash += preA;
    state.investorTrust = clamp(state.investorTrust + 6, 0, 100);
    addLog(`我完成 PMF 验证，获得 ${preA} 万融资承诺。`);
  } else if (clearedStageIndex === 3) {
    const seriesA = state.compliance >= 70 ? 360 : 260;
    state.cash += seriesA;
    state.investorTrust = clamp(state.investorTrust + 8, 0, 100);
    addLog(`融资条款落地，到账 ${seriesA} 万，终于有资格谈规模化。`);
  }

  normalizeState();
}

function failGame(reason) {
  if (state.gameEnded) return;
  state.gameEnded = true;
  addLog(`公司终止：${reason}`);
  openResult(false, "创业失败", reason);
}

function winGame() {
  if (state.gameEnded) return;
  state.gameEnded = true;
  const summary = `24个月内我完成了所有关卡。公司用户达到 ${state.users.toLocaleString(
    "zh-CN",
  )}，现金余额 ${formatWan(state.cash)}，我终于把“活下去”变成了“活得好”。`;
  addLog("我通关了终局关，公司从生存走向可持续增长。");
  openResult(true, "通关成功：创业幸存者", summary);
}

function openResult(isWin, title, summary) {
  ui.resultTitle.textContent = title;
  ui.resultTitle.classList.remove("text-danger", "text-ok");
  ui.resultTitle.classList.add(isWin ? "text-ok" : "text-danger");
  ui.resultSummary.textContent = summary;
  ui.resultStats.textContent = `最终数据：现金 ${formatWan(state.cash)} · 用户 ${state.users.toLocaleString(
    "zh-CN",
  )} · MRR ${formatWan(state.mrr)} · 团队 ${state.teamSize} 人 · 健康 ${Math.round(state.health)}。`;
  ui.resultModal.classList.remove("hidden");
}

function startGame() {
  const founderName = ui.founderInput.value.trim() || "我";
  const industryKey = ui.industrySelect.value;

  state = createInitialState(founderName, industryKey);
  currentEvent = null;

  ui.setupPanel.classList.add("hidden");
  ui.gamePanel.classList.remove("hidden");
  ui.resultModal.classList.add("hidden");

  addLog(`${randomItem(INTRO_LINES)}`);
  addLog(`我的赛道选择是 ${INDUSTRIES[industryKey].label}，这是一次高压但真实的创业实验。`);

  prepareMonth();
}

function restartGame() {
  ui.resultModal.classList.add("hidden");
  ui.gamePanel.classList.add("hidden");
  ui.setupPanel.classList.remove("hidden");
}

ui.startBtn.addEventListener("click", startGame);
ui.restartBtn.addEventListener("click", restartGame);
