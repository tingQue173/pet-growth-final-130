// A single memory-only fight. Only validated first clears use the existing save channel.
let battleSession = null;
let battleRoundLock = null;
let battleResultSave = 'no-result';
let battleSequence = 0;
let battleUpdateRequired = false;
// Existing battle saves retain five power bands; pet appearance has ten levels.
const BATTLE_POWER_GROWTH = Object.freeze([0,100,250,500,900]);
let battleOpeningAppearance = null;

function getBattlePowerLevel(growth) {
  let level = 1;
  BATTLE_POWER_GROWTH.forEach((minimum,index) => { if (growth >= minimum) level = index + 1; });
  return level;
}
function getBattleAppearance(session = battleSession) {
  if (!session || !battleOpeningAppearance || session.id !== battleOpeningAppearance.id ||
      session.memberId !== battleOpeningAppearance.memberId || session.petType !== battleOpeningAppearance.petType) return null;
  return {...battleOpeningAppearance};
}

function getBattleSession() {
  return battleSession ? JSON.parse(JSON.stringify(battleSession)) : null;
}
function battleSaveStatus() { return battleResultSave; }
function hasPendingBattle() {
  return Boolean(battleSession && (battleSession.status === 'playing' || battleResultSave === 'pending'));
}
function battleStorageBlocked() {
  return battleUpdateRequired || storageLoadBlocked || worldMigrationWarning.startsWith('升级前备份未能保存');
}
function battleOwnerValid() {
  const member = battleSession && getMember(battleSession.memberId);
  return Boolean(member && state.currentMemberId === member.id &&
    getPetType(member.petType).id === battleSession.petType);
}
function resumeBattleSync() {
  if (typeof window.battleSyncChanged === 'function') window.battleSyncChanged();
  if (!hasPendingBattle() && typeof window.queueSharedSave === 'function') window.queueSharedSave();
}
function resetBattleSession() {
  battleSession = null;
  battleOpeningAppearance = null;
  battleRoundLock = null;
  battleResultSave = 'no-result';
  // IDs never repeat within this page, even after archive replacement or exit.
  battleSequence++;
  resumeBattleSync();
  return {ok:true};
}
function blockBattleForUpdate() {
  battleUpdateRequired = true;
  resetBattleSession();
}
function confirmBattleExit({deferReset=false} = {}) {
  if (hasPendingBattle()) {
    const message = battleResultSave === 'pending'
      ? '通关尚未保存。离开会放弃本次通关结果，已保存通关不受影响。确认离开？'
      : '本局将结束，已保存通关不受影响。确认离开？';
    if (typeof window.confirm !== 'function' || !window.confirm(message)) return false;
  }
  // Restoration must retain a recoverable fight until its replacement is persisted.
  if (!deferReset) resetBattleSession();
  return true;
}
function startBattle(stageId) {
  const reject = reason => ({ok:false,reason});
  if (battleStorageBlocked()) return reject('ARCHIVE_BLOCKED');
  if (hasPendingBattle()) return reject('BATTLE_BUSY');
  const member = getMember(state.currentMemberId);
  if (!member) return reject('INVALID_MEMBER');
  if (!member.alive) return reject('COMPANION_SLEEPING');
  if (!BattleModel.canEnter(state.battleProgress,member.id,stageId)) return reject('STAGE_LOCKED');
  if (!flushWorldDrafts()) return reject('DRAFT_SAVE_FAILED');
  // Draft saving can replace the live family object. Read ownership and stats again.
  const liveMember = getMember(state.currentMemberId);
  if (battleStorageBlocked() || !liveMember || liveMember.id !== member.id || !liveMember.alive) return reject('ARCHIVE_BLOCKED');
  try {
    const next = BattleModel.start({id:`battle-${++battleSequence}`,memberId:liveMember.id,
      petType:liveMember.petType,level:getBattlePowerLevel(liveMember.growth),stageId});
    battleSession = next;
    battleOpeningAppearance = {id:next.id,memberId:next.memberId,petType:next.petType,growth:liveMember.growth,alive:true};
    battleRoundLock = null;
    battleResultSave = 'no-result';
    if (typeof window.battleSyncChanged === 'function') window.battleSyncChanged();
    return {ok:true};
  } catch(error) { return reject(error.code || 'INVALID_BATTLE_START'); }
}
function commitBattleClear() {
  if (!battleSession || battleSession.status !== 'won' || battleResultSave !== 'pending') return {ok:false,reason:'NO_PENDING_WIN'};
  if (battleStorageBlocked() || !battleOwnerValid()) return {ok:false,reason:'ARCHIVE_BLOCKED'};
  let result;
  try { result = BattleModel.recordClear(state.battleProgress,battleSession,new Date().toISOString()); }
  catch(error) { return {ok:false,reason:error.code || 'INVALID_BATTLE_PROGRESS'}; }
  if (!result.firstClear) {
    battleResultSave = 'replay';
    resumeBattleSync();
    return {ok:true};
  }
  // Never restore the opening family snapshot: preserve all intervening local changes.
  const previousProgress = state.battleProgress;
  state.battleProgress = result.progress;
  let saved = false;
  try { saved = saveState() === true; } catch { /* Keep the win in memory for retry. */ }
  if (!saved) {
    state.battleProgress = previousProgress;
    return {ok:false,reason:'SAVE_FAILED'};
  }
  battleResultSave = 'saved';
  resumeBattleSync();
  return {ok:true};
}
function performBattleAction(action,id,round) {
  if (!battleSession || battleSession.id !== id) return {ok:false,reason:'STALE_SESSION'};
  if (battleStorageBlocked() || !battleOwnerValid()) return {ok:false,reason:'ARCHIVE_BLOCKED'};
  if (battleRoundLock) return {ok:false,reason:'ROUND_LOCKED'};
  const result = BattleModel.step(battleSession,action,round);
  if (!result.ok) return {ok:false,reason:result.reason};
  battleRoundLock = {id,round};
  battleSession = result.session;
  if (battleSession.status === 'won') {
    battleResultSave = 'pending';
    commitBattleClear();
  } else if (battleSession.status !== 'playing') resumeBattleSync();
  return {ok:true};
}
function releaseBattleRound(id,round) {
  if (!battleRoundLock || battleRoundLock.id !== id || battleRoundLock.round !== round ||
      !battleSession || battleSession.id !== id) return {ok:false,reason:'STALE_ROUND'};
  battleRoundLock = null;
  return {ok:true};
}
function retryBattleSave() { return commitBattleClear(); }
