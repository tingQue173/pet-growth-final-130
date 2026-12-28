// Presentation only: model supplies every combat value; store owns fights and saving.
const battleView={preview:null,feedback:null,announcement:'',focus:null};
const battleActionNames={attack:'攻击',defend:'防御',skill:'技能'};
const battleIntentNames={normal:'普通攻击',heavy:'蓄力重击',rest:'休息'};

function battleButton(action,id,label,{session=null,disabled=false,primary=false}={}) {
  return `<button type="button" class="${primary?'primary-button':'secondary-button'}" data-action="battle-${action}" data-id="${escapeHTML(id||'')}"${session?` data-session="${escapeHTML(session.id)}" data-round="${session.round}"`:''}${disabled?' disabled':''}>${label}</button>`;
}
function battleMonsterSVG(stageId) {
  // Six original paper shapes. No external assets, embedded script, or generated IDs.
  const paper={
    forest:'<path fill="#b9d6ac" d="m36 57 15-29 29 8 25-9 25 28-9 30-18 20-42-5-27-20Z"/><path d="m51 28 10 31-27 21m27-21 21-23 10 37 38-18m-38 18 11 32m-42-46 12 43"/>',
    workshop:'<path fill="#eac881" d="M43 43h80v60H43Z"/><path fill="#c9986d" d="m43 43 18-14h79l-17 14Zm80 0 17-14v58l-17 16Z"/><path d="M43 55h80M61 29v14m14-22v-9m-9 5h18m-46 51H24v20h14m102-20h13v20h-13"/>',
    hill:'<path fill="#b7c5cf" d="m38 86 9-42 28-17 38 9 25 36-12 34-54 8Z"/><path d="m47 44 34 13 32-21m-32 21-9 57m9-57 57 15"/>',
    bay:'<path fill="#a4d5e3" d="M45 78V58c0-45 75-45 75 0v20l15 20q3 18-13 10l-15-13-6 16q-8 12-14-2l-6-14-13 16q-11 11-15-4l-1-14-13 11q-17 9-10-7Z"/><circle fill="#d9f0f5" cx="136" cy="31" r="11"/><circle fill="#d9f0f5" cx="24" cy="48" r="7"/>',
    garden:'<path fill="#a9c49e" d="m33 67 8-12-6-17 21 3 9-20 17 13 20-12 7 19 23-1-6 20 15 15-19 11-1 22-22-5-16 15-14-16-23 3 1-22Z"/><path d="m57 47 9 10m38-15-6 13m24 18-12 2M60 92l9-9"/>',
    town:'<path fill="#e4aa89" d="M40 51h85v53H40Z"/><path fill="#e6c778" d="M58 29h48v22H58Z"/><path fill="#a6c1b4" d="M25 62h15v30H25Zm100 0h17v30h-17Z"/><path fill="#aabed1" d="M49 104h23v14H49Zm45 0h23v14H94Z"/><path d="M40 80h85M82 51v29M58 39h48"/>'
  };
  return `<svg class="battle-monster" data-monster="${escapeHTML(stageId)}" viewBox="0 0 168 132" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><ellipse cx="83" cy="120" rx="55" ry="6" fill="#344b3d" opacity=".1"/><g stroke="#53614d" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${paper[stageId]||paper.forest}<g fill="#344b3d" stroke="none"><circle cx="68" cy="69" r="3"/><circle cx="98" cy="69" r="3"/></g><path d="M77 81q6 6 12 0" fill="none"/></g></svg>`;
}
function battleSkillEffect(petType) {
  const shapes={
    turtle:'<path d="m24 18 4 9 10 1-8 7 2 10-8-5-9 5 2-10-8-7 11-1Zm48 22 3 7 8 1-6 5 1 8-6-4-7 4 2-8-6-5 8-1Z"/>',
    elephant:'<path d="M13 49c68 10 78-40 26-35-34 4-17 24 11 16 24-8 33 13 9 24" fill="none" stroke="currentColor" stroke-width="6"/>',
    lion:'<path d="M20 22q28 14 0 35m18-43q39 22 0 51m20-60q51 29 0 69" fill="none" stroke="currentColor" stroke-width="5"/>',
    tiger:'<path d="m12 20 58 8-31 9Zm8 26 68 4-44 10Zm19 21 54-2-27 12Z"/>',
    seal:'<path d="M10 56 25 39 23 20 44 41 55 13 64 42 87 28 77 56Z"/><circle cx="12" cy="30" r="4"/><circle cx="87" cy="13" r="5"/>'
  };
  return `<svg class="battle-skill-effect" data-skill-effect="${petType}" viewBox="0 0 100 85" aria-hidden="true">${shapes[petType]||''}</svg>`;
}
function battleOpeningGrowth(session) {
  const appearance = typeof getBattleAppearance === 'function' ? getBattleAppearance(session) : null;
  // Standalone model sessions have no UI snapshot; their level is a legacy power band.
  return appearance ? appearance.growth : [0,100,250,500,900][session.level-1] ?? 0;
}
function battleMemberArt(member,session=null) {
  const opening = session && typeof getBattleAppearance === 'function' ? getBattleAppearance(session) : null;
  const fixed=session?{...member,petType:session.petType,growth:battleOpeningGrowth(session),alive:opening?.alive ?? member?.alive}:member;
  return petSVG(fixed,true);
}
function battleProgressFor(memberId) {return state.battleProgress?.[memberId]?.clears||[];}
function renderBattleHomeCard() {
  const member=currentMember(),clears=battleProgressFor(member.id),next=BattleModel.STAGES[clears.length];
  return `<section class="battle-home-card" aria-label="打怪闯关"><div class="battle-team" aria-label="五位动物伙伴">${BattleModel.PETS.map(pet=>`<span>${petSVG({...member,petType:pet.id},true)}</span>`).join('')}</div><div><span class="section-label">动物升级打怪</span><h2>打怪闯关，一起出发</h2><p>${escapeHTML(member.name)}已通关 ${clears.length} / ${BattleModel.STAGES.length} · ${next?`下一关：${next.name}`:'六境小勇士'}</p><p>${member.alive?'观察预告，选择攻击、防御或技能。':'伙伴休眠中，先去成长详情看看怎样补能。'}</p></div><div class="battle-home-actions">${battleButton('open','','打怪闯关 →',{primary:true})}${battleButton('pet','','更换动物伙伴')}</div></section>`;
}
function battleHelp(stageId) {
  return `<details class="battle-help"${['forest','workshop'].includes(stageId)?' open':''}><summary>玩法小提示（可以收起）</summary><p>${stageId==='workshop'?'看到重击，可以试试防御。':''}你先行动；打败怪物后，它就不会反击。技能用过后，接下来两个玩家回合需要等待。防御只在当前回合减伤。</p><p>伙伴共有 10 个成长等级，每级都有新变化。成长值达到 100、250、500、900 时，下一局的体力与攻击会增强；开局后本局外观与能力固定。</p><p>本局体力归零或达到 30 回合就先休息。闯关不扣成长币、成长值或成长活力，也不替代现实任务。</p></details>`;
}
function renderBattleMap() {
  const member=currentMember(),pet=getPetType(member.petType),clears=battleProgressFor(member.id);
  const preview=battleView.preview?.memberId===member.id?BattleModel.STAGES.find(stage=>stage.id===battleView.preview.stageId):null;
  return `<section class="battle-map" aria-labelledby="battleHeading"><h2 id="battleHeading" tabindex="-1">${escapeHTML(member.name)}的闯关地图</h2><div class="battle-map-companion"><div aria-hidden="true">${battleMemberArt(member)}</div><div><strong>${escapeHTML(pet.name)} · Lv.${getStage(member.growth).index+1}</strong><p>已通关 ${clears.length} / ${BattleModel.STAGES.length}${clears.length===BattleModel.STAGES.length?' · 六境小勇士':''}</p>${battleButton('pet','','更换动物伙伴')} ${battleButton('growth','','伙伴成长详情')}</div></div>${member.alive?'':'<p class="battle-warning" role="status">伙伴休眠中。请在原有成长流程完成任务、积攒复活能量，恢复后再挑战。</p>'}<p>徽章属于当前成员。换动物会保留通关记录，下一局按当前成长值确定体力与攻击。</p><div class="battle-stage-grid">${BattleModel.STAGES.map((stage,index)=>{const entered=BattleModel.canEnter(state.battleProgress,member.id,stage.id),clear=clears.some(item=>item.stageId===stage.id);return `<article class="battle-stage-card${entered?'':' battle-stage-locked'}">${battleMonsterSVG(stage.id)}<h3>${index+1}. ${stage.name}</h3><p>${stage.enemyName} · 体力 ${stage.hp}</p><p>${clear?`已获得：${stage.badge}`:entered?'可以挑战':`先通过${BattleModel.STAGES[index-1].name}`}</p>${battleButton('preview',stage.id,clear?'重玩这关':entered?'看看这关':'尚未解锁',{disabled:!entered})}</article>`;}).join('')}</div>${preview?`<section class="battle-preview" aria-labelledby="battlePreviewHeading"><h3 id="battlePreviewHeading" tabindex="-1">${preview.name} · ${preview.enemyName}</h3><div class="battle-preview-art">${battleMonsterSVG(preview.id)}</div><p>怪物体力 ${preview.hp} · 行动顺序：${preview.cycle.map(action=>battleIntentNames[action]).join(' → ')}，循环出现。</p><p>开始后会显示每回合的行动与伤害预告。刷新或关闭后，需要重新挑战本关。</p>${battleHelp(preview.id)}${battleButton('start',preview.id,'开始挑战',{primary:true,disabled:!member.alive||battleStorageBlocked()})} ${battleButton('map','','收起预览')}</section>`:''}</section>`;
}
function battleIntentText(intent) {
  return intent.type==='rest'?'休息 · 不攻击':`${battleIntentNames[intent.type]} · 原伤害 ${intent.damage} · 防御后 ${intent.defendedDamage}`;
}
function battleEventText(event,petType) {
  const action=event.action==='skill'?BattleModel.SKILLS[petType].name:battleActionNames[event.action];
  return `第 ${event.round} 回合：${action}${event.playerDamage?`，造成 ${event.playerDamage} 点伤害`:''}；${event.enemyAction===null?'怪物退场，没有反击':event.enemyAction==='rest'?'怪物休息，不攻击':`${battleIntentNames[event.enemyAction]}，本局体力减少 ${event.enemyDamage}`}。`;
}
function renderBattleFight(session) {
  const stage=BattleModel.STAGES.find(item=>item.id===session.stageId),owner=getMember(session.memberId),intent=BattleModel.intent(session);
  const locked=battleView.feedback?.id===session.id;
  const effect=locked&&battleView.feedback.action==='skill';
  const controls=session.status==='playing'?`<div class="battle-intent"><h3>第 ${session.round} / 30 回合 · 怪物下一步</h3><p>${battleIntentText(intent)}</p></div><div class="battle-controls" role="group" aria-label="选择本回合动作" aria-busy="${locked}">${battleButton('attack','','攻击',{session,disabled:locked,primary:true})}${battleButton('defend','','防御',{session,disabled:locked})}${battleButton('skill','',`${BattleModel.SKILLS[session.petType].name}<small>${session.cooldown?`还需 ${session.cooldown} 回合`:'可以使用'}</small>`,{session,disabled:locked||session.cooldown>0})}</div>${locked?'<p class="battle-feedback">正在展示本回合结果…</p>':''}${battleHelp(session.stageId)}`:renderBattleResult(session,stage);
  return `<section class="battle-fight" data-stage="${session.stageId}" data-effect="${effect?session.petType:''}" aria-labelledby="battleHeading"><div class="battle-heading"><h2 id="battleHeading" tabindex="-1">${stage.name} · ${session.status==='playing'?'打怪闯关':'本局结算'}</h2>${battleButton('map','','返回地图',{session})}</div><p>本局属于${escapeHTML(owner?.name||'家人')} · 开局 Lv.${getStage(battleOpeningGrowth(session)).index+1} · ${getPetType(session.petType).name}</p><div class="battle-arena"><article class="battle-combatant"><div class="battle-character">${battleMemberArt(owner,session)}${effect?battleSkillEffect(session.petType):''}</div><h3>${escapeHTML(owner?.name||'家人')}的伙伴</h3><p>本局体力 <strong>${session.playerHP} / ${session.maxHP}</strong></p><meter aria-label="伙伴本局体力" min="0" max="${session.maxHP}" value="${session.playerHP}">${session.playerHP}</meter></article><span class="battle-versus" aria-hidden="true">✦</span><article class="battle-combatant"><div class="battle-character">${battleMonsterSVG(stage.id)}</div><h3>${stage.enemyName}</h3><p>怪物体力 <strong>${session.enemyHP} / ${stage.hp}</strong></p><meter aria-label="怪物体力" min="0" max="${stage.hp}" value="${session.enemyHP}">${session.enemyHP}</meter></article></div>${controls}<section class="battle-recent" role="log" aria-live="off" aria-label="最近战斗记录"><h3>最近战斗记录</h3><ol>${session.events.slice(-4).map(event=>`<li>${battleEventText(event,session.petType)}</li>`).join('')||'<li>观察预告，准备好再行动。没有操作倒计时。</li>'}</ol></section><p class="small-help">本局体力与成长活力分开计算。结束本局不影响已保存的成长、任务与作品。</p></section>`;
}
function renderBattleResult(session,stage) {
  const status=battleSaveStatus(),pending=status==='pending',won=session.status==='won';
  const next=BattleModel.STAGES[BattleModel.STAGES.indexOf(stage)+1];
  const saveText=pending?'通关尚未保存。请保持页面打开，重试保存或先导出备份；刷新关闭会丢失本次结果。':status==='saved'?`徽章已保存：${stage.badge} · 本机已保存。`:status==='replay'?'重玩完成，原有首通徽章已保留。':'本次没有新增通关记录。';
  return `<section class="battle-result" aria-labelledby="battleResultHeading"><h3 id="battleResultHeading" tabindex="-1">${won?'挑战成功！':'这次先休息一下'}</h3><p>${session.status==='rest'?'已经尝试了 30 回合，可以休息后再来。':won?'纸艺捣蛋怪散成彩色纸片，友好退场。':'下一局本局体力会恢复，不影响成长活力。'}</p><p class="${pending?'battle-warning':'battle-save-state'}">${saveText}</p>${won&&!pending?`<p>${WORLD_DEMO?'演示徽章只在本次页面内保存，不写入家庭档案。':'全家同步状态请查看页面顶部；本机已保存不代表全家已同步。'}</p>`:''}<div class="battle-result-actions">${pending?battleButton('retry-save','','重试保存',{session,primary:true})+battleButton('backups','','打开备份',{session}):battleButton('replay','',won?'再玩一次':'再试一次',{session,primary:true})}${won&&!pending&&next&&BattleModel.canEnter(state.battleProgress,session.memberId,next.id)?battleButton('next',next.id,`下一关：${next.name}`,{session}):''}${battleButton('map','','返回地图',{session})}</div></section>`;
}
function renderBattlePage() {
  const session=getBattleSession();
  return `<div class="battle-page"><p id="battleAnnouncement" class="battle-announcement" aria-live="off">${escapeHTML(battleView.announcement)}</p>${session?renderBattleFight(session):renderBattleMap()}</div>`;
}
function initBattlePage() {
  if(state.activePage!=='battle')return;
  // This node lives outside the replaced page, so lock-release renders do not repeat speech.
  const live=document.getElementById('battleLiveFeedback');
  if(live&&live.textContent!==battleView.announcement)live.textContent=battleView.announcement;
  if(battleView.focus) {
    const selector=battleView.focus;battleView.focus=null;
    const target=content.querySelector(selector);
    if(target)target.focus({preventScroll:selector==='[data-action="battle-attack"]'});
  }
}
function battleNotice(reason) {
  return ({COMPANION_SLEEPING:'伙伴休眠中，恢复活力后再挑战。',STAGE_LOCKED:'请先通过上一关。',ARCHIVE_BLOCKED:'档案需要处理，请先查看存档提示。',DRAFT_SAVE_FAILED:'创作草稿还未保存，请先打开备份。',BATTLE_BUSY:'请先结束当前闯关。',SAVE_FAILED:'通关尚未保存，可以重试保存。',SKILL_COOLDOWN:'技能还在恢复，请选择攻击或防御。'})[reason]||'这次操作已过期，请查看当前回合。';
}
function handleBattleAction(action,id,button) {
  if(!action?.startsWith('battle-'))return false;
  const key=action.slice(7),session=getBattleSession();
  if(key==='open') {battleView.preview=null;battleView.announcement='';switchPage('battle');return true;}
  const bound=['attack','defend','skill','retry-save','next','replay','backups'];
  if((bound.includes(key)||(key==='map'&&session))&&(!session||button?.dataset?.session!==session.id||Number(button.dataset.round)!==session.round)) {
    battleView.announcement='这次操作已过期，请查看当前回合。';render();return true;
  }
  if(['attack','defend','skill'].includes(key)) {
    const result=performBattleAction(key,session.id,session.round);
    if(!result.ok){battleView.announcement=battleNotice(result.reason);render();return true;}
    // Capture pre-action tokens: the accepted action may have advanced the store round.
    const originalId=session.id,originalRound=session.round;
    battleView.feedback={id:originalId,round:originalRound,action:key};
    const updated=getBattleSession(),event=updated.events[updated.events.length-1];
    battleView.announcement=battleEventText(event,session.petType)+(updated.status==='playing'?`下轮预告：${battleIntentText(BattleModel.intent(updated))}。`:updated.status==='won'?(battleSaveStatus()==='pending'?'通关尚未保存。':'挑战成功，首通徽章已保留。'):'这次先休息一下。');
    battleView.focus=null;render();
    setTimeout(()=>{
      const released=releaseBattleRound(originalId,originalRound);
      if(battleView.feedback?.id===originalId&&battleView.feedback.round===originalRound)battleView.feedback=null;
      if(!released.ok||state.activePage!=='battle'||getBattleSession()?.id!==originalId)return;
      battleView.focus=getBattleSession().status==='playing'?'[data-action="battle-attack"]':'#battleResultHeading';render();
    },240);
    return true;
  }
  if(key==='preview') {
    if(session||!BattleModel.canEnter(state.battleProgress,currentMember().id,id))return true;
    battleView.preview={memberId:currentMember().id,stageId:id};battleView.focus='#battlePreviewHeading';
  } else if(key==='start') {
    const result=startBattle(id);
    if(!result.ok)battleView.announcement=battleNotice(result.reason);
    else {battleView.preview=null;battleView.feedback=null;battleView.announcement='挑战开始。观察怪物预告，再选择行动。';battleView.focus='#battleHeading';}
  } else if(key==='map'||key==='next'||key==='replay') {
    if((key==='next'||key==='replay')&&session.status==='playing')return true;
    if(key==='next'&&!BattleModel.canEnter(state.battleProgress,currentMember().id,id))return true;
    if(!confirmBattleExit())return true;
    battleView.preview=key==='map'?null:{memberId:currentMember().id,stageId:key==='replay'?session.stageId:id};
    battleView.feedback=null;battleView.announcement='';battleView.focus=key==='map'?'#battleHeading':'#battlePreviewHeading';
  } else if(key==='retry-save') {
    const result=retryBattleSave();battleView.announcement=result.ok?'徽章已在本机保存。全家同步请查看顶部状态。':battleNotice(result.reason);battleView.focus='#battleResultHeading';
  } else if(key==='backups') {document.getElementById('syncStatusBtn').click();return true;}
  else if(key==='pet') {openPetChooser(currentMember().id);return true;}
  else if(key==='growth') {openModal('member',currentMember().id);return true;}
  else return false;
  render();return true;
}
