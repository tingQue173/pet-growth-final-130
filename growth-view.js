// Transient browsing preferences never change the active creator.
const growthView={memberId:null,category:'all',limit:20};
let growthRevisionPending=null;
const growthCategories={all:'全部回忆',real:'现实记录',creation:'创作作品',memorial:'纪念发现'};
function growthMemberId(){return getMember(growthView.memberId)?.id||currentMember().id;}
function growthDate(value){const date=memoryWorkDate(value);return date?`<time datetime="${escapeHTML(value)}">${escapeHTML(date)}</time>`:'<span>日期未记录</span>';}
function growthControls(){return `<div class="growth-filters" aria-label="浏览谁的回忆">${state.members.map(member=>`<button type="button" data-action="growth-member" data-id="${member.id}" aria-pressed="${growthMemberId()===member.id}">${escapeHTML(member.name)}</button>`).join('')}</div>`;}
function renderGrowthTree(memberId=growthMemberId()) {
  const entries=buildMemories(growthSource(),memberId).slice(0,12);
  return `<section class="growth-tree-section"><h2>${escapeHTML(getMember(memberId)?.name||'家人')}的回忆树</h2><p>叶子来自已保存的现实记录与作品，点开看看当时的故事。</p><div class="growth-tree"><svg viewBox="0 0 720 480" aria-hidden="true" focusable="false"><ellipse cx="360" cy="235" rx="325" ry="205" fill="#e2eddb"/><path d="M320 465h80l-22-215 112-116-22-16-100 85-64-93-25 13 63 115z" fill="#b99a79"/><ellipse cx="360" cy="462" rx="150" ry="12" fill="#d7e5cc"/></svg><div class="memory-leaves">${entries.map(entry=>`<button type="button" class="memory-leaf" data-action="growth-memory" data-id="${escapeHTML(entry.key)}" aria-label="${escapeHTML(entry.title)} · ${growthCategories[entry.category]}"><span>${escapeHTML(entry.title)}</span><small>${growthCategories[entry.category]}</small></button>`).join('')}</div></div>${entries.length?'':'<p class="growth-empty">回忆树还在等第一片叶子。收藏一份作品，或完成一件生活里的小事，再回来看看。</p>'}${worldButton('growth-timeline',memberId,'翻开完整回忆时间线')}${worldButton('member-detail',memberId,'查看原有积分与伙伴详情')}</section>`;
}
function renderMemoryTimeline(){
  const memberId=growthMemberId(),entries=buildMemories(growthSource(),memberId).filter(entry=>growthView.category==='all'||entry.category===growthView.category),visible=entries.slice(0,growthView.limit);
  let lastMonth='',groups='';
  for(const entry of visible){const month=entry.dateKey?.slice(0,7)||'日期未记录';if(month!==lastMonth){if(lastMonth)groups+='</ul></section>';groups+=`<section class="memory-month"><h3>${escapeHTML(month)}</h3><ul>`;lastMonth=month;}groups+=`<li><button type="button" data-action="growth-memory" data-id="${escapeHTML(entry.key)}"><strong>${escapeHTML(entry.title)}</strong><span>${growthCategories[entry.category]} · ${escapeHTML(getMember(entry.memberId)?.name||'家人')}</span>${growthDate(entry.dateKey)}</button></li>`;}
  if(lastMonth)groups+='</ul></section>';
  return `<div class="memory-page">${worldButton('world-page','history','← 成长手账')}${growthControls()}${renderGrowthTree(memberId)}<section id="memoryTimeline"><h2>回忆时间线</h2><div class="growth-filters" aria-label="回忆类别">${Object.entries(growthCategories).map(([id,label])=>`<button type="button" data-action="growth-category" data-id="${id}" aria-pressed="${growthView.category===id}">${label}</button>`).join('')}</div><p role="status">${escapeHTML(getMember(memberId)?.name||'家人')} · ${growthCategories[growthView.category]} · 共 ${entries.length} 条回忆</p>${groups||'<p class="growth-empty">这里还没有回忆，可以换个类别看看。</p>'}${entries.length>visible.length?worldButton('growth-more','','再看 20 条回忆'):''}</section></div>`;
}
function openMemory(key){
  const entry=state.members.flatMap(member=>buildMemories(growthSource(),member.id)).find(item=>item.key===key);
  if(!entry){growthNotice('这条回忆的来源已不存在。');return;}
  if(entry.sourceType==='work'&&entry.sourceId&&!entry.conflict){worldView.frame=0;openWorldWork(entry.sourceId);return;}
  modalContent.innerHTML=`<article class="memory-detail"><h2 id="modalTitle">${escapeHTML(entry.title)}</h2><p>${escapeHTML(getMember(entry.memberId)?.name||'家人')} · ${growthCategories[entry.category]} · ${growthDate(entry.dateKey)}</p><p>${escapeHTML(entry.note||'这条历史记录没有保存详细文字。')}</p>${entry.conflict?'<p>来源存在冲突，保留当时的记录文字，暂时无法打开关联作品。</p>':!entry.sourceId?'<p>来源编号未记录，仍可阅读保留下来的文字。</p>':entry.workId?worldButton('world-work',entry.workId,'打开这条记录的纪念作品'):''}${worldButton('growth-close','','收好回忆')}</article>`;showDialog();
}
function growthNotice(message){modalContent.innerHTML=`<h2 id="modalTitle">回忆来源</h2><p>${escapeHTML(message)}</p>${worldButton('growth-close','','收好')}`;showDialog();}
function openRevisionCompare(id){
  const pair=revisionPair(growthSource().works,id),reasons={root:'这是最初的作品，还没有前一个版本。','source-missing':'原作已不存在，仍可阅读这个版本。','source-conflict':'原作来源不唯一，暂时无法对照。','invalid-source':'版本来源无法确认，仍可阅读这个版本。',missing:'这份作品已不存在。',conflict:'这份作品的来源不唯一。'};
  modalContent.innerHTML=`<div class="revision-compare"><h2 id="modalTitle">看看这次的变化</h2>${pair.previous?`<section><h3>前一个版本：${escapeHTML(pair.previous.title)}</h3>${growthDate(pair.previous.time)}${renderCreationDetail(pair.previous)}</section>`:`<p class="revision-source-note">${reasons[pair.status]||'无法读取前一个版本。'}</p>`}${pair.current?`<section><h3>这个版本：${escapeHTML(pair.current.title)}</h3>${growthDate(pair.current.time)}${renderCreationDetail(pair.current)}</section>`:''}<div class="modal-actions revision-actions">${pair.current?worldButton('world-work',id,'返回作品'):''}${worldButton('growth-close','','收好对照')}</div></div>`;showDialog();
}
function startGrowthRevision(id,replace=false){
  if (typeof confirmBattleExit === 'function' && !confirmBattleExit()) return;
  const source=findUniqueWork(growthSource().works,id);
  if(source.status!=='ok'){growthNotice('原作不存在或来源不唯一。');return;}
  const live=findUniqueWork(state.works,id);
  if(live.status!=='ok'||memoryCanonical(live.work)!==memoryCanonical(source.work)){growthNotice('原作尚未保存或已经变化，请保存后重新打开。');return;}
  if(flushStudioDraft()===false){showToast('当前草稿尚未保存','error');return;}
  const result=beginSceneRevision(currentMember().id,id,{replace});
  if(result.needsConfirm){
    growthRevisionPending={id,memberId:currentMember().id,fromDialog:!modalBackdrop.hidden};
    modalContent.innerHTML=`<h2 id="modalTitle">保留草稿，还是开始改版？</h2><p>这里已经有一份草稿。确认替换后，会载入「${escapeHTML(source.work.title)}」作为新版本的起点。</p><div class="modal-actions">${worldButton('growth-revise-cancel','','取消，保留草稿')}${worldButton('growth-revise-confirm',id,'确认替换草稿并改版')}</div>`;showDialog();modalContent.querySelector('[data-action="growth-revise-cancel"]')?.focus();return;
  }
  if(!result.ok){showToast(result.reason,'error');return;}
  growthRevisionPending=null;
  const key=`${currentMember().id}:${result.realm}`;
  sceneExitBuild(key);sceneResult.delete(key);sceneResultReplaceConfirm.delete(key);sceneSteps.set(key,0);
  worldView.realm=result.realm;
  closeModal();
  // beginSceneRevision has already flushed every scene draft and committed the
  // replacement. No old DOM form may be captured again before the new render.
  navigateAfterDraftFlush('scene');
}
function handleGrowthAction(action,id,button){
  if(action==='growth-memory')openMemory(id);
  else if(action==='growth-close')closeModal();
  else if(action==='growth-compare')openRevisionCompare(id);
  else if(action==='growth-revise')startGrowthRevision(id);
  else if(action==='growth-revise-confirm'){if(growthRevisionPending?.id===id&&growthRevisionPending.memberId===currentMember().id)startGrowthRevision(id,true);}
  else if(action==='growth-revise-cancel'){const pending=growthRevisionPending;growthRevisionPending=null;if(pending?.fromDialog){openWorldWork(pending.id);modalContent.querySelector('[data-action="growth-revise"]')?.focus();}else closeModal();}
  else if(action==='growth-timeline'){if(getMember(id))growthView.memberId=id;growthView.limit=20;if(state.activePage==='memories')document.getElementById('memoryTimeline')?.scrollIntoView?.({block:'start'});else switchPage('memories');}
  else if(action==='growth-member'){if(!getMember(id))return true;growthView.memberId=id;growthView.limit=20;render();}
  else if(action==='growth-category'){if(!Object.hasOwn(growthCategories,id))return true;growthView.category=id;growthView.limit=20;render();}
  else if(action==='growth-more'){growthView.limit+=20;render();}
  else return false;
  if(['growth-member','growth-category','growth-more'].includes(action))restoreWorldControl(action,id);
  return true;
}
