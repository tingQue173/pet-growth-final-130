// Adults participate with the same small-step, honest-completion model as children.
const PARENT_PLAN_VERSION = 1;
const PARENT_ACTIVITIES = [
  { key: 'sleep', category: '规律作息', title: '晚安约定 · 22:30 前准备睡觉', icon: '🌙', duration: '22:30 前', desc: '在 22:30 前放下屏幕、完成洗漱并上床休息，给孩子做示范。', materials: '提前安排好的洗漱与收尾时间', steps: ['提前收尾工作和家务，安排好必要的照护。', '22:30 前放下非必要屏幕，洗漱并上床准备休息。', '关掉打卡页面，开始休息；不要求立刻入睡。'], checkpoint: '实际完成约定的睡前准备再记录；没有做到就留到下次，不补造记录。', parent: '22:30 是家庭约定，不是医学标准。轮班、照护或身体情况特殊时，可在编辑里调整目标；不因需要照顾孩子而自责。' },
  { key: 'read-together', category: '亲子陪伴', title: '共读树屋 · 陪孩子阅读 20 分钟', icon: '📚', duration: '约 20 分钟，可分段', desc: '陪儿子或女儿看书，把注意力交给孩子，听听他们的发现。', materials: '孩子选的书或绘本，安静舒服的位置', steps: ['邀请孩子选书，收起手机；可以和一位或两位孩子一起读。', '陪读累计约 20 分钟，轮流读、指图或聊情节；妹妹可分成几个短片段。', '问一句“你喜欢哪一页？”，认真听或接住孩子的动作回应。'], checkpoint: '记录成人真实投入的陪伴时间，不以孩子坐满 20 分钟、读完或答对为条件。', parent: '妹妹想停就休息，其他时间可以备书或和哥哥继续。大人打卡不会自动替孩子打卡，孩子只记录自己实际参与的任务。' },
  { key: 'home', category: '家庭协作', title: '整洁小镇 · 整理家务 20 分钟', icon: '🧺', duration: '约 20 分钟', desc: '选一个小区域整理，让家人一起住得更舒服。', materials: '收纳盒、合适的清洁用品；危险用品远离孩子', steps: ['选餐桌、书架或一小块地面，先确定这次的范围。', '投入约 20 分钟整理，愿意参与的孩子可以做安全的小步骤。', '工具归位，说一句“我们一起让这里更舒服了”。'], checkpoint: '认真完成约定的一段家务即可，不要求全屋整洁，也不把孩子是否帮忙作为条件。', parent: '成人分担责任，不按性别分配；孩子可以自愿加入。清洁剂、刀具、热源与攀高由成人处理。' },
  { key: 'move', category: '健康运动', title: '活力草地 · 自选运动 20 分钟', icon: '👟', duration: '约 20 分钟', desc: '散步、拉伸、球类或其他适合自己的运动，让孩子看见大人也在行动。', materials: '适合自己的活动、安全场地、饮水', steps: ['按自己的状态选一种活动，准备安全场地与装备。', '运动约 20 分钟，可以分段；不适时停止，需要时寻求专业建议。', '整理器材、补充水分，分享身体感觉。'], checkpoint: '按能力真实参与约定的活动，不比较距离、体重、强度或输赢。', parent: '这只是家庭游戏的一项记录，不是完整运动处方。可以和孩子同行，但成人、孩子各自记录真实努力。' },
  { key: 'learn', category: '自我成长', title: '学习书桌 · 给自己 20 分钟', icon: '📖', duration: '约 20 分钟', desc: '读书或学习一项感兴趣的知识，再留下一个小发现。', materials: '一本书、一节课程或一项学习材料', steps: ['自己选一个小主题，告诉家人这段时间想学什么。', '投入约 20 分钟阅读或学习，减少无关通知。', '写或说一个发现，也可以记录一个还不懂的问题。'], checkpoint: '真实学习过，并留下一条收获或问题，不按学会多少、答题成绩评分。', parent: '可以让孩子在旁边做自己的小任务。示范“我也会遇到困难、也可以慢慢学”。' },
  { key: 'listen', category: '温暖交流', title: '暖心花园 · 认真听彼此说话', icon: '💬', duration: '5–10 分钟', desc: '放下手机，听家人讲一件小事，说一句具体的欣赏。', materials: '一段不忙着做其他事的时间', steps: ['邀请家人分享今天的一件事，不想说也没关系。', '认真听，不急着评价或给建议；也可以轮流表达。', '回应一个具体细节，分享自己的感受或感谢。'], checkpoint: '真诚邀请、倾听或表达即可，不要求孩子配合讲述或必须开心。', parent: '示例：“你刚才试了第二种方法，我看见你很认真。”不以比较兄妹来表扬。' },
  { key: 'week', category: '家庭小项目', title: '每周同行 · 一起完成一个小计划', icon: '🏡', duration: '10–20 分钟 / 次', weekly: true, desc: '分四次：商量、准备、一起行动、回顾；进度可以跨周保留。', materials: '按全家商量的主题准备安全材料', rounds: ['第 1 次 · 问问每个人的想法，选一个小计划并分工。', '第 2 次 · 完成自己负责的一小步准备。', '第 3 次 · 和家人一起行动，遇到变化就调整。', '第 4 次 · 回顾每个人的参与，选一个下次想改的地方。'], steps: ['按本次的小目标推进一点。', '认真完成自己负责的部分，尊重家人的选择。', '留下一个实际发生的片段，具体欣赏彼此的努力。'], checkpoint: '每次实际推进一点；不同日期四次后按本周剩余额度领取奖励，不代替他人完成。', parent: '可以一起野餐、做相册、整理阅读角或策划家庭运动会。不要求大家步调一致，也不替孩子把作品做完。' }
];
const PARENT_PLANS = ['dad','mom'].flatMap(memberId => PARENT_ACTIVITIES.map(activity => ({ ...activity, key: `${memberId}-${activity.key}`, memberId })));
function parentTaskTemplates() {
  return PARENT_PLANS.map(plan => ({ ...plan, planKey: plan.key, guidePlanKey: plan.key, points: plan.weekly ? 40 : 5, type: plan.weekly ? 'long' : 'short', cycle: plan.weekly ? 'weekly' : 'once' }));
}
function taskPlanByKey(key) { return childPlanByKey(key) || PARENT_PLANS.find(plan => plan.key === key); }
function upgradeParentPlans(savedState) {
  if ((savedState.parentPlanVersion || 0) >= PARENT_PLAN_VERSION) return;
  for (const template of parentTaskTemplates()) {
    if (savedState.members.some(member => member.id === template.memberId) && !savedState.tasks.some(task => task.memberId === template.memberId && task.planKey === template.key)) savedState.tasks.push(makeChildPlanTask(template));
  }
  savedState.parentPlanVersion = PARENT_PLAN_VERSION;
}
function renderParentProfiles(selected = 'all') {
  const ids = ['dad','mom'].filter(id => state.members.some(m => m.id === id) && (selected === 'all' || selected === id));
  if (!ids.length) return '';
  return `<section class="parent-growth-profiles" aria-label="爸爸妈妈也一起成长">${ids.map(id => `<article style="--parent-soft:${getMember(id).soft}"><span aria-hidden="true">${id === 'dad' ? '🌳' : '🌷'}</span><div><span class="exp-kicker">${getMember(id).name}的成长路线</span><h3>大人也练习，一起慢慢来</h3><p>早休息 · 共读 · 家务 · 运动 · 学习 · 倾听</p><small>自选几件，真实完成。每日 20 分 / 每周挑战 40 分，与孩子一样。</small></div></article>`).join('')}</section>`;
}
