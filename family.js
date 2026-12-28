// Family management: independent wishes, explicit score corrections and agreed penalties.
// This file is loaded before app.js; functions run only after the app has initialized.
function personalRewardSeeds() {
  return [
    { memberId: 'dad', title: '无人机飞行日', desc: '约好一个周末，在允许飞行的安全场地体验无人机。', cost: 80, emoji: '🛸', kind: '兴趣活动', color: '#dce9ef' },
    { memberId: 'dad', title: '山野摄影小旅行', desc: '挑一个喜欢的目的地，和家人拍下旅途的风景。', cost: 240, emoji: '📷', kind: '假期旅行', color: '#deebd5' },
    { memberId: 'mom', title: '我的悠闲下午', desc: '安排一段属于自己的时间，读书、喝茶或逛喜欢的小店。', cost: 60, emoji: '☕', kind: '休闲时光', color: '#eadfe9' },
    { memberId: 'mom', title: '花园漫游打卡', desc: '选一座想去的花园，一起散步、赏花和拍照。', cost: 120, emoji: '🌷', kind: '周末出游', color: '#deebd5' },
    { memberId: 'brother', title: '科技馆探索日', desc: '参观喜欢的展区，寻找三个新发现，回来分享给全家。', cost: 100, emoji: '🚀', kind: '探索打卡', color: '#dce9ef' },
    { memberId: 'brother', title: '一起体验无人机', desc: '和家长约定时间，在安全合规的场地学习操控。', cost: 80, emoji: '🛸', kind: '兴趣活动', color: '#f4e5cb' },
    { memberId: 'sister', title: '我的风筝飞起来', desc: '挑一只喜欢的风筝，周末和家人一起到草地放飞。', cost: 60, emoji: '🪁', kind: '户外活动', color: '#f4e5cb' },
    { memberId: 'sister', title: '去看动物朋友', desc: '选一个合适的假日，去动物园寻找最喜欢的小动物。', cost: 120, emoji: '🦒', kind: '假日出游', color: '#eadfe9' }
  ].map(reward => ({ id: uid(), ...reward }));
}

function penaltySeeds() {
  return [
    { id: uid(), memberId: 'all', title: '用伤人的话对待家人', points: 5, desc: '先沟通事实和感受，再一起练习友善地表达。' },
    { id: uid(), memberId: 'all', title: '故意损坏公共物品', points: 10, desc: '不把意外当作犯错；确认是故意行为后，一起商量补救。' },
    { id: uid(), memberId: 'all', title: '未做任务却谎报完成', points: 10, desc: '只是没完成任务不扣分；不真实的打卡需要家长核实。' }
  ];
}

function migrateFamilyState(parsed) {
  validateFamilyVersion(parsed);
  validateWorldExtension(parsed);
  const defaults = seedState();
  const result = { ...defaults, ...upgradeBattleArchive(parsed) };
  result.worldVersion=parsed.worldVersion;
  // A seed's marker must not accidentally suppress upgrading an older save.
  result.childPlanVersion = parsed.childPlanVersion || 0;
  result.parentPlanVersion = parsed.parentPlanVersion || 0;
  result.members = result.members.map(member => ({ ...member, petType: getPetType(member.petType).id }));
  const ids = new Set(result.members.map(member => member.id));
  const hadSharedRewards = Array.isArray(parsed.rewards) && parsed.rewards.some(reward => !reward.memberId);
  // Old shared rewards become independent copies, not references to one shared object.
  result.rewards = Array.isArray(parsed.rewards) ? parsed.rewards.flatMap(reward => {
    if (ids.has(reward.memberId)) return [{ ...reward }];
    if (reward.memberId) return [];
    return result.members.map(member => ({ ...reward, id: `${reward.id}-${member.id}`, memberId: member.id }));
  }) : defaults.rewards;
  result.penalties = Array.isArray(parsed.penalties) ? parsed.penalties : defaults.penalties;
  result.history = Array.isArray(parsed.history) ? parsed.history : [];
  result.legacyScoresRetained = Boolean(parsed.legacyScoresRetained || (parsed.version || 1) < 3);
  result.legacyRewardsCopied = Boolean(parsed.legacyRewardsCopied || hadSharedRewards);
  if (!ids.has(result.rewardMember)) result.rewardMember = result.members[0].id;
  if (!ids.has(result.penaltyMember)) result.penaltyMember = result.members[0].id;
  if (!['overview', 'battle', 'scene', 'gallery', 'memories', 'more', 'explore', 'tasks', 'studio', 'rewards', 'history', 'parents'].includes(result.activePage)) result.activePage = 'overview';
  if (!['points', 'penalties'].includes(result.parentTab)) result.parentTab = 'points';
  result.experienceVersion = parsed.experienceVersion || 0;
  return upgradeWorldState(upgradeExperience(result));
}

function validInteger(value, min, max) {
  if (value === undefined || value === null || String(value).trim() === '') return null;
  const number = Number(value);
  return Number.isSafeInteger(number) && number >= min && number <= max ? number : null;
}

function signed(value) { return value > 0 ? `+${value}` : String(value); }

function memberSelectOptions(selected, includeAll = false) {
  return `${includeAll ? `<option value="all" ${selected === 'all' ? 'selected' : ''}>全家通用</option>` : ''}${state.members.map(member => `<option value="${member.id}" ${member.id === selected ? 'selected' : ''}>${member.name}</option>`).join('')}`;
}

function renderParentsPage() {
  const penalties = state.parentTab === 'penalties';
  return `<div class="page-panel parent-page">
    <div class="page-banner parent-banner"><div><span class="section-label">FAMILY AGREEMENTS · 一起约定，一起成长</span><h2>家长的小小管理站</h2><p>让每一分都有来由，让每个心愿都不一样。<br>修改、清零和扣分都会留下记录，方便一家人核对。</p></div><span class="banner-art" aria-hidden="true">🧭</span></div>
    <div class="parent-tabs" aria-label="家长管理分类"><button class="${penalties ? '' : 'active'}" data-action="parent-tab" data-id="points" aria-pressed="${!penalties}">${icon('star')} 积分管理</button><button class="${penalties ? 'active' : ''}" data-action="parent-tab" data-id="penalties" aria-pressed="${penalties}">${icon('flag')} 扣分规则与执行</button><span>已用本机 PIN 临时解锁 · 请勿交给孩子操作</span></div>
    ${renderExperienceSettings()}${penalties ? renderPenaltyRules() : renderPointManagement()}
  </div>`;
}

function renderPointManagement() {
  return `${state.legacyScoresRetained ? '<div class="management-note migration-note"><strong>旧版积分已原样保留。</strong>旧版曾带有不一致的演示积分；为避免误删真实努力，我们没有自动清空。请核对下方数值，再按需修改或一键清零。</div>' : ''}
    <div class="score-explainer"><div><span>✦</span><h3>成长币 · 用来兑换</h3><p>完成任务获得，兑换个人愿望时扣除。</p></div><div><span>🌱</span><h3>成长值 · 决定等级</h3><p>动物伙伴成长的进度，兑换愿望不会减少。</p></div><div><span>♡</span><h3>统一起点 · 公平出发</h3><p>新档案全员 0 币、0 成长值、100 活力。</p></div></div>
    <div class="section-head"><div><h2>${icon('settings')} 四位成员的积分账户</h2><p>“修改积分”直接设置余额；“加分 / 扣分”按行为计分并影响活力。</p></div><button class="danger-outline button-small" data-action="reset-points" data-id="all">全家积分清零</button></div>
    <div class="account-grid">${state.members.map(member => `<article class="account-card" style="--member-accent:${member.color};--member-soft:${member.soft}">
      <header><span class="account-avatar">${getPetType(member.petType).emoji}</span><div><h3>${member.name}</h3><p>Lv.${getStage(member.growth).index + 1} ${getPetStage(member).name}</p></div></header>
      <div class="account-balances"><div><strong>${member.points}</strong><span>可用成长币</span></div><div><strong>${member.growth}</strong><span>等级成长值</span></div></div>
      <button class="secondary-button" data-action="edit-points" data-id="${member.id}">修改${member.name}积分</button>
      <div class="account-links"><button class="text-button" data-action="member-wishes" data-id="${member.id}">设置专属愿望</button><button class="text-button muted-danger" data-action="reset-points" data-id="${member.id}" aria-label="清零${member.name}积分">积分清零</button></div>
    </article>`).join('')}</div>
    <div class="management-note"><strong>清零不等于重新开始游戏。</strong>只清除你选择的积分，不删除任务、愿望或成长手账，也不改变活力与休眠状态；已打卡的任务不能当天重复领分。</div>`;
}

function renderPenaltyRules() {
  const member = getMember(state.penaltyMember);
  const rules = state.penalties.filter(rule => rule.memberId === 'all' || rule.memberId === member.id);
  return `<div class="penalty-guide"><div class="guide-icon" aria-hidden="true">🍂</div><div><h3>先约定规则，再记录事实</h3><p>未完成任务不加分，<strong>不会自动扣分</strong>。只有家长确认行为后，才执行下面的扣分。</p><p>扣 N 分：成长币和成长值各减 N（最低 0），活力减 ⌈N × 0.8⌉（最低 0）。活力归零会进入休眠，累计再获得 40 点能量可复活。</p></div></div>
    <div class="section-head"><div><h2>${icon('flag')} ${member.name}适用的扣分规则</h2><p>规则可以全家通用，也可以只适用于一个人。</p></div><button class="primary-button button-small" data-action="add-penalty">＋ 新建扣分规则</button></div>
    <div class="member-picker penalty-picker">${state.members.map(m => `<button class="member-pick ${m.id === member.id ? 'active' : ''}" data-action="pick-penalty-member" data-id="${m.id}"><i style="background:${m.color}">${m.symbol}</i>${m.name}</button>`).join('')}</div>
    <div class="penalty-list">${rules.length ? rules.map(rule => `<article class="penalty-card"><div class="penalty-amount">−${rule.points}<small>分 / 次</small></div><div class="penalty-copy"><span class="rule-scope">${rule.memberId === 'all' ? '全家通用' : `${member.name}专属`}</span><h3>${escapeHTML(rule.title)}</h3><p>${escapeHTML(rule.desc || '执行前，先和成员核对具体情况。')}</p></div><div class="penalty-actions"><button class="danger-outline button-small" data-action="apply-penalty" data-id="${rule.id}">给${member.name}扣 ${rule.points} 分</button><div><button class="text-button" data-action="edit-penalty" data-id="${rule.id}" aria-label="编辑规则：${escapeHTML(rule.title)}">编辑</button><button class="text-button muted-danger" data-action="delete-penalty" data-id="${rule.id}" aria-label="删除规则：${escapeHTML(rule.title)}">删除</button></div></div></article>`).join('') : '<div class="empty-state">这位成员还没有适用的扣分规则。点击“新建扣分规则”一起商量约定。</div>'}</div>
    <div class="management-note">扣分会显示确认弹窗和实际影响，积分不足不会变成负数。每次执行都记录成员、规则和原因，可在“成长手账”核对。</div>`;
}

function handleFamilyAction(action, id) {
  switch (action) {
    case 'go-parents': state.parentTab = 'points'; switchPage('parents'); break;
    case 'go-penalties': state.parentTab = 'penalties'; switchPage('parents'); break;
    case 'parent-tab': state.parentTab = id; saveAndRender(); break;
    case 'edit-points': openPointEditor(id); break;
    case 'reset-points': openPointReset(id); break;
    case 'member-wishes': if (selectCurrentMember(id)) switchPage('rewards'); break;
    case 'pick-penalty-member': state.penaltyMember = id; saveAndRender(); break;
    case 'add-penalty': openPenaltyEditor(); break;
    case 'edit-penalty': openPenaltyEditor(id); break;
    case 'apply-penalty': openPenaltyConfirmation(id); break;
    case 'delete-penalty': openDeleteConfirmation('penalty', id); break;
    case 'edit-reward': openRewardEditor(id); break;
    case 'delete-reward': openDeleteConfirmation('reward', id); break;
    default: return false;
  }
  return true;
}

function formActions(label, danger = false) {
  return `<div class="modal-actions"><button type="button" class="ghost-button" data-modal-action="cancel">取消</button><button class="${danger ? 'danger-button' : 'primary-button'}" type="submit">${label}</button></div>`;
}

function openPointEditor(id) {
  const member = getMember(id);
  if (!member) return;
  modalContent.innerHTML = `<h2 id="modalTitle">修改${member.name}的积分</h2><p class="modal-intro">填写修改后的最终数值，不是本次增减量。只调整积分与等级，不改变活力、复活能量或任务记录。</p><form id="pointEditForm"><input type="hidden" name="memberId" value="${id}"><div class="form-grid">
    <div class="field"><label>成长币余额（兑换用）</label><input name="points" type="number" min="0" max="1000000" step="1" value="${member.points}" required></div>
    <div class="field"><label>成长值（决定等级）</label><input name="growth" type="number" min="0" max="1000000" step="1" value="${member.growth}" required></div>
    <div class="field full"><label>修改原因</label><textarea name="reason" maxlength="100" placeholder="例如：校正旧版演示积分，保留真实完成的奖励" required></textarea></div>
    </div>${formActions('保存积分修改')}</form>`;
  showDialog();
}

function setMemberBalance(memberId, points, growth, reason, action = '家长修改积分') {
  const member = getMember(memberId);
  if (!member || validInteger(points, 0, 1000000) === null || validInteger(growth, 0, 1000000) === null || !String(reason || '').trim()) return false;
  const before = { points: member.points, growth: member.growth };
  member.points = Number(points);
  member.growth = Number(growth);
  state.history.unshift(makeHistory(member.id, member.points - before.points, action, `${reason.trim()}；成长币 ${before.points} → ${member.points}，成长值 ${before.growth} → ${member.growth}；活力不变`));
  return true;
}

function openPointReset(id) {
  const members = id === 'all' ? state.members : state.members.filter(member => member.id === id);
  if (!members.length) return;
  const title = id === 'all' ? '全家' : members[0].name;
  modalContent.innerHTML = `<h2 id="modalTitle">确认清零${title}的积分？</h2><p class="modal-intro">请先核对当前积分。任务、愿望、成长手账和活力都会保留。清零后如需恢复，可按手账中的原数值重新修改。</p><div class="reset-preview">${members.map(member => `<div><strong>${member.name}</strong><span>${member.points} 成长币</span><span>${member.growth} 成长值</span></div>`).join('')}</div><form id="pointResetForm"><input type="hidden" name="memberId" value="${id}"><div class="form-grid">
    <div class="field full"><label>清零范围</label><select name="scope"><option value="both">成长币 + 成长值都清零（回到 Lv.1）</option><option value="coins">只清零成长币（等级不变）</option></select></div>
    <div class="field full"><label>清零原因</label><input name="reason" maxlength="100" placeholder="例如：清除旧版演示积分，开始正式打卡" required></div>
    </div><label class="confirm-check"><input type="checkbox" name="confirmed" required> 我已核对成员和清零范围，确认执行</label>${formActions('确认清零积分', true)}</form>`;
  showDialog();
}

function resetMemberBalances(memberId, scope, reason) {
  if (!['coins', 'both'].includes(scope) || !String(reason || '').trim()) return false;
  const members = memberId === 'all' ? state.members : state.members.filter(member => member.id === memberId);
  if (!members.length) return false;
  members.forEach(member => setMemberBalance(member.id, 0, scope === 'both' ? 0 : member.growth, reason, '家长清零积分'));
  if (memberId === 'all' && scope === 'both') state.legacyScoresRetained = false;
  return true;
}

function openPenaltyEditor(id) {
  const rule = state.penalties.find(item => item.id === id);
  if (id && !rule) return;
  modalContent.innerHTML = `<h2 id="modalTitle">${rule ? '编辑' : '新建'}扣分规则</h2><p class="modal-intro">和家人先约定清楚：什么行为需要改进、每次扣多少分。不要把“未完成任务”直接当作自动扣分。</p><form id="penaltyEditForm"><input type="hidden" name="id" value="${rule?.id || ''}"><div class="form-grid">
    <div class="field"><label>适用成员</label><select name="memberId">${memberSelectOptions(rule?.memberId || state.penaltyMember, true)}</select></div>
    <div class="field"><label>每次扣分</label><input name="points" type="number" min="1" max="200" step="1" value="${rule?.points || 5}" required></div>
    <div class="field full"><label>规则名称</label><input name="title" maxlength="40" value="${escapeHTML(rule?.title || '')}" placeholder="例如：使用不友善的语言" required></div>
    <div class="field full"><label>具体约定</label><textarea name="desc" maxlength="160" placeholder="哪些情况适用？有什么补救办法？">${escapeHTML(rule?.desc || '')}</textarea></div>
    </div>${formActions('保存扣分规则')}</form>`;
  showDialog();
}

function savePenaltyRule(data) {
  const points = validInteger(data.points, 1, 200);
  if (points === null || (data.memberId !== 'all' && !getMember(data.memberId)) || !data.title?.trim()) return false;
  const existing = state.penalties.find(rule => rule.id === data.id);
  if (data.id && !existing) return false;
  const values = { memberId: data.memberId, points, title: data.title.trim().slice(0, 40), desc: (data.desc || '').trim().slice(0, 160) };
  if (existing) Object.assign(existing, values);
  else state.penalties.unshift({ id: uid(), ...values });
  if (data.memberId !== 'all') state.penaltyMember = data.memberId;
  return true;
}

function openPenaltyConfirmation(id) {
  const rule = state.penalties.find(item => item.id === id);
  const member = getMember(state.penaltyMember);
  if (!rule || !member || (rule.memberId !== 'all' && rule.memberId !== member.id)) return;
  const energyAfter = Math.max(0, member.energy - Math.ceil(rule.points * .8));
  modalContent.innerHTML = `<h2 id="modalTitle">确认给${member.name}扣 ${rule.points} 分？</h2><p class="modal-intro"><strong>${escapeHTML(rule.title)}</strong><br>${escapeHTML(rule.desc)}</p><div class="impact-preview"><div><span>成长币</span><strong>${member.points} → ${Math.max(0, member.points - rule.points)}</strong></div><div><span>成长值</span><strong>${member.growth} → ${Math.max(0, member.growth - rule.points)}</strong></div><div><span>活力</span><strong>${member.energy} → ${energyAfter}</strong></div></div>
    ${energyAfter === 0 && member.alive ? '<p class="warning-text">本次扣分将使动物伙伴进入休眠，需要累计再获得 40 点能量复活。</p>' : '<p class="modal-intro">积分最低为 0；不足的部分不会变成欠分，但仍会按规则减少活力。</p>'}
    <form id="penaltyApplyForm"><input type="hidden" name="ruleId" value="${rule.id}"><input type="hidden" name="memberId" value="${member.id}"><div class="field"><label>本次发生的事情</label><textarea name="reason" maxlength="100" placeholder="写下具体事实，便于日后回顾" required></textarea></div>${formActions('确认扣分并记录', true)}</form>`;
  showDialog();
}

function executePenalty(ruleId, memberId, reason) {
  const rule = state.penalties.find(item => item.id === ruleId);
  if (!rule || !getMember(memberId) || (rule.memberId !== 'all' && rule.memberId !== memberId) || !String(reason || '').trim()) return false;
  applyScore(memberId, -rule.points, '行为扣分', `${rule.title}：${reason.trim()}`);
  return true;
}

function openRewardEditor(id) {
  const reward = state.rewards.find(item => item.id === id);
  if (id && !reward) return;
  const owner = reward?.memberId || state.rewardMember;
  const member = getMember(owner);
  const emojis = [...new Set([reward?.emoji || '🎈', '🎈', '🚗', '🪁', '🛸', '🏕️', '🎬', '🍰', '📍', '🧺', '📷', '☕', '🌷', '🚀', '🦒'])];
  const colors = { '#deebd5': '嫩芽绿', '#dce9ef': '天空蓝', '#f4e5cb': '阳光黄', '#eadfe9': '晚霞紫', '#e2e1f0': '薰衣草', '#e8e0d2': '沙滩色' };
  if (reward && /^#[0-9a-f]{6}$/i.test(reward.color) && !colors[reward.color]) colors[reward.color] = '原有颜色';
  modalContent.innerHTML = `<h2 id="modalTitle">${reward ? '编辑' : '添加'}${member.name}的专属愿望</h2><p class="modal-intro">只属于这位成员的愿望清单，不会同步修改其他人的愿望。兑换也只使用本人的成长币。</p><form id="rewardForm"><input type="hidden" name="id" value="${reward?.id || ''}"><div class="form-grid">
    <div class="field full"><label>愿望主人</label>${reward ? `<input value="${member.name}（独立愿望）" readonly><input type="hidden" name="memberId" value="${owner}">` : `<select name="memberId">${memberSelectOptions(owner)}</select>`}</div>
    <div class="field full"><label>奖励名称</label><input name="title" maxlength="40" value="${escapeHTML(reward?.title || '')}" placeholder="例如：去湿地公园观鸟" required></div>
    <div class="field"><label>所需成长币</label><input name="cost" type="number" min="1" max="100000" step="1" value="${reward?.cost || 100}" required></div>
    <div class="field"><label>图标</label><select name="emoji">${emojis.map(emoji => `<option ${emoji === reward?.emoji ? 'selected' : ''}>${escapeHTML(emoji)}</option>`).join('')}</select></div>
    <div class="field"><label>奖励类别</label><input name="kind" maxlength="16" value="${escapeHTML(reward?.kind || '周末活动')}" required></div>
    <div class="field"><label>卡片颜色</label><select name="color">${Object.entries(colors).map(([color, label]) => `<option value="${color}" ${color === reward?.color ? 'selected' : ''}>${label}</option>`).join('')}</select></div>
    <div class="field full"><label>奖励说明</label><textarea name="desc" maxlength="160" placeholder="写下地点、时间和活动内容，可以和家人一起商量" required>${escapeHTML(reward?.desc || '')}</textarea></div>
    </div>${formActions('保存专属愿望')}</form>`;
  showDialog();
}

function savePersonalReward(data) {
  const cost = validInteger(data.cost, 1, 100000);
  const existing = state.rewards.find(reward => reward.id === data.id);
  if (!getMember(data.memberId) || cost === null || !data.title?.trim() || !data.desc?.trim() || !data.kind?.trim()) {
    showToast('请填写完整的愿望和有效兑换价格', 'error'); return false;
  }
  if (data.id && (!existing || existing.memberId !== data.memberId)) return false;
  const values = { memberId: data.memberId, title: data.title.trim().slice(0, 40), desc: data.desc.trim().slice(0, 160), cost, emoji: (data.emoji || '🎈').slice(0, 12), kind: data.kind.trim().slice(0, 16), color: /^#[0-9a-f]{6}$/i.test(data.color) ? data.color : '#deebd5' };
  if (existing) Object.assign(existing, values);
  else state.rewards.unshift({ id: uid(), ...values });
  state.rewardMember = data.memberId;
  return true;
}

function openDeleteConfirmation(kind, id) {
  const item = (kind === 'reward' ? state.rewards : state.penalties).find(value => value.id === id);
  if (!item) return;
  const description = kind === 'reward' ? `${getMember(item.memberId).name}的愿望` : `${item.memberId === 'all' ? '全家通用' : getMember(item.memberId).name + '专属'}的扣分规则`;
  modalContent.innerHTML = `<h2 id="modalTitle">删除${description}？</h2><p class="modal-intro">“${escapeHTML(item.title)}”将从列表中移除，不改变任何积分或历史记录。</p><form id="familyDeleteForm"><input type="hidden" name="kind" value="${kind}"><input type="hidden" name="id" value="${id}">${formActions('确认删除', true)}</form>`;
  showDialog();
}

function handleFamilySubmit(formId, data) {
  let success = false;
  let message = '设置已保存';
  if (formId === 'pointEditForm') {
    success = setMemberBalance(data.memberId, data.points, data.growth, data.reason);
    message = '积分已修改，调整前后的数值已记入成长手账';
  } else if (formId === 'pointResetForm') {
    success = data.confirmed === 'on' && resetMemberBalances(data.memberId, data.scope, data.reason);
    message = '所选积分已清零，任务、愿望和记录已保留';
  } else if (formId === 'penaltyEditForm') {
    success = savePenaltyRule(data);
    message = '扣分规则已保存，执行时仍需单独确认';
  } else if (formId === 'penaltyApplyForm') {
    success = executePenalty(data.ruleId, data.memberId, data.reason);
    message = '扣分已记录，和家人一起商量下一步的改进吧';
  } else if (formId === 'familyDeleteForm') {
    const key = data.kind === 'reward' ? 'rewards' : data.kind === 'penalty' ? 'penalties' : null;
    if (!key) return;
    success = state[key].some(item => item.id === data.id);
    state[key] = state[key].filter(item => item.id !== data.id);
    message = '已从列表移除，积分和成长记录不受影响';
  } else return;
  if (!success) return showToast('请检查填写内容、操作范围和确认选项', 'error');
  closeModal();
  saveAndRender();
  showToast(message);
}
