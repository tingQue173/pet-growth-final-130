// Archive checks run before migration or any replacement of the live family state.
const ARCHIVE_MAX_BYTES = 8_000_000;
function validateFamilyVersion(value) {
  if (Number.isInteger(value.version) && value.version>7) throw unsupportedArchiveVersion('这是更新版本的档案，请使用支持它的页面');
  if (Object.hasOwn(value,'version') && (!Number.isInteger(value.version) || value.version < 1 || value.version > 7)) throw new Error('这是更新版本的档案，请使用支持它的页面');
  try { BattleModel.validateArchive(value); }
  catch(error) {
    if(error.code==='UNSUPPORTED_ARCHIVE_VERSION') throw unsupportedArchiveVersion('这是更新版本的战斗档案，需要更新页面后继续');
    throw error;
  }
}
function validateFamilyArchive(value) {
  if (value && typeof value==='object' && !Array.isArray(value)) validateFamilyVersion(value);
  validateWorldExtension(value);
  const fail = message => { throw new Error(message); };
  if (!value || Array.isArray(value) || typeof value !== 'object') fail('文件里没有家庭档案');
  const ids=['dad','mom','brother','sister'];
  for(const key of ['members','tasks','rewards','history','penalties']) if(!Array.isArray(value[key])) fail(`档案缺少 ${key} 列表`);
  if(value.members.length!==4 || new Set(value.members.map(m=>m?.id)).size!==4 || !value.members.every(m=>ids.includes(m?.id))) fail('档案必须包含爸爸、妈妈、哥哥、妹妹各一位');
  const safeId = id => typeof id==='string' && /^[A-Za-z0-9_-]{1,160}$/.test(id);
  const integer = (n,min=0,max=1_000_000_000) => Number.isSafeInteger(n)&&n>=min&&n<=max;
  const text = (v,max=2000) => typeof v==='string'&&v.length<=max;
  const visit=(v,depth=0)=>{
    if(depth>18) fail('档案层级过深');
    if(typeof v==='string'&&v.length>100000) fail('档案文字过长');
    if(typeof v==='number'&&!Number.isFinite(v)) fail('档案包含无效数字');
    if(v&&typeof v==='object') for(const [key,item] of Object.entries(v)) {
      if(['__proto__','prototype','constructor'].includes(key)) fail('档案包含不支持的字段');
      if(['color','soft','shell'].includes(key)&&item!=null&&!/^#[a-f0-9]{6}$/i.test(item)) fail('档案包含不支持的颜色');
      visit(item,depth+1);
    }
  };
  visit(value);
  for(const member of value.members) {
    if(!text(member.name,30)||/[<>&"']/.test(member.name)) fail('成员名字格式不正确');
    for(const field of ['points','growth','energy','reviveProgress','streak']) if(member[field]!==undefined&&!integer(member[field])) fail('成员积分或活力格式不正确');
    if(!integer(member.points)) fail('成员积分缺失');
    for(const field of ['symbol','title']) if(member[field]!==undefined&&(!text(member[field],80)||/[<>&"']/.test(member[field]))) fail('成员标签格式不正确');
  }
  const limits={tasks:2000,rewards:1000,penalties:1000,history:20000,works:10000,weeklyReviews:10000,projectArchives:10000};
  for(const [key,limit] of Object.entries(limits)) {
    const list=value[key]||[];
    if(!Array.isArray(list)||list.length>limit) fail(`${key} 数量超出支持范围`);
    if(list.some(item=>!item||!safeId(item.id))||new Set(list.map(item=>item.id)).size!==list.length) fail(`${key} 含有重复或无效编号`);
    if(list.some(item=>item.memberId!=null&&!ids.includes(item.memberId)&&!(key==='penalties'&&item.memberId==='all'))) fail(`${key} 引用了不存在的家庭成员`);
  }
  for(const task of value.tasks) {
    if(!ids.includes(task.memberId)||!text(task.title,200)||!text(task.desc,2000)||!integer(task.points)||!['short','long'].includes(task.type)||!integer(task.progress||0,0,100)) fail('任务内容或积分格式不正确');
    if(task.cycle&&!['daily','weekly','once'].includes(task.cycle)) fail('任务周期不正确');
    for(const key of ['groupId','missionId','planKey','guidePlanKey']) if(task[key]!=null&&!safeId(task[key])) fail('任务关联编号不正确');
    if(task.icon!=null&&(!text(task.icon,40)||/[<>]/.test(task.icon))) fail('任务图标格式不正确');
    if(task.guide&&(!Array.isArray(task.guide.checked)||task.guide.checked.some(v=>!['0','1','2'].includes(v))||!text(task.guide.note||'',500))) fail('任务步骤记录格式不正确');
  }
  for(const reward of value.rewards) if(!text(reward.title,200)||!integer(reward.cost,1)||(reward.emoji!=null&&(!text(reward.emoji,40)||/[<>]/.test(reward.emoji)))) fail('心愿内容或费用格式不正确');
  for(const penalty of value.penalties) if(!text(penalty.title,200)||!integer(penalty.points,1)) fail('家庭约定内容不正确');
  for(const entry of value.history) if(!integer(entry.score,-1_000_000_000)||!text(entry.action,200)||!text(entry.detail,4000)||!Number.isFinite(Date.parse(entry.time))) fail('历史记录格式不正确');
  if(value.settings?.dailyEnergyDecay!==undefined&&typeof value.settings.dailyEnergyDecay!=='boolean') fail('活力设置格式不正确');
  for(const review of value.weeklyReviews||[]) {
    if(!/^\d{4}-\d{2}-\d{2}$/.test(review.week)||!ids.includes(review.memberId)||['favorite','tried','quote','next'].some(key=>!text(review[key]||'',500))) fail('每周回顾格式不正确');
  }
  if(value.dailyPlans) {
    if(typeof value.dailyPlans!=='object'||Array.isArray(value.dailyPlans)) fail('今日选择格式不正确');
    for(const [date,day] of Object.entries(value.dailyPlans)) {
      if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!day||typeof day!=='object'||Array.isArray(day)) fail('今日选择日期不正确');
      for(const [id,tasks] of Object.entries(day)) if(!ids.includes(id)||!Array.isArray(tasks)||tasks.some(task=>!safeId(task))) fail('今日选择成员或任务格式不正确');
    }
  }
  return true;
}
function archiveCandidates(input) {
  const entries=Array.isArray(input)?input:[input];
  if(!entries.length||entries.length>200) throw new Error('备份包数量超出范围，请选择单独的档案');
  return entries.map(entry=>{
    const value=entry?.state||entry;
    validateFamilyArchive(value);
    return {state:value,at:entry.at||entry.createdAt||'',reason:typeof entry.reason==='string'?entry.reason:'导入的家庭档案'};
  });
}
function archiveSummary(value) {
  const dates=[...value.history,...(value.works||[])].map(item=>Date.parse(item.time)).filter(Number.isFinite).sort((a,b)=>a-b);
  const dateRange=dates.length ? `${new Date(dates[0]).toLocaleDateString('zh-CN')} 至 ${new Date(dates[dates.length-1]).toLocaleDateString('zh-CN')}` : '尚无带日期的成长记录';
  return {dateRange,tasks:value.tasks.length,history:value.history.length,works:(value.works||[]).length,reviews:(value.weeklyReviews||[]).length,members:value.members.map(member=>({name:member.name,points:member.points,growth:member.growth||0}))};
}
