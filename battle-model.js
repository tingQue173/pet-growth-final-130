// Pure battle rules and archive extension. No DOM, storage, network, or family scoring.
(function (root) {
  'use strict';

  const MEMBERS = Object.freeze(['dad', 'mom', 'brother', 'sister']);
  const ACTIONS = Object.freeze(['attack', 'defend', 'skill']);
  const STAGES = Object.freeze([
    {id:'forest', name:'故事森林', enemyName:'纸团小怪', hp:24, normalDamage:4, heavyDamage:0, cycle:['normal','rest'], badge:'森林初战'},
    {id:'workshop', name:'奇想工坊', enemyName:'发条盒怪', hp:32, normalDamage:5, heavyDamage:10, cycle:['normal','heavy','rest'], badge:'工坊巧手'},
    {id:'hill', name:'勇气山丘', enemyName:'石头滚滚', hp:40, normalDamage:5, heavyDamage:12, cycle:['heavy','rest','normal'], badge:'山丘勇气'},
    {id:'bay', name:'发现海湾', enemyName:'泡泡章鱼', hp:48, normalDamage:6, heavyDamage:12, cycle:['normal','normal','heavy','rest'], badge:'海湾发现'},
    {id:'garden', name:'暖心花园', enemyName:'荆棘毛球', hp:56, normalDamage:6, heavyDamage:14, cycle:['heavy','normal','rest'], badge:'花园守护'},
    {id:'town', name:'自理小镇', enemyName:'积木大怪', hp:64, normalDamage:7, heavyDamage:16, cycle:['normal','heavy','rest'], badge:'小镇伙伴'}
  ].map(stage => Object.freeze({...stage, cycle:Object.freeze(stage.cycle)})));
  const PETS = Object.freeze([
    {id:'turtle', name:'乌龟'}, {id:'elephant', name:'大象'}, {id:'lion', name:'狮子'},
    {id:'tiger', name:'老虎'}, {id:'seal', name:'海狮'}
  ].map(pet => Object.freeze(pet)));
  const SKILLS = Object.freeze(Object.fromEntries(PETS.map((pet, index) => [pet.id, Object.freeze({
    name:['龟壳冲撞','长鼻旋风','勇气吼吼','虎虎飞扑','水花拍击'][index],
    damageMultiplier:2, cooldownTurns:2
  })])));
  const SESSION_FIELDS = Object.freeze(['id','memberId','petType','level','stageId','round','playerHP','maxHP','enemyHP','cooldown','status','events']);
  const EVENT_FIELDS = Object.freeze(['round','action','playerDamage','enemyAction','enemyDamage']);
  const CLEAR_FIELDS = Object.freeze(['stageId','clearedAt','petType','level']);
  const UNSAFE_KEYS = Object.freeze(['__proto__','prototype','constructor']);

  function error(code) {
    const result = new Error(code);
    result.code = code;
    return result;
  }
  function record(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
    const prototype = Object.getPrototypeOf(value);
    return prototype === null || Object.getPrototypeOf(prototype) === null;
  }
  function safeRecord(value) {
    return record(value) && Reflect.ownKeys(value).every(key => typeof key === 'string' && !UNSAFE_KEYS.includes(key));
  }
  function exactKeys(value, fields) {
    return safeRecord(value) && Reflect.ownKeys(value).length === fields.length && fields.every(field => Object.hasOwn(value, field));
  }
  function list(value, max) {
    if (!Array.isArray(value) || value.length > max || Reflect.ownKeys(value).length !== value.length+1) return false;
    for (let index=0; index<value.length; index++) if (!Object.hasOwn(value,index)) return false;
    return true;
  }
  function integer(value, min, max) {
    return Number.isSafeInteger(value) && value >= min && value <= max;
  }
  function petId(value) {
    const canonical = value === 'sea-lion' ? 'seal' : value;
    return PETS.some(pet => pet.id === canonical) ? canonical : null;
  }
  function stageFor(id) { return STAGES.find(stage => stage.id === id); }
  function validStart(value) {
    return safeRecord(value) && typeof value.id === 'string' && /^[A-Za-z0-9_.:-]{1,160}$/.test(value.id) &&
      !UNSAFE_KEYS.includes(value.id) && MEMBERS.includes(value.memberId) && petId(value.petType) !== null &&
      integer(value.level, 1, 5) && stageFor(value.stageId) !== undefined;
  }
  function validTimestamp(value) {
    if (typeof value !== 'string') return false;
    const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,9})?(Z|[+-]\d{2}:\d{2})$/.exec(value);
    if (!match) return false;
    const [, year, month, day, hour, minute, second, zone] = match;
    const y = Number(year), m = Number(month), d = Number(day);
    const leap = y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
    const days = [31, leap ? 29 : 28,31,30,31,30,31,31,30,31,30,31];
    if (!integer(m,1,12) || !integer(d,1,days[m-1]) || Number(hour)>23 || Number(minute)>59 || Number(second)>59) return false;
    if (zone !== 'Z' && (Number(zone.slice(1,3))>23 || Number(zone.slice(4,6))>59)) return false;
    return Number.isFinite(Date.parse(value));
  }

  function createProgress() {
    return Object.fromEntries(MEMBERS.map(id => [id, {clears:[]} ]));
  }
  function validProgress(progress) {
    if (!exactKeys(progress, MEMBERS)) return false;
    return MEMBERS.every(id => {
      const member = progress[id];
      if (!exactKeys(member, ['clears']) || !list(member.clears, STAGES.length)) return false;
      // A strict prefix rules out duplicate records, gaps, unknown IDs and out-of-order clears.
      for (let index=0; index<member.clears.length; index++) {
        const clear = member.clears[index];
        if (!exactKeys(clear, CLEAR_FIELDS) || clear.stageId !== STAGES[index].id ||
            !validTimestamp(clear.clearedAt) || petId(clear.petType) === null || !integer(clear.level,1,5)) return false;
      }
      return true;
    });
  }
  function copyProgress(progress) {
    return Object.fromEntries(MEMBERS.map(id => [id, {clears:progress[id].clears.map(clear => ({...clear}))}]));
  }
  // This validates only the battle extension and main version. Existing family/world validators
  // remain responsible for the other archive fields, including supported legacy world schemas.
  function validateArchive(archive) {
    if (!safeRecord(archive)) throw error('INVALID_BATTLE_ARCHIVE');
    if ((Number.isInteger(archive.version) && archive.version > 7) ||
        (Number.isInteger(archive.battleVersion) && archive.battleVersion > 1)) throw error('UNSUPPORTED_ARCHIVE_VERSION');
    const version = Object.hasOwn(archive,'version') ? archive.version : 1;
    if (!integer(version,1,7)) throw error('INVALID_BATTLE_ARCHIVE');
    if (version < 7) {
      if (Object.hasOwn(archive,'battleVersion') || Object.hasOwn(archive,'battleProgress')) throw error('INVALID_BATTLE_ARCHIVE');
    } else if (archive.battleVersion !== 1 || !Object.hasOwn(archive,'battleVersion') ||
               !Object.hasOwn(archive,'battleProgress') || !validProgress(archive.battleProgress)) {
      throw error('INVALID_BATTLE_ARCHIVE');
    }
    return true;
  }
  function upgradeArchive(archive) {
    validateArchive(archive);
    return {...archive, version:7, battleVersion:1,
      battleProgress:archive.version === 7 ? copyProgress(archive.battleProgress) : createProgress()};
  }
  function canEnter(progress, memberId, stageId) {
    if (!validProgress(progress) || !MEMBERS.includes(memberId)) return false;
    const index = STAGES.findIndex(stage => stage.id === stageId);
    return index >= 0 && index <= progress[memberId].clears.length;
  }

  function start(options) {
    if (!validStart(options)) throw error('INVALID_BATTLE_START');
    const maxHP = 40 + 8 * (options.level - 1);
    return {id:options.id, memberId:options.memberId, petType:petId(options.petType), level:options.level,
      stageId:options.stageId, round:1, playerHP:maxHP, maxHP, enemyHP:stageFor(options.stageId).hp,
      cooldown:0, status:'playing', events:[]};
  }
  function currentIntent(session) {
    const stage = stageFor(session.stageId);
    const type = stage.cycle[(session.round-1) % stage.cycle.length];
    const damage = type === 'normal' ? stage.normalDamage : type === 'heavy' ? stage.heavyDamage : 0;
    return {type, damage, defendedDamage:Math.ceil(damage/4)};
  }
  function transition(session, action) {
    const attack = 8 + 2 * (session.level - 1);
    const playerDamage = Math.min(session.enemyHP, action === 'skill' ? attack * 2 : action === 'attack' ? attack : 0);
    const enemyHP = session.enemyHP - playerDamage;
    let playerHP = session.playerHP, enemyAction = null, enemyDamage = 0, status = 'playing';
    if (enemyHP === 0) status = 'won';
    else {
      const forecast = currentIntent(session);
      enemyAction = forecast.type;
      enemyDamage = Math.min(playerHP, action === 'defend' ? forecast.defendedDamage : forecast.damage);
      playerHP -= enemyDamage;
      if (playerHP === 0) status = 'lost';
      else if (session.round === 30) status = 'rest';
    }
    return {...session, playerHP, enemyHP, status,
      round:status === 'playing' ? session.round+1 : session.round,
      cooldown:action === 'skill' ? 2 : Math.max(0,session.cooldown-1),
      events:[...session.events, {round:session.round, action, playerDamage, enemyAction, enemyDamage}]};
  }
  function validSession(session) {
    if (!exactKeys(session,SESSION_FIELDS) || !validStart(session) || !integer(session.round,1,30) ||
        !integer(session.playerHP,0,72) || !integer(session.maxHP,40,72) ||
        !integer(session.enemyHP,0,stageFor(session.stageId).hp) || !integer(session.cooldown,0,2) ||
        !['playing','won','lost','rest'].includes(session.status) || !list(session.events,30)) return false;
    // Reconstruct from the real transitions instead of trusting plausible-looking won/HP fields.
    // A session is memory-only: at most 30 small events makes full validation inexpensive.
    let replay = start(session);
    for (const event of session.events) {
      if (!exactKeys(event,EVENT_FIELDS) || replay.status !== 'playing' || !ACTIONS.includes(event.action) ||
          (event.action === 'skill' && replay.cooldown !== 0)) return false;
      replay = transition(replay,event.action);
      const expected = replay.events[replay.events.length-1];
      if (!EVENT_FIELDS.every(field => event[field] === expected[field])) return false;
    }
    return SESSION_FIELDS.every(field => field === 'events' || session[field] === replay[field]);
  }
  function intent(session) {
    if (!validSession(session)) throw error('INVALID_BATTLE_SESSION');
    return session.status === 'playing' ? currentIntent(session) : null;
  }
  function step(session, action, expectedTurn) {
    const reject = reason => ({ok:false, session, reason});
    if (!validSession(session)) return reject('INVALID_BATTLE_SESSION');
    if (session.status !== 'playing') return reject('SESSION_FINISHED');
    if (!integer(expectedTurn,1,30)) return reject('INVALID_TURN');
    if (expectedTurn !== session.round) return reject('STALE_TURN');
    if (!ACTIONS.includes(action)) return reject('INVALID_ACTION');
    if (action === 'skill' && session.cooldown !== 0) return reject('SKILL_COOLDOWN');
    return {ok:true, session:transition(session,action)};
  }
  function recordClear(progress, session, clearedAt) {
    if (!validProgress(progress)) throw error('INVALID_BATTLE_PROGRESS');
    if (!validSession(session)) throw error('INVALID_BATTLE_SESSION');
    if (session.status !== 'won') throw error('BATTLE_NOT_WON');
    if (!validTimestamp(clearedAt)) throw error('INVALID_CLEARED_AT');
    if (!canEnter(progress,session.memberId,session.stageId)) throw error('STAGE_LOCKED');
    const next = copyProgress(progress);
    const clears = next[session.memberId].clears;
    if (clears.some(clear => clear.stageId === session.stageId)) return {progress:next, firstClear:false};
    clears.push({stageId:session.stageId, clearedAt, petType:petId(session.petType), level:session.level});
    return {progress:next, firstClear:true};
  }

  const api = Object.freeze({STAGES, PETS, SKILLS, createProgress, validateArchive, upgradeArchive,
    canEnter, start, intent, step, recordClear});
  root.BattleModel = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(globalThis);
