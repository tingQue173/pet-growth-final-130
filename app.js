const STORAGE_KEY = "turtle-family-growth-v2";
let TODAY = localDateKey();
const CHILD_DAILY_CAP = 20;
const CHILD_STAGE_CAP = 40;
let storageSaveFailed = false;
let worldMigrationWarning = '';
let storageLoadBlocked = false;

const STAGES = [
  { min: 0, name: "小芽龟", note: "刚刚开始成长" },
  { min: 20, name: "围兜龟", note: "戴上柔软的小围兜" },
  { min: 50, name: "斑斓龟", note: "长出漂亮的新花纹" },
  { min: 100, name: "探索龟", note: "有了自己的小背包" },
  { min: 180, name: "花冠龟", note: "戴上盛开的小花冠" },
  { min: 250, name: "星光龟", note: "龟壳开始闪闪发光" },
  { min: 380, name: "飞扬龟", note: "展开轻轻飘动的披肩" },
  { min: 500, name: "勇气龟", note: "披上勇气斗篷" },
  { min: 700, name: "守护龟", note: "拥有自己的守护盾" },
  { min: 900, name: "皇冠龟", note: "成为家庭成长之星" }
];

const memberSeeds = [
  { id: "dad", name: "爸爸", title: "稳稳前进", symbol: "爸", color: "#577b9d", soft: "#dfe9ef", shell: "#567c6a" },
  { id: "mom", name: "妈妈", title: "温柔坚定", symbol: "妈", color: "#c97886", soft: "#f3e2e5", shell: "#9a7860" },
  { id: "brother", name: "哥哥", title: "好奇探索", symbol: "哥", color: "#6e9767", soft: "#e3eddf", shell: "#477b61" },
  { id: "sister", name: "妹妹", title: "快乐长大", symbol: "妹", color: "#d59a4c", soft: "#f5ead8", shell: "#78935b" }
];

// Optional ideas only: opening the catalog never changes an existing family save.
const taskCatalog = [
  { memberId: 'dad', category: '健康运动', title: '周末户外走一走', desc: '选一条舒服的路线，和家人散步或骑行 30 分钟', points: 15, type: 'short', icon: '🌳' },
  { memberId: 'dad', category: '家庭协作', title: '一起准备一顿晚餐', desc: '和家人商量菜单，负责其中一道菜或餐后整理', points: 12, type: 'short', icon: '🍳' },
  { memberId: 'dad', category: '家庭协作', title: '修好或整理一个小角落', desc: '挑一处安全的小地方，修整并把工具收好', points: 15, type: 'short', icon: '🧰' },
  { memberId: 'dad', category: '兴趣探索', title: '拍一张家庭故事照片', desc: '记录今天值得回忆的一幕，说说照片背后的故事', points: 10, type: 'short', icon: '📷' },
  { memberId: 'dad', category: '兴趣探索', title: '规划一次安全的无人机体验', desc: '先确认场地与当地规则，再和家人讨论拍摄主题', points: 40, type: 'long', icon: '🛸' },
  { memberId: 'dad', category: '陪伴交流', title: '和孩子聊聊今天的发现', desc: '留出 15 分钟听孩子讲，先好奇地提问', points: 10, type: 'short', icon: '💬' },
  { memberId: 'mom', category: '照顾自己', title: '留一段自己的休息时间', desc: '安排 20 分钟做喜欢的事，不用把每分钟都排满', points: 10, type: 'short', icon: '☕' },
  { memberId: 'mom', category: '健康运动', title: '做一段轻松伸展', desc: '按自己的状态活动身体，舒服就好', points: 10, type: 'short', icon: '🧘' },
  { memberId: 'mom', category: '兴趣探索', title: '记录一本书里的喜欢句子', desc: '读几页，分享一句有意思的话或自己的想法', points: 12, type: 'short', icon: '📖' },
  { memberId: 'mom', category: '兴趣探索', title: '照顾一盆植物', desc: '观察植物需要什么，浇水或整理叶子', points: 10, type: 'short', icon: '🪴' },
  { memberId: 'mom', category: '家庭协作', title: '和家人一起试一道新菜', desc: '共同选菜、做菜，聊聊下次想怎样调整', points: 40, type: 'long', icon: '🥗' },
  { memberId: 'mom', category: '陪伴交流', title: '分享今天的一件开心事', desc: '和家人轮流说一件小事，认真听彼此', points: 10, type: 'short', icon: '🌷' },
  ...childTaskTemplates(),
  ...parentTaskTemplates()
];

const rewardCatalog = [
  { memberId: 'dad', category: '户外出游', title: '一次摄影散步', desc: '找个舒服的地方，留时间慢慢拍照和散步。', cost: 90, emoji: '📷', color: '#dce9ef' },
  { memberId: 'dad', category: '兴趣体验', title: '无人机主题体验日', desc: '在允许且安全的场地体验飞行或观看展示。', cost: 160, emoji: '🛸', color: '#e2e1f0' },
  { memberId: 'dad', category: '家庭时光', title: '一起挑选家庭照片做相册', desc: '全家选照片，做一页有故事的小相册。', cost: 80, emoji: '🖼️', color: '#f4e5cb' },
  { memberId: 'dad', category: '户外出游', title: '周末自然观察半日游', desc: '去公园或自然步道，看一看沿途的新发现。', cost: 140, emoji: '🌳', color: '#deebd5' },
  { memberId: 'dad', category: '放松时刻', title: '一段自己的兴趣时间', desc: '留一个不赶时间的下午给喜欢的事情。', cost: 70, emoji: '☕', color: '#e8e0d2' },
  { memberId: 'mom', category: '放松时刻', title: '安静阅读下午茶', desc: '在家或喜欢的地方，留一段不被打扰的阅读时间。', cost: 80, emoji: '📖', color: '#eadfe9' },
  { memberId: 'mom', category: '户外出游', title: '逛一次花园或植物园', desc: '和家人慢慢看花草，选一处喜欢的角落。', cost: 130, emoji: '🌷', color: '#deebd5' },
  { memberId: 'mom', category: '家庭时光', title: '全家一起准备惊喜晚餐', desc: '由家人分工准备，妈妈选喜欢的菜单。', cost: 110, emoji: '🍰', color: '#f4e5cb' },
  { memberId: 'mom', category: '兴趣体验', title: '挑一盆喜欢的小植物', desc: '一起挑选植物与摆放位置，慢慢照顾它。', cost: 90, emoji: '🪴', color: '#deebd5' },
  { memberId: 'mom', category: '放松时刻', title: '一个慢悠悠的周末上午', desc: '让家人分担家务，按自己的节奏安排上午。', cost: 70, emoji: '☕', color: '#e8e0d2' },
  { memberId: 'brother', category: '兴趣体验', title: '科学小实验材料包', desc: '和家人选一个安全的小实验，一起动手。', cost: 110, emoji: '🔬', color: '#dce9ef' },
  { memberId: 'brother', category: '兴趣体验', title: '搭建一个创意模型', desc: '自选主题与材料，留出完整的创作时间。', cost: 130, emoji: '🧱', color: '#f4e5cb' },
  { memberId: 'brother', category: '户外出游', title: '参观科技馆或博物馆', desc: '自己先挑一个最想看的展区，和家人一起探索。', cost: 180, emoji: '🚀', color: '#e2e1f0' },
  { memberId: 'brother', category: '家庭时光', title: '一场自己选的家庭游戏', desc: '由哥哥选游戏和规则，邀请大家一起玩。', cost: 70, emoji: '🎲', color: '#deebd5' },
  { memberId: 'brother', category: '户外出游', title: '户外寻宝小探险', desc: '去公园寻找预先约好的自然线索。', cost: 90, emoji: '🧭', color: '#deebd5' },
  { memberId: 'sister', category: '户外出游', title: '去公园放风筝', desc: '挑合适的天气，和家人一起跑一跑、看看天空。', cost: 90, emoji: '🪁', color: '#dce9ef' },
  { memberId: 'sister', category: '兴趣体验', title: '挑一本自己喜欢的绘本', desc: '自己选故事，邀请家人一起看图讲讲。', cost: 80, emoji: '📚', color: '#eadfe9' },
  { memberId: 'sister', category: '户外出游', title: '去看喜欢的小动物', desc: '去动物园或自然场所，慢慢观察动物。', cost: 150, emoji: '🦒', color: '#f4e5cb' },
  { memberId: 'sister', category: '家庭时光', title: '全家故事表演会', desc: '用玩偶、动作、图画或话语一起演故事。', cost: 70, emoji: '🎭', color: '#eadfe9' },
  { memberId: 'sister', category: '兴趣体验', title: '制作一本贴纸故事书', desc: '选贴纸和画纸，自由编一个自己的故事。', cost: 100, emoji: '🌈', color: '#deebd5' }
];

let catalogView = { kind: 'task', memberId: 'dad', category: 'all' };

function seedState() {
  const members = memberSeeds.map(member => ({ ...member, petType: 'turtle', growth: 0, points: 0, energy: 100, streak: 0, alive: true, reviveProgress: 0 }));
  return {
    version: 7,
    battleVersion: 1,
    battleProgress: BattleModel.createProgress(),
    worldVersion: WORLD_VERSION,
    worldDrafts: {},
    childPlanVersion: CHILD_PLAN_VERSION,
    parentPlanVersion: PARENT_PLAN_VERSION,
    experienceVersion: EXPERIENCE_VERSION,
    settings: { dailyEnergyDecay: false },
    currentMemberId: 'brother',
    dailyPlans: {},
    weeklyReviews: [],
    projectArchives: [],
    parentTab: "points",
    penaltyMember: "dad",
    activePage: "overview",
    taskFilter: "all",
    rewardMember: "dad",
    sound: true,
    lastMaintenance: TODAY,
    members,
    tasks: [
      makeTask("dad", "整理阳台和工具", "把物品放回固定位置", 12, "short", "🧰"),
      makeTask("dad", "晚饭后散步 30 分钟", "照顾身体，也陪伴家人", 15, "short", "👟"),
      makeTask("dad", "完成本月家庭照片整理", "精选并归档 30 张家庭照片", 60, "long", "🖼️"),
      makeTask("mom", "喝够 8 杯水", "今天也要认真照顾自己", 10, "short", "💧"),
      makeTask("mom", "睡前阅读 20 分钟", "放下手机，读几页喜欢的书", 12, "short", "📖"),
      makeTask("mom", "学会一道新菜", "选菜、试做，再请大家评分", 50, "long", "🥗"),
      ...childTaskTemplates().map(makeChildPlanTask),
      ...parentTaskTemplates().map(makeChildPlanTask)
    ],
    rewards: personalRewardSeeds(),
    penalties: penaltySeeds(),
    history: []
  };
}

function legacyChildTaskTemplates() {
  return [
    { memberId: "brother", title: "自己选好第一件事", desc: "从两件小任务中选一件，按自己的计划开始", points: 5, type: "short", icon: "🧭" },
    { memberId: "brother", title: "专注一小段时间", desc: "选一个适合自己的时长，专心做一件事；需要时休息", points: 5, type: "short", icon: "⏳" },
    { memberId: "brother", title: "写字慢一点、清楚一点", desc: "挑几行字认真写，自己看看是否容易辨认", points: 5, type: "short", icon: "✏️" },
    { memberId: "brother", title: "遇到难题再试一种办法", desc: "先想想、换个方法试试；需要帮助就开口", points: 5, type: "short", icon: "🧩" },
    { memberId: "brother", title: "自己整理明天要用的东西", desc: "按清单整理书包或物品，家长只做提醒", points: 5, type: "short", icon: "🎒" },
    { memberId: "brother", title: "每周自己的小项目", desc: "一周推进 4 次喜欢的主题，每次只需前进一点；周一重开", points: 40, type: "long", icon: "🚀", cycle: "weekly" },
    { memberId: "sister", title: "看图说一件小事", desc: "和家人看看图片，试着说出谁、做什么；指图也算参与", points: 5, type: "short", icon: "🖼️" },
    { memberId: "sister", title: "把想法告诉家人", desc: "用手势、词语或短句表达想要什么、为什么", points: 5, type: "short", icon: "💬" },
    { memberId: "sister", title: "玩一轮声音小游戏", desc: "跟家人轮流听、说有趣的词；不纠错、不比发音", points: 5, type: "short", icon: "🎵" },
    { memberId: "sister", title: "自己试着完成一件事", desc: "自己选收玩具、穿衣或准备物品；需要时请家人帮忙", points: 5, type: "short", icon: "🌱" },
    { memberId: "sister", title: "快乐运动和玩耍", desc: "自选跑跳、球类、骑车或舞蹈", points: 5, type: "short", icon: "🏃" },
    { memberId: "sister", title: "每周亲子故事接龙", desc: "一周玩 4 次轮流讲故事，可用指图、动作或语言；周一重开", points: 40, type: "long", icon: "🌈", cycle: "weekly" }
  ];
}

function makeTask(memberId, title, desc, points, type = "short", icon = "✓", progress = 0, cycle = "once") {
  return { id: uid(), memberId, title, desc, points, type, icon, cycle, weekKey: cycle === "weekly" ? currentWeekKey() : null, progress, completed: false, completedDate: null, lastProgressDate: null, createdAt: Date.now() };
}

function relatedTasks(task) {
  return task.groupId ? state.tasks.filter(item => item.groupId === task.groupId) : [task];
}

function taskParticipantIds(task) {
  const ids = new Set(relatedTasks(task).map(item => item.memberId));
  return state.members.map(member => member.id).filter(id => ids.has(id));
}

function makeHistory(memberId, score, action, detail) {
  return { id: uid(), memberId, score, action, detail, time: new Date().toISOString() };
}

let state = loadState();
selectCurrentMember(state.currentMemberId, false);
resetWeeklyChallenges();
applyDailyMaintenance();

const content = document.getElementById("appContent");
const modalBackdrop = document.getElementById("modalBackdrop");
const modalContent = document.getElementById("modalContent");
let modalTrigger = null;

setupStaticUI();
render();
if (typeof window.setInterval === "function") window.setInterval(() => { if (syncCurrentDay()) render(); }, 60000);

function setupStaticUI() {
  renderDateHeader();
  document.querySelectorAll(".nav-item").forEach(btn => btn.addEventListener("click", () => switchPage(btn.dataset.page)));
  document.querySelector("[data-page-link]").addEventListener("click", event => { event.preventDefault(); switchPage("overview"); });
  document.querySelector("[data-open-modal='score']").addEventListener("click", () => openModal("score"));
  document.getElementById("soundBtn").addEventListener("click", toggleSound);
  document.getElementById('petParentBtn')?.addEventListener('click', () => {
    if (ensureParentAccess(() => switchPage('more'))) switchPage('more');
  });
  document.querySelectorAll("[data-close-modal]").forEach(btn => btn.addEventListener("click", closeModal));
  modalBackdrop.addEventListener("click", event => { if (event.target === modalBackdrop) closeModal(); });
  document.addEventListener("keydown", handleDialogKeys);
  modalContent.addEventListener("submit", handleModalSubmit);
  modalContent.addEventListener("click", handleModalClick);
  modalContent.addEventListener("change", handleModalChange);
  // Delegate once: newly rendered cards and search results remain interactive.
  content.addEventListener('click', handleContentClick);
  content.addEventListener('submit', event => { if (!handleWorldSceneSubmit(event)) handleExperienceSubmit(event); });
  window.addEventListener('pagehide', flushWorldDrafts);
  window.addEventListener('beforeunload', event => {
    if (typeof hasPendingBattle === 'function' && hasPendingBattle()) {
      event.preventDefault();
      event.returnValue = '';
    }
  });
  document.getElementById('saveWarningButton').addEventListener('click', () => document.getElementById('syncStatusBtn').click());
}

function renderDateHeader() {
  const now = new Date();
  const weekdays = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
  document.getElementById("todayText").textContent = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 · ${weekdays[now.getDay()]}`;
  document.getElementById("miniCalendar").innerHTML = `<strong>${String(now.getDate()).padStart(2, "0")}</strong><span>${now.getMonth() + 1}月<br>${weekdays[now.getDay()]}</span>`;
}

function render() {
  syncCurrentDay();
  const titles = {
    overview: "欢迎来到宠物小院",
    scene: "走进伙伴的小世界",
    gallery: "我们的作品长廊",
    memories: "回忆树与成长时间线",
    battle: "动物升级打怪 · 六境闯关",
    more: "家长工具与更多玩法",
    explore: "去小岛发现新玩法",
    tasks: "今天，做一件小事",
    studio: "让脑袋里的奇思妙想长出来",
    rewards: "你的心愿，正在慢慢实现",
    history: "翻一翻，我们一起长大的日子",
    parents: "把规则说清楚，让成长更公平"
  };
  document.getElementById("pageTitle").textContent = titles[state.activePage] || titles.overview;
  document.querySelectorAll(".nav-item").forEach(btn => btn.classList.toggle("active", btn.dataset.page === state.activePage));
  document.getElementById("soundBtn").innerHTML = icon(state.sound ? "sound" : "mute");
  document.getElementById("soundBtn").setAttribute("aria-label", state.sound ? "关闭声音" : "开启声音");
  document.getElementById("soundBtn").setAttribute("aria-pressed", String(state.sound));
  document.getElementById("navTaskCount").textContent = todayTaskStats().done;
  document.getElementById("navTaskCount").title = "今天已完成的任务";
  document.querySelectorAll(".nav-item").forEach(btn => { if (btn.dataset.page === state.activePage) btn.setAttribute("aria-current", "page"); else btn.removeAttribute("aria-current"); });
  document.body.dataset.memberMode = parentIsUnlocked() ? 'parent' : currentMember().id;
  const petPage = ['overview','tasks'].includes(state.activePage) && typeof renderPetHome === 'function';
  document.body.dataset.petPage = String(petPage);
  document.querySelector("[data-open-modal='score']").hidden = !parentIsUnlocked();
  const maintenanceNote = document.getElementById('maintenanceNote');
  if (maintenanceNote) maintenanceNote.textContent = state.settings.dailyEnergyDecay ? '家长开启：每日活力消耗 5 点' : '休息也没关系 · 活力不会自动减少';
  content.innerHTML = (petPage ? (WORLD_DEMO ? '<div class="world-demo" role="status">演示小岛 · 所有作品均为虚构 · 刷新后重新开始</div>' : '') : renderMemberIdentity()) + (worldMigrationWarning ? `<p class="world-demo" role="alert">${escapeHTML(worldMigrationWarning)}</p>` : '') + (petPage ? renderPetHome(state.activePage === 'tasks') : state.activePage === 'battle' ? renderBattlePage() : state.activePage === 'memories' ? renderMemoryTimeline() : state.activePage === 'scene' ? renderWorldScene() : state.activePage === 'gallery' ? renderWorldGallery() : state.activePage === 'more' ? renderWorldMore() : state.activePage === "parents" ? (parentIsUnlocked() ? renderParentTaskManagement() + renderParentsPage() : renderParentLocked()) : state.activePage === "tasks" ? renderFocusedBackpack() : state.activePage === "studio" ? renderStudioPage() : state.activePage === "rewards" ? renderRewardsPage() : state.activePage === "history" ? renderGrowthJournal() : state.activePage === 'explore' ? renderExpeditionHome() : renderWorldHome());

  initAdventurePage();
  initWorldScene();
  initWorldGallery();
  initBattlePage();
  if (typeof initPetHome === 'function') initPetHome();
}

function renderParentTaskManagement() {
  if (!parentIsUnlocked()) return '';
  const member = currentMember();
  const tasks = state.tasks.filter(task => task.memberId === member.id);
  const selected = selectedToday(member.id);
  return `<section class="page-panel parent-task-management" aria-label="${escapeHTML(member.name)}的任务管理"><div class="section-head"><div><h2>${escapeHTML(member.name)}的任务管理</h2><p>在上方切换成员，设置各自的任务；完成的每周项目可以归档并开启新一轮。</p></div><div class="parent-tools"><button type="button" class="secondary-button" data-action="browse-tasks">从日常灵感清单挑选</button><button type="button" class="primary-button" data-action="add-task">＋ 定制任务</button></div></div><div class="task-list">${tasks.length ? tasks.map(task => `<div>${renderTaskRow(task)}<div class="parent-tools"><button type="button" class="secondary-button button-small" data-action="${selected.includes(task.id) ? 'unchoose-today' : 'choose-today'}" data-id="${escapeHTML(task.id)}">${selected.includes(task.id) ? '移出今日选择' : '选为今天'}：${escapeHTML(task.title)}</button></div></div>`).join('') : '<p class="empty-state">还没有任务，可以从灵感清单挑选，或定制一件适合的小事。</p>'}</div></section>`;
}

function renderTasksPage() {
  const selected = state.taskFilter || "all";
  const tasks = state.tasks.filter(task => selected === "all" || task.memberId === selected);
  const shortTasks = tasks.filter(task => task.type === "short");
  const longTasks = tasks.filter(task => task.type === "long");
  const done = shortTasks.filter(isTaskDone).length;
  return `<div class="page-panel">
    <div class="page-banner"><div><span class="section-label">LITTLE QUESTS · 大大的成长</span><h2>今日冒险，准备出发！</h2><p>每完成一项任务，都在给动物伙伴注入成长的魔法。<br>做完了再打卡，诚实也是一种超能力。</p></div><span class="banner-art" aria-hidden="true">🎒</span></div>
    <div class="section-head" style="margin-top:0">
      <div><h2>${icon('flag')} 冒险任务板</h2><p>选一位探险家，开启今天的小挑战。</p></div>
      <div class="catalog-entry-actions"><button class="secondary-button button-small" data-action="browse-tasks">✨ 从任务清单挑选</button><button class="primary-button button-small" data-action="add-task">＋ 定制新任务</button></div>
    </div>
    <div class="filter-row"><button class="filter-chip ${selected === "all" ? "active" : ""}" data-action="filter-task" data-id="all">全家</button>${state.members.map(member => `<button class="filter-chip ${selected === member.id ? "active" : ""}" data-action="filter-task" data-id="${member.id}">${member.name}</button>`).join("")}</div>
    <section class="fairness-panel" aria-label="哥哥妹妹共同积分规则"><div class="fairness-heading"><div><span class="section-label">一起闯关 · 同样的机会</span><h2>哥哥和妹妹的共同积分规则</h2></div><p>每天各 ${CHILD_DAILY_CAP} 分 · 每周阶段挑战各 ${CHILD_STAGE_CAP} 分 · 升级门槛完全相同</p></div><div class="fairness-grid">${["brother", "sister"].map(id => { const member = getMember(id); const daily = childEarned(id, "daily"); const stage = childEarned(id, "stage"); return `<div class="fairness-child" style="--fairness-color:${member.color};--fairness-soft:${member.soft}"><span class="fairness-avatar">${getPetType(member.petType).emoji}</span><div><strong>${member.name}</strong><span>今日 ${Math.min(daily, CHILD_DAILY_CAP)} / ${CHILD_DAILY_CAP} 分 · 本周挑战 ${Math.min(stage, CHILD_STAGE_CAP)} / ${CHILD_STAGE_CAP} 分</span><div class="fairness-track"><i style="width:${Math.min(100, daily / CHILD_DAILY_CAP * 100)}%"></i></div></div></div>`; }).join("")}</div><p class="fairness-note">任务内容按年龄定制；未完成不扣分。每周一更新奖励额度，项目进度跨周保留，已获得的成长币和成长值不会清零。家长直接修改余额属于校正，不计入打卡额度。</p></section>
    <p class="quest-choice-tip">✨ 每天不必把所有任务做完。共同目标可选全家或指定成员，每人独立打卡；哥哥和妹妹每人日常最多领取 ${CHILD_DAILY_CAP} 分。</p>
    <div class="task-layout">
      <section class="panel-card">
        <div class="panel-title"><h2>今天的小目标</h2><span>已完成 ${done} 项 · 自选即可</span></div>
        <div class="task-list">${shortTasks.length ? shortTasks.map(renderTaskRow).join("") : `<div class="empty-state">暂时没有短期任务，新增一个小目标吧。</div>`}</div>
      </section>
      <div>
        <section class="panel-card">
          <div class="panel-title"><h2>正在坚持的长期计划</h2><span>${longTasks.length} 项</span></div>
          <div class="task-list">${longTasks.length ? longTasks.map(renderTaskRow).join("") : `<div class="empty-state">长期计划会让大目标变得容易。</div>`}</div>
        </section>
        <section class="panel-card" style="margin-top:18px">
          <div class="panel-title"><h2>小队成长收集册</h2><span>幸福小队</span></div>
          <div class="habit-summary"><div class="summary-tile"><strong>${state.history.filter(h => h.score > 0).length}</strong><span>记录下来的努力</span></div><div class="summary-tile"><strong>${state.tasks.filter(t => t.type === 'long' && t.completed).length}</strong><span>完成的长期挑战</span></div></div>
          <div class="survival-note">未完成任务<strong>不加分，也不自动扣分</strong>。全家每人日常最多 20 分、每周阶段挑战最多 40 分，分别计分。${vitalityRuleDescription()}</div><button class="text-button rules-entry" data-action="go-penalties">查看行为扣分规则 ${icon('arrow')}</button>
        </section>
      </div>
    </div>
  </div>`;
}

function renderTaskRow(task) {
  const member = getMember(task.memberId);
  const participants = taskParticipantIds(task);
  const sharedLabel = participants.length > 1 ? (participants.length === state.members.length ? '全家共同目标' : `${participants.map(id => getMember(id).name).join('、')}共同目标`) : '';
  const done = isTaskDone(task);
  const advancedToday = task.type === "long" && task.lastProgressDate === TODAY && !done;
  const bucket = task.type === "long" ? "stage" : "daily";
  const remaining = childRemaining(task.memberId, bucket);
  const available = Math.min(task.points, remaining);
  const guided = Boolean(task.missionId || task.guidePlanKey);
  return `<article class="task-row ${done ? "done" : ""}" style="--task-accent:${member.color};--task-soft:${member.soft}">
    <div class="task-icon" style="--soft:${member.soft}">${task.icon}</div>
    <div class="task-copy">${childPlanMeta(task)}<h3>${escapeHTML(task.title)}</h3><p>${member.name}${sharedLabel ? ` · ${sharedLabel}` : ''} · ${escapeHTML(task.cycle === "weekly" ? "项目进度跨周保留，每天前进一步；完成后自行开启下一轮。" : task.desc || (task.type === "long" ? "向长期目标前进一步" : "今天完成一次"))}</p>${task.type === "long" ? `<div class="task-progress"><div class="micro-progress"><i style="width:${task.progress}%;background:${member.color}"></i></div><span>${task.progress}%</span></div>` : ""}<button class="task-guide-link" data-action="task-guide" data-id="${task.id}">${guided ? '查看玩法与完成标准' : '记录过程与发现'} ↗</button></div>
    <div class="task-actions"><span class="points-tag">${available === 0 ? '奖励已满 · 仍可记录' : `✦ 最多 +${available} 成长币`}</span>${!done && !advancedToday ? `<button class="secondary-button button-small" data-action="task-guide" data-id="${task.id}">${icon('flag')} ${guided ? '开始小任务' : task.type === 'long' ? '记录这次推进' : '记录真实完成'}</button>` : `<span class="done-label">${icon('check')} ${done ? '已完成' : '今天已推进'}</span>`}${done && task.cycle === 'weekly' ? `<button class="secondary-button" data-action="restart-project" data-id="${task.id}" ${task.lastProgressDate === TODAY ? 'disabled' : ''}>归档并开启新一轮</button>` : ''}${parentIsUnlocked() ? `<button class="task-manage-button" data-action="copy-task" data-id="${task.id}" aria-label="复制任务：${escapeHTML(task.title)}">复制</button><button class="task-manage-button" data-action="edit-task" data-id="${task.id}" aria-label="编辑任务：${escapeHTML(task.title)}">编辑</button><button class="task-manage-button muted-danger" data-action="delete-task" data-id="${task.id}" aria-label="${sharedLabel ? `移除${member.name}参与的共同任务` : '删除任务'}：${escapeHTML(task.title)}">${sharedLabel ? '移除' : '删除'}</button>` : ''}</div>
  </article>`;
}

function renderRewardsPage() {
  const member = getMember(state.rewardMember) || state.members[0];
  const rewards = state.rewards.filter(reward => reward.memberId === member.id);
  return `<div class="page-panel">
    <div class="page-banner reward-banner"><div><span class="section-label">WISH TREASURES · 快乐值得期待</span><h2>下一站，去实现心愿！</h2><p>把认真努力攒成成长币，兑换周末和假期的快乐。<br>兑换只花成长币，动物伙伴的等级会保留哦。</p></div><div class="treasure-art" aria-hidden="true">${treasureSVG()}</div></div>
    <div class="section-head" style="margin-top:0"><div><h2>${icon('gift')} ${member.name}的专属愿望</h2><p>每个人有自己的愿望清单、兑换价格和成长币余额。</p></div><div class="catalog-entry-actions" ${parentIsUnlocked()?'':'hidden'}><button class="secondary-button button-small" data-action="browse-rewards">✨ 从宝藏清单挑选</button><button class="primary-button button-small" data-action="add-reward">＋ 为${member.name}添加愿望</button></div></div>
    <div class="reward-toolbar">
      <div class="member-picker" hidden>${state.members.map(m => `<button class="member-pick ${m.id === member.id ? "active" : ""}" data-action="pick-reward-member" data-id="${m.id}"><i style="background:${m.color}">${m.symbol}</i>${m.name}</button>`).join("")}</div>
      <div class="wallet">${member.name}可用 <strong>${member.points}</strong> 成长币</div>
    </div>
    ${state.legacyRewardsCopied ? '<div class="management-note">旧版共有愿望已各自复制到四位成员名下，避免丢失。现在编辑或删除一人的愿望，不会改变其他人的清单。</div>' : ''}
    <div class="reward-grid">${rewards.length ? rewards.map(renderRewardCard).join("") : `<div class="empty-state reward-empty">${member.name}的宝藏箱还空着。点击上方“添加愿望”，许下第一个专属心愿吧！</div>`}</div>
  </div>`;
}

function renderRewardCard(reward) {
  const member = getMember(reward.memberId);
  const enough = member.points >= reward.cost;
  return `<article class="reward-card">
    <div class="reward-visual" style="--reward-bg:${reward.color}"><span class="reward-kind">${escapeHTML(reward.kind)}</span><span class="reward-emoji" aria-hidden="true">${escapeHTML(reward.emoji)}</span></div>
    <h3>${escapeHTML(reward.title)}</h3><p>${escapeHTML(reward.desc)}</p>
    <div class="reward-footer"><span class="reward-cost"><strong>${reward.cost}</strong> 成长币</span><button class="${enough ? "secondary-button" : "soft-button"} button-small" data-action="redeem" data-id="${reward.id}" ${enough ? '' : 'disabled'}>${enough ? "请家长确认兑换" : `还差 ${reward.cost - member.points}`}</button></div>
    <div class="reward-manage" ${parentIsUnlocked()?'':'hidden'}><span>${member.name}的心愿</span><button class="text-button" data-action="edit-reward" data-id="${reward.id}" aria-label="编辑愿望：${escapeHTML(reward.title)}">编辑</button><button class="text-button muted-danger" data-action="delete-reward" data-id="${reward.id}" aria-label="删除愿望：${escapeHTML(reward.title)}">删除</button></div>
  </article>`;
}

function renderHistoryPage() {
  const sortedMembers = [...state.members].sort((a,b) => b.growth - a.growth);
  const history = [...state.history].sort((a,b) => new Date(b.time) - new Date(a.time)).slice(0, 30);
  return `<div class="page-panel">
    <div class="page-banner history-banner"><div><span class="section-label">OUR LITTLE STORIES · 成长有迹可循</span><h2>你的每一步，都在闪光。</h2><p>做得好的事，认真记下来；需要改进的事，明天再努力。<br>属于一家人的成长故事，正在这里发生。</p></div><span class="banner-art" aria-hidden="true">📒</span></div>
    <div class="section-head" style="margin-top:0"><div><h2>${icon('book')} 成长手账</h2><p>右侧数字为成长币的实际变化；成长值与活力变化写在详情中。</p></div><button class="secondary-button button-small" data-action="open-score">加分 / 扣分</button></div>
    <div class="history-layout">
      <section class="panel-card"><div class="panel-title"><h2>最近记录</h2><span>共 ${state.history.length} 条</span></div><div class="timeline">${history.length ? history.map(item => {
        const member = getMember(item.memberId) || state.members[0];
        return `<article class="timeline-item"><span class="timeline-dot" style="background:${member.color}">${member.symbol}</span><div class="timeline-copy"><h3>${member.name} · ${escapeHTML(item.action)}</h3><p>${escapeHTML(item.detail)} · ${formatRelativeTime(item.time)}</p></div><span class="timeline-score ${item.score >= 0 ? "positive" : "negative"}">${item.score >= 0 ? "+" : ""}${item.score}</span></article>`;
      }).join("") : `<div class="empty-state">还没有记录，从完成一个任务开始吧。</div>`}</div></section>
      <aside>
        <section class="panel-card"><div class="panel-title"><h2>成长榜</h2><span>累计成长值</span></div><div class="rank-list">${sortedMembers.map((member,index)=>`<div class="rank-row"><b class="rank-num">${index+1}</b><i class="rank-avatar" style="background:${member.color}">${member.symbol}</i><span>${member.name}</span><strong>${member.growth}</strong></div>`).join("")}</div></section>
        <section class="panel-card" style="margin-top:18px"><div class="panel-title"><h2>积分规则</h2></div><div class="survival-note">完成任务：增加成长币，动物伙伴醒着时增加成长值和活力，休眠时积攒复活能量。<br>未完成：不加分，不自动扣分。<br>行为扣分：由家长确认后执行。<br>兑换奖励：只花成长币，不影响等级。</div><button class="text-button rules-entry" data-action="go-parents">管理积分与扣分规则 ${icon('arrow')}</button></section>
      </aside>
    </div>
  </div>`;
}

function handleContentClick(event) {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const { action, id } = button.dataset;
  if (typeof handlePetHomeAction === 'function' && handlePetHomeAction(action, id, button)) return;
  if (handleGrowthAction(action, id, button)) return;
  if (handleBattleAction(action, id, button)) return;
  if (handleWorldAction(action, id, button)) return;
  if (handleWorldSceneAction(action, id, button)) return;
  if (guardedContentAction(action, id)) return;
  if (handleExperienceAction(action, id)) return;
  if (action === 'change-parent-pin') { openParentGate(null, true); return; }
  if (action === 'open-backups') { document.getElementById('syncStatusBtn').click(); return; }
  if (action === 'example-detail') { openExample(id, button.dataset.exampleSource || 'island'); return; }
  if (handleAdventureAction(action, id)) return;
  if (handleFamilyAction(action, id)) return;
  if (action === "go-tasks") { backpackView = 'today'; switchPage("tasks"); }
  if (action === "go-child-tasks") { if (!selectCurrentMember(id)) return; switchPage("tasks"); }
  if (action === "go-rewards") switchPage("rewards");
  if (action === "filter-task") { if (id !== 'all') { if (!selectCurrentMember(id)) return; } else state.taskFilter = 'all'; saveAndRender(); }
  if (action === "browse-tasks") openCatalog('task');
  if (action === "add-task") openTaskEditor();
  if (action === "edit-task") openTaskEditor(id);
  if (action === "copy-task") openTaskEditor(id, true);
  if (action === "complete-task" || action === "quick-task") openTaskGuide(id);
  if (action === "delete-task") deleteTask(id);
  if (action === "pick-reward-member") { if (!selectCurrentMember(id)) return; saveAndRender(); }
  if (action === "redeem") openRedeemConfirmation(id);
  if (action === "add-reward") openModal("reward");
  if (action === "browse-rewards") openCatalog('reward');
  if (action === "open-score") openModal("score");
  if (action === "member-detail") openModal("member", id);
  if (action === "choose-pet") openPetChooser(id);
}

function openCatalog(kind) {
  catalogView = {
    kind,
    memberId: kind === 'task' && state.taskFilter !== 'all' ? state.taskFilter : kind === 'reward' ? state.rewardMember : 'dad',
    category: 'all'
  };
  renderCatalog();
  showDialog();
}

function catalogItemAdded(item) {
  const collection = catalogView.kind === 'task' ? state.tasks : state.rewards;
  return collection.some(existing => existing.memberId === item.memberId && ((item.planKey && existing.planKey === item.planKey) || existing.title.trim() === item.title));
}

function renderCatalog() {
  const isTask = catalogView.kind === 'task';
  const collection = isTask ? taskCatalog : rewardCatalog;
  const member = getMember(catalogView.memberId) || state.members[0];
  const memberItems = collection.map((item, index) => ({ item, index })).filter(({ item }) => item.memberId === member.id);
  const categories = [...new Set(memberItems.map(({ item }) => item.category))];
  if (catalogView.category !== 'all' && !categories.includes(catalogView.category)) catalogView.category = 'all';
  const visible = memberItems.filter(({ item }) => catalogView.category === 'all' || item.category === catalogView.category);
  const count = memberItems.filter(({ item }) => catalogItemAdded(item)).length;
  modalContent.innerHTML = `<div class="catalog-view">
    <span class="section-label">${isTask ? 'QUEST IDEAS · 冒险灵感' : 'WISH IDEAS · 宝藏灵感'}</span>
    <h2 id="modalTitle">${isTask ? '从冒险任务清单挑选' : '从愿望宝藏清单挑选'}</h2>
    <p class="modal-intro">按成员和类别筛选；选中的建议才会加入${isTask ? '任务板' : '个人宝藏箱'}。${isTask ? '全家打卡均遵守每日 20 分／每周挑战 40 分上限。' : '价格可在加入后编辑，与家人一起商量。'}</p>
    <div class="catalog-label">选一位家庭成员</div>
    <div class="catalog-filters" role="group" aria-label="按家庭成员筛选">${state.members.map(m => `<button type="button" class="filter-chip ${m.id === member.id ? 'active' : ''}" data-modal-action="catalog-member" data-id="${m.id}" aria-pressed="${m.id === member.id}">${m.name}</button>`).join('')}</div>
    <div class="catalog-label">选一个类别</div>
    <div class="catalog-filters" role="group" aria-label="按类别筛选">${['all', ...categories].map(category => `<button type="button" class="filter-chip ${category === catalogView.category ? 'active' : ''}" data-modal-action="catalog-category" data-id="${escapeHTML(category)}" aria-pressed="${category === catalogView.category}">${category === 'all' ? '全部' : escapeHTML(category)}</button>`).join('')}</div>
    <p class="catalog-count" aria-live="polite" tabindex="-1">${member.name}已加入 ${count} / ${memberItems.length} 个灵感 · 当前显示 ${visible.length} 个</p>
    <div class="catalog-list">${visible.map(({ item, index }) => {
      const added = catalogItemAdded(item);
      const detail = isTask ? `${item.cycle === 'weekly' ? '每周挑战' : item.type === 'long' ? '长期任务' : '日常任务'} · +${item.points} 成长币` : `${item.cost} 成长币 · 加入后可改价格`;
      return `<article class="catalog-card"><span class="catalog-icon" aria-hidden="true">${escapeHTML(isTask ? item.icon : item.emoji)}</span><div class="catalog-card-copy"><span class="catalog-category">${escapeHTML(item.category)}</span><h3>${escapeHTML(item.title)}</h3><p>${escapeHTML(item.desc)}</p><small>${detail}</small></div><button type="button" class="${added ? 'soft-button' : 'secondary-button'} button-small" data-modal-action="catalog-add" data-id="${index}" ${added ? 'disabled' : ''}>${added ? '已加入 ✓' : '加入清单'}</button></article>`;
    }).join('')}</div>
    <div class="modal-actions"><button type="button" class="ghost-button" data-modal-action="cancel">完成挑选</button></div>
  </div>`;
}

function addCatalogItem(index) {
  const isTask = catalogView.kind === 'task';
  const item = (isTask ? taskCatalog : rewardCatalog)[index];
  if (!item || item.memberId !== catalogView.memberId || catalogItemAdded(item)) return;
  if (isTask) {
    state.tasks.unshift(item.planKey ? makeChildPlanTask(item) : makeTask(item.memberId, item.title, item.desc, item.points, item.type, item.icon, 0, item.cycle || 'once'));
    state.history.unshift(makeHistory(item.memberId, 0, '新增任务', item.title));
    state.taskFilter = item.memberId;
  } else {
    const saved = savePersonalReward({ id: '', memberId: item.memberId, title: item.title, desc: item.desc, cost: String(item.cost), emoji: item.emoji, kind: item.category, color: item.color });
    if (!saved) return;
  }
  saveAndRender();
  renderCatalog();
  modalContent.querySelector('.catalog-count')?.focus();
  showToast(`已为${getMember(item.memberId).name}加入“${item.title}”`);
}

function handleModalClick(event) {
  const worldControl=event.target.closest('[data-action]');
  if(worldControl && handleGrowthAction(worldControl.dataset.action,worldControl.dataset.id,worldControl)) return;
  if(worldControl && handleWorldAction(worldControl.dataset.action,worldControl.dataset.id,worldControl)) return;
  const button = event.target.closest("[data-modal-action]");
  if (!button) return;
  const { modalAction, id } = button.dataset;
  if (modalAction === 'pet-home-stage') { openPetStagePreview(id); return; }
  if (modalAction === 'pet-home-read' || modalAction === 'pet-home-detail') {
    const task = state.tasks.find(item => item.id === id && item.memberId === currentMember().id);
    if (task) {
      if (modalAction === 'pet-home-read') readPlayText(`${task.title}。${task.desc || '按自己的节奏试一试。'}`);
      else openTaskGuide(id);
    }
    return;
  }
  if (modalAction === 'read-guide') { const task = state.tasks.find(task=>task.id===id); if(task) readPlayText(`${task.title}。${task.desc}。${taskPlanByKey(task.guidePlanKey)?.steps.join('。') || missionById(task.missionId)?.steps.join('。') || '按自己的节奏尝试，需要时请家人帮忙。'}`); return; }
  if (modalAction === 'read-example') { const example = PLAYBOOKS[id]; if(example) readPlayText(`${example.title}。${example.result}`); return; }
  if (modalAction === 'guide-step') { const step=Math.max(0,Math.min(2,Number(id)||0)); modalContent.querySelectorAll('[data-guide-step]').forEach((panel,index)=>{panel.hidden=index!==step;}); modalContent.querySelectorAll('[data-modal-action="guide-step"]').forEach((button,index)=>{button.setAttribute('aria-pressed',String(index===step));}); return; }
  if (handleExampleModalAction(modalAction, id)) return;
  if (modalAction === 'catalog-member' && getMember(id)) { catalogView.memberId = id; catalogView.category = 'all'; renderCatalog(); modalContent.querySelector(`[data-modal-action="catalog-member"][data-id="${id}"]`)?.focus(); }
  if (modalAction === 'catalog-category') { catalogView.category = id; renderCatalog(); modalContent.querySelectorAll('[data-modal-action="catalog-category"]').forEach(chip => { if (chip.dataset.id === id) chip.focus(); }); }
  if (modalAction === 'catalog-add') { if (!ensureParentAccess()) return; addCatalogItem(Number(id)); }
  if (button.dataset.modalAction === "cancel") closeModal();
  if (button.dataset.modalAction === "choose-pet") openPetChooser(button.dataset.id);
  if (modalAction === 'export-work') exportWork(id);
}

function handleModalChange(event) {
  if (event.target.matches('[data-task-all]')) {
    modalContent.querySelectorAll('[name="memberIds"]').forEach(input => { input.checked = event.target.checked; });
  } else if (event.target.matches('[name="memberIds"]')) {
    const inputs = [...modalContent.querySelectorAll('[name="memberIds"]')];
    const all = modalContent.querySelector('[data-task-all]');
    if (all) all.checked = inputs.every(input => input.checked);
  }
}

function handleModalSubmit(event) {
  event.preventDefault();
  const form = event.target;
  // A hidden field named "id" shadows HTMLFormElement.id in browsers.
  const formId = form.getAttribute('id');
  const formData = new FormData(form);
  const data = Object.fromEntries(formData);
  if (formId === 'parentGateForm') { submitParentGate(data); return; }
  if (formId === 'petHomeCheckinForm') { submitPetHomeCheckin(data); return; }
  if (PARENT_FORMS.has(formId) && !ensureParentAccess()) return;
  if (formId === 'weeklyReviewForm') { saveWeeklyReview(data); return; }
  if (formId === 'redeemConfirmForm') { if (data.confirmed === 'on' && data.memberId === currentMember().id) { closeModal(); redeemReward(data.rewardId); } return; }
  if (formId === 'taskForm' || formId === 'missionForm') data.memberIds = formData.getAll('memberIds');
  if (formId === 'missionForm') addMission(data);
  if (formId === 'guideForm') { data.steps = formData.getAll('steps'); data.intent = event.submitter?.value || 'save'; submitTaskGuide(data); }
  if (formId === "scoreForm") submitScore(data);
  if (formId === "taskForm") submitTask(data);
  if (formId === "rewardForm") submitReward(data);
  if (formId === "petChoiceForm") submitPetChoice(data);
  handleFamilySubmit(formId, data);
}

function openModal(type, id) {
  if (['score','reward'].includes(type) && !ensureParentAccess(()=>openModal(type,id))) return;
  if (type === "reward") { openRewardEditor(id); return; }
  const memberOptions = state.members.map(m => `<option value="${m.id}" ${m.id === id ? "selected" : ""}>${m.name}</option>`).join("");
  if (type === "score") {
    modalContent.innerHTML = `<h2 id="modalTitle">家长记分 · 加分 / 扣分</h2><p class="modal-intro">全家每个人的任务与表扬加分合计计入各自每日 20 分额度；额度不足时只记剩余额度。家长如需校正历史积分，请用“积分管理”。行为扣分会减少成长币、成长值和活力；任务没完成不自动扣分。</p><form id="scoreForm"><div class="form-grid">
      <div class="field"><label>家庭成员</label><select name="memberId">${memberOptions}</select></div>
      <div class="field"><label>积分数值</label><input name="points" type="number" min="1" max="200" value="10" required></div>
      <div class="field full"><label>记录类型</label><div class="segmented"><label><input type="radio" name="mode" value="add" checked><span>🌱 表扬加分</span></label><label><input type="radio" name="mode" value="deduct"><span>🍂 行为扣分</span></label></div></div>
      <div class="field full"><label>发生了什么？</label><textarea name="reason" maxlength="80" placeholder="例如：主动帮家人收拾餐桌" required></textarea></div>
    </div><div class="modal-actions"><button type="button" class="ghost-button" data-modal-action="cancel">取消</button><button class="primary-button" type="submit">保存记录</button></div></form>`;
  }
  if (type === "member") {
    const member = getMember(id);
    const stage = getPetStage(member);
    const pet = getPetType(member.petType);
    modalContent.innerHTML = `<div class="member-modal-head"><div class="pet-scene ${member.alive ? "" : "dead"}" style="--scene:${pet.scene}">${petSVG(member)}</div><div><span class="section-label">${member.alive ? `LV.${stage.index + 1}` : "RESTING"}</span><h2 id="modalTitle">${member.name}的${member.alive ? stage.name : pet.name + "在休息"}</h2><p>${member.alive ? stage.note : `再获得 ${Math.max(0,40-member.reviveProgress)} 点复活能量即可醒来`}</p></div></div><div class="member-stat-grid"><div><strong>${member.growth}</strong><span>累计成长值</span></div><div><strong>${member.points}</strong><span>可用成长币</span></div><div><strong>${member.energy}</strong><span>当前活力</span></div></div><div class="modal-actions"><button class="secondary-button" data-modal-action="choose-pet" data-id="${member.id}">更换动物伙伴</button><button class="primary-button" data-modal-action="cancel">继续加油</button></div>`;
    modalContent.querySelector('.member-stat-grid').insertAdjacentHTML('afterend', `<section class="evolution-detail"><h3>我的进化之旅</h3>${renderJourney(stage.index, pet.id)}<p class="journey-title-note">${STAGES[stage.index + 1] ? `再收集 ${STAGES[stage.index + 1].min - member.growth} 成长值，解锁${pet.stages[stage.index + 1]}。` : '所有形态都已解锁，继续收集属于你的快乐吧！'}</p></section>`);
  }
  showDialog();
}

function openTaskEditor(taskId, copy = false) {
  const task = taskId ? state.tasks.find(item => item.id === taskId) : null;
  if (taskId && !task) return;
  const selectedMembers = task ? taskParticipantIds(task) : [state.taskFilter !== 'all' ? state.taskFilter : 'dad'];
  const selectedType = task?.cycle === 'weekly' ? 'weekly' : task?.type || 'short';
  const taskTypes = [['short', '每日短期任务'], ['long', '一次性中长期任务'], ['weekly', '每周阶段挑战']];
  const icons = [...new Set([task?.icon || '✓', '✓', '📖', '🏃', '🧹', '🎨', '🎹', '🌱', '💡', '📷', '🧩', '🎒', '🎵', '🌈'])];
  const formTitle = copy ? '复制任务' : task ? '编辑任务' : '定制一个新任务';
  const draftTitle = copy ? `${task.title.slice(0, 24)}（副本）` : task?.title || '';
  modalContent.innerHTML = `<h2 id="modalTitle">${formTitle}</h2><p class="modal-intro">可选全家或指定参与人；共同目标会为每人建立独立打卡卡片，积分分别计算。${copy ? '复制后是全新任务，进度从 0 开始。' : task ? '保留参与者的内容修改不会清除进度；换任务类型会重置进度，移除参与者会移除其任务卡。已获得积分和手账不变。' : '周项目在不同日期推进 4 次，进度跨周保留。'}</p><form id="taskForm"><input type="hidden" name="id" value="${copy ? '' : escapeHTML(task?.id || '')}"><input type="hidden" name="missionId" value="${escapeHTML(task?.missionId || '')}"><input type="hidden" name="guidePlanKey" value="${escapeHTML(task?.guidePlanKey || '')}">${task?.guidePlanKey ? '<p class="guide-optional">保留这份分龄玩法供参考；更换参与者请按能力调整，更换任务类型会取消原玩法。</p>' : ''}<div class="form-grid">
    <fieldset class="task-participants"><legend>参与成员</legend><label class="task-all-option"><input type="checkbox" data-task-all ${selectedMembers.length === state.members.length ? 'checked' : ''}>全家参与 · 快速全选</label><div class="task-member-options">${state.members.map(member => `<label class="task-member-option"><input type="checkbox" name="memberIds" value="${member.id}" ${selectedMembers.includes(member.id) ? 'checked' : ''}>${member.name}</label>`).join('')}</div><small>至少选一人；每人各自打卡，不会代替其他成员完成。</small></fieldset>
    <div class="field full"><label>任务类型</label><select name="type">${taskTypes.map(([value, label]) => `<option value="${value}" ${value === selectedType ? 'selected' : ''}>${label}</option>`).join('')}</select></div>
    <div class="field full"><label>任务名称</label><input name="title" maxlength="28" value="${escapeHTML(draftTitle)}" placeholder="例如：晚饭后散步 30 分钟" required></div>
    <div class="field full"><label>具体说明</label><input name="desc" maxlength="60" value="${escapeHTML(task?.desc || '')}" placeholder="怎样才算完成？"></div>
    <div class="field"><label>完成奖励</label><input name="points" type="number" min="1" max="300" step="1" value="${escapeHTML(task?.points || 10)}" required></div>
    <div class="field"><label>任务图标</label><select name="icon">${icons.map(iconText => `<option ${iconText === task?.icon ? 'selected' : ''}>${escapeHTML(iconText)}</option>`).join('')}</select></div>
    </div><div class="modal-actions"><button type="button" class="ghost-button" data-modal-action="cancel">取消</button><button class="primary-button" type="submit">${copy ? '创建副本' : task ? '保存修改' : '加入任务板'}</button></div></form>`;
  showDialog();
}

function showDialog() {
  if (modalBackdrop.hidden) modalTrigger = document.activeElement;
  modalContent.querySelectorAll('.field').forEach((field, index) => {
    const label = field.querySelector('label');
    const control = field.querySelector('input:not([type="radio"]), select, textarea');
    if (label && control) { control.id = `dialog-field-${index}`; label.htmlFor = control.id; }
  });
  modalBackdrop.hidden = false;
  document.body.style.overflow = "hidden";
  document.querySelector('.app-shell').inert = true;
  // Long playbooks should open at their beginning, not jump to the join form below.
  const readingDialog = modalContent.querySelector('.mission-detail, .example-modal, .task-guide');
  const heading = readingDialog && modalContent.querySelector('#modalTitle');
  if (heading) { heading.setAttribute('tabindex', '-1'); heading.focus({ preventScroll: true }); }
  else (modalContent.querySelector('input:not([type="hidden"]):not(:disabled), textarea:not(:disabled), select:not(:disabled), button:not(:disabled)') || modalBackdrop.querySelector('[data-close-modal]')).focus({ preventScroll: true });
  const panel = modalBackdrop.querySelector('.modal');
  if (panel) panel.scrollTop = 0;
}

function closeModal() {
  if (window.speechSynthesis) window.speechSynthesis.cancel();
  if (modalBackdrop.hidden) return;
  modalBackdrop.hidden = true;
  document.body.style.overflow = "";
  document.querySelector('.app-shell').inert = false;
  if (modalTrigger?.isConnected) modalTrigger.focus();
  else document.querySelector('.nav-item.active')?.focus();
}

function handleDialogKeys(event) {
  if (modalBackdrop.hidden) return;
  if (event.key === 'Escape') { closeModal(); return; }
  if (event.key !== 'Tab') return;
  const controls = [...modalBackdrop.querySelectorAll('button:not(:disabled), input, select, textarea, [tabindex="0"]')].filter(el => el.getClientRects().length > 0);
  const first = controls[0], last = controls[controls.length - 1];
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
}

function submitScore(data) {
  syncCurrentDay();
  const points = validInteger(data.points, 1, 200);
  if (points === null || !getMember(data.memberId) || !data.reason.trim()) return showToast("请填写有效积分和记分原因", "error");
  const score = data.mode === "deduct" ? -points : points;
  const member = getMember(data.memberId);
  const previousStage = getStage(member.growth).index;
  const wasAlive = member.alive;
  const earned = applyScore(data.memberId, score, data.mode === "deduct" ? "行为扣分" : "成长加分", data.reason, score > 0 ? "daily" : null);
  if (score > 0 && earned === 0) return showToast("今天的20分日常额度已领满，明天继续", "error");
  closeModal();
  saveAndRender();
  if (score > 0) celebrate(member, earned, {evolved: getStage(member.growth).index > previousStage, revived: !wasAlive && member.alive});
  else showToast('记录已保存，下一次可以做得更好。');
}

function submitTask(data) {
  const existing = data.id ? state.tasks.find(task => task.id === data.id) : null;
  if (data.id && !existing) return showToast('找不到这项任务，请刷新后重试', 'error');
  const requestedIds = Array.isArray(data.memberIds) ? data.memberIds : data.memberId ? [data.memberId] : [];
  const selectedIds = state.members.map(member => member.id).filter(id => requestedIds.includes(id));
  const title = String(data.title || '').trim();
  const desc = String(data.desc || '').trim();
  const points = validInteger(data.points, 1, 300);
  const selectedType = ['short', 'long', 'weekly'].includes(data.type) ? data.type : null;
  if (!selectedIds.length || selectedIds.length !== new Set(requestedIds).size || !title || title.length > 28 || desc.length > 60 || points === null || !selectedType) return showToast('请至少选择一位成员，并填写有效的任务内容和积分', 'error');
  const type = selectedType === 'weekly' ? 'long' : selectedType;
  const cycle = selectedType === 'weekly' ? 'weekly' : 'once';
  const iconText = String(data.icon || '✓').slice(0, 12);
  const sourceMission = missionById(data.missionId || existing?.missionId);
  const missionId = sourceMission && (sourceMission.weekly ? cycle === 'weekly' : type === 'short') ? sourceMission.id : null;
  const sourcePlan = taskPlanByKey(data.guidePlanKey || existing?.guidePlanKey);
  const guidePlanKey = sourcePlan && (sourcePlan.weekly ? cycle === 'weekly' : type === 'short') ? sourcePlan.key : null;
  const groupId = selectedIds.length > 1 ? existing?.groupId || uid() : null;
  const participantNames = selectedIds.map(id => getMember(id).name).join('、');
  if (existing) {
    const previousTitle = existing.title;
    const previousTasks = relatedTasks(existing);
    const previousIds = new Set(previousTasks.map(task => task.id));
    const byMember = new Map(previousTasks.map(task => [task.memberId, task]));
    const updatedTasks = selectedIds.map(memberId => {
      const task = byMember.get(memberId) || (previousTasks.length === 1 && selectedIds.length === 1 ? existing : null) || makeTask(memberId, title, desc, points, type, iconText, 0, cycle);
      const changedStructure = task.memberId !== memberId || task.type !== type || (task.cycle || 'once') !== cycle;
      Object.assign(task, { memberId, title, desc, points, type, icon: iconText, cycle, groupId, missionId, guidePlanKey, catalogMission: Boolean(existing.catalogMission && missionId) });
      if (!guidePlanKey || sourcePlan.memberId !== memberId) delete task.planKey;
      if (changedStructure) Object.assign(task, { progress: 0, completed: false, completedDate: null, lastProgressDate: null, guide: null });
      task.weekKey = cycle === 'weekly' ? currentWeekKey() : null;
      return task;
    });
    state.tasks = state.tasks.filter(task => !previousIds.has(task.id) || updatedTasks.includes(task));
    state.tasks.unshift(...updatedTasks.filter(task => !state.tasks.includes(task)));
    state.history.unshift(makeHistory(selectedIds[0], 0, '编辑任务', `${previousTitle} → ${title}；参与：${participantNames}`));
  } else {
    const tasks = selectedIds.map(memberId => Object.assign(makeTask(memberId, title, desc, points, type, iconText, 0, cycle), { groupId, missionId, guidePlanKey }));
    state.tasks.unshift(...tasks);
    state.history.unshift(makeHistory(selectedIds[0], 0, '新增任务', `${title}；参与：${participantNames}`));
  }
  if (state.taskFilter !== 'all' && !selectedIds.includes(state.taskFilter)) state.taskFilter = selectedIds[0];
  closeModal();
  saveAndRender();
  showToast(existing ? '任务和参与名单已保存，已获得的积分不变' : `已为${participantNames}加入任务`);
}

function submitReward(data) {
  if (!savePersonalReward(data)) return;
  closeModal();
  saveAndRender();
  showToast(`${getMember(data.memberId).name}的专属愿望已保存`);
}

function completeTask(taskId, options = {}) {
  syncCurrentDay();
  if (storageLoadBlocked) { showToast('当前档案需要先检查，暂时不能打卡。', 'error'); return false; }
  const task = state.tasks.find(item => item.id === taskId);
  if (!task) return;
  const beforeCompletion = JSON.parse(JSON.stringify(state));
  const member = getMember(task.memberId);
  const previousStage = getStage(member.growth).index;
  const wasAlive = member.alive;
  let earned = 0;
  let completionMessage = '';
  if (task.type === "short") {
    if (isTaskDone(task)) return showToast("今天已经完成过这个任务啦");
    task.completedDate = TODAY;
    earned = applyScore(task.memberId, task.points, "完成任务", task.title, "daily", true);
    if (!earned) state.history.unshift(makeHistory(task.memberId, 0, '完成任务', `${task.title}；今日奖励已满，真实努力仍已记录`));
    Object.assign(state.history[0], { taskId: task.id, eventKind: 'completion', taskType: 'short', activityDate: TODAY });
    completionMessage = earned ? `完成打卡，获得 ${earned} 成长币 ✨` : '今天奖励已领满，这次努力仍然被记住了';
  } else {
    if (task.completed) return;
    if (task.lastProgressDate === TODAY) return showToast("这个长期任务今天已经推进过了");
    if (!task.roundId) task.roundId = uid();
    task.progress = Math.min(100, (task.progress || 0) + 25);
    task.lastProgressDate = TODAY;
    if (task.progress >= 100) {
      task.completed = true;
      task.completedAt = new Date().toISOString();
      earned = applyScore(task.memberId, task.points, "完成长期任务", task.title, "stage", true);
      if (!earned) state.history.unshift(makeHistory(task.memberId, 0, '完成长期任务', `${task.title}；本周奖励已满，项目完成仍已记录`));
      Object.assign(state.history[0], { taskId: task.id, eventKind: 'completion', taskType: 'long', roundId:task.roundId, activityDate: TODAY });
      completionMessage = earned ? `长期目标达成，获得 ${earned} 成长币！` : '项目完成啦！本周奖励已满，这次成果仍被记住了';
    } else {
      state.history.unshift(makeHistory(task.memberId, 0, "推进长期任务", `${task.title} · ${task.progress}%`));
      Object.assign(state.history[0], { taskId:task.id, eventKind:'project-step', roundId:task.roundId, activityDate:TODAY });
      completionMessage = `长期任务推进到 ${task.progress}%`;
    }
  }
  if (!saveState()) {
    state = beforeCompletion;
    render();
    showToast('这次打卡尚未保存，请保持页面打开，检查存储后再试。', 'error');
    return false;
  }
  render();
  const feedback = { evolved: getStage(member.growth).index > previousStage, revived: !wasAlive && member.alive, progress: task.type === 'long' && !task.completed ? task.progress : 0, recordedOnly: earned === 0 && (task.type === 'short' || task.completed), growthEarned: member.growth - beforeCompletion.members.find(item => item.id === member.id).growth };
  if (options.inlinePetFeedback && typeof showPetHomeCelebration === 'function') showPetHomeCelebration(member.id, earned, feedback);
  else { showToast(completionMessage); celebrate(member, earned, feedback); }
  return true;
}

function deleteTask(taskId) {
  const task = state.tasks.find(item => item.id === taskId);
  if (!task) return;
  const shared = taskParticipantIds(task).length > 1;
  const confirmed = window.confirm(shared ? `确定移除${getMember(task.memberId).name}参与“${task.title}”的任务卡吗？其他成员的任务卡不受影响。` : `确定删除任务“${task.title}”吗？`);
  if (!confirmed) return;
  state.tasks = state.tasks.filter(item => item.id !== taskId);
  if (task.groupId) {
    const remaining = state.tasks.filter(item => item.groupId === task.groupId);
    if (remaining.length === 1) remaining[0].groupId = null;
  }
  saveAndRender();
  showToast(shared ? '已移除该成员的共同任务卡' : '任务已删除');
}

function redeemReward(rewardId) {
  const reward = state.rewards.find(item => item.id === rewardId);
  const member = getMember(state.rewardMember);
  if (!reward || !member || reward.memberId !== member.id) return;
  if (member.points < reward.cost) return showToast(`还差 ${reward.cost - member.points} 成长币，继续加油`, "error");
  member.points -= reward.cost;
  state.history.unshift(makeHistory(member.id, -reward.cost, "兑换奖励", reward.title));
  saveAndRender();
  showToast(`${member.name}兑换了“${reward.title}” 🎉`);
  celebrate(member, 0, {reward: reward.title});
}

function applyScore(memberId, score, action, detail, bucket = null, quiet = false) {
  const member = getMember(memberId);
  if (!member || !Number.isInteger(score) || score === 0) return 0;
  if (score > 0 && bucket) score = Math.min(score, childRemaining(memberId, bucket));
  if (score === 0) return 0;
  const before = { points: member.points, growth: member.growth, energy: member.energy };
  if (score > 0) {
    member.points += score;
    if (member.alive) {
      member.growth += score;
      member.energy = Math.min(100, member.energy + Math.ceil(score / 2));
    } else {
      member.reviveProgress += score;
      if (member.reviveProgress >= 40) {
        const overflow = member.reviveProgress - 40;
        member.alive = true;
        member.energy = Math.min(100, 35 + overflow);
        member.reviveProgress = 0;
        state.history.unshift(makeHistory(member.id, 0, "动物伙伴复活", "坚持完成任务，重新恢复了活力"));
        if (!quiet) showToast(`${member.name}的${getPetType(member.petType).name}重新醒来啦！`);
      }
    }
  } else {
    const loss = Math.abs(score);
    member.points = Math.max(0, member.points - loss);
    member.growth = Math.max(0, member.growth - loss);
    member.energy = Math.max(0, member.energy - Math.ceil(loss * .8));
    if (member.energy <= 0 && member.alive) {
      member.alive = false;
      member.reviveProgress = 0;
      showToast(`${member.name}的${getPetType(member.petType).name}需要休息，完成任务可以积攒复活能量`, "error");
    }
  }
  const actual = member.points - before.points;
  const changes = `成长币 ${signed(actual)}，成长值 ${signed(member.growth - before.growth)}，活力 ${signed(member.energy - before.energy)}`;
  const entry = makeHistory(member.id, actual, action, `${detail}；${score < 0 ? `约定扣 ${Math.abs(score)} 分；` : ''}${changes}`);
  if (score > 0 && bucket) {
    entry.earningBucket = bucket;
    entry.earningPeriod = bucket === "stage" ? currentWeekKey() : TODAY;
  }
  state.history.unshift(entry);
  return score;
}

function applyDailyMaintenance() {
  const last = state.lastMaintenance || TODAY;
  const days = Math.min(30, dayDifference(last, TODAY));
  if (days <= 0) return;
  if (!state.settings?.dailyEnergyDecay) { state.lastMaintenance = TODAY; saveState(); return; }
  state.members.forEach(member => {
    if (!member.alive) return;
    member.energy = Math.max(0, member.energy - days * 5);
    if (member.energy === 0) {
      member.alive = false;
      member.reviveProgress = 0;
    }
  });
  state.lastMaintenance = TODAY;
  state.history.unshift({ id: uid(), memberId: null, score: 0, action: "每日活力结算", detail: `${days} 天，每位活跃伙伴消耗 ${days * 5} 点活力（家长可关闭此规则）`, time: new Date().toISOString(), system: true });
  saveState();
}

function switchPage(page) {
  if (!['overview','battle','scene','gallery','memories','more','explore','tasks','studio','rewards','history','parents'].includes(page)) return false;
  if (WORLD_DEMO && page === 'parents') return demoUnavailable();
  if (page !== 'battle' && typeof confirmBattleExit === 'function' && !confirmBattleExit()) return false;
  if (!flushWorldDrafts()) return false;
  return navigateAfterDraftFlush(page);
}
function navigateAfterDraftFlush(page) {
  if (page !== 'battle' && typeof confirmBattleExit === 'function' && !confirmBattleExit()) return false;
  if (window.speechSynthesis) window.speechSynthesis.cancel();
  selectCurrentMember(currentMember().id, false, false);
  state.activePage = page;
  saveAndRender();
  window.scrollTo({ top: 0, behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  content.focus({preventScroll:true});
  return true;
}

function toggleSound() {
  state.sound = !state.sound;
  saveAndRender();
  showToast(state.sound ? "提示音已开启" : "提示音已关闭");
}

function todayTaskStats() {
  const tasks = state.tasks.filter(task => task.type === "short");
  const done = tasks.filter(isTaskDone).length;
  return { total: tasks.length, done, rate: tasks.length ? Math.round(done / tasks.length * 100) : 100 };
}

function isTaskDone(task) { return task.type === "long" ? Boolean(task.completed) : task.completedDate === TODAY; }
function getMember(id) { return state.members.find(member => member.id === id); }
function getStage(growth) {
  let index = 0;
  STAGES.forEach((stage, i) => { if (growth >= stage.min) index = i; });
  return { ...STAGES[index], index };
}

function ensureWorldUpgradeBackup(raw) {
  if (WORLD_DEMO || !raw) return true;
  try {
    const saved=JSON.parse(raw);
    validateFamilyVersion(saved);
    validateWorldExtension(saved);
    if (saved.worldVersion===WORLD_VERSION) return true;
    const key=`${STORAGE_KEY}-before-world-v2`;
    const existing=localStorage.getItem(key);
    if (existing!==null && existing!==raw) return false;
    if (existing===null) localStorage.setItem(key,raw);
    return localStorage.getItem(key)===raw;
  } catch { return false; }
}
function currentOrSeedState() {
  // During the first `let state = loadState()` call, state is still in its TDZ.
  try { if (state) return state; } catch { /* No live state exists yet. */ }
  return seedState();
}
function loadState() {
  if (WORLD_DEMO) { const demo=demoWorldState();commitGrowthSnapshot(demo);return demo; }
  storageLoadBlocked=false;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw===null) { const seed=seedState();commitGrowthSnapshot(seed);return seed; }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.members) || !Array.isArray(parsed.tasks)) throw new Error('Incomplete family archive');
    validateFamilyVersion(parsed);
    validateWorldExtension(parsed);
    const backedForUpgrade=ensureArchiveUpgradeBackup(raw);
    if (!backedForUpgrade) worldMigrationWarning='升级前备份未能保存；原有记录仍保留在内存，请先导出家庭档案备份。';
    if (!parsed.worldVersion && backedForUpgrade) {
      try { const key=`${STORAGE_KEY}-before-world-v1`;if(!localStorage.getItem(key))localStorage.setItem(key,raw); }
      catch { worldMigrationWarning='升级前备份未能保存；原有记录仍保留在内存，请先导出家庭档案备份。'; }
    }
    const migrated = migrateFamilyState(parsed);
    if ((parsed.version || 1) < 7 || (parsed.childPlanVersion || 0) < CHILD_PLAN_VERSION || (parsed.parentPlanVersion || 0) < PARENT_PLAN_VERSION || (parsed.experienceVersion || 0) < EXPERIENCE_VERSION) {
      // Keep a pre-upgrade copy as well as the original key; never erase an old score.
      try {
        const backupKey = `${STORAGE_KEY}-before-family-v3`;
        if ((parsed.version || 1) < 3 && !localStorage.getItem(backupKey)) localStorage.setItem(backupKey, raw);
        const fairnessBackup = `${STORAGE_KEY}-before-child-fairness-v5`;
        if (!localStorage.getItem(fairnessBackup)) localStorage.setItem(fairnessBackup, raw);
        const choiceBackup = `${STORAGE_KEY}-before-child-choices-v6`;
        if (!localStorage.getItem(choiceBackup)) localStorage.setItem(choiceBackup, raw);
        const ageBackup = `${STORAGE_KEY}-before-age-plans-v1`;
        if (!localStorage.getItem(ageBackup)) localStorage.setItem(ageBackup, raw);
        const parentBackup = `${STORAGE_KEY}-before-family-playbooks-v1`;
        if (!localStorage.getItem(parentBackup)) localStorage.setItem(parentBackup, raw);
        const experienceBackup = `${STORAGE_KEY}-before-family-experience-v1`;
        if (!localStorage.getItem(experienceBackup)) localStorage.setItem(experienceBackup, raw);
        upgradeAgePlans(migrated);
        upgradeParentPlans(migrated);
        if (backedForUpgrade) localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
      } catch { upgradeAgePlans(migrated); upgradeParentPlans(migrated); /* Migration still works in memory if browser storage is full. */ }
    }
    commitGrowthSnapshot(migrated);
    return migrated;
  } catch(error) {
    storageLoadBlocked=true;
    worldMigrationWarning=error.code==='UNSUPPORTED_ARCHIVE_VERSION'
      ? '当前档案未能载入：需要更新页面。请将所有设备更新到支持此档案的版本；已停止保存以保护原始存储。'
      : '当前档案未能载入，已停止保存以保护原始存储。请打开备份检查后再继续。';
    return currentOrSeedState();
  }
}
function saveState() {
  if (WORLD_DEMO) { storageSaveFailed=false;commitGrowthSnapshot(state);return true; }
  try {
    if (storageLoadBlocked) throw new Error('原始档案需要先检查');
    validateFamilyVersion(state);
    if (state.version!==7) throw new Error('不支持写入旧版战斗档案');
    if (state.worldVersion!==WORLD_VERSION) throw new Error('不支持写入旧版小岛档案');
    const raw=localStorage.getItem(STORAGE_KEY);
    if (raw!==null) {
      const saved=JSON.parse(raw);
      validateFamilyVersion(saved);
      validateWorldExtension(saved);
      if (!ensureArchiveUpgradeBackup(raw)) {
        worldMigrationWarning='升级前备份未能保存；原有记录仍保留在内存，请先导出家庭档案备份。';
        throw new Error('升级前备份未能保存');
      }
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    storageSaveFailed = false;
    commitGrowthSnapshot(state);
    if (worldMigrationWarning.startsWith('升级前备份未能保存')) worldMigrationWarning='';
  } catch {
    storageSaveFailed = true;
  }
  const warning = document.getElementById('saveWarning');
  if (warning) warning.hidden = !storageSaveFailed;
  if (!storageSaveFailed && typeof queueSharedSave === 'function') queueSharedSave();
  return !storageSaveFailed;
}
function saveAndRender() { saveState(); render(); }

function localDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
function dayDifference(a, b) {
  const start = new Date(`${a}T00:00:00`);
  const end = new Date(`${b}T00:00:00`);
  return Math.max(0, Math.floor((end - start) / 86400000));
}
function currentWeekKey(date = new Date()) {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  monday.setDate(monday.getDate() - (monday.getDay() + 6) % 7);
  return localDateKey(monday);
}
function syncCurrentDay() {
  const today = localDateKey();
  if (today === TODAY) return false;
  TODAY = today;
  resetWeeklyChallenges();
  applyDailyMaintenance();
  renderDateHeader();
  return true;
}
function isChild(memberId) { return memberId === "brother" || memberId === "sister"; }
// Legacy helper names retained for compatibility; caps now apply to every family member.
function childEarned(memberId, bucket) {
  if (!getMember(memberId)) return 0;
  const period = bucket === "stage" ? currentWeekKey() : TODAY;
  return state.history.reduce((total, entry) => {
    if (entry.memberId !== memberId || entry.score <= 0) return total;
    const recordedBucket = entry.earningBucket || (entry.action === "完成长期任务" ? "stage" : ["完成任务", "成长加分"].includes(entry.action) ? "daily" : null);
    if (recordedBucket !== bucket) return total;
    const recordedPeriod = entry.earningPeriod || (bucket === "stage" ? currentWeekKey(new Date(entry.time)) : localDateKey(new Date(entry.time)));
    return recordedPeriod === period ? total + entry.score : total;
  }, 0);
}
function childRemaining(memberId, bucket) {
  if (!getMember(memberId)) return Infinity;
  return Math.max(0, (bucket === "stage" ? CHILD_STAGE_CAP : CHILD_DAILY_CAP) - childEarned(memberId, bucket));
}
function resetWeeklyChallenges() {
  let changed = false;
  state.tasks.forEach(task => {
    if (task.cycle !== "weekly" || task.weekKey === currentWeekKey()) return;
    task.weekKey = currentWeekKey();
    // The reward period changes; the child's actual project progress does not.
    changed = true;
  });
  if (changed) saveState();
}
function upgradeChildDefaultTasks(savedState, oldVersion = 1) {
  const replacements = {
    brother: ["独立完成当天作业", "练琴 30 分钟", "读完一本科普书"],
    sister: ["自己收好玩具", "认真刷牙两分钟", "学会独立系鞋带"]
  };
  for (const memberId of ["brother", "sister"]) {
    const old = replacements[memberId];
    if (!old.every(title => savedState.tasks.some(task => task.memberId === memberId && task.title === title))) continue;
    const templates = legacyChildTaskTemplates().filter(task => task.memberId === memberId);
    old.forEach((title, index) => {
      const task = savedState.tasks.find(item => item.memberId === memberId && item.title === title);
      const template = templates[index === 2 ? 5 : index];
      Object.assign(task, { title: template.title, desc: template.desc, points: template.points, type: template.type, icon: template.icon, cycle: template.cycle || "once", weekKey: template.cycle === "weekly" ? currentWeekKey() : null });
      if (template.cycle === "weekly" && task.lastProgressDate && currentWeekKey(new Date(`${task.lastProgressDate}T12:00:00`)) !== currentWeekKey()) {
        task.progress = 0;
        task.completed = false;
        task.lastProgressDate = null;
      }
      if (template.cycle === "weekly" && task.completed && !task.lastProgressDate) {
        task.progress = 0;
        task.completed = false;
      }
    });
    templates.slice(2, 5).forEach(template => savedState.tasks.push(makeTask(template.memberId, template.title, template.desc, template.points, template.type, template.icon)));
  }
  if (oldVersion >= 5 && oldVersion < 6) {
    const previous = {
      brother: [
        ["自主开始当天作业", "按约定时间开始，遇到难题可以求助", 5],
        ["快乐阅读 15 分钟", "读自己喜欢的书，不按速度和对错计分", 5],
        ["主动运动和玩耍", "选择跑跳、球类或骑车等活动", 5],
        ["参与睡前准备", "按约定时间整理书包、洗漱和准备休息", 5],
        ["每周探索挑战", "一周推进 4 次，每次探索喜欢的主题；周一重新开始", 40]
      ],
      sister: [
        ["一起看图讲故事", "亲子共读，用指图、动作或语言参与都算", 5],
        ["表达一次想法或需要", "手势、指图、词语或短句都可以，不比发音", 5],
        ["快乐运动和玩耍", "自选跑跳、球类、骑车或舞蹈", 5],
        ["参与睡前准备", "在家长帮助下收玩具、洗漱和准备休息", 5],
        ["每周亲子互动挑战", "一周推进 4 次绘本或轮流游戏；任何交流方式都算", 40]
      ]
    };
    for (const memberId of ["brother", "sister"]) {
      const templates = legacyChildTaskTemplates().filter(task => task.memberId === memberId);
      const oldTasks = previous[memberId];
      const match = ([title, desc, points]) => savedState.tasks.find(item => item.memberId === memberId && item.title === title && item.desc === desc && item.points === points);
      const allPresent = oldTasks.every(spec => Boolean(match(spec)));
      oldTasks.forEach((spec, index) => {
        const task = match(spec);
        if (!task) return;
        const template = templates[index === 4 ? 5 : index];
        const wasOldWeek = task.cycle === "weekly" && task.weekKey !== currentWeekKey();
        Object.assign(task, { title: template.title, desc: template.desc, points: template.points, type: template.type, icon: template.icon, cycle: template.cycle || "once", weekKey: template.cycle === "weekly" ? currentWeekKey() : null });
        if (wasOldWeek) { task.progress = 0; task.completed = false; task.lastProgressDate = null; }
      });
      if (allPresent) {
        const extra = templates[4];
        savedState.tasks.push(makeTask(extra.memberId, extra.title, extra.desc, extra.points, extra.type, extra.icon));
      }
    }
  }
}
function uid() { return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`; }
function escapeHTML(value = "") { return String(value).replace(/[&<>'"]/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", "'":"&#39;", '"':"&quot;" }[char])); }
function formatRelativeTime(iso) {
  const date = new Date(iso);
  if (localDateKey(date) === TODAY) return `今天 ${String(date.getHours()).padStart(2,"0")}:${String(date.getMinutes()).padStart(2,"0")}`;
  return `${date.getMonth()+1}月${date.getDate()}日`;
}
function lighten(hex) {
  const num = parseInt(hex.replace("#", ""), 16);
  const r = Math.min(255, (num >> 16) + 35);
  const g = Math.min(255, ((num >> 8) & 255) + 35);
  const b = Math.min(255, (num & 255) + 35);
  return `rgb(${r},${g},${b})`;
}
function showToast(message, type = "") {
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;
  document.getElementById("toastContainer").appendChild(toast);
  if (state.sound && type !== "error") playChime();
  setTimeout(() => toast.remove(), 3200);
}
function playChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    [523.25, 659.25].forEach((frequency, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + index * .08);
      gain.gain.exponentialRampToValueAtTime(.055, ctx.currentTime + index * .08 + .01);
      gain.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + index * .08 + .17);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + index * .08);
      osc.stop(ctx.currentTime + index * .08 + .18);
    });
    setTimeout(() => ctx.close().catch(() => {}), 400);
  } catch { /* Sound is optional. */ }
}
