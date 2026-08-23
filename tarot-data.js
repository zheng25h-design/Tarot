// 塔罗牌数据：22张大阿卡纳 + 56张小阿卡纳
// 小阿卡纳含义由「花色主题」+「数字/宫廷主题」组合生成，是塔罗常见的解读方式

const MAJOR_ARCANA = [
  { name: "愚人", icon: "ti-walk", upright: "新的开始、冒险、纯粹的信任", reversed: "鲁莽、准备不足、犹豫不决" },
  { name: "魔术师", icon: "ti-wand", upright: "创造力、资源整合、主动出击", reversed: "能力被浪费、犹豫、计划落空" },
  { name: "女祭司", icon: "ti-moon-stars", upright: "直觉、潜在信息、耐心等待", reversed: "信息被隐藏、忽视直觉、困惑" },
  { name: "皇后", icon: "ti-flower", upright: "丰盛、滋养、创造成果", reversed: "停滞、过度付出、缺乏照顾" },
  { name: "皇帝", icon: "ti-crown", upright: "结构、掌控力、稳固的基础", reversed: "僵化、控制欲过强、缺乏纪律" },
  { name: "教皇", icon: "ti-building-church", upright: "传统智慧、指导、认可", reversed: "教条主义、不愿妥协、脱离常规" },
  { name: "恋人", icon: "ti-heart", upright: "契合、重要选择、价值一致", reversed: "错配、犹豫不决、价值冲突" },
  { name: "战车", icon: "ti-steering-wheel", upright: "意志力、掌控方向、胜利", reversed: "方向失控、缺乏纪律、内耗" },
  { name: "力量", icon: "ti-paw", upright: "耐心、内在韧性、温柔的掌控", reversed: "自我怀疑、力量被压抑" },
  { name: "隐者", icon: "ti-flashlight", upright: "内省、独自探索、寻求真相", reversed: "孤立、逃避、迷失方向" },
  { name: "命运之轮", icon: "ti-rotate", upright: "转折点、机遇降临、周期变化", reversed: "延误、时机未到、阻力" },
  { name: "正义", icon: "ti-scale", upright: "公平、真相水落石出、清晰的判断", reversed: "偏颇、逃避责任、结果不公" },
  { name: "倒吊人", icon: "ti-arrow-big-down", upright: "换个角度看问题、暂停、放手", reversed: "停滞不前、抗拒改变、拖延" },
  { name: "死神", icon: "ti-hourglass", upright: "结束与转化、告别旧阶段", reversed: "抗拒改变、停滞、拖延告别" },
  { name: "节制", icon: "ti-droplet", upright: "平衡、耐心调和、循序渐进", reversed: "失衡、过度或不足、急躁" },
  { name: "恶魔", icon: "ti-link", upright: "受困于执念、物质诱惑、被束缚", reversed: "挣脱束缚、觉察陷阱、恢复自由" },
  { name: "塔", icon: "ti-bolt", upright: "突发变化、旧结构崩塌、真相揭露", reversed: "逃避崩塌、延迟的震荡、内在动荡" },
  { name: "星星", icon: "ti-star", upright: "希望、疗愈、清晰的方向", reversed: "信心不足、希望渺茫、方向模糊" },
  { name: "月亮", icon: "ti-moon", upright: "不确定、潜意识、幻觉与迷雾", reversed: "困惑消散、真相浮现、焦虑缓解" },
  { name: "太阳", icon: "ti-sun", upright: "顺利、活力、清晰的成功", reversed: "过度乐观、短暂受阻、光芒被遮蔽" },
  { name: "审判", icon: "ti-bell", upright: "觉醒、重新评估、召唤与回应", reversed: "自我怀疑、犹豫不决、拒绝召唤" },
  { name: "世界", icon: "ti-world", upright: "圆满完成、达成目标、阶段结束", reversed: "未竟之事、差临门一脚、拖延收尾" }
];

const SUITS = [
  { name: "权杖", icon: "ti-wand", theme_upright: "行动、热情、事业推进", theme_reversed: "延误、精力分散、动力不足" },
  { name: "圣杯", icon: "ti-cup", theme_upright: "情感、关系、内心感受", theme_reversed: "情绪失衡、期待落空、自我怀疑" },
  { name: "宝剑", icon: "ti-sword", theme_upright: "思维、沟通、决策与冲突", theme_reversed: "误解、纠结、压力与内耗" },
  { name: "星币", icon: "ti-coin", theme_upright: "现实、资源、稳定与务实", theme_reversed: "不稳定、资源紧张、缺乏规划" }
];

const NUMBER_RANKS = [
  { name: "一", theme: "新的可能性刚刚出现" },
  { name: "二", theme: "选择与平衡" },
  { name: "三", theme: "初步成果、合作显现" },
  { name: "四", theme: "稳定、休整" },
  { name: "五", theme: "冲突或挑战出现" },
  { name: "六", theme: "过渡、走向平稳" },
  { name: "七", theme: "评估、需要耐心" },
  { name: "八", theme: "加速推进或调整方向" },
  { name: "九", theme: "接近完成、需要坚持" },
  { name: "十", theme: "阶段性圆满或结束" }
];

const COURT_RANKS = [
  { name: "侍者", theme: "学习中的新人心态，好奇、真诚" },
  { name: "骑士", theme: "行动力强，主动推进但可能急躁" },
  { name: "王后", theme: "成熟、包容，善于运用这股力量照顾他人" },
  { name: "国王", theme: "掌控全局，权威且稳重" }
];

function buildDeck() {
  const deck = MAJOR_ARCANA.map(c => ({
    name: c.name,
    icon: c.icon,
    upright: c.upright,
    reversed: c.reversed
  }));

  SUITS.forEach(suit => {
    NUMBER_RANKS.forEach(rank => {
      deck.push({
        name: `${suit.name}${rank.name}`,
        icon: suit.icon,
        upright: `${suit.theme_upright}——${rank.theme}`,
        reversed: `${suit.theme_reversed}——${rank.theme}的反面`
      });
    });
    COURT_RANKS.forEach(court => {
      deck.push({
        name: `${suit.name}${court.name}`,
        icon: suit.icon,
        upright: `${suit.theme_upright}，${court.theme}`,
        reversed: `${suit.theme_reversed}，${court.theme}的能量被削弱或误用`
      });
    });
  });

  return deck;
}

const TAROT_DECK = buildDeck();
