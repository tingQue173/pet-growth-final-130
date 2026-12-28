// Archive integration is loaded before app.js; storage globals are used only on invocation.
function upgradeBattleArchive(archive) {
  return BattleModel.upgradeArchive(archive);
}
function ensureBattleUpgradeBackup(raw) {
  if (WORLD_DEMO || raw == null) return true;
  try {
    const archive=JSON.parse(raw);
    BattleModel.validateArchive(archive);
    if (archive.version===7) return true;
    const key=`${STORAGE_KEY}-before-battle-v7`;
    const existing=localStorage.getItem(key);
    if (existing!==null && existing!==raw) return false;
    if (existing===null) localStorage.setItem(key,raw);
    return localStorage.getItem(key)===raw;
  } catch { return false; }
}
function ensureArchiveUpgradeBackup(raw) {
  return ensureWorldUpgradeBackup(raw) && ensureBattleUpgradeBackup(raw);
}
