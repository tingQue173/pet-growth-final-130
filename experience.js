// Family-first experience. Shared progress stays separate from local parent access.
const EXPERIENCE_VERSION = 1;
let todaySuggestionOffset = 0;
let backpackView = 'today';
let journalView = { member: 'current', from: '', to: '', page: 0 };

function upgradeExperience(saved) {
  const ids = saved.members.map(member => member.id);
  if ((saved.experienceVersion || 0) < EXPERIENCE_VERSION) {
    saved.settings = { ...saved.settings, dailyEnergyDecay: false };
    saved.experienceVersion = EXPERIENCE_VERSION;
  }
  saved.settings = { dailyEnergyDecay: false, ...saved.settings };
  if (!ids.includes(saved.currentMemberId)) saved.currentMemberId = ids.includes('brother') ? 'brother' : ids[0];
  if (!saved.dailyPlans || typeof saved.dailyPlans !== 'object' || Array.isArray(saved.dailyPlans)) saved.dailyPlans = {};
  if (!Array.isArray(saved.weeklyReviews)) saved.weeklyReviews = [];
  if (!Array.isArray(saved.projectArchives)) saved.projectArchives = [];
  // Existing tasks and ledgers remain byte-for-byte intact; rule changes are UI copy.
  return saved;
}
function currentMember() { return getMember(state.currentMemberId) || getMember('brother') || state.members[0]; }
function selectCurrentMember(id, persist = true, flush = true) {
  if (!getMember(id)) return false;
  if (id !== state.currentMemberId && typeof confirmBattleExit === 'function' && !confirmBattleExit()) return false;
  if (flush && typeof flushWorldDrafts === 'function' && !flushWorldDrafts()) return false;
  state.currentMemberId = id;
  state.taskFilter = id;
  state.rewardMember = id;
  adventureView.member = id;
  if (studioMember !== id) { studioMember = id; studioDraft = null; }
  todaySuggestionOffset = 0;
  journalView.page = 0;
  if (persist) saveState();
  return true;
}
function renderMemberIdentity() {
  const member = currentMember();
  return `${WORLD_DEMO?'<div class="world-demo" role="status">演示小岛 · 所有作品均为虚构 · 刷新后重新开始 <a href="?">回到家庭小岛</a></div>':''}<section class="identity-bar" aria-label="现在是谁在玩"><div><strong>现在是${member.name}</strong><span>${parentIsUnlocked() ? '家长管理已解锁' : member.id === 'sister' ? '亲子模式 · 和大人一起玩' : member.id === 'brother' ? '自主模式 · 自己选，慢慢来' : '家庭同行 · 大人也一起成长'}</span></div>${memberButtons(member.id,'choose-member')}<button class="text-button identity-lock" data-action="${parentIsUnlocked() ? 'parent-lock' : 'parent-unlock'}">${parentIsUnlocked() ? '🔒 收好家长工具' : '🔐 家长区'}</button></section>`;
}
function selectedToday(memberId = currentMember().id) {
  const ids = state.dailyPlans?.[TODAY]?.[memberId];
  return Array.isArray(ids) ? ids.filter(id => state.tasks.some(task => task.id === id && task.memberId === memberId)) : [];
}
function chooseToday(taskId, remove = false) {
  const task = state.tasks.find(item => item.id === taskId);
  if (!task || task.memberId !== currentMember().id) return false;
  const ids = selectedToday(task.memberId);
  const next = remove ? ids.filter(id => id !== taskId) : [...new Set([...ids, taskId])];
  state.dailyPlans = { ...state.dailyPlans, [TODAY]: { ...state.dailyPlans[TODAY], [task.memberId]: next } };
  saveState();
  return true;
}
function suggestedToday(memberId = currentMember().id) {
  const candidates = state.tasks.filter(task => task.memberId === memberId && task.type === 'short' && !isTaskDone(task));
  const core = candidates.filter(task => task.planKey);
  const pool = core.length ? core : candidates;
  const count = memberId === 'sister' ? 2 : 3;
  if (!pool.length) return [];
  const offset = (Number(TODAY.replaceAll('-','')) + todaySuggestionOffset) % pool.length;
  return [...pool.slice(offset), ...pool.slice(0,offset)].slice(0,count);
}
function taskPicture(task) {
  const mission = missionById(task.missionId);
  if (mission) return activityCover(mission);
  const plan = taskPlanByKey(task.guidePlanKey);
  return `<div class="little-task-picture" aria-hidden="true"><span>${escapeHTML(task.icon || '🌱')}</span><i>${plan?.category.includes('语言') ? '💬' : plan?.category.includes('运动') ? '☀️' : '✦'}</i><b>${escapeHTML(plan?.category || '我的小尝试')}</b></div>`;
}
function renderTodayCard(task) {
  const done = isTaskDone(task), chosen = selectedToday(task.memberId).includes(task.id);
  const advanced = task.type === 'long' && task.lastProgressDate === TODAY && !done;
  return `<article class="today-card ${done ? 'done' : ''}">${taskPicture(task)}<div class="today-card-copy"><h3>${escapeHTML(task.title)}</h3><p>${escapeHTML(task.cycle==='weekly'?'进度跨周保留；每次前进一点，完成后再开新一轮。':task.desc)}</p>${childPlanMeta(task)}<div class="today-card-actions"><button class="primary-button" data-action="task-guide" data-id="${task.id}">${done ? '看看我的记录' : advanced ? '看看今天的发现' : currentMember().id === 'sister' ? '和家人一起玩' : '开始这件小事'}</button><button class="secondary-button" data-action="${chosen ? 'unchoose-today' : 'choose-today'}" data-id="${task.id}">${chosen ? '移出今日选择' : '选为今天'}</button></div></div></article>`;
}
function renderTodayHome() {
  const member = currentMember();
  const picked = selectedToday().map(id => state.tasks.find(task => task.id === id));
  const tasks = (picked.length ? picked : suggestedToday()).slice(0,member.id==='sister'?2:3);
  const done = state.tasks.filter(task => task.memberId === member.id && isTaskDone(task) && task.type === 'short').length;
  return `<div class="page-panel today-home"><section class="today-heading"><span class="exp-kicker">今天，从喜欢的一件事开始</span><h2>${member.id === 'sister' ? '你想先玩哪一个？' : '今天，你来决定。'}</h2><p>${picked.length ? `这是${member.name}自己选的 ${picked.length} 件小事，做多少都可以。` : `先看看这${member.id === 'sister' ? '两' : '几'}件可选小事，也可以换一组。`}</p></section><div class="today-toolbar"><strong>${done ? `今天已留下 ${done} 个真实脚印` : '不必集齐，完成一件也很好'}</strong><button class="text-button" data-action="shuffle-today">换一组可选 ↻</button><button class="text-button" data-action="show-all-tasks">更多可选 ↗</button></div><div class="today-grid ${member.id === 'sister' ? 'together-grid' : ''}">${tasks.length ? tasks.map(renderTodayCard).join('') : '<div class="exp-empty"><h3>今天可以休息一下</h3><p>也可以去小岛发现新玩法。</p></div>'}</div><section class="next-adventures"><button data-action="go-explore"><span>🗺️</span><strong>探索六个场景</strong><small>去看看新的玩法与范本 ↗</small></button><button data-action="go-studio"><span>🎨</span><strong>画画，讲一个故事</strong><small>留下自己的版本 ↗</small></button><button data-action="open-review"><span>🌱</span><strong>聊聊这一周</strong><small>喜欢什么？下次想怎样？ ↗</small></button></section><details class="my-companion"><summary>${getPetType(member.petType).emoji} ${member.name}的伙伴与成长 · 不和别人比</summary>${renderMemberCard(member)}</details><p class="gentle-rule">每天最多获得 20 分、每周项目最多 40 分；额度用完仍能记录努力。${vitalityRuleDescription()}</p></div>`;
}
function renderFocusedBackpack() {
  const member = currentMember();
  const own = state.tasks.filter(task => task.memberId === member.id);
  const picked = selectedToday();
  let visible = backpackView === 'done' ? own.filter(isTaskDone) : backpackView === 'all' ? own : own.filter(task => picked.includes(task.id));
  const suggestions = backpackView === 'today' && !visible.length;
  if (suggestions) visible = suggestedToday();
  const daily = visible.filter(task => task.type === 'short'), weekly = visible.filter(task => task.type === 'long');
  const projects = own.filter(task => task.type === 'long');
  return `<div class="page-panel focused-backpack"><div class="compact-page-title"><div><h2>${member.name}的任务背包</h2><p>${member.id === 'sister' ? '点一张大卡片，和家人玩一小会儿。' : '先挑喜欢的，再按自己的节奏开始。'}</p></div><button class="secondary-button" data-action="go-explore">去找新玩法</button></div><div class="backpack-switch" role="group" aria-label="背包显示范围">${[['today','今天先选'],['all','全部可选'],['done','已经做过']].map(([key,label])=>`<button class="${backpackView === key ? 'selected' : ''}" aria-pressed="${backpackView === key}" data-action="backpack-view" data-id="${key}">${label}</button>`).join('')}</div>${suggestions ? '<p class="small-help">还没选今天的小事，下面只是建议，可以随时换。</p>' : ''}${backpackView === 'today' ? `<div class="today-grid ${member.id === 'sister' ? 'together-grid' : ''}">${visible.map(renderTodayCard).join('')}</div>` : renderAgeTaskColumns(daily,weekly,member.id)}${backpackView === 'today' && projects.length ? `<details class="project-drawer"><summary>慢慢做的小项目 · ${projects.length} 项，跨周也保留</summary>${projects.map(renderTaskRow).join('')}</details>` : ''}<p class="gentle-rule">${member.name}今日奖励 ${Math.min(CHILD_DAILY_CAP,childEarned(member.id,'daily'))} / 20 · 本周项目奖励 ${Math.min(CHILD_STAGE_CAP,childEarned(member.id,'stage'))} / 40。奖励有上限，真实记录没有。</p><details class="support-drawer"><summary>给陪伴的大人：成长方向与建议</summary>${renderChildProfiles(member.id)}${renderParentProfiles(member.id)}</details>${parentIsUnlocked() ? '<div class="parent-tools"><button class="secondary-button" data-action="browse-tasks">日常灵感清单</button><button class="secondary-button" data-action="add-task">定制任务</button></div>' : ''}</div>`;
}
function restartProject(id) {
  const task = state.tasks.find(item => item.id === id);
  if (!task || task.memberId !== currentMember().id || task.cycle !== 'weekly' || !task.completed) return false;
  if (task.lastProgressDate === TODAY) { showToast('今天已经完成这个项目，下一天再开启新一轮吧'); return false; }
  state.projectArchives.push({ id:uid(), taskId:task.id, memberId:task.memberId, title:task.title, progress:task.progress, guide:task.guide ? JSON.parse(JSON.stringify(task.guide)) : null, completedAt:task.completedAt || task.lastProgressDate, archivedAt:new Date().toISOString() });
  Object.assign(task,{progress:0,completed:false,completedAt:null,lastProgressDate:null,guide:null,roundId:uid(),weekKey:currentWeekKey()});
  saveAndRender(); showToast('上一轮已归档，新一轮按自己的节奏来'); return true;
}
function readPlayText(text) {
  if (!window.speechSynthesis || typeof SpeechSynthesisUtterance !== 'function') return showToast('这台设备暂不支持点读，请家人读一读');
  const voices = window.speechSynthesis.getVoices().filter(voice => voice.localService && /^zh/i.test(voice.lang));
  if (!voices.length) return showToast('没有可用的本机中文声音，请家人读一读；不会上传文字');
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(String(text).slice(0,1800));
  utterance.voice = voices[0]; utterance.lang = voices[0].lang; utterance.rate = .86;
  window.speechSynthesis.speak(utterance);
}
function openWeeklyReview(week = currentWeekKey()) {
  const member = currentMember();
  const review = state.weeklyReviews.find(item=>item.memberId===member.id && item.week===week) || {};
  modalContent.innerHTML = `<h2 id="modalTitle">${member.name}的这一周</h2><p class="modal-intro">从 ${escapeHTML(week)} 开始的一周。写真实发生的事，不用每项都填；妹妹可以指图、口述，由家人代记。</p><form id="weeklyReviewForm"><input type="hidden" name="memberId" value="${member.id}"><input type="hidden" name="week" value="${escapeHTML(week)}">${[['favorite','我喜欢的一件事'],['tried','我试过或改进了什么'],['quote','我想说的一句话（按原话记录）'],['next','下次想继续、换掉或请人帮助什么']].map(([key,label])=>`<div class="field"><label>${label}</label><textarea name="${key}" maxlength="500">${escapeHTML(review[key]||'')}</textarea></div>`).join('')}<p class="small-help">回顾不加分，不根据积分判断能力。保存到：${member.name}。</p>${formActions('保存这周的回顾')}</form>`; showDialog();
}
function saveWeeklyReview(data) {
  if (data.memberId !== currentMember().id || !/^\d{4}-\d{2}-\d{2}$/.test(data.week)) return false;
  const values = Object.fromEntries(['favorite','tried','quote','next'].map(key=>[key,String(data[key]||'').trim().slice(0,500)]));
  if (!Object.values(values).some(Boolean)) { showToast('留下一件真实的小事就可以', 'error'); return false; }
  const old = state.weeklyReviews.find(item=>item.memberId===data.memberId && item.week===data.week);
  const next = { id:old?.id||uid(),memberId:data.memberId,week:data.week,...values,updatedAt:new Date().toISOString() };
  if (old) Object.assign(old,next); else state.weeklyReviews.push(next);
  closeModal(); saveAndRender(); showToast('真实的想法已经记下，不需要标准答案'); return true;
}
function isSystemEntry(entry) { return entry.system || entry.action === '每日活力结算'; }
function filteredJournal() {
  const memberId = journalView.member === 'current' ? currentMember().id : journalView.member;
  return state.history.filter(entry=>{
    if (memberId !== 'all' && (isSystemEntry(entry) || entry.memberId !== memberId)) return false;
    const date = localDateKey(new Date(entry.time));
    return (!journalView.from || date >= journalView.from) && (!journalView.to || date <= journalView.to);
  }).slice().sort((a,b)=>new Date(b.time)-new Date(a.time));
}
function renderGrowthJournal() {
  return renderGrowthTree(currentMember().id)+renderLegacyGrowthJournal();
}
function renderLegacyGrowthJournal() {
  const member = currentMember(), items = filteredJournal();
  const pageCount = Math.max(1,Math.ceil(items.length/20));
  journalView.page = Math.max(0,Math.min(journalView.page,pageCount-1));
  const reviews = state.weeklyReviews.filter(review=>review.memberId===member.id).slice().sort((a,b)=>b.week.localeCompare(a.week));
  const allWorks = familyWorks().filter(work=>work.memberId===member.id);
  return `<div class="page-panel growth-journal"><div class="compact-page-title"><div><h2>${member.name}的成长手账</h2><p>看看自己的尝试，不和别人排高低。</p></div><button class="primary-button" data-action="open-review">聊聊这一周</button></div><section class="review-shelf"><h3>留下真实的声音</h3>${reviews.length ? reviews.map(review=>`<article><h4>${escapeHTML(review.week)} 这一周</h4>${[['favorite','喜欢'],['tried','尝试'],['quote','原话'],['next','下次']].filter(([key])=>review[key]).map(([key,label])=>`<p><b>${label}：</b>${escapeHTML(review[key])}</p>`).join('')}<button class="text-button" data-action="edit-review" data-id="${escapeHTML(review.week)}">继续写这周的回顾</button></article>`).join('') : '<p>还没有回顾。可以先聊一句“这周你最喜欢什么？”</p>'}<p class="small-help">已收藏 ${allWorks.length} 份真实作品与发现。${member.growth} 成长值只是游戏累计，不代表能力评估。</p><button class="text-button" data-action="go-studio">翻看我的作品 ↗</button></section>${renderProjectArchives(member.id)}<section class="journal-records"><h3>查找成长记录</h3><form id="journalFilterForm" class="journal-filters"><label>成员<select name="member">${[['current',`当前：${member.name}`],['all','全家与系统'],...state.members.map(m=>[m.id,m.name])].map(([id,name])=>`<option value="${id}" ${journalView.member===id?'selected':''}>${name}</option>`).join('')}</select></label><label>从哪一天<input type="date" name="from" value="${escapeHTML(journalView.from)}"></label><label>到哪一天<input type="date" name="to" value="${escapeHTML(journalView.to)}"></label><button class="secondary-button">筛选记录</button></form><p role="status">共 ${items.length} 条 · 第 ${journalView.page+1} / ${pageCount} 页</p><div class="timeline">${items.slice(journalView.page*20,journalView.page*20+20).map(item=>`<article class="timeline-item"><span class="timeline-dot">${isSystemEntry(item)?'岛':getMember(item.memberId)?.symbol||'家'}</span><div class="timeline-copy"><h4>${isSystemEntry(item)?'小岛系统':getMember(item.memberId)?.name||'家人'} · ${escapeHTML(item.action)}</h4><p>${escapeHTML(item.detail)}</p><small>${escapeHTML(new Date(item.time).toLocaleString('zh-CN'))}</small></div><span class="timeline-score">${item.score ? signed(item.score) : '已记录'}</span></article>`).join('')||'<p class="empty-state">这个范围还没有记录，换个日期看看。</p>'}</div><div class="journal-pagination"><button class="secondary-button" data-action="journal-page" data-id="${journalView.page-1}" ${journalView.page===0?'disabled':''}>上一页</button><button class="secondary-button" data-action="journal-page" data-id="${journalView.page+1}" ${journalView.page===pageCount-1?'disabled':''}>下一页</button></div></section></div>`;
}
function handleExperienceAction(action,id) {
  if (action==='choose-member') { if (selectCurrentMember(id)) render(); return true; }
  if (action==='choose-today'||action==='unchoose-today') { chooseToday(id,action==='unchoose-today'); render(); return true; }
  if (action==='shuffle-today') { todaySuggestionOffset+=currentMember().id==='sister'?2:3; showToast('换了一组可选小事；自己选的任务仍保留在背包'); if(selectedToday().length) { backpackView='all'; switchPage('tasks'); } else render(); return true; }
  if (action==='show-all-tasks') { backpackView='all'; switchPage('tasks'); return true; }
  if (action==='backpack-view') { backpackView=['today','all','done'].includes(id)?id:'today'; render(); return true; }
  if (action==='restart-project') { restartProject(id); return true; }
  if (action==='open-review'||action==='edit-review') { openWeeklyReview(action==='edit-review'?id:currentWeekKey()); return true; }
  if (action==='journal-page') { journalView.page=Math.max(0,Number(id)||0); render(); return true; }
  if (action==='parent-lock') { lockParent(); return true; }
  if (action==='parent-unlock') { openParentGate(); return true; }
  return false;
}
function renderProjectArchives(memberId) {
  const items=state.projectArchives.filter(item=>item.memberId===memberId).slice().reverse();
  return `<details class="project-drawer"><summary>完成过的小项目 · ${items.length} 轮</summary>${items.map(item=>`<article><h3>${escapeHTML(item.title)}</h3><p>${escapeHTML(item.guide?.note || '这一轮的尝试已经完成。')}</p><p class="small-help">完成：${escapeHTML(String(item.completedAt||'之前的记录'))} · 已归档，不重复加分</p></article>`).join('')||'<p>完成后开启新一轮时，上一轮会保留在这里。</p>'}</details>`;
}
function handleExperienceSubmit(event) {
  const formId = event.target.getAttribute('id');
  if (!['journalFilterForm','experienceSettingsForm'].includes(formId)) return;
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.target));
  if (formId === 'journalFilterForm') {
    if (data.from && data.to && data.from > data.to) return showToast('结束日期不能早于开始日期','error');
    journalView = {member:['current','all',...state.members.map(m=>m.id)].includes(data.member)?data.member:'current',from:data.from||'',to:data.to||'',page:0}; render();
  } else if (ensureParentAccess()) {
    state.settings.dailyEnergyDecay = data.dailyEnergyDecay === 'on';
    state.lastMaintenance = TODAY;
    state.history.unshift({...makeHistory(null,0,'更新家庭约定',state.settings.dailyEnergyDecay?'家长开启每日消耗 5 点活力，从今天之后计算':'关闭每日活力消耗，休息不会自动掉活力'),system:true});
    saveAndRender(); showToast('家庭约定已保存，不追扣之前的离线日');
  }
}
