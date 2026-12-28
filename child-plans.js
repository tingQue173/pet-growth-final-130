// Age-specific, optional family activities. Times are adjustable game suggestions,
// not developmental norms, screening criteria, or full-day exercise prescriptions.
const CHILD_PLAN_VERSION = 1;
const CHILD_PROFILES = {
  brother: { age: 8, icon: '🧭', title: '我是自己的小队长', subtitle: '自己选择 · 专心行动 · 回头检查', choice: '每天自选 2–4 项，不必全部完成', domains: ['阅读专注', '认真做事', '自驱力', '练字', '运动', '英语启蒙'], parent: '先问“你想从哪件开始？”，让孩子定一个小目标。结束时说出具体的努力，不比较速度、字迹或输赢。' },
  sister: { age: 3, icon: '🌼', title: '和家人一起玩着长大', subtitle: '多聊一聊 · 动动身体 · 一次一小步', choice: '每天亲子选 2–3 项，融入日常生活', domains: ['语言表达', '绘本共读', '运动游戏', '短时专注', '生活习惯'], parent: '成人陪伴，跟随孩子的兴趣。手势、指图、动作和词语都算参与；接住表达再示范一句，不要求反复跟读或坐满时长。' }
};

const CHILD_AGE_PLANS = [
  { key: 'b-read', memberId: 'brother', category: '阅读专注', title: '阅读树屋 · 带回一个发现', icon: '📚', duration: '10–15 分钟', desc: '自己选书，安静读一小段，再分享一个发现或问题。', materials: '喜欢且读起来合适的书、书签', steps: ['自己挑书和今天的一小段，把干扰物放远。', '读到约好的位置；走神了就回到这一句，需要时休息。', '说、画或写一个发现，也可以提出一个问题。'], checkpoint: '认真尝试阅读，并留下一个自己的发现或问题；不按页数、速度和答题正确率评分。', parent: '不打断、不突击考问。难读时可以轮流读，今天只读一页也可以。' },
  { key: 'b-focus', memberId: 'brother', category: '认真做事', title: '专注工坊 · 一件事有始有终', icon: '🔎', duration: '10–15 分钟', desc: '选一件小事，专心尝试，最后检查并收好材料。', legacy: '专注一小段时间', materials: '一小段作业、拼图或搭建材料，任选一种', steps: ['说清楚“这一轮我要完成哪一小步”，只留下要用的东西。', '一次做这一件；遇到困难先试一种办法，也可以求助或休息。', '回头检查一处、改进一处或确认已做好，再收好材料。'], checkpoint: '尝试了约定的小步骤，并做一次检查或整理；遇到难题不要求必须做对。', parent: '将大任务切成一小步；提醒“看看你的下一步”，不要求一直不走神。' },
  { key: 'b-start', memberId: 'brother', category: '自驱力', title: '小队长计划 · 自己决定并开始', icon: '🧭', duration: '3–5 分钟', desc: '自己选今天的一件事，约好什么时候做，并开始第一步。', legacy: '自己选好第一件事', materials: '小纸条或口头约定', steps: ['从两三件可做的小事里，自己选最想开始的一件。', '说或写“我准备在……做……，第一步是……”。', '到约定的时候，自己拿好材料，开始第一步。'], checkpoint: '做出了自己的选择，并实际开始第一步；不是只勾选计划，也不要求零提醒。', parent: '允许一次友善提醒；夸“你自己想好并开始了”。完成所选任务后，可再记录那项不同的实际努力。' },
  { key: 'b-write', memberId: 'brother', category: '练字', title: '字迹花园 · 少写一点写清楚', icon: '✏️', duration: '5–8 分钟', desc: '观察 3–5 个字，慢慢写，再选一个满意的字说说原因。', legacy: '写字慢一点、清楚一点', materials: '适龄字帖或课本、纸、合适的笔', steps: ['选 3–5 个要练的字，看看位置、大小和笔画。', '舒服地坐好，慢慢写一小组；手累了就停下来。', '圈出一个满意的字，再自选一处做小改进。'], checkpoint: '认真观察、书写和回看就算完成，不按漂亮程度、数量或与他人比较评分。', parent: '每天少量练习即可；不罚抄、不擦掉重写整页。困难时减到 1–2 个字。' },
  { key: 'b-move', memberId: 'brother', category: '运动', title: '活力草地 · 自选运动时间', icon: '⚽', duration: '15–20 分钟 / 一段', desc: '自选快走、跑跳、球类或骑车，和身体一起充充电。', materials: '安全场地、饮水和活动所需的护具', steps: ['自己挑喜欢的活动，和大人确认场地与装备安全。', '按舒服的强度活动一段；渴了喝水，累了就休息。', '慢慢停下来，告诉家人今天喜欢哪个动作。'], checkpoint: '真实参与一段适合自己的运动，不比速度、次数或输赢。', parent: '这只是一天中的一个活动片段，不代替全天运动。6–17 岁一般建议每天累计至少 60 分钟中高强度活动；按身体状况调整。' },
  { key: 'b-english', memberId: 'brother', category: '英语启蒙', title: '英语小电台 · 听一听动一动', icon: '🎧', duration: '8–10 分钟', desc: '听一小段英文儿歌或绘本，用指认、动作或喜欢的词回应。', materials: '一首熟悉儿歌或一小段适龄英语绘本音频，实物或图片', steps: ['选一个主题：颜色、动物或动作；听一小段熟悉内容。', '和家人玩听指令做动作，或听到词时指向图片。', '重听喜欢的一句；愿意时跟说，不想说就用动作回应。'], checkpoint: '认真听过，并用指认、动作或词语回应一次；不要求背单词、拼写或标准口音。', parent: '一周重复喜欢的内容即可。示例：red / blue 找颜色，jump / stop 做动作。不开强制跟读或单词测验。' },
  { key: 'b-week', memberId: 'brother', category: '自主项目', title: '每周小队长 · 我的兴趣小作品', icon: '🚀', duration: '10–20 分钟 / 次', weekly: true, legacy: '每周自己的小项目', desc: '分四次：自己选题、动手、改进、分享；进度跨周保留。', materials: '按孩子自选主题准备安全材料', rounds: ['第 1 次 · 自己选一个主题，画或写想做什么和第一步。', '第 2 次 · 按自己的计划，动手做出第一版。', '第 3 次 · 找一处想改的地方，换个办法试一试。', '第 4 次 · 分享作品或过程，说说下次想尝试什么。'], steps: ['按本次的小目标推进一点。', '遇到困难先想一个办法，需要时向家人求助。', '保留一张图、一句话或一条发现，不追求完美成品。'], checkpoint: '本次真的推进了一步即可；不同日期推进四次后得到每周奖励。', parent: '可以做迷你书、积木模型、运动游戏或英语角色卡。主题由孩子选，成人负责安全与适量支持。' },
  { key: 's-talk', memberId: 'sister', category: '语言表达', title: '聊天小花园 · 你一句我一句', icon: '💬', duration: '3–5 分钟', desc: '跟着喜欢的玩具或生活场景，和家人来回聊一小轮。', legacy: '把想法告诉家人', materials: '喜欢的玩具，或吃饭、穿衣等日常场景', steps: ['大人跟随孩子正在看的东西，说一句简单的话。', '停一停等孩子回应；手势、指图、声音、词语都可以。', '接住回应再扩展一句，如“小车”→“小车开走啦”，继续轮流。'], checkpoint: '参与一次有来有回的交流尝试；不要求说完整句，也不以发音是否准确评分。', parent: '少连续提问，多描述和等待。不要要求“再说一遍才给你”，接纳所有沟通方式。' },
  { key: 's-book', memberId: 'sister', category: '语言表达', title: '绘本小剧场 · 看图演一演', icon: '🖼️', duration: '5–8 分钟', desc: '自己选喜欢的图，指一指、说一说，或演一个小动作。', legacy: '看图说一件小事', materials: '一本喜欢的绘本，也可用家庭照片', steps: ['让孩子选书或选图，大人描述图里正在发生的事。', '邀请孩子指喜欢的角色，说词语或用动作演一演。', '轮流给角色加一个声音或动作，想翻页或重看都可以。'], checkpoint: '一起关注图片，并用任意方式回应或表达一次就算完成。', parent: '可重复读同一本。不考“这是什么”、不要求讲完故事，也不强求把整本看完。' },
  { key: 's-move', memberId: 'sister', category: '运动游戏', title: '动物运动场 · 蹦蹦走走停', icon: '🐾', duration: '10–15 分钟 / 一段', desc: '和大人玩动物走路、软球滚动或音乐停走游戏。', legacy: '快乐运动和玩耍', materials: '防滑空地、软球或音乐，成人全程陪同', steps: ['清出安全空间，让孩子选小熊走路、跳舞或滚软球。', '大人先示范一个动作，轮流做，想换玩法也可以。', '慢慢停下来，喝水休息，给喜欢的动作起个名字。'], checkpoint: '开心参与适合自己的活动片段，不要求动作标准、次数或输赢。', parent: '3–5 岁应在一天中多次活跃玩耍，本卡不是全天运动总量。避免高处跳跃、拥挤场地；疲劳或不适即休息。' },
  { key: 's-focus', memberId: 'sister', category: '短时专注', title: '积木小窝 · 一次玩一小样', icon: '🧩', duration: '3–5 分钟', desc: '选积木、大块拼图或配对游戏，专心试一个小目标。', materials: '适合年龄的大块积木或拼图，避免可吞咽小零件', steps: ['只摆一种玩具，让孩子选“搭小窝”或“找一对”。', '大人陪着一起试，先观察和等待，不急着替孩子完成。', '找到一对、搭好一小段或认真试过后，一起收回一件。'], checkpoint: '围绕同一小游戏认真尝试一个小步骤就算完成，不要求坐满时间或全部拼对。', parent: '先从孩子能接受的短时间开始；想离开就收尾，下次再玩。不能用本卡判断注意力是否正常。' },
  { key: 's-habit', memberId: 'sister', category: '生活习惯', title: '我来试一试 · 生活小帮手', icon: '🧺', duration: '3–5 分钟', desc: '从洗手、收玩具、穿脱衣中选一件，自己尝试其中一步。', materials: '合适高度的物品、必要时成人帮助', steps: ['给两个简单选择，如“收积木还是放好鞋子？”。', '大人慢慢示范一步，让孩子接着做；需要时一起完成。', '指给孩子看“你把它放回家啦”，为具体努力打卡。'], checkpoint: '参与并尝试其中一步就算完成，不要求独立做完整件事。', parent: '洗手用安全水温；穿衣允许帮忙。基本生活照顾不以是否打卡、拿到奖励为条件。' },
  { key: 's-routine', memberId: 'sister', category: '生活习惯', title: '晚安小火车 · 跟着顺序走', icon: '🌙', duration: '5–10 分钟 / 参与片段', desc: '跟着图卡走过收一件玩具、洗漱、选睡前故事的小流程。', materials: '三张简单图卡或口头提示，成人负责洗漱照护', steps: ['大人出示简单顺序：收玩具 → 洗漱 → 看故事。', '邀请孩子收一件玩具，参与洗漱中的一个动作。', '自己选睡前故事或安静活动，和家人温柔收尾。'], checkpoint: '在成人帮助下参与小流程即可；不按是否迅速入睡、是否哭闹评分。', parent: '固定顺序比赶时间更重要。时长只是参与片段，不是整套睡前流程或睡眠要求。' },
  { key: 's-week', memberId: 'sister', category: '亲子表达', title: '每周故事花 · 我的生活小故事', icon: '🌈', duration: '5–8 分钟 / 次', weekly: true, legacy: '每周亲子故事接龙', desc: '分四次：选生活小事、玩一玩、画一画、分享；进度跨周保留。', materials: '家庭照片或绘本、纸、大号画笔或玩偶', rounds: ['第 1 次 · 选一张图片或一件生活小事，指认喜欢的东西。', '第 2 次 · 用玩偶、声音或动作和家人轮流演一演。', '第 3 次 · 画几笔或选图片，由大人记下孩子的表达。', '第 4 次 · 一起翻看小故事，邀请孩子用喜欢的方式分享。'], steps: ['按本次的小目标玩一小会儿。', '跟随孩子的兴趣，轮流用动作、指图或词语回应。', '大人保留孩子的一点表达，想停时温柔结束。'], checkpoint: '每次真实参与即可；不同日期玩四次后获得每周奖励，不要求完整讲述。', parent: '保留孩子原本的表达，成人可以扩展但不纠错。孩子不想展示时，可以只和熟悉的大人分享。' }
];

function childPlanByKey(key) { return CHILD_AGE_PLANS.find(plan => plan.key === key); }
function childTaskTemplates() {
  return CHILD_AGE_PLANS.map(plan => ({ ...plan, planKey: plan.key, guidePlanKey: plan.key, points: plan.weekly ? 40 : 5, type: plan.weekly ? 'long' : 'short', cycle: plan.weekly ? 'weekly' : 'once' }));
}
function makeChildPlanTask(template) {
  return { ...makeTask(template.memberId, template.title, template.desc, template.points, template.type, template.icon, 0, template.cycle), planKey: template.key, guidePlanKey: template.key };
}
function upgradeAgePlans(savedState) {
  if ((savedState.childPlanVersion || 0) >= CHILD_PLAN_VERSION) return;
  const oldTemplates = legacyChildTaskTemplates();
  for (const template of childTaskTemplates()) {
    if (!savedState.members.some(member => member.id === template.memberId)) continue;
    if (savedState.tasks.some(task => task.planKey === template.key && task.memberId === template.memberId)) continue;
    const old = oldTemplates.find(item => item.memberId === template.memberId && item.title === template.legacy);
    // Only a byte-for-byte uncustomized, same-purpose legacy default can be relabelled.
    // Shared tasks and independent copies are always preserved as separate cards.
    const existing = old && savedState.tasks.find(task => task.memberId === old.memberId && !task.groupId && !task.missionId && !task.guidePlanKey && task.title === old.title && task.desc === old.desc && task.points === old.points && task.icon === old.icon && task.type === old.type && (task.cycle || 'once') === (old.cycle || 'once'));
    if (existing) {
      Object.assign(existing, { title: template.title, desc: template.desc, icon: template.icon, planKey: template.key, guidePlanKey: template.key });
      // Prior notes remain useful; old checkboxes do not describe the new guide steps.
      if (existing.guide) existing.guide = { ...existing.guide, checked: [] };
    } else savedState.tasks.push(makeChildPlanTask(template));
  }
  savedState.childPlanVersion = CHILD_PLAN_VERSION;
}

function childPlanMeta(task) {
  const plan = taskPlanByKey(task.guidePlanKey);
  return plan ? `<div class="child-task-meta"><span>${CHILD_PROFILES[plan.memberId] ? CHILD_PROFILES[plan.memberId].age + ' 岁方案' : '大人也一起成长'} · ${plan.category}</span><span>◷ ${plan.duration}</span></div>` : '';
}
function childPlanSteps(plan, task) {
  return plan.rounds ? [plan.rounds[Math.min(3, Math.floor((task.progress || 0) / 25))], ...plan.steps.slice(1)] : plan.steps;
}
function childGuideIntro(plan, task) {
  if (!CHILD_PROFILES[plan.memberId]) return `${childPlanMeta(task)}<p class="materials-note">准备：${plan.materials}</p><div class="child-checkpoint"><b>怎样算完成？</b><p>${plan.checkpoint}</p></div><details class="parent-tip" open><summary>大人也可以慢慢来</summary><p>${plan.parent}</p></details>`;
  const sameAge = task.memberId === plan.memberId;
  return `${childPlanMeta(task)}<p class="materials-note">准备：${plan.materials}</p><div class="child-checkpoint"><b>做到这样就很棒</b><p>${plan.checkpoint}</p></div><details class="parent-tip" open><summary>${sameAge ? '给陪伴的大人' : '此玩法来自 ' + CHILD_PROFILES[plan.memberId].age + ' 岁方案，请按参与者调整'}</summary><p>${plan.parent}</p></details><p class="guide-optional">时长仅为起步建议，可缩短、分段或休息，不是年龄达标线。</p>`;
}
function renderChildProfiles(selected = 'all', home = false) {
  const ids = ['brother', 'sister'].filter(id => state.members.some(member => member.id === id) && (home || selected === 'all' || selected === id));
  if (!ids.length) return '';
  return `<section class="child-plan-section" aria-label="分龄成长方案">${home ? '<div class="exp-section-title"><div><span class="exp-kicker">GROW AT YOUR OWN PACE</span><h2>两个年龄，两种探索节奏</h2><p>为哥哥和妹妹准备的成长路线，今天只选喜欢的几件。</p></div></div>' : ''}<div class="child-profile-grid ${ids.length === 1 ? 'single' : ''}">${ids.map(id => {
    const profile = CHILD_PROFILES[id];
    const current = state.tasks.filter(task => task.memberId === id && task.planKey && task.type === 'short');
    const completed = current.filter(isTaskDone).length;
    return `<article class="child-profile child-profile-${id}"><div class="child-profile-art" aria-hidden="true">${profile.icon}<i>✦</i></div><div class="child-profile-copy"><span class="exp-kicker">${getMember(id).name} · ${profile.age} 岁${id === 'sister' ? ' · 成人陪伴' : ' · 自主选择'}</span><h3>${profile.title}</h3><p>${profile.subtitle}</p><div class="child-domains">${profile.domains.map(domain => `<span>${domain}</span>`).join('')}</div><strong>${profile.choice}</strong>${home ? `<button class="child-plan-link" data-action="open-child-plan" data-id="${id}">打开${getMember(id).name}的成长任务 ↗</button>` : `<p class="child-completion">今日已完成 ${completed} 件分龄日常小事 · 不用集齐</p><details class="child-parent-note"><summary>家长怎么陪？</summary><p>${profile.parent}</p></details>`}</div></article>`;
  }).join('')}</div>${!home ? '<p class="child-plan-note">🌱 游戏时长可调整；不要求每天做完，不补卡、不比完成率。运动卡只记录一天中的一段活动。</p>' : ''}</section>`;
}

function renderAgeTaskColumns(daily, weekly, selected) {
  const isPrimary = task => Boolean(task.planKey && taskPlanByKey(task.planKey)?.memberId === task.memberId);
  const main = daily.filter(isPrimary);
  const extras = daily.filter(task => !isPrimary(task));
  const groups = ['brother','sister','dad','mom'].filter(id => selected === 'all' || selected === id);
  const dailyContent = groups.map(id => {
    const tasks = main.filter(task => task.memberId === id);
    return tasks.length ? `<div class="child-task-group"><h3>${getMember(id).name} · ${CHILD_PROFILES[id] ? CHILD_PROFILES[id].age + ' 岁成长任务' : '大人也一起成长'}</h3>${tasks.map(renderTaskRow).join('')}</div>` : '';
  }).join('');
  return `<div class="exp-task-columns age-task-columns"><section class="panel-card"><div class="panel-title"><h2>☀ 自选日常小事</h2><span>${daily.length} 项可选</span></div>${dailyContent || (!extras.length ? '<p class="empty-state">这个状态下没有日常任务</p>' : '')}${extras.length ? `<details class="child-extra-tasks" ${!main.length ? 'open' : ''}><summary>更多探索 / 原有与自定任务 <b>${extras.length}</b><small>原有内容和记录都在这里</small></summary>${extras.map(renderTaskRow).join('')}</details>` : ''}</section><section class="panel-card"><div class="panel-title"><h2>⛰ 每周慢慢做</h2><span>${weekly.length} 项</span></div>${weekly.length ? [...weekly].sort((a,b) => Number(isPrimary(b))-Number(isPrimary(a))).map(renderTaskRow).join('') : '<p class="empty-state">这个状态下没有长期任务</p>'}<div class="weekly-help">每次推进 25%，每天最多推进一次。项目进度跨周保留，完成后可以自行开启新一轮；旧积分不清零，不要求把全部挑战做完。</div><div class="child-weekly-note"><span>🌱</span><h3>看见过程，不追赶进度</h3><p>先选一件，再认真尝试。每周聊聊“我喜欢什么、我想怎么改”，比把卡片全部点亮更重要。</p></div></section></div>`;
}
