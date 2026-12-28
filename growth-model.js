// Derived views of saved sources. This module never changes an archive or creates a ledger.
function memoryId(value) {
  return typeof value==='string' && value.trim().length>0 ? value : null;
}

function memoryActivityDate(value) {
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return null;
  const [y,m,d]=value.split('-').map(Number),date=new Date(0);
  date.setUTCFullYear(y,m-1,d);
  return date.getUTCFullYear()===y&&date.getUTCMonth()===m-1&&date.getUTCDate()===d?value:null;
}

function memoryWorkDate(value) {
  if(typeof value!=='string')return null;
  const match=/^(\d{4}-\d{2}-\d{2})(?:T(\d{2}):(\d{2}):(\d{2})(?:\.(\d+))?(Z|[+-]\d{2}:\d{2}))?$/.exec(value);
  if(!match||!memoryActivityDate(match[1]))return null;
  if(match[2]===undefined)return match[1];
  if(Number(match[2])>23||Number(match[3])>59||Number(match[4])>59)return null;
  const zone=match[6];
  if(zone!=='Z'&&(Number(zone.slice(1,3))>23||Number(zone.slice(4,6))>59))return null;
  return Number.isFinite(Date.parse(value))?match[1]:null;
}

function memoryRecordedTime(value) {
  return memoryWorkDate(value)===null?null:Date.parse(value);
}

// Archive records are JSON data. Sorting object keys avoids treating equivalent
// copies from different serializers as contradictory sources.
function memoryCanonical(value) {
  if(Array.isArray(value))return `[${value.map(memoryCanonical).join(',')}]`;
  if(value&&typeof value==='object')return `{${Object.keys(value).sort().map(key=>`${JSON.stringify(key)}:${memoryCanonical(value[key])}`).join(',')}}`;
  return JSON.stringify(value);
}

function memorySourceRecords(records) {
  const rows=[],byId=new Map();
  (Array.isArray(records)?records:[]).forEach((value,index)=>{
    if(!value||typeof value!=='object'||Array.isArray(value))return;
    const id=memoryId(value.id);
    if(id===null){rows.push({value,index,conflict:false});return;}
    const canonical=memoryCanonical(value);
    const group=byId.get(id);
    if(!group){
      const row={value,index,conflict:false};
      byId.set(id,{canonical:new Set([canonical]),rows:[row]});
      rows.push(row);
    } else if(!group.canonical.has(canonical)) {
      const row={value,index,conflict:true};
      group.canonical.add(canonical);
      group.rows.push(row);
      rows.push(row);
      for(const item of group.rows)item.conflict=true;
    }
  });
  return rows;
}

function memorySourceKey(type,row) {
  const id=memoryId(row.value.id);
  return id===null?`${type}:index:${row.index}`:`${type}:id:${JSON.stringify(id)}${row.conflict?`:index:${row.index}`:''}`;
}

function memoryStamp(entry) {
  const taskId=memoryId(entry.taskId),date=memoryActivityDate(entry.activityDate);
  return taskId&&date?`${taskId}:${date}`:null;
}

function memorySort(a,b) {
  if(a.sortDay!==b.sortDay){
    if(a.sortDay===null)return 1;
    if(b.sortDay===null)return -1;
    return a.sortDay>b.sortDay?-1:1;
  }
  if(a.sortTime!==b.sortTime)return b.sortTime-a.sortTime;
  if(a.sourceType!==b.sourceType)return a.sourceType<b.sourceType?-1:1;
  const aid=a.sourceId||'',bid=b.sourceId||'';
  if(aid!==bid)return aid<bid?-1:1;
  return a.index-b.index;
}

function buildMemories(archive,memberId) {
  const works=memorySourceRecords(archive?.works).filter(row=>row.value.memberId===memberId&&['creation','artwork','discovery'].includes(row.value.kind));
  const histories=memorySourceRecords(archive?.history).filter(row=>row.value.memberId===memberId&&['completion','project-step'].includes(row.value.eventKind));
  const historyByStamp=new Map(),workByStamp=new Map();
  const append=(index,key,row)=>{if(key){const items=index.get(key)||[];items.push(row);index.set(key,items);}};
  for(const row of histories)append(historyByStamp,memoryStamp(row.value),row);
  for(const row of works)if(row.value.kind==='discovery'&&typeof row.value.stamp==='string'&&row.value.stamp.length)append(workByStamp,row.value.stamp,row);
  const usedWorks=new Set(),items=[];
  for(const row of histories){
    const source=row.value,stamp=memoryStamp(source);
    const possible=stamp?workByStamp.get(stamp)||[]:[];
    const unique=stamp&&historyByStamp.get(stamp)?.length===1&&possible.length===1&&
      !row.conflict&&!possible[0].conflict&&memoryId(source.id)!==null&&memoryId(possible[0].value.id)!==null;
    const card=unique?possible[0]:null;
    if(card)usedWorks.add(card);
    items.push({
      key:memorySourceKey('history',row),memberId,category:'real',sourceType:'history',
      sourceId:memoryId(source.id),workId:card?memoryId(card.value.id):null,historyId:memoryId(source.id),
      title:typeof source.action==='string'&&source.action.trim()?source.action:typeof source.detail==='string'&&source.detail.trim()?source.detail:'现实记录',
      note:typeof source.detail==='string'?source.detail:'',dateKey:memoryActivityDate(source.activityDate),
      realm:card&&typeof card.value.realm==='string'?card.value.realm:null,
      conflict:row.conflict||Boolean(stamp&&possible.length&&(!unique))
    });
    const date=memoryActivityDate(source.activityDate);
    items[items.length-1].index=row.index;
    items[items.length-1].sortDay=date;
    items[items.length-1].sortTime=date?memoryRecordedTime(source.time)??Date.parse(date):0;
  }
  for(const row of works){
    if(usedWorks.has(row))continue;
    const source=row.value,stamp=source.kind==='discovery'&&typeof source.stamp==='string'?source.stamp:null;
    const possible=stamp?historyByStamp.get(stamp)||[]:[];
    items.push({
      key:memorySourceKey('work',row),memberId,category:source.kind==='discovery'?'memorial':'creation',sourceType:'work',
      sourceId:memoryId(source.id),workId:memoryId(source.id),historyId:null,
      title:typeof source.title==='string'&&source.title.trim()?source.title:'作品',
      note:typeof source.note==='string'?source.note:'',dateKey:memoryWorkDate(source.time),
      realm:typeof source.realm==='string'?source.realm:null,
      conflict:row.conflict||Boolean(stamp&&possible.length)
    });
    const instant=memoryRecordedTime(source.time);
    items[items.length-1].index=row.index;
    items[items.length-1].sortDay=instant===null?null:new Date(instant).toISOString().slice(0,10);
    items[items.length-1].sortTime=instant??0;
  }
  items.sort(memorySort);
  return items.map(({index,sortDay,sortTime,...item})=>item);
}

function findUniqueWork(works,id) {
  if(memoryId(id)===null)return {status:'missing',work:null};
  let work=null,canonical=null;
  for(const item of Array.isArray(works)?works:[]){
    if(!item||typeof item!=='object'||Array.isArray(item)||item.id!==id)continue;
    const next=memoryCanonical(item);
    if(work===null){work=item;canonical=next;}
    else if(next!==canonical)return {status:'conflict',work:null};
  }
  return work===null?{status:'missing',work:null}:{status:'ok',work};
}

function galleryPlain(value) {
  return typeof value==='string'?value.replace(/<!--[\s\S]*?(?:-->|$)|<![^>]*>|<\?[^>]*>|<\/?[a-z][^>]*>/gi,'').normalize('NFKC').toLocaleLowerCase().replace(/\s+/g,' ').trim():'';
}

function selectGalleryWorks(works,filters={}) {
  const memberId=filters.memberId??'all',realm=filters.realm??'all',recipientId=filters.recipientId??null;
  const query=galleryPlain(filters.query??'');
  const limit=typeof filters.limit==='number'&&Number.isFinite(filters.limit)&&filters.limit>0
    ?Math.max(1,Math.floor(filters.limit)):20;
  const rows=memorySourceRecords(works).filter(({value})=>{
    if(memberId!=='all'&&value.memberId!==memberId)return false;
    if(realm!=='all'&&value.realm!==realm)return false;
    if(recipientId!==null&&(value.kind!=='creation'||value.creation?.type!=='kindness'||value.creation?.payload?.recipient!==recipientId))return false;
    if(!query)return true;
    let summary='';
    try {summary=typeof creationSummary==='function'?creationSummary(value):'';}catch{}
    return galleryPlain([value.title,value.note,summary].filter(item=>typeof item==='string').join(' ')).includes(query);
  });
  rows.sort((a,b)=>{
    const at=memoryRecordedTime(a.value.time),bt=memoryRecordedTime(b.value.time);
    if(at!==bt){if(at===null)return 1;if(bt===null)return -1;return bt-at;}
    return a.index-b.index;
  });
  return {items:rows.slice(0,limit).map(row=>row.value),hasMore:rows.length>limit,total:rows.length};
}

function revisionPair(works,id) {
  const found=findUniqueWork(works,id);
  if(found.status!=='ok')return {current:null,previous:null,status:found.status};
  const current=found.work,source=current.revisionOf;
  if(source===undefined||source===null)return {current,previous:null,status:'root'};
  if(typeof source!=='string'||!source.trim()||source.length>200||source===id)return {current,previous:null,status:'invalid-source'};
  const previous=findUniqueWork(works,source);
  if(previous.status!=='ok')return {current,previous:null,status:previous.status==='missing'?'source-missing':'source-conflict'};
  if(previous.work.memberId!==current.memberId||previous.work.realm!==current.realm||!previous.work.creation||!current.creation)
    return {current,previous:null,status:'invalid-source'};
  const seen=new Set([id]);
  let cursor=previous.work;
  while(cursor&&memoryId(cursor.id)){
    if(seen.has(cursor.id))return {current,previous:null,status:'invalid-source'};
    seen.add(cursor.id);
    const parent=memoryId(cursor.revisionOf);
    if(!parent)break;
    if(parent===id)return {current,previous:null,status:'invalid-source'};
    const next=findUniqueWork(works,parent);
    if(next.status!=='ok')break;
    cursor=next.work;
  }
  return {current,previous:previous.work,status:'ok'};
}
