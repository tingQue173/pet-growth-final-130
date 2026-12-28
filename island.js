// Game illustrations and the island dashboard. All scores remain in app.js.
function icon(name) {
  return '<svg class="icon" aria-hidden="true"><use href="#i-' + name + '"/></svg>';
}

function petPalette(id) {
  return { dad: {accent:'#85a6bb',scene:'#eaf2f8',shell:'#80a59b'}, mom: {accent:'#d6a0ab',scene:'#faeaf0',shell:'#bd94a8'}, brother: {accent:'#98b579',scene:'#eef4df',shell:'#8bae69'}, sister: {accent:'#d9b471',scene:'#fff1d7',shell:'#bbac68'} }[id] || {accent:'#9cb77d',scene:'#eaf3e3',shell:'#8bae69'};
}

function renderOverview() {
  const stats = todayTaskStats();
  const growth = state.members.reduce((sum, m) => sum + m.growth, 0);
  const nextMilestone = Math.ceil((growth + 1) / 500) * 500;
  const highestStage = Math.max(...state.members.map(m => getStage(m.growth).index));
  return `<div class="page-panel">
    <article class="hero-card">
      <img class="hero-art" src="assets/turtle-island.png" alt="龟龟一家住在有蘑菇小屋、彩虹和花园的童话岛屿上" fetchpriority="high">
      <div class="hero-copy">
        <div class="hero-kicker">${icon('leaf')} 每一个小进步，都有魔法</div>
        <h2>和动物伙伴一起，<br>把努力变成<em>小惊喜</em></h2>
        <p class="hero-description">完成一个小任务，陪喜欢的伙伴长大一点点。<br>一家人的奇妙冒险，就从今天开始！</p>
        <div class="hero-actions"><button class="primary-button" data-action="go-tasks">开启今日冒险 ${icon('arrow')}</button><span class="hero-note">准备好了吗？出发！</span></div>
      </div>
      <span class="hero-spark" aria-hidden="true">✦</span>
      <span class="hero-animal-parade" aria-hidden="true">🐘 🦭 🦁 🐯</span>
      <div class="floating-note"><span aria-hidden="true">🌼</span><div><strong>今天也有好事发生</strong><small>小岛因为你的努力而闪闪发光</small></div></div>
    </article>
    <section class="island-bar" aria-label="家庭冒险进度">
      <div class="island-stat"><span class="stat-symbol">${icon('flag')}</span><div class="stat-text"><small>今天记录的小小努力</small><strong>${stats.done}<span>个小任务</span></strong><span class="stat-help">按自己的节奏，完成一件也很棒</span></div></div>
      <div class="island-stat"><span class="stat-symbol gold">${icon('star')}</span><div class="stat-text"><small>全家收集的成长值</small><strong>${growth}<span>点星光</span></strong><span class="stat-help">再收集 ${nextMilestone - growth} 点，抵达下一站</span></div></div>
      <div class="island-stat"><span class="stat-symbol pink">${icon('heart')}</span><div class="stat-text"><small>陪伴成长的小伙伴</small><strong>4<span>位探险家</span></strong><span class="stat-help">一起努力，一起变棒</span></div></div>
    </section>
    <section class="kid-quest-section" aria-label="哥哥妹妹的今日自选任务">
      <div class="kid-quest-heading"><div><span class="section-label">CHOOSE YOUR QUEST · 自己决定第一步</span><h2>今天，想先从哪件小事开始？</h2><p>每人选喜欢的小挑战；做到了就打卡，没做完也不扣分。</p></div><span class="kid-quest-doodle" aria-hidden="true">✦ 🧭 ✦</span></div>
      <div class="kid-quest-grid">${['brother', 'sister'].map(renderChildQuestCard).join('')}</div>
    </section>
    <div class="section-head"><div><h2>${icon('leaf')} 我们的动物伙伴 <span class="section-count">幸福小队 · 4 人</span></h2><p>可以自由选择小乌龟、大象、海狮、狮子或老虎；点点伙伴，看看成长秘密吧。</p></div><button class="text-button" data-action="go-tasks">全部冒险任务 ${icon('arrow')}</button></div>
    <div class="member-grid">${state.members.map(renderMemberCard).join('')}</div>
    <div class="dashboard-bottom">
      <section class="journey-card"><div class="panel-title"><h2>${icon('star')} 下一次，会变成什么样？</h2><span>进化图鉴</span></div><p class="journey-title-note">全家已发现 ${highestStage + 1} 种形态，继续收集成长值吧！</p>${renderJourney(highestStage)}</section>
      <section class="weekend-card"><div class="weekend-copy"><span class="section-label">WEEKEND WISHES · 周末的约定</span><h2>把小小努力，<br>换成大大的快乐</h2><p>野餐、放风筝，还是一场小旅行？<br>下一个心愿，由你来选。</p><button class="secondary-button" data-action="go-rewards">去看看愿望宝藏 ${icon('arrow')}</button></div><div class="treasure-art" aria-hidden="true">${treasureSVG()}</div></section>
    </div>
  </div>`;
}

function renderChildQuestCard(memberId) {
  const member = getMember(memberId);
  const options = state.tasks.filter(task => task.memberId === memberId && task.type === 'short' && !isTaskDone(task)).slice(0, 2);
  const earned = Math.min(CHILD_DAILY_CAP, childEarned(memberId, 'daily'));
  const prompt = memberId === 'brother' ? '先选一件，我来试试！' : '我有话想告诉你！';
  return `<article class="kid-quest-card ${memberId}" style="--quest-color:${member.color};--quest-soft:${member.soft}">
    <div class="kid-quest-top"><span class="kid-quest-pet" aria-hidden="true">${getPetType(member.petType).emoji}</span><div><small>${member.name}的任务小卡</small><h3>${prompt}</h3></div><span class="kid-quest-star" aria-hidden="true">✦</span></div>
    <p>${memberId === 'brother' ? '自己选、自己开始，遇到困难也可以求助。' : '用动作、指图、词语或短句表达都很棒。'}</p>
    <div class="kid-quest-options">${options.length ? options.map(task => `<span>${escapeHTML(task.icon)} ${escapeHTML(task.title)}</span>`).join('') : '<span>今天的日常挑战已完成，享受休息吧！</span>'}</div>
    <div class="kid-quest-bottom"><span>今日已收集 <strong>${earned} / ${CHILD_DAILY_CAP}</strong> ✦</span><button class="secondary-button button-small" data-action="go-child-tasks" data-id="${memberId}">打开任务卡 ${icon('arrow')}</button></div>
  </article>`;
}

function renderMemberCard(member) {
  const stage = getPetStage(member);
  const pet = getPetType(member.petType);
  const next = STAGES[stage.index + 1];
  const progress = next ? Math.min(100, ((member.growth - stage.min) / (next.min - stage.min)) * 100) : 100;
  const pending = state.tasks.filter(t => t.memberId === member.id && !isTaskDone(t) && (t.type === 'short' || t.lastProgressDate !== TODAY));
  const nextTask = pending.find(t => t.type === 'short' && taskPlanByKey(t.planKey)) || pending.find(t => t.type === 'short') || pending[0];
  const palette = petPalette(member.id);
  return `<article class="member-card" style="--accent:${palette.accent};--scene:${pet.scene}">
    <div class="member-top"><div class="member-name"><span class="avatar-bubble">${member.symbol}</span><div><h3>${member.name}</h3><small>${escapeHTML(member.title)}</small></div></div><span class="point-pill" aria-label="${member.points} 成长币"><i class="coin-icon">✦</i>${member.points}</span></div>
    ${`<div class="member-child-quota">今日 ${Math.min(childEarned(member.id, 'daily'), CHILD_DAILY_CAP)} / ${CHILD_DAILY_CAP} · 本周挑战 ${Math.min(childEarned(member.id, 'stage'), CHILD_STAGE_CAP)} / ${CHILD_STAGE_CAP}</div>`}
    <button class="pet-scene ${member.alive ? '' : 'dead'}" data-action="member-detail" data-id="${member.id}" aria-label="看看${member.name}的${pet.name}成长图鉴">
      <span class="pet-stage">${member.alive ? `Lv.${stage.index + 1} ${stage.name}` : '休眠中 · 等待复活'}</span><span class="scene-cloud" aria-hidden="true"></span><span class="scene-spark" aria-hidden="true">✦</span>${petSVG(member)}<span class="scene-flower" aria-hidden="true">✿</span><span class="scene-heart" aria-hidden="true">♡</span><span class="pet-hint">点我看看成长秘密</span>
    </button>
    <div class="pet-info"><h4>${member.alive ? stage.name + ' · 成长中' : `一起唤醒${pet.name}吧`}</h4><span class="energy-tag" title="活力">${icon('heart')} ${member.energy}</span></div>
    <div class="micro-progress" role="progressbar" aria-label="${member.name}的${member.alive ? '升级' : '复活'}进度" aria-valuenow="${Math.round(member.alive ? progress : Math.min(100,member.reviveProgress / 40 * 100))}" aria-valuemin="0" aria-valuemax="100"><i style="width:${member.alive ? progress : Math.min(100,member.reviveProgress / 40 * 100)}%"></i></div>
    <div class="status-row"><span>${member.alive ? `${member.growth} 成长值` : `${member.reviveProgress} / 40 复活能量`}</span><b>${next ? `再 ${next.min - member.growth} 点升级` : '最高形态已解锁'}</b></div>
    <div class="task-preview">${nextTask ? `<div class="task-preview-line"><span>${escapeHTML(nextTask.icon)}</span><p title="${escapeHTML(nextTask.title)}">${escapeHTML(nextTask.title)}</p><b>+${Math.min(nextTask.points, childRemaining(member.id, nextTask.type === 'long' ? 'stage' : 'daily'))}</b></div><button class="soft-button task-card-action" data-action="${(nextTask.missionId || nextTask.guidePlanKey) ? 'task-guide' : 'quick-task'}" data-id="${nextTask.id}">${icon('check')} ${(nextTask.missionId || nextTask.guidePlanKey) ? '开始小任务' : nextTask.type === 'long' ? '前进一步' : '我完成啦！'}</button>` : `<div class="daily-done">✦ 今天的努力，伙伴记住啦</div><button class="soft-button task-card-action" data-action="member-detail" data-id="${member.id}">${icon('star')} 看看我的成长</button>`}</div>
    <button class="pet-change-button" data-action="choose-pet" data-id="${member.id}" aria-label="给${member.name}更换动物伙伴">${pet.emoji} 更换伙伴 ${icon('arrow')}</button>
  </article>`;
}

function renderJourney(current, petType) {
  const marks = ['🌱','🧣','🎨','🎒','🌼','⭐','🎀','🚩','🛡️','👑'];
  const names = petType ? getPetType(petType).stages : GROWTH_STAGE_NAMES;
  return '<div class="journey-map">' + STAGES.map((stage,i) => `<div class="journey-stop ${i <= current ? 'unlocked' : ''} ${i === current ? 'current' : ''}"><span aria-hidden="true">${marks[i]}</span><strong>${names[i]}</strong><small>${stage.min} 成长值</small></div>`).join('') + '</div>';
}

function turtleSVG(member, decorative = false) {
  const stage = getStage(member.growth).index;
  const palette = petPalette(member.id);
  const id = 'pet-' + uid();
  const asleep = !member.alive;
  const eyes = asleep ? '<path d="M137 107q6 6 12 0m18 0q6 6 12 0" fill="none" stroke="#42543d" stroke-width="3" stroke-linecap="round"/><text x="189" y="65" fill="#86967d" font-size="13" font-family="sans-serif">z z</text>' : '<g fill="#35493a"><ellipse cx="143" cy="105" rx="7" ry="10"/><ellipse cx="174" cy="104" rx="7" ry="10"/></g><g fill="#fff"><ellipse cx="141" cy="102" rx="2.5" ry="3.5"/><ellipse cx="172" cy="101" rx="2.5" ry="3.5"/><circle cx="146" cy="109" r="1.2"/><circle cx="177" cy="108" r="1.2"/></g>';
  const stars = stage >= 5 ? '<g data-pet-accessory="star"><g fill="#fff0a8"><path d="m75 73 3 7 8 1-6 5 2 8-7-4-7 4 1-8-6-5 8-1Z"/><path d="m103 100 2 5 6 1-4 4 1 5-5-2-4 2 1-5-4-4 5-1Z"/></g><path d="m51 44 2-5 2 5 5 2-5 2-2 5-2-5-5-2Zm146-7 2-5 2 5 5 2-5 2-2 5-2-5-5-2Z" fill="#ebcb65"/></g>' : '';
  const bag = stage >= 3 ? '<g data-pet-accessory="backpack"><rect x="45" y="95" width="30" height="35" rx="10" fill="#dba665" stroke="#c99a63" stroke-width="1.5"/><path d="M52 98c-3-14 17-14 16 0" stroke="#a98559" fill="none" stroke-width="4"/><path d="M45 109h30" stroke="#efc88e" stroke-width="4"/><rect x="57" y="108" width="7" height="9" rx="2" fill="#f6df9b"/></g>' : '';
  const shellScale = (.88 + stage * .02).toFixed(2);
  const personal = member.id === 'mom' ? '<g transform="translate(180 82)"><circle cx="-5" cy="0" r="6" fill="#e9a4b1"/><circle cx="5" cy="0" r="6" fill="#edb3bf"/><circle cx="0" cy="-5" r="6" fill="#f4c6cf"/><circle cx="0" cy="5" r="6" fill="#eaa6b4"/><circle r="3.5" fill="#f7db92"/></g>' : member.id === 'sister' ? '<path d="M151 75q-17-20-15 0 4 9 15 0 18 8 18-7-2-10-18 7Z" fill="#eeb57f"/><circle cx="151" cy="74" r="4" fill="#f6d29b"/>' : '<path d="M145 73q-10-13-6-17 10 0 13 16 2-18 11-18 5 10-11 19" fill="#9ebf74"/>';
  return `<svg class="turtle" viewBox="0 0 240 190" ${decorative ? 'aria-hidden="true"' : `role="img" aria-label="${escapeHTML(member.name)}的小乌龟 · ${escapeHTML(getPetStage(member).name)}${asleep ? '（休眠中）' : ''}"`}>
    <defs><radialGradient id="${id}-skin" cx="35%" cy="25%" r="80%"><stop stop-color="#dce9b3"/><stop offset=".65" stop-color="#bacf8b"/><stop offset="1" stop-color="#94b56e"/></radialGradient><linearGradient id="${id}-shell" x2=".7" y2="1"><stop stop-color="${lighten(palette.shell)}"/><stop offset="1" stop-color="${palette.shell}"/></linearGradient></defs>
    <ellipse cx="117" cy="161" rx="${74 * petGrowthLook(stage).scale}" ry="9" fill="#59783b" opacity=".10"/><g data-pet-growth="${stage + 1}" transform="${petGrowthTransform(stage)}">${petGrowthBackdrop(stage,true)}<path data-pet-part="tail" d="m52 129-19 6 15 8" fill="#aecb87"/>
    <g fill="url(#${id}-skin)"><ellipse cx="75" cy="149" rx="18" ry="13"/><ellipse cx="133" cy="152" rx="19" ry="13"/><ellipse cx="171" cy="145" rx="13" ry="11"/></g>
    ${petGrowthBib(stage,true)}<g data-pet-anatomy="growing-shell" transform="translate(105 130) scale(1 ${shellScale}) translate(-105 -130)">
    <path d="M48 122c-2-42 19-70 57-70 32 0 54 24 55 61 0 30-91 49-112 9Z" fill="url(#${id}-shell)" stroke="${palette.shell}" stroke-width="2"/>
    <path d="M51 119q56 28 108-10" stroke="#e0e7b8" stroke-width="8" fill="none" stroke-linecap="round"/>
    <path d="m87 60-12 29 19 23 29-5 11-29-20-19Zm-12 29-22 3m41 20-1 20m30-25 30 9" fill="none" stroke="${palette.shell}" stroke-width="3" opacity=".65"/>
    ${stage >= 2 ? `<g data-pet-marking="shell-mosaic" fill="${stage >= 5 ? '#e6ce78' : '#e1dfa0'}" stroke="${palette.shell}" stroke-width="2"><path d="m91 68-7 19 13 15 20-4 7-19-14-10Z"/><path d="m64 97 8-4 12 19-14 4Z"/></g>` : ''}
    <path d="M62 84q7-16 20-20" stroke="#fff" opacity=".28" fill="none" stroke-width="6" stroke-linecap="round"/>${stars}${bag}
    </g>
    <path d="M134 141c-9-4-17-17-16-32 1-23 16-38 37-38 25 0 43 17 43 39 0 26-34 41-64 31Z" fill="url(#${id}-skin)" stroke="#a8c180" stroke-width="1.5"/>
    <ellipse cx="130" cy="118" rx="8" ry="5" fill="#e9aa9d" opacity=".7"/><ellipse cx="184" cy="116" rx="7" ry="5" fill="#e9aa9d" opacity=".7"/>
    <g class="${asleep ? 'pet-sleep-eyes' : 'pet-eyes'}" data-pet-part="${asleep ? 'sleep-eyes' : 'eyes'}">${eyes}</g><path d="M151 123q8 9 17-1" fill="${asleep ? 'none' : '#ac7563'}" stroke="#667a4d" stroke-width="1.8" stroke-linecap="round"/><path d="M140 84q6-4 12-3" stroke="#f7f9d7" stroke-width="4" opacity=".7" stroke-linecap="round"/>
    ${stage < 4 ? personal : petGrowthHeadwear(stage,true)}${petGrowthShield(stage,true)}<path d="m72 154 1 4m7-4 1 4m51-1 1 4m7-4 1 3" stroke="#8aa869" stroke-width="1.4" stroke-linecap="round"/></g>
  </svg>`;
}

function treasureSVG() {
  return '<svg viewBox="0 0 180 165" aria-hidden="true"><ellipse cx="92" cy="145" rx="66" ry="10" fill="#d6b26e" opacity=".16"/><path d="m34 79 104-10 14 57-111 12Z" fill="#d49b63"/><path d="m34 79 10 18 109-12-15-16Z" fill="#f4cd84"/><path d="m44 97 8 40 98-10 3-42Z" fill="#eabb78"/><path d="m51 92 6 47m77-55 3 45" stroke="#ffe2a0" stroke-width="12"/><path d="M34 77c-4-22 6-39 30-42l65-7c17-1 25 15 23 37Z" fill="#dca366" stroke="#bd884f" stroke-width="2"/><path d="m48 76-4-29m91 19-5-36" stroke="#f8d388" stroke-width="11"/><rect x="87" y="86" width="24" height="28" rx="6" fill="#fae1a5" transform="rotate(-6 99 100)"/><circle cx="99" cy="96" r="4" fill="#b28850"/><path d="M99 97v6" stroke="#b28850" stroke-width="3"/><path d="m39 29 3-9 3 9 10 3-10 3-3 10-3-10-10-3m99-16 2-7 2 7 7 2-7 2-2 7-2-7-7-2" fill="#f0c559"/><circle cx="96" cy="18" r="10" fill="#f7d779" stroke="#e2bb55" stroke-width="2"/><path d="m95 12 1 13" stroke="#d1a744" stroke-width="2"/></svg>';
}

function celebrate(member, points, options = {}) {
  const { evolved, revived, progress, reward, recordedOnly } = options;
  const pet = getPetType(member.petType);
  const heading = recordedOnly ? '努力已经记住啦' : revived ? `${pet.name}醒来啦！` : evolved ? `哇！${pet.name}进化啦！` : reward ? '心愿兑换成功！' : progress ? '又前进了一小步！' : '你做到了，真棒！';
  const detail = recordedOnly ? '这一份真实尝试已记进手账。今天的奖励额度用完了，记录和作品仍然保留。' : revived ? '你的坚持，带回了新的活力。' : evolved ? `解锁 ${getPetStage(member).name}，新的冒险正等着你。` : reward ? `和家人一起安排「${reward}」的快乐时光吧。` : progress ? `长期任务已完成 ${progress}%，每一步都算数。` : `${member.name}完成了一个小目标，${pet.name}又长大一点点。`;
  modalContent.innerHTML = `<div class="celebration"><span class="celebration-badge">${evolved || revived ? '✦ 新的成长时刻' : '✦ 收到一份小小成就'}</span><div class="celebration-pet">${petSVG(member)}</div><h2 id="modalTitle">${heading}</h2><p>${escapeHTML(detail)}</p>${points > 0 ? `<div class="celebration-points"><i class="coin-icon">✦</i> +${points}<small>成长币</small></div>` : ''}<div class="modal-actions"><button class="primary-button" data-modal-action="cancel">${reward ? '好期待，约好啦！' : '收好快乐，继续加油'}</button></div></div>`;
  showDialog();
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const layer = document.getElementById('confettiLayer');
    const colors = ['#a3c98a','#f3cd70','#eeb3a5','#a8c9df','#c8b5de'];
    layer.replaceChildren();
    for (let i = 0; i < 38; i++) {
      const piece = document.createElement('i');
      piece.className = 'confetti-piece';
      piece.style.cssText = `--confetti:${colors[i % colors.length]};--left:${Math.random()*100}%;--delay:${Math.random()*.6}s;--drift:${Math.random()*160-80}px`;
      layer.appendChild(piece);
      setTimeout(() => piece.remove(), 3800);
    }
  }
}
