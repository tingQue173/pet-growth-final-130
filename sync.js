// Optional same-Wi-Fi sync. The standalone file version remains a local-only game.
(() => {
  if (WORLD_DEMO) {
    document.getElementById('syncStatusText').textContent='演示 · 不同步';
    document.getElementById('syncStatusBtn').addEventListener('click',demoUnavailable);
    return;
  }
  const button = document.getElementById('syncStatusBtn');
  const label = document.getElementById('syncStatusText');
  const host = document.getElementById('syncHost');
  const BACKUP_KEY = `${STORAGE_KEY}-sync-backup`;
  let mode = 'local';
  // A newer archive invalidates this page instance, including requests already in flight.
  // Only reloading updated code creates a fresh compatible sync session.
  let updateRequired = false;
  let revision = 0;
  let stateGeneration = 0;
  let dirty = false;
  let writing = false;
  let timer;
  let phoneUrls = [];
  let panelOpen = false;
  let lastSharedFingerprint = '';
  let exportedWhileBlocked = false;
  let restoreChoices = [];
  let restoreIndex = -1;
  let restoreRevision = null;
  let connectionDeferred = false;
  let statusMessage = '本机存档';
  const battleBusy = () => typeof hasPendingBattle === 'function' && hasPendingBattle();
  const pendingDrafts = () => hasPendingSceneDraft() || studioTimer || studioDrawing || (typeof studioDirty !== 'undefined' && studioDirty) || (typeof hasPendingBattle === 'function' && hasPendingBattle());
  const localFields = ['activePage', 'taskFilter', 'rewardMember', 'parentTab', 'penaltyMember', 'sound', 'currentMemberId'];

  function sharedFingerprint(value) {
    const copy = { ...value };
    localFields.forEach(key => delete copy[key]);
    return JSON.stringify(copy);
  }

  function setStatus(next, message) {
    if(updateRequired && next!=='update') return;
    mode = next;
    button.dataset.status = next;
    statusMessage = message;
    refreshBattleSyncStatus();
  }

  function refreshBattleSyncStatus() {
    label.textContent = !updateRequired && (['ready','offline'].includes(mode) || connectionDeferred) && battleBusy()
      ? '闯关中，结算后同步' : statusMessage;
  }
  window.battleSyncChanged = refreshBattleSyncStatus;

  function requireUpdate(error) {
    if(updateRequired) return true;
    if(error && error.code!=='UNSUPPORTED_ARCHIVE_VERSION') return false;
    updateRequired=true;
    storageLoadBlocked=true;
    worldMigrationWarning='共享档案已升级：需要更新页面。已停止保存，请先导出本机进度并更新所有设备。';
    if (typeof blockBattleForUpdate === 'function') blockBattleForUpdate();
    clearTimeout(timer);connectionDeferred=false;
    setStatus('update','需要更新页面');
    showToast('共享档案已升级，请更新所有设备上的页面后再同步；本机和共享档案均保留', 'error');
    panelOpen=true;panel();
    return true;
  }

  function checkSyncVersion() {
    if(updateRequired) throw new Error('SYNC_UPDATE_REQUIRED');
  }

  async function api(path, options = {}) {
    // Fence transport and body decoding; callers also fence their resumed continuation.
    checkSyncVersion();
    const requestGeneration = stateGeneration;
    const response = await fetch(path, { credentials: 'same-origin', cache: 'no-store', ...options });
    checkSyncVersion();
    const data = await response.json().catch(() => ({}));
    checkSyncVersion();
    // A future archive must invalidate the page even when an in-flight response
    // cannot be applied yet because a fight or draft has since started.
    if (data.state && (response.ok || response.status === 409)) {
      try { validateFamilyArchive(data.state); }
      catch(error) { if(error.code==='UNSUPPORTED_ARCHIVE_VERSION') { requireUpdate(error); throw error; } }
    }
    if(response.status===409 && data.error==='VERSION_CONFLICT') requireUpdate();
    checkSyncVersion();
    // Check at the caller's continuation too: another response can be adopted
    // between body decoding and that continuation. Future versions were checked
    // above even if this otherwise compatible response has become stale.
    const isCurrent = () => requestGeneration === stateGeneration &&
      (data.revision === undefined || data.revision >= revision);
    return { response, data, isCurrent };
  }

  function acknowledgeShared(snapshot, nextRevision) {
    revision = nextRevision;
    lastSharedFingerprint = sharedFingerprint(snapshot);
    stateGeneration++;
    connectionDeferred = false;
  }

  function protectRemoteUpgrade(remote) {
    // Preserve the actual shared payload, not an unrelated browser snapshot.
    if ((remote.version!==7 || remote.worldVersion!==2) && !safeBackup(remote,'升级前的共享档案 · 战斗 v7 / 小岛 v2')) {
      const error=new Error('升级前的共享档案备份未能保存，已停止替换和上传；请先导出备份并检查存储空间');
      error.code='ARCHIVE_UPGRADE_BACKUP_FAILED';
      setStatus('blocked','请导出进度');panelOpen=true;panel();showToast(error.message,'error');
      throw error;
    }
  }

  function replaceState(remote, nextRevision, confirmedBattleId) {
    checkSyncVersion();
    if (!remote) return;
    validateFamilyArchive(remote);
    if (nextRevision < revision) return false;
    if (typeof hasPendingBattle === 'function' && hasPendingBattle()) {
      if (confirmedBattleId === undefined) { connectionDeferred=true; return false; }
      const activeBattle = typeof getBattleSession === 'function' ? getBattleSession() : null;
      if (!activeBattle || activeBattle.id !== confirmedBattleId) throw new Error('闯关状态已变化，本机档案没有替换；请重新核对恢复');
    }
    protectRemoteUpgrade(remote);
    const localPreferences = Object.fromEntries(localFields.map(key => [key, state[key]]));
    const next = migrateFamilyState(remote);
    upgradeAgePlans(next);
    upgradeParentPlans(next);
    Object.assign(next, localPreferences);
    validateFamilyArchive(next);
    // Persist before replacing the live object so a full browser does not discard it.
    const currentRaw=localStorage.getItem(STORAGE_KEY);
    if (currentRaw!==null && !ensureArchiveUpgradeBackup(currentRaw)) throw new Error('升级前备份未能保存，本机档案没有替换');
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    state = next;
    // Resetting a fight resumes queued sync. Acknowledge the adopted revision
    // first so that resume cannot mistake the remote state for a local edit.
    acknowledgeShared(remote, nextRevision);
    if (typeof resetBattleSession === 'function') resetBattleSession();
    if (typeof commitGrowthSnapshot==='function') commitGrowthSnapshot(next);
    storageLoadBlocked=false;
    worldMigrationWarning='';
    resetSyncedStudioDraft();
    resetSceneDraftCache();
    selectCurrentMember(state.currentMemberId, false, false);
    resetWeeklyChallenges();
    applyDailyMaintenance();
    render();
    return true;
  }

  function safeBackup(value, reason) {
    try {
      const raw=localStorage.getItem(BACKUP_KEY);
      const saved=raw===null?[]:JSON.parse(raw);
      const previous=Array.isArray(saved)?saved:saved?.state?[saved]:null;
      if (!previous || previous.some(item=>!item?.state)) return false;
      const exact=JSON.stringify(value);
      if (previous.some(item=>JSON.stringify(item.state)===exact)) return localStorage.getItem(BACKUP_KEY)===raw;
      previous.push({ at: new Date().toISOString(), reason, state: value });
      const next=JSON.stringify(previous);
      localStorage.setItem(BACKUP_KEY, next);
      return localStorage.getItem(BACKUP_KEY)===next;
    } catch { /* Export button remains available for the current in-memory state. */ }
    return false;
  }

  function readBackups() {
    try {
      const saved = JSON.parse(localStorage.getItem(BACKUP_KEY) || '[]');
      return Array.isArray(saved) ? saved : saved?.state ? [saved] : [];
    } catch { return []; }
  }

  function availableBackups() {
    const backups=readBackups();
    for(const suffix of ['before-battle-v7','before-world-v2','before-world-v1','before-family-v3','before-child-fairness-v5','before-child-choices-v6','before-age-plans-v1','before-family-playbooks-v1','before-family-experience-v1']) {
      try {
        const raw=localStorage.getItem(`${STORAGE_KEY}-${suffix}`);
        if(raw) { const saved=JSON.parse(raw); if(validImport(saved)) backups.unshift({at:'',reason:`升级前的档案 · ${suffix}`,state:saved}); }
      } catch { /* Never modify an unreadable historical backup. */ }
    }
    return backups.filter((item,index)=>backups.findIndex(other=>sharedFingerprint(other.state)===sharedFingerprint(item.state))===index);
  }

  function downloadJson(value, name) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([JSON.stringify(value, null, 2)], { type: 'application/json' }));
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  function webLastExport() {
    try { return localStorage.getItem(`${STORAGE_KEY}-last-export`) || '这台浏览器还没有导出记录'; }
    catch { return '浏览器暂时无法读取导出记录'; }
  }

  function panel() {
    document.querySelector('.app-shell').inert = panelOpen;
    if (!panelOpen) { host.innerHTML = ''; button.focus(); return; }
    const backupCount = availableBackups().length;
    const pairing = mode === 'pair';
    const empty = mode === 'empty';
    host.innerHTML = `<div class="sync-shade"><section class="sync-panel" role="dialog" aria-modal="true" aria-label="存档与备份">
      <button class="sync-close" data-sync="close" aria-label="关闭">×</button>
      <span class="section-label">FAMILY MEMORIES · 留住每一点成长</span><h2>家庭档案 · 备份与恢复</h2><p class="sync-small">当前存档位置：${escapeHTML(location.origin === 'null' ? '本机文件页面' : location.origin)}。不同地址、端口或浏览器各有一份本机档案。</p><p class="sync-small">最近下载备份：${escapeHTML(webLastExport())}。建议每周导出一次，并保存在家人能找到的位置。</p>
      ${mode === 'local' ? `<p>进度保存在当前浏览器，不会自动跨设备同步。换手机、电脑或浏览器时，请先在原入口导出进度 JSON，再到新入口选择 JSON、核对预览并由家长确认恢复。原入口的记录仍会保留。</p>` : ''}
      ${mode === 'offline' ? `<p>暂时连不上电脑，同步已暂停。请检查电脑的服务窗口和 Wi‑Fi；本机更改会保留，恢复连接后再同步。</p>` : ''}
      ${mode === 'update' ? `<p role="alert">共享档案使用了更新版本，当前页面无法读取。同步写入已停止，本机和共享档案均保留。请先导出本机进度备份，再将电脑与手机更新到支持此档案的同一版本并重新打开页面。</p>` : ''}
      ${mode === 'blocked' ? `<p>两台设备同时修改，且浏览器存储空间不足，无法保存冲突备份。请先导出当前进度 JSON，再点“检查连接”载入电脑上的版本。</p>` : ''}
      ${pairing ? `<p>输入电脑窗口显示的 8 位配对码。每台手机只需配对一次；重启电脑服务后需重新配对。</p><form id="syncPairForm"><label for="syncCode">配对码</label><input id="syncCode" name="code" inputmode="numeric" pattern="[0-9]{8}" maxlength="8" autocomplete="one-time-code" required><button class="primary-button" type="submit">连接小岛</button></form>` : ''}
      ${empty ? `<p>共享进度尚未建立。若之前在本机玩过，先导出旧进度，再在这里导入；也可以从全新小岛开始。</p><div class="sync-choices"><button class="secondary-button" data-sync="import">导入旧进度 JSON</button><button class="primary-button" data-sync="start">从当前页面开始</button></div>` : ''}
      ${mode === 'ready' ? `<p>已连接到电脑。同一 Wi‑Fi 下，手机浏览器打开下面的地址并输入电脑窗口的配对码。</p>${phoneUrls.length ? `<div class="sync-urls">${phoneUrls.map(url => `<code>${escapeHTML(url)}</code>`).join('')}</div>` : '<p>如没有显示手机地址，请在电脑窗口查看。</p>'}<p class="sync-small">电脑需保持开机并运行服务；更改通常在几秒内出现在另一台设备。两台设备恰好同时修改时，会提示冲突并保留备份。</p>` : ''}
      ${backupCount ? `<div class="sync-backup"><strong>发现 ${backupCount} 份可恢复的进度备份</strong><p>可以先预览其中一份，再由家长确认恢复。恢复会替换这台浏览器的当前档案，不会自动合并。</p><button class="secondary-button" data-sync="backup">下载备份包</button><button class="secondary-button" data-sync="browse-backups">预览与恢复备份</button></div>` : ''}
      ${restorePreview()}<div class="sync-footer"><button class="secondary-button" data-sync="import">选择 JSON · 先预览</button><button class="ghost-button" data-sync="export">导出当前进度 JSON</button><button class="text-button" data-sync="refresh">刷新存档状态</button></div>
      <input id="syncFile" type="file" accept="application/json,.json" hidden>
    </section></div>`;
    host.querySelector('[data-sync="close"]').focus();
  }

  async function acceptRemote({ resolvingConflict = false } = {}) {
    if(updateRequired) return;
    connectionDeferred=true;
    if (pendingDrafts()) { refreshBattleSyncStatus(); return; }
    const openingFingerprint = sharedFingerprint(state);
    const { response, data, isCurrent } = await api('/api/state');
    checkSyncVersion();
    if (!isCurrent()) { connectionDeferred=false; return; }
    // A reconnect can overlap a PUT whose snapshot is already saved locally.
    // Let that write/CAS finish; only its explicit conflict handler may adopt
    // the server response while the operation still owns the writing lock.
    if (writing && !resolvingConflict) { connectionDeferred=false; return; }
    if (pendingDrafts()) { refreshBattleSyncStatus(); return; }
    connectionDeferred=false;
    if (response.status === 401) { setStatus('pair', '等待配对'); panelOpen = true; panel(); return; }
    if (!response.ok) throw new Error('READ_FAILED');
    if (openingFingerprint !== sharedFingerprint(state)) {
      // A fight may already have finished (or a failed win retried) before the
      // response arrives. Let revision CAS resolve the now-saved local change.
      if(data.state) { validateFamilyArchive(data.state); protectRemoteUpgrade(data.state); }
      connectionDeferred=false;
      dirty=true;
      setStatus('ready','等待同步');
      queueSharedSave();
      return;
    }
    if (data.state) {
      validateFamilyArchive(data.state);
      const current = localStorage.getItem(STORAGE_KEY);
      if (current) {
        try {
          const parsed = JSON.parse(current);
          if (sharedFingerprint(parsed) !== sharedFingerprint(data.state) && !exportedWhileBlocked && !safeBackup(parsed, '连接前的本机进度')) {
            setStatus('blocked', '请导出进度');
            panelOpen = true;
            panel();
            return;
          }
        } catch { /* Invalid browser storage is not an importable save. */ }
      }
      replaceState(data.state, data.revision);
      exportedWhileBlocked = false;
      setStatus('ready', '全家已同步');
      queueSharedSave();
    } else {
      revision = data.revision;
      stateGeneration++;
      setStatus('empty', '设置共享进度');
      panelOpen = true;
    }
    connectionDeferred=false;
    panel();
  }

  async function initialize() {
    if(updateRequired) {panel();return;}
    if (location.protocol === 'file:' || window.FAMILY_WEB_EDITION) { setStatus('local', '本机存档'); return; }
    try {
      const { response, data, isCurrent } = await api('/api/info');
      checkSyncVersion();
      if (!isCurrent()) return;
      if (!response.ok || !data.shared) { setStatus('local', '本机存档'); return; }
      phoneUrls = data.phoneUrls || [];
      if (!data.paired) { setStatus('pair', '等待配对'); panelOpen = true; panel(); return; }
      await acceptRemote();
    } catch(error) { if(!requireUpdate(error) && error.code!=='ARCHIVE_UPGRADE_BACKUP_FAILED')setStatus('local', '本机存档'); }
  }

  async function flush() {
    if (updateRequired || mode !== 'ready' || !dirty || writing || pendingDrafts()) return;
    writing = true;
    const snapshot = JSON.parse(JSON.stringify(state));
    dirty = false;
    try {
      const { response, data, isCurrent } = await api('/api/state', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ revision, state: snapshot }) });
      checkSyncVersion();
      if (!isCurrent()) { dirty=sharedFingerprint(state)!==lastSharedFingerprint; return; }
      if (response.status === 409 && data.error==='VERSION_CONFLICT') {
        dirty=true;
        requireUpdate();
      } else if (response.status === 409) {
        if (pendingDrafts()) { dirty=true;refreshBattleSyncStatus();return; }
        validateFamilyArchive(data.state);
        if (!safeBackup(state, '两台设备同时修改，服务器版本较新')) {
          dirty = true;
          setStatus('blocked', '请导出进度');
          showToast('本机存储空间不足；请先导出当前进度，不要刷新页面', 'error');
          panelOpen = true;
          panel();
          return;
        }
        dirty = false;
        replaceState(data.state, data.revision);
        setStatus('ready', '有冲突·已备份');
        panelOpen = true;
        showToast('同时修改发生冲突：本机改动已备份，请在同步面板下载', 'error');
        panel();
      } else if (response.ok) {
        acknowledgeShared(snapshot, data.revision);
        dirty = sharedFingerprint(state) !== lastSharedFingerprint;
        setStatus('ready', dirty ? '等待同步' : '全家已同步');
      } else if (response.status === 401) {
        dirty = true;
        setStatus('pair', '请重新配对');
        panelOpen = true;
        panel();
      } else throw new Error('WRITE_FAILED');
    } catch(error) {
      dirty = true;
      if(!requireUpdate(error) && error.code!=='ARCHIVE_UPGRADE_BACKUP_FAILED')setStatus('offline', '等待网络恢复');
    } finally {
      writing = false;
      if (!updateRequired && dirty && mode === 'ready' && !pendingDrafts()) timer = setTimeout(flush, 300);
    }
  }

  window.queueSharedSave = () => {
    if(updateRequired) return;
    if (mode !== 'ready' && mode !== 'offline') return;
    if (sharedFingerprint(state) === lastSharedFingerprint) return;
    dirty = true;
    if (mode === 'ready') connectionDeferred = false;
    setStatus(mode, '等待同步');
    if (mode === 'ready') {
      clearTimeout(timer);
      timer = setTimeout(flush, 250);
    }
  };

  async function poll() {
    if (updateRequired || mode !== 'ready' || writing || dirty || pendingDrafts() || restoreChoices.length) return;
    try {
      const { response, data, isCurrent } = await api('/api/state');
      checkSyncVersion();
      if (!isCurrent()) return;
      if (writing || dirty || pendingDrafts() || restoreChoices.length) { refreshBattleSyncStatus(); return; }
      if (response.status === 401) { setStatus('pair', '请重新配对'); panelOpen = true; panel(); return; }
      if (!response.ok) throw new Error('READ_FAILED');
      if (data.revision !== revision) replaceState(data.state, data.revision);
      setStatus('ready', '全家已同步');
    } catch(error) { if(!requireUpdate(error) && error.code!=='ARCHIVE_UPGRADE_BACKUP_FAILED')setStatus('offline', '等待网络恢复'); }
  }

  async function upload(value) {
    if(updateRequired) {panel();return;}
    try { validateFamilyArchive(value); }
    catch(error) { if(!requireUpdate(error))showToast('不是有效的家庭进度文件','error');return; }
    if (pendingDrafts()) { refreshBattleSyncStatus(); return; }
    const next = migrateFamilyState(value);
    const openingFingerprint = sharedFingerprint(state);
    upgradeAgePlans(next);
    upgradeParentPlans(next);
    try {
      validateFamilyArchive(next);
      const currentRaw=localStorage.getItem(STORAGE_KEY);
      if (currentRaw!==null && !ensureArchiveUpgradeBackup(currentRaw)) throw new Error('升级前备份未能保存，本机档案没有替换');
      const { response, data, isCurrent } = await api('/api/state', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ revision, state: next }) });
      checkSyncVersion();
      if (!isCurrent()) return;
      if (pendingDrafts() || openingFingerprint !== sharedFingerprint(state)) {
        if (response.ok) {
          // Establishing an empty shared archive succeeded. Acknowledge only
          // the submitted snapshot, retaining a fight or newer local clear.
          acknowledgeShared(next, data.revision);
          dirty=sharedFingerprint(state)!==lastSharedFingerprint;
          setStatus('ready',dirty?'等待同步':'全家已同步');
          if(dirty) queueSharedSave();
        } else {
          connectionDeferred=true;
          refreshBattleSyncStatus();
          if (!pendingDrafts()) queueSharedSave();
        }
        return;
      }
      if (response.status===409 && data.error==='VERSION_CONFLICT') {requireUpdate();return;}
      if (response.status === 409) { await acceptRemote(); checkSyncVersion(); if(pendingDrafts())return; return showToast('另一台设备已先建立共享进度，请检查后再决定', 'error'); }
      if (!response.ok) throw new Error('UPLOAD_FAILED');
      if(!replaceState(next, data.revision)) return;
      setStatus('ready', '全家已同步');
      queueSharedSave();
      panel();
      showToast('共享进度已经建立');
    } catch(error) { if(!requireUpdate(error))showToast(error.message || '导入失败，请检查电脑服务', 'error'); }
  }

  function restorePreview() {
    if(!restoreChoices.length || !restoreChoices[restoreIndex]) return '';
    const choice=restoreChoices[restoreIndex], summary=archiveSummary(choice.state);
    const canRestore=['local','ready','empty'].includes(mode);
    return `<section class="backup-preview"><h3>先核对，再恢复</h3><p>${escapeHTML(choice.reason)}${choice.at ? ` · ${escapeHTML(choice.at)}` : ''}</p>${restoreChoices.length>1?`<div class="backup-list">${restoreChoices.map((item,i)=>`<button class="secondary-button" data-sync="pick-backup" data-index="${i}" aria-pressed="${i===restoreIndex}">第 ${i+1} 份 · ${escapeHTML(item.at || item.reason)}</button>`).join('')}</div>`:''}<p>记录日期：${escapeHTML(summary.dateRange)}</p><div class="backup-stats"><span>${summary.tasks} 项任务</span><span>${summary.history} 条记录</span><span>${summary.works} 份作品</span><span>${summary.reviews} 次周回顾</span></div><ul>${summary.members.map(member=>`<li>${escapeHTML(member.name)}：${member.points} 成长币 / ${member.growth} 成长值</li>`).join('')}</ul><p>预览尚未改动任何记录。恢复会替换${mode==='local'?'这台浏览器':'电脑上的共享'}档案（不是合并），并先保存当前版本的恢复前备份。PIN 不变。</p><label class="confirm-check"><input type="checkbox" id="restoreConfirmed"> 我是家长，已核对成员、记录数量和余额，确认替换</label>${!canRestore?'<p>请先恢复连接或完成配对，再恢复档案。</p>':''}<button class="primary-button" data-sync="restore" ${canRestore?'':'disabled'}>家长确认并恢复</button><button class="text-button" data-sync="cancel-restore">取消，不改记录</button></section>`;
  }

  async function restoreArchive() {
    if(updateRequired || writing || !restoreChoices[restoreIndex] || !['local','ready','empty'].includes(mode)) return;
    if(!host.querySelector('#restoreConfirmed')?.checked) return showToast('请先核对预览并勾选确认','error');
    if(!parentIsUnlocked()) {
      panelOpen=false; panel();
      ensureParentAccess(()=>{panelOpen=true;panel();showToast('已解锁，请再次核对并确认恢复');});
      return;
    }
    try { validateFamilyArchive(restoreChoices[restoreIndex].state); }
    catch(error) { if(!requireUpdate(error))showToast(error.message,'error');return; }
    if (typeof confirmBattleExit === 'function' && !confirmBattleExit({deferReset:true})) return;
    const confirmedBattleId = typeof getBattleSession === 'function' ? getBattleSession()?.id || null : null;
    if (!flushWorldDrafts()) return;
    const original=JSON.parse(JSON.stringify(state));
    let next;
    try {
      next=migrateFamilyState(JSON.parse(JSON.stringify(restoreChoices[restoreIndex].state)));
      upgradeAgePlans(next); upgradeParentPlans(next);
      validateFamilyArchive(next);
      if(!safeBackup(original,'家长确认恢复前的完整档案')) throw new Error('无法保存恢复前备份，本次没有替换。请先导出并检查存储空间');
      const currentRaw=localStorage.getItem(STORAGE_KEY);
      if (currentRaw!==null && !ensureArchiveUpgradeBackup(currentRaw)) throw new Error('升级前备份未能保存，本机档案没有替换');
      // Ensure this browser can persist the replacement before a shared write.
      localStorage.setItem(`${STORAGE_KEY}-restore-staging`,JSON.stringify(next));
    } catch(error) { if(!requireUpdate(error))showToast(error.message,'error'); return; }
    writing=true; clearTimeout(timer);
    let sharedApplied=false;
    try {
      if(mode==='local') {
        replaceState(next,revision,confirmedBattleId);
      } else {
        if(JSON.stringify(next).length>1_900_000) throw new Error('这个档案超过共享服务大小限制；请保留下载文件');
        const {response,data,isCurrent}=await api('/api/state',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({revision:restoreRevision,state:next})});
        checkSyncVersion();
        if(!isCurrent()) throw new Error('同步档案已变化，请重新连接并核对恢复结果；当前版本已有备份');
        if(response.status===409 && data.error==='VERSION_CONFLICT') {requireUpdate();return;}
        if(response.status===409) { restoreChoices=[];restoreIndex=-1;restoreRevision=null;await acceptRemote({resolvingConflict:true});checkSyncVersion();throw new Error('另一台设备有新记录，未覆盖它；请重新选择备份并核对'); }
        if(!response.ok) throw new Error('共享恢复未确认成功，请检查连接；当前版本已有备份');
        sharedApplied=true;
        replaceState(next,data.revision,confirmedBattleId); setStatus('ready','全家已同步');
      }
      dirty=false; restoreChoices=[];restoreIndex=-1;restoreRevision=null;
      try { localStorage.removeItem(`${STORAGE_KEY}-restore-staging`); } catch {}
      panel(); showToast('档案已恢复，恢复前的版本仍可在备份列表中找回');
    } catch(error) { if(!requireUpdate(error))showToast(sharedApplied?'共享档案已恢复，但这台浏览器未能载入；请保留当前页面和备份，检查存储空间后重新连接':error.message,'error'); }
    finally { writing=false; }
  }

  function validImport(value) {
    try { return validateFamilyArchive(value); } catch { return false; }
  }

  button.addEventListener('click', () => { panelOpen = true; panel(); });
  host.addEventListener('click', async event => {
    const action = event.target.closest('[data-sync]')?.dataset.sync;
    if (!action) return;
    if (action === 'close') { restoreChoices=[];restoreIndex=-1;panelOpen = false; panel(); }
    if (action === 'export') { flushStudioDraft(); flushSceneDraft(); downloadJson({kind:'family-archive',createdAt:new Date().toISOString(),state:worldExportState()}, `家庭成长进度-${localDateKey()}.json`); exportedWhileBlocked = true; try { localStorage.setItem(`${STORAGE_KEY}-last-export`,new Date().toLocaleString('zh-CN')); } catch {} panel(); }
    if (action === 'backup') {
      downloadJson(availableBackups(), `未同步备份包-${localDateKey()}.json`);
    }
    if (action === 'import') host.querySelector('#syncFile').click();
    if (action === 'start') { restoreChoices=[{state:JSON.parse(JSON.stringify(state)),reason:'以当前页面建立共享档案',at:new Date().toISOString()}]; restoreIndex=0; restoreRevision=revision; panel(); }
    if (action === 'browse-backups') { try { restoreChoices=archiveCandidates(availableBackups()); restoreIndex=restoreChoices.length-1; restoreRevision=revision; panel(); } catch(error) { showToast(error.message,'error'); } }
    if (action === 'pick-backup') { const index=Number(event.target.closest('[data-sync]').dataset.index); if(Number.isInteger(index)&&restoreChoices[index]) { restoreIndex=index; restoreRevision=revision; panel(); } }
    if (action === 'cancel-restore') { restoreChoices=[];restoreIndex=-1;panel(); }
    if (action === 'restore') await restoreArchive();
    if (action === 'refresh') {
      if (mode === 'blocked' && !exportedWhileBlocked) return showToast('请先导出当前进度', 'error');
      if (mode === 'offline' && dirty) {
        setStatus('ready', '正在重连');
        await flush();
        panel();
        return;
      }
      await initialize();
      if(updateRequired) {panel();return;}
      if (mode === 'ready') await poll();
      panel();
    }
  });
  host.addEventListener('submit', async event => {
    if (event.target.id !== 'syncPairForm') return;
    event.preventDefault();
    if(updateRequired) return;
    const code = new FormData(event.target).get('code');
    try {
      const { response, isCurrent } = await api('/api/pair', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }) });
      checkSyncVersion();
      if (!isCurrent()) return;
      if (!response.ok) return showToast(response.status === 429 ? '尝试过多，请稍后再试' : '配对码不正确', 'error');
      const info = await api('/api/info');
      checkSyncVersion();
      if (!info.isCurrent()) return;
      phoneUrls = info.data.phoneUrls || [];
      await acceptRemote();
    } catch(error) { if(!requireUpdate(error))showToast('无法连接电脑服务', 'error'); }
  });
  host.addEventListener('change', async event => {
    if (event.target.id !== 'syncFile') return;
    try {
      const file=event.target.files?.[0]; if(!file) return;
      if(file.size>ARCHIVE_MAX_BYTES) throw new Error('文件超过 8 MB，请选择单独的较小档案');
      const input = JSON.parse(await file.text());
      if(updateRequired) return;
      restoreChoices=archiveCandidates(input); restoreIndex=restoreChoices.length-1; restoreRevision=revision; panel();


    } catch(error) { if(!requireUpdate(error))showToast(`无法预览：${error.message || '不是可读的 JSON 档案'}`, 'error'); }
  });
  document.addEventListener('keydown', event => {
    if (panelOpen && event.key === 'Escape') { restoreChoices=[];restoreIndex=-1;panelOpen = false; panel(); return; }
    if(panelOpen && event.key==='Tab') {
      const controls=[...host.querySelectorAll('button:not(:disabled),input:not([hidden]),select')].filter(el=>el.getClientRects().length>0);
      if(!controls.length) return;
      const first=controls[0],last=controls[controls.length-1];
      if(event.shiftKey&&document.activeElement===first) { event.preventDefault();last.focus(); }
      else if(!event.shiftKey&&document.activeElement===last) { event.preventDefault();first.focus(); }
    }
  });
  setInterval(async () => {
    if(updateRequired) return;
    if (connectionDeferred) { if(!pendingDrafts()) await initialize();return; }
    if (mode === 'ready') { if (dirty) await flush(); else await poll(); }
    else if (mode === 'offline') { setStatus('ready', '正在重连'); if (dirty) await flush(); else await poll(); }
  }, 3000);
  initialize();
})();
