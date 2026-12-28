// Child-facing presentation only. Rewards and persistence stay in completeTask.
const petHomeSelections = new Map();
let petHomePaused = false;
let petHomeMoment = null;
let petHomeTimer = null;
let petHomeSerial = 0;
let petHomeGrowthOpen = false;
let petHomeTaskFilter = 'all';

function petHomeTasks(member, all = false) {
  const own = state.tasks.filter(task => task.memberId === member.id);
  if (all) return own.filter(task => petHomeTaskFilter === 'done' ? isTaskDone(task) : petHomeTaskFilter === 'todo' ? !isTaskDone(task) : true);
  const count = member.id === 'sister' ? 2 : 3;
  const picked = selectedToday(member.id);
  if (picked.length) return picked.map(id => own.find(task => task.id === id)).filter(Boolean).slice(0, count);
  const key = `${TODAY}:${member.id}`;
  const saved = petHomeSelections.get(key);
  if (saved && saved.every(id => own.some(task => task.id === id))) return saved.map(id => own.find(task => task.id === id));
  const choices = [...suggestedToday(member.id), ...own.filter(task => task.type === 'short')];
  const unique = choices.filter((task, index) => choices.findIndex(item => item.id === task.id) === index).slice(0, count);
  petHomeSelections.set(key, unique.map(task => task.id));
  return unique;
}

function petHomeLandscape() {
  return `<svg class="pet-landscape" viewBox="0 0 800 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="petSky" x2="0" y2="1"><stop stop-color="#ccecef"/><stop offset="1" stop-color="#f1f9dd"/></linearGradient><linearGradient id="petGrass" x2="0" y2="1"><stop stop-color="#c5de8b"/><stop offset="1" stop-color="#83b988"/></linearGradient><pattern id="petLawn" width="70" height="55" patternUnits="userSpaceOnUse"><path d="m15 34 2-5 2 5m37 11 3-7 2 7" fill="none" stroke="#74a777" stroke-width="2" opacity=".45"/></pattern></defs>
    <rect width="800" height="520" fill="url(#petSky)"/>
    <g class="pet-cloud pet-cloud-one" fill="#fff" opacity=".82"><path d="M60 91c-15-17 8-35 24-25 3-27 48-29 53-2 24-9 35 25 14 30H68Z"/></g>
    <g class="pet-cloud pet-cloud-two" fill="#fff" opacity=".78"><path d="M575 117c-12-17 11-31 25-20 7-29 48-29 54-2 25-10 40 22 16 28h-88Z"/></g>
    <circle cx="685" cy="65" r="29" fill="#ffe8a0"/><g stroke="#e8c46a" stroke-width="3" stroke-linecap="round"><path d="M685 22v-8m0 94v-8m-43-35h-8m94 0h8m-81-29-5-5m65 65 5 5m-65-5-5 5m65-65 5-5"/></g>
    <path d="M-50 306Q145 154 350 304T850 272V520H-50Z" fill="#c9dec1"/>
    <path d="M-40 333Q152 232 356 344T835 319V520H-40Z" fill="#afd2a8"/>
    <path d="M-30 394Q177 327 403 376T830 354V520H-30Z" fill="url(#petGrass)"/>
    <path d="M0 446Q250 402 800 457V520H0Z" fill="#a6cb86"/>
    <rect y="378" width="800" height="142" fill="url(#petLawn)"/>
    <path d="M177 520q-17-54 20-100 18-20 49-21-26 13-27 34-3 42 62 87" fill="#f5e4b4" opacity=".72"/>
    <g class="pet-cottage"><path d="M55 317 129 254l76 64v100H55Z" fill="#fff3d5"/><path d="m38 320 91-80 93 80-13 15-80-65-78 65Z" fill="#db8d66"/><path d="m47 320 82-70 83 70" fill="none" stroke="#f4bc8b" stroke-width="6"/>
    <path d="M106 416v-49q23-35 45 0v49" fill="#9ac5b5" stroke="#70a392" stroke-width="4"/><circle cx="140" cy="389" r="3" fill="#fff3c1"/><rect x="67" y="341" width="27" height="29" rx="6" fill="#97ccd2" stroke="#e6bd8c" stroke-width="5"/><path d="M80 341v29m-13-15h27" stroke="#fff6dd" stroke-width="3"/><rect x="164" y="341" width="26" height="29" rx="6" fill="#97ccd2" stroke="#e6bd8c" stroke-width="5"/><path d="M177 341v29m-13-15h27" stroke="#fff6dd" stroke-width="3"/>
    <rect x="99" y="303" width="60" height="21" rx="7" fill="#f7d78e"/><path d="m120 314 8-7 8 7-8 6Z" fill="#b88057"/></g>
    <g class="pet-garden-tree"><path d="M708 241q-12 88-4 175h20q-7-70 3-176" fill="#c09c70"/><path d="m714 332-31-29m33 5 34-35" stroke="#c09c70" stroke-width="12" stroke-linecap="round"/><g fill="#84b487"><ellipse cx="702" cy="233" rx="62" ry="75"/><ellipse cx="750" cy="270" rx="62" ry="61"/><ellipse cx="669" cy="273" rx="54" ry="57"/></g><g fill="#a5cb8b"><ellipse cx="697" cy="216" rx="47" ry="53"/><ellipse cx="751" cy="254" rx="39" ry="43"/><ellipse cx="662" cy="263" rx="32" ry="35"/></g><g fill="#f4bd7e"><circle cx="681" cy="240" r="8"/><circle cx="740" cy="279" r="7"/><circle cx="721" cy="208" r="7"/></g></g>
    <g fill="#fff1c5" stroke="#87ad69" stroke-width="2"><path d="M37 451v17m20-15v19m552-29v21m34-20v25"/></g>
    <g fill="#fff1c5"><circle cx="37" cy="449" r="8"/><circle cx="57" cy="450" r="6"/><circle cx="609" cy="441" r="9"/><circle cx="643" cy="444" r="7"/></g><g fill="#e9b957"><circle cx="37" cy="449" r="3"/><circle cx="57" cy="450" r="2"/><circle cx="609" cy="441" r="3"/><circle cx="643" cy="444" r="3"/></g>
    <g class="pet-butterfly" fill="#e7aa91"><path d="M280 203q-18-26-25-8-3 16 25 13-17 18-5 20 15-1 10-20 20 10 24-3 2-17-24-1 7-24-7-23-13 3 2 22Z"/></g>
  </svg>`;
}

function petHomeTaskCard(task, index) {
  const done = isTaskDone(task);
  const advanced = task.type === 'long' && task.lastProgressDate === TODAY;
  const available = Math.min(task.points, childRemaining(task.memberId, task.type === 'long' ? 'stage' : 'daily'));
  const plan = typeof taskPlanByKey === 'function' ? taskPlanByKey(task.guidePlanKey) : null;
  return `<article class="pet-task-card ${done || advanced ? 'is-done' : ''}" style="--task-order:${index}">
    <span class="pet-task-picture" aria-hidden="true">${escapeHTML(task.icon || '🌱')}</span>
    <div class="pet-task-copy"><h3>${escapeHTML(task.title)}</h3><p>${escapeHTML(task.desc || '做一件自己约好的小事。')}</p><span>${task.type === 'long' ? `慢慢做 · 已完成 ${Number(task.progress) || 0}%` : plan?.duration ? escapeHTML(plan.duration) : '按自己的节奏'}${!done && !advanced ? ` <b>${available ? `${task.type === 'long' ? '完成计划最多 ' : ''}+${available} 成长币` : '仍可记录努力'}</b>` : ''}</span></div>
    <button type="button" class="pet-checkin-button" data-action="pet-home-checkin" data-id="${escapeHTML(task.id)}" ${done || advanced ? 'disabled' : ''}>${done ? '✓ 完成啦' : advanced ? '✓ 今天已推进' : task.type === 'long' ? '前进一步' : '完成啦'}${!done && !advanced ? '<span aria-hidden="true">↗</span>' : ''}</button>
  </article>`;
}

function renderPetHome(allTasks = false) {
  const member = currentMember(), pet = getPetType(member.petType), stage = getPetStage(member);
  const next = STAGES[stage.index + 1];
  const progress = next ? Math.max(0, Math.min(100, (member.growth - STAGES[stage.index].min) / (next.min - STAGES[stage.index].min) * 100)) : 100;
  const done = state.tasks.filter(task => task.memberId === member.id && task.type === 'short' && isTaskDone(task)).length;
  const tasks = petHomeTasks(member, allTasks);
  const moment = petHomeMoment?.memberId === member.id && petHomeMoment.petType === pet.id && petHomeMoment.until > Date.now() ? petHomeMoment : null;
  const sentence = moment?.text || (!member.alive ? '我在休息，完成小任务可以帮我积攒能量。' : done ? '今天的小努力，我都收到啦！' : '今天也想和你一起长大！');
  const children = [...state.members.filter(m => isChild(m.id)), ...state.members.filter(m => !isChild(m.id))];
  return `<div class="pet-home ${allTasks ? 'pet-home-all' : ''}" data-member="${member.id}" data-paused="${petHomePaused}" data-motion="${moment?.kind || 'idle'}">
    <section class="pet-welcome"><div><span class="pet-eyebrow">MY LITTLE FRIEND · 我的成长伙伴</span><h2>${escapeHTML(member.name)}，${allTasks ? '今天想做什么？' : '你的小伙伴在等你'}</h2><p>${member.id === 'sister' ? '和家人一起，完成一件小事就很棒。' : '选一件喜欢的事，带小伙伴长大一点点。'}</p></div><div class="pet-members" role="group" aria-label="选择现在玩的小朋友">${children.map(m => `<button type="button" data-action="pet-home-member" data-id="${m.id}" aria-pressed="${m.id === member.id}" class="${m.id === member.id ? 'selected' : ''}"><span aria-hidden="true">${escapeHTML(m.symbol || m.name.slice(0,1))}</span>${escapeHTML(m.name)}</button>`).join('')}</div></section>
    <div class="pet-home-grid"><section class="pet-companion-panel" aria-label="我的宠物与成长">
      <div class="pet-courtyard ${member.alive ? '' : 'pet-is-resting'}" data-pet="${pet.id}">${petHomeLandscape()}
        <div class="pet-scene-label"><span class="pet-level-tag">Lv.${stage.index + 1}</span><div><strong>${escapeHTML(stage.name)}</strong><span>${member.alive ? '住在我的小院里' : '正在休息'}</span></div></div>
        <button type="button" class="pet-motion-toggle" data-action="pet-home-pause" aria-pressed="${petHomePaused}" aria-label="${petHomePaused ? '开启动画' : '暂停动画'}">${petHomePaused ? '▷ 动画已暂停' : 'Ⅱ 暂停动画'}</button>
        <div class="pet-speech" id="petHomeSpeech">${escapeHTML(sentence)}</div>
        <div class="pet-sparkles" aria-hidden="true"><i>✦</i><i>✦</i><i>✧</i><i>✦</i><i>♡</i><i>✦</i></div>
        <button type="button" class="pet-avatar" data-action="pet-home-touch" aria-label="摸摸${pet.name}">${petSVG(member, true)}</button>
        <span class="pet-ground-caption">${moment?.kind === 'evolve' ? '✦ 新形态解锁！' : '点点我，看看我的小动作'}</span>
      </div>
      <div class="pet-playbar"><span><i class="pet-status-dot"></i>${member.alive ? '今天也元气满满' : '安心休息中'}</span><div><button type="button" data-action="pet-home-touch">♡ 摸摸它</button><button type="button" data-action="pet-home-play">✧ 玩一下</button><button type="button" data-action="pet-home-choose">换伙伴 ↗</button></div></div>
      <div class="pet-growth-card"><div class="pet-growth-copy"><span class="pet-eyebrow">10 级成长 · 每一站都有新模样</span><h3>${member.alive ? next ? `下一站：${pet.stages[stage.index + 1]}` : '皇冠伙伴，和你继续长大' : '一起积攒唤醒能量'}</h3><div class="pet-growth-track" role="progressbar" aria-label="${member.alive ? '当前阶段成长进度' : '唤醒进度'}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(member.alive ? progress : Math.min(100,member.reviveProgress / 40 * 100))}"><i style="width:${member.alive ? progress : Math.min(100,member.reviveProgress / 40 * 100)}%"></i></div><p>${member.alive ? next ? `${member.growth} 成长值 · 再 ${next.min - member.growth} 点，就有新变化` : '十种形态都已解锁，每一次努力仍值得记录。' : `${member.reviveProgress} / 40 唤醒能量 · 做完真实任务慢慢积攒`}</p></div><button type="button" class="pet-next-look" data-action="pet-home-growth" aria-expanded="${petHomeGrowthOpen}">${petSVG({...member, alive:true, growth:next?.min ?? member.growth}, true)}<span>看看长大的样子 ↗</span></button></div>
      ${petHomeGrowthOpen ? `<section class="pet-evolution" aria-label="十个成长阶段">${STAGES.map((item,i)=>`<article class="${i <= stage.index ? 'is-unlocked' : ''} ${i === stage.index ? 'is-current' : ''}"><button type="button" data-action="pet-home-stage" data-id="${i}" aria-label="放大查看第 ${i+1} 级 ${pet.stages[i]}">${petSVG({...member,growth:item.min,alive:true},true)}<strong>Lv.${i+1} ${pet.stages[i]}</strong><span>${i === stage.index ? '我在这里' : i < stage.index ? '已解锁' : `${item.min} 成长值`}</span></button></article>`).join('')}<p class="pet-evolution-hint">点一个小伙伴，放大看看它的新模样。</p></section>` : ''}
    </section>
    <section class="pet-tasks-panel" aria-label="${escapeHTML(member.name)}的今日任务"><div class="pet-tasks-heading"><div><span class="pet-eyebrow">TODAY'S LITTLE WINS</span><h2>${allTasks ? '我的任务' : '今天的小任务'}</h2></div><span class="pet-done-count">${done}<small>件已完成</small></span></div><p class="pet-tasks-hint">${done ? '做到了就留个脚印，也可以好好休息。' : '做完现实中的小事，再回来点「完成啦」。'}</p>
      ${allTasks ? `<div class="pet-task-filters" role="group" aria-label="任务显示范围">${[['all','全部'],['todo','还没完成'],['done','已经完成']].map(([id,label])=>`<button type="button" data-action="pet-home-filter" data-id="${id}" aria-pressed="${petHomeTaskFilter===id}">${label}</button>`).join('')}</div>` : ''}
      <div class="pet-task-stack">${tasks.length ? tasks.map(petHomeTaskCard).join('') : `<div class="pet-empty"><span>☀</span><h3>${allTasks && petHomeTaskFilter === 'done' ? '还没有打卡的小脚印' : '这一页没有待做的小事'}</h3><p>可以看看其他任务，也可以和小伙伴玩一会儿。</p></div>`}</div>
      <div class="pet-task-bottom">${allTasks ? '<button type="button" data-action="pet-home-back">← 回到宠物小院</button>' : `${selectedToday(member.id).length ? '<span class="pet-selected-note">今天约好的小任务</span>' : '<button type="button" data-action="pet-home-shuffle">换几件试试 ↻</button>'}<button type="button" data-action="pet-home-all">查看全部任务 →</button>`}</div>
      <div class="pet-kind-note"><span aria-hidden="true">✿</span><p>不用和别人比。<br><strong>你认真尝试的样子，就很棒。</strong></p></div>
    </section></div>
  </div>`;
}

function clearPetHomeMoment() {
  if (petHomeTimer !== null) clearTimeout(petHomeTimer);
  petHomeTimer = null;
  petHomeMoment = null;
  petHomeSerial++;
  const live = document.getElementById('petHomeLive');
  if (live) live.textContent = '';
}

function initPetHome() {
  const root = document.querySelector('.pet-home');
  // Use real DOM presence: tests and legacy pages may expose no child scene.
  if (!['overview','tasks'].includes(state.activePage) || (petHomeMoment && (petHomeMoment.memberId !== currentMember().id || petHomeMoment.petType !== getPetType(currentMember().petType).id))) clearPetHomeMoment();
  if (!root || !petHomeMoment) return;
  const live = document.getElementById('petHomeLive');
  if (live && live.dataset.moment !== String(petHomeMoment.serial)) {
    live.dataset.moment = String(petHomeMoment.serial);
    live.textContent = petHomeMoment.text;
  }
}

function setPetHomeMoment(kind, text, duration = 3600) {
  clearPetHomeMoment();
  const serial = petHomeSerial;
  petHomeMoment = { memberId:currentMember().id, petType:getPetType(currentMember().petType).id, kind, text, serial, until:Date.now()+duration };
  render();
  petHomeTimer = setTimeout(() => {
    if (!petHomeMoment || petHomeMoment.serial !== serial) return;
    const root = document.querySelector('.pet-home');
    clearPetHomeMoment();
    if (root?.dataset) root.dataset.motion = 'idle';
    const speech = document.getElementById('petHomeSpeech');
    const member = currentMember();
    const completed = state.tasks.some(task => task.memberId === member.id && task.type === 'short' && isTaskDone(task));
    if (speech) speech.textContent = !member.alive ? '我在休息，完成小任务可以帮我积攒能量。' : completed ? '今天的小努力，我都收到啦！' : '今天也想和你一起长大！';
    const caption = document.querySelector('.pet-ground-caption');
    if (caption) caption.textContent = '点点我，看看我的小动作';
  }, duration);
  // Node VM tests should not stay alive for decorative feedback.
  if (typeof petHomeTimer?.unref === 'function') petHomeTimer.unref();
}

function showPetHomeCelebration(memberId, points, options = {}) {
  if (currentMember().id !== memberId || !['overview','tasks'].includes(state.activePage)) return;
  const member = currentMember(), pet = getPetType(member.petType);
  const text = options.revived ? `${pet.name}醒来啦！谢谢你一直陪着它。` : options.evolved ? `哇！${getPetStage(member).name}解锁啦！你的努力变成了新模样。` : options.recordedOnly ? '今天的努力记下啦！奖励额度已满，这次不增加成长值。' : options.progress ? `计划又前进了一步，已经完成 ${options.progress}%！` : !member.alive ? `收到 ${points} 点唤醒能量，我正在慢慢恢复。` : options.growthEarned > 0 ? `你做到了！收到 ${options.growthEarned} 点成长，开心地转个圈！` : '这件小事已经记下啦，给认真尝试的你一颗心！';
  setPetHomeMoment(options.evolved || options.revived ? 'evolve' : 'celebrate', text, options.evolved ? 5400 : 4200);
  if (state.sound && typeof playChime === 'function' && window.AudioContext) playChime();
}

function openPetHomeCheckin(id) {
  const task = state.tasks.find(item => item.id === id && item.memberId === currentMember().id);
  if (!task || isTaskDone(task) || (task.type === 'long' && task.lastProgressDate === TODAY)) return false;
  modalContent.innerHTML = `<div class="pet-checkin-dialog"><span class="pet-confirm-picture" aria-hidden="true">${escapeHTML(task.icon || '🌱')}</span><span class="pet-eyebrow">${escapeHTML(currentMember().name)}的小脚印</span><h2 id="modalTitle">${escapeHTML(task.title)}</h2><p>${escapeHTML(task.desc || '完成了和家人约好的小事，就记下来吧。')}</p><div class="pet-confirm-tools"><button type="button" data-modal-action="pet-home-read" data-id="${escapeHTML(task.id)}">♫ 读给我听</button><button type="button" data-modal-action="pet-home-detail" data-id="${escapeHTML(task.id)}">看看玩法</button></div><form id="petHomeCheckinForm"><input type="hidden" name="taskId" value="${escapeHTML(task.id)}"><input type="hidden" name="memberId" value="${task.memberId}"><label class="pet-honest"><input type="checkbox" name="honest" value="yes" required>${task.memberId === 'sister' ? '和家人一起，我真的试过啦！' : '我真的做过这件事啦！'}</label><button type="submit" class="pet-confirm-submit">${task.type === 'long' ? '记下这一步' : '打卡，送给小伙伴'} <span aria-hidden="true">✦</span></button><p class="pet-confirm-note">${task.type === 'long' ? '每天记一次进度，慢慢完成小计划。' : '每天只记一次，不用重复点击。'}</p></form></div>`;
  showDialog();
  return true;
}

function submitPetHomeCheckin(data) {
  if (data.memberId !== currentMember().id || data.honest !== 'yes') return false;
  const task = state.tasks.find(item => item.id === data.taskId && item.memberId === currentMember().id);
  if (!task || isTaskDone(task) || (task.type === 'long' && task.lastProgressDate === TODAY)) return false;
  const result = completeTask(task.id, {inlinePetFeedback:true});
  if (result) { closeModal(); document.querySelector('.pet-avatar')?.focus?.({preventScroll:true}); }
  return result === true;
}

function openPetStagePreview(value) {
  if (value === '' || value === null || value === undefined) return false;
  const index = Number(value);
  if (!Number.isInteger(index) || index < 0 || index >= STAGES.length) return false;
  const member = currentMember(), pet = getPetType(member.petType), current = getPetStage(member);
  const preview = {...member, growth:STAGES[index].min, alive:true};
  const description = getPetStage(preview).note;
  modalContent.innerHTML = `<div class="pet-stage-dialog"><span class="pet-eyebrow">${escapeHTML(member.name)}的 10 级成长图鉴</span><h2 id="modalTitle">Lv.${index+1} ${escapeHTML(pet.stages[index])}</h2><p class="pet-stage-description">${escapeHTML(description)}</p><div class="pet-stage-comparison"><div class="pet-stage-present"><span>现在的伙伴 · Lv.${current.index+1}</span>${petSVG(member,true)}<small>${member.alive ? escapeHTML(current.name) : '正在安心休息'}</small></div><span class="pet-stage-arrow" aria-hidden="true">→</span><div class="pet-stage-future"><span>${index === current.index ? '我现在的成长形态' : index < current.index ? '已经走过的成长阶段' : '长大后的样子'}</span>${petSVG(preview,true)}<strong>${STAGES[index].min} 成长值</strong></div></div><p class="pet-stage-distance">${index > current.index ? `再积攒 ${STAGES[index].min-member.growth} 点成长，就能遇见这个模样。` : '这个成长阶段已经解锁啦！'}${!member.alive ? ' 图鉴展示成长外观，伙伴还在休息。' : ''}</p><div class="pet-stage-picks" role="group" aria-label="选择要查看的等级">${STAGES.map((item,i)=>`<button type="button" data-modal-action="pet-home-stage" data-id="${i}" aria-pressed="${index===i}" aria-label="查看第 ${i+1} 级">${i+1}</button>`).join('')}</div><button type="button" class="pet-confirm-submit" data-modal-action="cancel">收好图鉴</button></div>`;
  showDialog();
  return true;
}

function handlePetHomeAction(action, id) {
  if (!action?.startsWith('pet-home-')) return false;
  if (action === 'pet-home-member') {
    if (selectCurrentMember(id)) { clearPetHomeMoment(); petHomeGrowthOpen=false; render(); }
  } else if (action === 'pet-home-touch' || action === 'pet-home-play') {
    if (!currentMember().alive) setPetHomeMoment('rest', '轻轻摸摸，我会安心休息。谢谢你陪着我。');
    else setPetHomeMoment(action === 'pet-home-play' ? 'play' : 'love', action === 'pet-home-play' ? '看我的开心小跳步！和你玩真有趣。' : '嘿嘿，好舒服！送你一颗小爱心。');
  } else if (action === 'pet-home-pause') { petHomePaused = !petHomePaused; render(); document.querySelector('.pet-motion-toggle')?.focus?.({preventScroll:true}); }
  else if (action === 'pet-home-choose') openPetChooser(currentMember().id);
  else if (action === 'pet-home-checkin') openPetHomeCheckin(id);
  else if (action === 'pet-home-growth') { petHomeGrowthOpen=!petHomeGrowthOpen;render();document.querySelector('.pet-next-look')?.focus?.({preventScroll:true}); }
  else if (action === 'pet-home-stage') openPetStagePreview(id);
  else if (action === 'pet-home-all') switchPage('tasks');
  else if (action === 'pet-home-back') switchPage('overview');
  else if (action === 'pet-home-filter' && ['all','todo','done'].includes(id)) { petHomeTaskFilter=id;render(); }
  else if (action === 'pet-home-shuffle') { todaySuggestionOffset++;petHomeSelections.delete(`${TODAY}:${currentMember().id}`);render(); }
  return true;
}
