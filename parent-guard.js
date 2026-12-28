// Device-local accidental-operation guard, not server-side authentication.
// Never include this record in family exports or LAN shared state.
let parentUnlockedUntil = 0;
let parentAfterUnlock = null;
let parentGateBusy = false;
const PARENT_SESSION_MS = 10 * 60 * 1000;
function parentGuardKey() { return `${STORAGE_KEY}-parent-guard-v1`; }
function readParentGuard() {
  if (WORLD_DEMO) return null;
  try {
    const record = JSON.parse(localStorage.getItem(parentGuardKey()) || 'null');
    return record && /^[a-f0-9]{32}$/.test(record.salt) && /^[a-f0-9]{64}$/.test(record.digest) ? record : null;
  } catch { return null; }
}
function parentIsUnlocked() { return !WORLD_DEMO && parentUnlockedUntil > Date.now(); }
function lockParent() {
  parentUnlockedUntil = 0; parentAfterUnlock = null;
  closeModal(); render(); showToast('家长工具已收好，继续一起玩吧');
}
function ensureParentAccess(next = null) {
  if (WORLD_DEMO) return demoUnavailable();
  if (parentIsUnlocked()) return true;
  openParentGate(next); return false;
}
function openParentGate(next = null, change = false) {
  if (WORLD_DEMO) return demoUnavailable();
  parentAfterUnlock = next;
  const configured = Boolean(readParentGuard());
  const setup = !configured || change;
  modalContent.innerHTML = `<section class="parent-gate"><span class="exp-kicker">仅在这台设备使用的家长工具</span><h2 id="modalTitle">${change?'更换家长 PIN':configured?'请家长解锁':'请家长首次设置 PIN'}</h2><p class="modal-intro">${setup?'请家长自己设置 6 位数字，不要使用银行卡、手机或其他账号的密码。':'输入这台设备的 6 位 PIN，临时解锁 10 分钟。'}孩子照常可以选择活动、创作和记录努力。</p><form id="parentGateForm"><input type="hidden" name="mode" value="${change?'change':configured?'unlock':'setup'}">${change?'<div class="field"><label>原 PIN</label><input type="password" name="oldPin" inputmode="numeric" pattern="[0-9]{6}" minlength="6" maxlength="6" autocomplete="off" required></div>':''}<div class="field"><label>${setup?'设置新的 6 位 PIN':'6 位家长 PIN'}</label><input type="password" name="pin" inputmode="numeric" pattern="[0-9]{6}" minlength="6" maxlength="6" autocomplete="off" required></div>${setup?'<div class="field"><label>再次输入新 PIN</label><input type="password" name="confirmPin" inputmode="numeric" pattern="[0-9]{6}" minlength="6" maxlength="6" autocomplete="off" required></div><label class="confirm-check"><input type="checkbox" name="adultConfirmed" required> 我是陪伴的家长，已理解这只是本机防误触工具</label>':''}<p class="small-help" role="status" id="parentGateStatus">PIN 不随家庭档案导出或同步。刷新或主动锁定后需重新解锁。</p>${formActions(setup?'保存并解锁':'解锁家长工具')}</form><details><summary>忘记 PIN 与保护范围</summary><p>这不是联网账号，也不能阻止懂得修改浏览器存储的人。忘记 PIN 时，可先导出家庭档案，在另一个浏览器导入后重新设置；不要清空原来的家庭记录。首次设置请由家长完成。</p></details></section>`;
  showDialog();
}
// Small SHA-256 implementation for local HTTP/file contexts without SubtleCrypto.
// This low-entropy PIN only prevents accidental UI actions; it is not a login password.
function localGuardDigest(input) {
  const bytes = new TextEncoder().encode(input);
  const words = [];
  for(let i=0;i<bytes.length;i++) words[i>>2]=(words[i>>2]||0)|(bytes[i]<<(24-(i%4)*8));
  words[bytes.length>>2]=(words[bytes.length>>2]||0)|(0x80<<(24-(bytes.length%4)*8));
  const blocks=Math.ceil((bytes.length+9)/64); words[blocks*16-1]=bytes.length*8;
  const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  const H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  const rotate=(x,n)=>(x>>>n)|(x<<(32-n));
  for(let block=0;block<blocks;block++) {
    const w=Array(64).fill(0); for(let i=0;i<16;i++) w[i]=words[block*16+i]||0;
    for(let i=16;i<64;i++) { const a=w[i-15],b=w[i-2]; w[i]=(w[i-16]+(rotate(a,7)^rotate(a,18)^(a>>>3))+w[i-7]+(rotate(b,17)^rotate(b,19)^(b>>>10)))|0; }
    let [a,b,c,d,e,f,g,h]=H;
    for(let i=0;i<64;i++) { const t1=(h+(rotate(e,6)^rotate(e,11)^rotate(e,25))+((e&f)^(~e&g))+K[i]+w[i])|0; const t2=((rotate(a,2)^rotate(a,13)^rotate(a,22))+((a&b)^(a&c)^(b&c)))|0; h=g;g=f;f=e;e=(d+t1)|0;d=c;c=b;b=a;a=(t1+t2)|0; }
    [a,b,c,d,e,f,g,h].forEach((value,i)=>{H[i]=(H[i]+value)|0;});
  }
  return H.map(value=>(value>>>0).toString(16).padStart(8,'0')).join('');
}
function verifyParentPin(pin, record=readParentGuard()) { return Boolean(record && /^\d{6}$/.test(pin) && localGuardDigest(`${record.salt}:${pin}`)===record.digest); }
function parentAttemptState() {
  if (WORLD_DEMO) return {};
  try { return JSON.parse(localStorage.getItem(`${parentGuardKey()}-attempts`)||'{}'); } catch { return {}; }
}
function parentGateMessage(message) {
  const status=document.getElementById('parentGateStatus'); if(status) status.textContent=message;
  showToast(message,'error');
}
function submitParentGate(data) {
  if (WORLD_DEMO) return demoUnavailable();
  if(parentGateBusy) return false;
  const record=readParentGuard(), attempts=parentAttemptState();
  if((attempts.blockedUntil||0)>Date.now()) { parentGateMessage('请稍等一分钟再试，孩子仍可正常玩'); return false; }
  if(!['setup','unlock','change'].includes(data.mode)||!/^\d{6}$/.test(data.pin||'')) { parentGateMessage('请输入 6 位数字'); return false; }
  if(data.mode==='setup'&&record) { parentGateMessage('这台设备已经设置过 PIN，请重新打开解锁页'); return false; }
  if(data.mode==='unlock'||data.mode==='change') {
    if(!verifyParentPin(data.mode==='change'?data.oldPin:data.pin,record)) {
      const failures=(attempts.failures||0)+1;
      try { localStorage.setItem(`${parentGuardKey()}-attempts`,JSON.stringify({failures:failures>=5?0:failures,blockedUntil:failures>=5?Date.now()+60000:0})); } catch { /* Local guard is not account authentication. */ }
      parentGateMessage('PIN 不正确，连续五次错误会暂停一分钟'); return false;
    }
  }
  if(data.mode!=='unlock') {
    if(data.pin!==data.confirmPin||data.adultConfirmed!=='on') { parentGateMessage('请确认两次 PIN 相同，并勾选家长确认'); return false; }
    if(!window.crypto?.getRandomValues) { parentGateMessage('浏览器暂不支持安全随机数，请换用现代浏览器设置'); return false; }
    parentGateBusy=true;
    try {
      const salt=Array.from(window.crypto.getRandomValues(new Uint8Array(16)),value=>value.toString(16).padStart(2,'0')).join('');
      localStorage.setItem(parentGuardKey(),JSON.stringify({salt,digest:localGuardDigest(`${salt}:${data.pin}`),version:1}));
    } catch { parentGateMessage('浏览器无法保存 PIN，没有启用家长解锁；请检查存储空间'); return false; }
    finally { parentGateBusy=false; }
  }
  try { localStorage.removeItem(`${parentGuardKey()}-attempts`); } catch { /* A stale throttle expires on its own. */ }
  parentUnlockedUntil=Date.now()+PARENT_SESSION_MS;
  const next=parentAfterUnlock; parentAfterUnlock=null;
  closeModal(); render(); if(typeof next==='function') next(); else switchPage('parents');
  return true;
}
function renderParentLocked() {
  return `<section class="parent-locked"><span aria-hidden="true">🔐</span><h2>家长的小小管理站</h2><p>修改、删除、扣分、兑换确认与档案恢复需要家长解锁。孩子的活动和作品仍可正常使用。</p><button class="primary-button" data-action="parent-unlock">${readParentGuard()?'输入家长 PIN':'由家长首次设置 PIN'}</button><p class="small-help">本机防误触，不是联网账户权限；每台浏览器分别设置。</p></section>`;
}
function renderExperienceSettings() {
  return `<section class="experience-settings"><h3>温和的家庭约定</h3><form id="experienceSettingsForm"><label class="confirm-check"><input type="checkbox" name="dailyEnergyDecay" ${state.settings.dailyEnergyDecay?'checked':''}> 开启旧版每日消耗 5 点活力（可选，默认关闭）</label><p>关闭后不追扣离线日的活力；不改写原有积分、活力和历史。积分上限与任务完成记录相互独立，周项目进度跨周保留。</p><button class="secondary-button">保存家庭约定</button></form><div class="parent-tools"><button class="text-button" data-action="change-parent-pin">更换本机 PIN</button><button class="text-button" data-action="open-backups">备份与恢复档案</button><button class="text-button" data-action="parent-lock">现在锁定家长区</button></div></section>`;
}
const PARENT_ACTIONS = new Set(['add-task','edit-task','copy-task','delete-task','browse-tasks','add-reward','browse-rewards','edit-reward','delete-reward','open-score','edit-points','reset-points','add-penalty','edit-penalty','apply-penalty','delete-penalty','redeem','change-parent-pin']);
const PARENT_FORMS = new Set(['scoreForm','taskForm','rewardForm','pointEditForm','pointResetForm','penaltyEditForm','penaltyApplyForm','familyDeleteForm','experienceSettingsForm','redeemConfirmForm']);
function guardedContentAction(action,id) {
  if(!PARENT_ACTIONS.has(action)||parentIsUnlocked()) return false;
  ensureParentAccess(()=>handleContentClick({target:{closest:()=>({dataset:{action,id}})}})); return true;
}
function openRedeemConfirmation(id) {
  const reward=state.rewards.find(item=>item.id===id);
  if(!reward || reward.memberId!==currentMember().id || !parentIsUnlocked()) return;
  const member=getMember(reward.memberId);
  modalContent.innerHTML=`<h2 id="modalTitle">为${member.name}确认这个心愿？</h2><p class="modal-intro">${escapeHTML(reward.title)} · 将使用${member.name}自己的 ${reward.cost} 成长币。其他成员不受影响，等级不变。</p><p>当前余额 ${member.points} → ${Math.max(0,member.points-reward.cost)}</p><form id="redeemConfirmForm"><input type="hidden" name="rewardId" value="${escapeHTML(id)}"><input type="hidden" name="memberId" value="${member.id}"><label class="confirm-check"><input type="checkbox" name="confirmed" required> 已和${member.name}商量，确认兑换</label>${formActions('确认使用成长币')}</form>`; showDialog();
}
