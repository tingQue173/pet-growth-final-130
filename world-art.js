// Original cut-paper scenery. Rendering only: no DOM, storage, scoring, or URLs.
const WORLD_ART_LAYOUT = Object.freeze({width:1200,height:900,anchors:Object.freeze({
  story:Object.freeze({x:210,y:330}), maker:Object.freeze({x:600,y:260}),
  courage:Object.freeze({x:990,y:330}), nature:Object.freeze({x:990,y:780}),
  kindness:Object.freeze({x:210,y:780}), life:Object.freeze({x:600,y:855})
})});
const escArt = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
let worldArtSerial = 0;
const artPalette = Object.freeze({story:['#eaf0d8','#b6cd8f','#67885c'],maker:['#fff0d8','#edbe80','#b77748'],courage:['#ede5f5','#bfa7d9','#8464a2'],nature:['#e3f2f4','#9dcbd8','#528d9b'],kindness:['#fbe9e9','#e8b8ba','#b87c85'],life:['#f6edcf','#d8c28c','#9c8656']});
const artNum = (value,fallback=0,min=-1000,max=2000) => typeof value==='number' && Number.isFinite(value) ? Math.max(min,Math.min(max,value)) : fallback;
const artGroup = (kind,x,y,scale,body) => `<g data-object="${kind}" transform="translate(${x} ${y}) scale(${scale})">${body}</g>`;
const artLine = d => `<path d="${d}" fill="none" stroke="#7c7968" stroke-width="2" stroke-linecap="round"/>`;
function artText(value,x,y,size=18,anchor='start') {
  return `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" fill="#4f5952" font-family="system-ui, sans-serif">${escArt(value)}</text>`;
}
function artLabel(value,x,y,width=20,lines=2) {
  const chars=Array.from(String(value||''));
  return Array.from({length:Math.min(lines,Math.ceil(chars.length/width))},(_,i)=>artText(chars.slice(i*width,(i+1)*width).join('')+(i===lines-1&&chars.length>width*lines?'…':''),x,y+i*23)).join('');
}
function artSVG(width,height,label,body,extra='') {
  const id=`world-art-${++worldArtSerial}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" class="world-art" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="${id}-title" ${extra}><title id="${id}-title">${escArt(label)}</title><defs><pattern id="${id}-paper" width="19" height="19" patternUnits="userSpaceOnUse"><circle cx="3" cy="4" r=".8" fill="#88785e" opacity=".09"/><path d="m12 13 3-1" stroke="#fff" opacity=".32"/></pattern></defs>${body}<rect width="${width}" height="${height}" fill="url(#${id}-paper)" pointer-events="none"/></svg>`;
}
function artTerrain(x,y,rx,ry,color) {
  return `<g class="world-art-terrain"><ellipse cx="${x+4}" cy="${y+19}" rx="${rx}" ry="${ry}" fill="#486d68" opacity=".13"/><ellipse cx="${x}" cy="${y+9}" rx="${rx}" ry="${ry}" fill="#b69c75"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}"/><path d="M${x-rx*.78} ${y+ry*.12}q${rx*.7} ${ry*.8} ${rx*1.48} 0" fill="none" stroke="#fff8df" stroke-width="3" opacity=".6"/></g>`;
}
function artTree(x,y,scale=1,color='#96b77a') {
  return artGroup('tree',x,y,scale,`<ellipse cy="12" rx="35" ry="9" fill="#65775a" opacity=".13"/><path d="M-7 8-3-83h13L8 8Z" fill="#a77c56"/><path d="m2-34-23-22m28 8 22-23" stroke="#a77c56" stroke-width="8"/><path d="M-4-120c-30-2-40 20-32 35-32 25-9 47 13 43 13 18 36 11 42-1 36 8 45-25 24-39 7-25-20-42-47-38Z" fill="${color}"/><path d="M-26-93q12-19 26-17m-27 47 13-7" fill="none" stroke="#f6f3c6" stroke-width="5" stroke-linecap="round" opacity=".5"/>`);
}
function artHouse(x,y,scale=1,color='#dbae78') {
  return artGroup('house',x,y,scale,`<ellipse cy="8" rx="56" ry="10" fill="#806c50" opacity=".15"/><rect x="-43" y="-70" width="86" height="75" rx="5" fill="#fff2d1"/><path d="m-55-69 55-47 55 47Z" fill="${color}"/><path d="m-52-64 52-45 52 45" fill="none" stroke="#947451" stroke-width="3"/><rect x="-12" y="-34" width="25" height="39" rx="10" fill="#a98464"/><rect x="-33" y="-52" width="19" height="19" rx="3" fill="#b4d9d6"/><rect x="19" y="-52" width="19" height="19" rx="3" fill="#b4d9d6"/>${artLine('M-24-52v19m-9-9h19m14 26h1')}`);
}
// Every piece is drawn locally from a finite vocabulary; options never become markup.
function artPiece(kind,x=0,y=0,scale=1) {
  let body;
  switch(kind) {
    case 'tree': return artTree(x,y,scale);
    case 'house': return artHouse(x,y,scale);
    case 'cloud': body='<path d="M-35 7c-22-3-18-29 0-30 3-28 39-28 47-8 25-9 41 26 17 35Z" fill="#fffdf3"/>';break;
    case 'star': body='<path d="m0-36 11 24 27 3-20 19 5 28L0 24l-25 14 6-28-20-19 28-3Z" fill="#edc86c" stroke="#d4ac50" stroke-width="2"/>';break;
    case 'heart': body='<path d="M0 30C-67-5-24-52 0-22 24-52 67-5 0 30Z" fill="#d99194"/>';break;
    case 'book': body='<path d="M-48-27q26-10 48 1 22-11 48-1v60q-25-8-48 2-23-10-48-2Z" fill="#769f8b"/><path d="M-44-33q22-7 44 3 22-10 44-3v58q-23-6-44 4-21-10-44-4Z" fill="#fff8df"/><path d="M0-29v58m-35-47 24 3m-24 9 24 3m22-3 24-4m-24 16 24-4" fill="none" stroke="#cebfa0" stroke-width="2"/>';break;
    case 'boat': body='<path d="m-43 10 86 0-18 25h-52Z" fill="#b78262"/><path d="M0-49v58" stroke="#7f6e54" stroke-width="4"/><path d="m5-44 32 47H5Z" fill="#fff2cb"/><path d="M-5-33-31 3h26Z" fill="#d69c8b"/><path d="M-49 42q15-8 28 0m13 0q15-8 28 0m13 0q15-8 28 0" fill="none" stroke="#92c3cc" stroke-width="3"/>';break;
    case 'bird': body='<path d="M-26 3q-1-28 26-22 17-18 29 1L43-9l-13 9c-8 30-38 37-56 14l-19 1Z" fill="#d4a05e"/><path d="M-18 1q23-8 27 11-17 5-27-11" fill="#f0c57b"/><circle cx="19" cy="-13" r="3" fill="#4f5952"/>';break;
    case 'whale': body='<path d="M-43 2c-1-38 54-45 72-11l19-15-2 29-14 10C6 50-42 33-43 2Z" fill="#8ab8c6"/><path d="M-33 17q29 20 57 1" fill="none" stroke="#dcebe7" stroke-width="10"/><circle cx="-22" cy="-3" r="3" fill="#485a61"/><path d="M-4-31q-15-19-17-4m17 4q0-21 12-18" fill="none" stroke="#8ab8c6" stroke-width="4"/>';break;
    case 'rabbit': body='<ellipse cx="-13" cy="-32" rx="9" ry="26" fill="#dfc7ac" transform="rotate(-12 -13 -32)"/><ellipse cx="12" cy="-32" rx="9" ry="26" fill="#dfc7ac" transform="rotate(12 12 -32)"/><ellipse cy="9" rx="31" ry="30" fill="#f7e9d6"/><circle cx="-11" cy="5" r="3" fill="#645e55"/><circle cx="11" cy="5" r="3" fill="#645e55"/><path d="m-4 17 4 5 4-5Z" fill="#cd9490"/>';break;
    case 'flower': body='<path d="M0 4v40m0-10q-23-17-23-2 4 13 23 6m0-13q22-19 24-4-1 12-24 9" fill="#89a777" stroke="#789b68" stroke-width="2"/><g fill="#e3a6a6"><circle cy="-21" r="14"/><circle cx="20" cy="-7" r="14"/><circle cx="13" cy="17" r="14"/><circle cx="-13" cy="17" r="14"/><circle cx="-20" cy="-7" r="14"/></g><circle r="13" fill="#f4d589"/>';break;
    case 'envelope': body='<rect x="-43" y="-27" width="86" height="58" rx="5" fill="#fff6df" stroke="#d7bea0" stroke-width="2"/><path d="m-41-24 41 32 41-32m-82 53 28-26m54 26L13 3" fill="none" stroke="#d7bea0" stroke-width="2"/><circle cy="8" r="8" fill="#dca2a2"/>';break;
    case 'mailbox': body='<path d="M0-8v63" stroke="#a68767" stroke-width="10"/><path d="M-30 0v-47q0-31 28-31h37q23 0 23 31V0Z" fill="#d5929d"/><path d="M-30 0v-47q0-31 28-31 26 0 26 31V0Z" fill="#eab5b9"/><path d="M-18-44h30" stroke="#9d6a76" stroke-width="5" stroke-linecap="round"/><path d="M38-38v-37h20v15H38" fill="#edc87a" stroke="#ac895d" stroke-width="2"/>';break;
    case 'gear': body='<path d="m-13-36 26 0 3 12 13-3 13 22-10 9 4 12-22 13-10-9-12 4-13-22 9-10-4-12Z" fill="#b98a59"/><circle r="18" fill="#f4d9a6"/><circle r="7" fill="#a67850"/>';break;
    case 'tool': body='<path d="m-28 31 44-49" stroke="#8ba8a4" stroke-width="12" stroke-linecap="round"/><path d="M9-34c-20 12-9 39 9 32 22-3 21-23 15-33l-9 18-13-6Z" fill="#acc4bc"/>';break;
    case 'box': case 'block': body='<path d="m-31-23 45-9 20 16-44 10Z" fill="#efd59b"/><path d="m-31-23 21 17v42l-21-17Z" fill="#bd8959"/><path d="m-10-6 44-10v43l-44 9Z" fill="#dcaf73"/>';break;
    case 'wheel': body='<circle r="30" fill="#738f91"/><circle r="20" fill="#d2dfd4"/><path d="M0-20v40m-20-20h40m-34-14 28 28m-28 0 28-28" stroke="#738f91" stroke-width="3"/><circle r="7" fill="#c49968"/>';break;
    case 'button': body='<circle r="26" fill="#d69889"/><circle r="19" fill="none" stroke="#efc8b3" stroke-width="3"/><g fill="#956f63"><circle cx="-6" cy="-6" r="3"/><circle cx="6" cy="-6" r="3"/><circle cx="-6" cy="6" r="3"/><circle cx="6" cy="6" r="3"/></g>';break;
    case 'divider': body='<rect x="-6" y="-38" width="12" height="76" rx="3" fill="#93b3a7"/><path d="M-2-31v62" stroke="#cfe1c9" stroke-width="2"/>';break;
    case 'label': body='<path d="m-37-21 55 0 19 21-19 21h-55Z" fill="#fff2c8" stroke="#d6b97c" stroke-width="2"/><circle cx="22" r="4" fill="#bb9e6b"/>';break;
    case 'flag': body='<path d="M-12 41v-87" stroke="#987858" stroke-width="5"/><path d="m-9-44 55 10-19 17 14 17-50-11Z" fill="#c799be"/><path d="m-27 44 31-1" stroke="#9c9c7f" stroke-width="5" stroke-linecap="round"/>';break;
    case 'bridge': body='<path d="M-65 5q65 30 130 0v14q-65 32-130 0Z" fill="#ad8e68"/><path d="M-65-16q65 30 130 0" fill="none" stroke="#c2a576" stroke-width="5"/><path d="M-65-23v40m26-31v37m26-33v40m26-40v40m26-47v37m26-47v40" stroke="#e7c99b" stroke-width="6"/>';break;
    case 'shell': body='<path d="M0 26C-90-1-29-60 0-29 29-60 90-1 0 26Z" fill="#e7c4ae"/><path d="M0 25-26-19M0 25 0-26M0 25 26-19" stroke="#c8a28e" stroke-width="2"/>';break;
    case 'lighthouse': body='<path d="m-26 32 9-118h34l9 118Z" fill="#fff4db"/><path d="m-23 7 3-25h40l3 25Zm5-49 2-24h32l2 24Z" fill="#cb9c8c"/><path d="m-26-86 0-28h52v28Z" fill="#a8cdd0" stroke="#608e97" stroke-width="3"/><path d="m-33-116 33-23 33 23Z" fill="#6f999f"/><path d="M-37-83h74M0-113v25" stroke="#608e97" stroke-width="4"/>';break;
    case 'shelf': body='<rect x="-65" y="-54" width="130" height="102" rx="7" fill="#e4c697" stroke="#b7966b" stroke-width="4"/><path d="M-60-8H60M-60 42H60M0-50v90" stroke="#b7966b" stroke-width="5"/>';break;
    case 'car': body='<path d="m-40 9 8-29h41l18 19 17 5v22h-84Z" fill="#d19b7d"/><path d="m-24-15-5 15h45L4-15Z" fill="#cce0d8"/><circle cx="-23" cy="25" r="11" fill="#667e7a"/><circle cx="26" cy="25" r="11" fill="#667e7a"/>';break;
    case 'ball': body='<circle r="30" fill="#e7b875"/><path d="M-28-8q35-4 45 32M-13-27q-3 30 40 39M-25 16q25 5 34-43" fill="none" stroke="#fff0c5" stroke-width="5"/>';break;
    case 'bear': body='<g fill="#b38a68"><circle cx="-23" cy="-24" r="12"/><circle cx="23" cy="-24" r="12"/><ellipse cy="13" rx="25" ry="31"/><circle cy="-10" r="29"/></g><ellipse cy="2" rx="15" ry="11" fill="#e7cfab"/><circle cx="-10" cy="-13" r="3" fill="#574f45"/><circle cx="10" cy="-13" r="3" fill="#574f45"/><circle cy="-1" r="4" fill="#574f45"/>';break;
    case 'duck': body='<path d="M-34 0q12 6 20-3-14-36 15-35 30-1 20 30 21 30-13 37-44 7-42-29Z" fill="#edcd74"/><path d="m20-26 20 7-21 7Z" fill="#cf9564"/><circle cx="9" cy="-24" r="3" fill="#635e50"/>';break;
    default: body='<circle r="18" fill="#dedcc8"/><path d="M-7 0H7" stroke="#aaa88f" stroke-width="3"/>';kind='pebble';
  }
  return artGroup(kind,x,y,scale,body);
}
function worldObjectSVG(kind,options={}) {
  const opts=options&&typeof options==='object'?options:{};
  return artSVG(160,180,'创作小物件',artPiece(kind,80+artNum(opts.x,0,-20,20),100+artNum(opts.y,0,-20,20),artNum(opts.scale,1,.2,1.2)));
}
// Small, text-free silhouettes retain the actual work's finite visual choices.
// Titles and authors are HTML next to this illustration, so they never shrink.
function worldCreationMarkerSVG(creation) {
  const realm=creation.type,p=normalizeSceneDraft(realm,{payload:creation.payload}).payload,c=artPalette[realm];
  let body='';
  if(realm==='story') body=artPiece('book',80,114,.88)+artPiece(p.character,79,69,.8)+artPiece(p.frames[0].symbol,125,124,.3);
  if(realm==='maker') body=p.parts.map(part=>artPiece(part.kind,18+part.x*.2,42+part.y*.28,.38)).join('');
  if(realm==='kindness') body=`<rect x="15" y="25" width="130" height="125" rx="9" fill="${{thanks:'#fff3df',sun:'#fff1bb',rain:'#e4eff4',cloud:'#eef2e7'}[p.mood]}"/>${artPiece('envelope',80,105,1)}${artPiece(p.decoration,80,65,.58)}`;
  if(realm==='nature') body=p.rows.filter(row=>row.name).map((row,i)=>artPiece(({纸船:'boat',树叶:'tree',小木块:'box'})[row.name]||'label',35+i*45,105,.4)).join('');
  if(realm==='life') body=artPiece('shelf',80,106,.85)+p.items.filter(item=>item.group>=0).map((item,i)=>artPiece(item.kind,45+(item.group%3)*35,85+(Math.floor(i/3)%2)*35,.25)).join('');
  if(realm==='courage') body='<path d="M25 140Q140 128 76 45" fill="none" stroke="#eee1c5" stroke-width="18"/>'+artPiece(p.choice==='rest'?'cloud':p.choice==='help'?'heart':p.choice==='change'?'wheel':'flag',80,92,.8);
  return artSVG(160,180,worldScene(realm).workLabel,`<rect x="4" y="4" width="152" height="172" rx="15" fill="${c[0]}"/>${body}`,'data-art="work-marker"');
}
function artRoom(realm) {
  const c=artPalette[realm];
  let objects='';
  if(realm==='story') objects=artTree(137,282,1.2)+artTree(624,284,1.5,'#87a573')+
    artGroup('book-tree',353,262,1,`<path d="M-46 35q26-58 17-136L7-149 35-96q-12 77 25 131Z" fill="#b18a62"/><path d="M-15-26-92-71m110 8 86-69" stroke="#b18a62" stroke-width="19"/><path d="M-104-62c-85-64-11-139 56-128 23-62 114-38 119 13 81-17 125 80 67 117-44 34-203 35-242-2Z" fill="#a1b982"/><path d="M-19 33v-47q20-26 39 0v47" fill="#795e49"/>${artPiece('book',-53,-94,.78)}${artPiece('book',53,-131,.8)}${artPiece('bird',106,-192,.6)}`)+artPiece('book',224,326,.82)+artPiece('bird',563,311,.6)+artPiece('flower',101,350,.5);
  if(realm==='maker') objects=artGroup('workshop',310,255,1,`<rect x="-122" y="-117" width="242" height="145" rx="9" fill="#f9dfb0"/><path d="m-139-116 80-62 193 41-13 21Z" fill="#cc8d60"/><rect x="85" y="-170" width="20" height="37" fill="#b17f5e"/><path d="M-91-82H85V-8H-91Z" fill="#c5aa80"/><path d="M-90-77H85M-90-50H85M-90-23H85" stroke="#e5caa0" stroke-width="2"/>${artPiece('tool',-63,-46,.6)}${artPiece('gear',8,-45,.7)}<path d="M-108 0H108v15H-108Z" fill="#a67e58"/><path d="M-94 14v46m190-46v46" stroke="#957153" stroke-width="12"/>${artPiece('box',54,-14,.72)}`)+artPiece('gear',536,220,1.3)+artPiece('wheel',524,320,.9)+artPiece('box',158,329,.8)+artPiece('tool',628,304,.9)+artTree(647,234,.7,'#b8bc82');
  if(realm==='courage') objects=artGroup('hill',375,311,1,`<path d="M-267 0q5-121 127-158 81-20 121-98 63 52 93 140 88-14 157 116Z" fill="#b6a5cf"/><path d="M-94 0q-105-50-33-86 143-30 100-133" fill="none" stroke="#ede1cc" stroke-width="23" stroke-linecap="round"/><path d="m-41-221 25-34 29 49-31-11Z" fill="#ece2f1"/>`)+artPiece('flag',362,106,.7)+artPiece('bridge',365,307,1)+artPiece('flag',203,281,.45)+artTree(615,295,1,'#9d9eb3')+artHouse(574,335,.42,'#ae91b5')+artPiece('star',450,214,.38);
  if(realm==='nature') objects=`<path d="M78 295q176-73 306-16 115 37 308-13l-52 79q-284 95-562-50Z" fill="#95c9d2"/><path d="M98 304q182-45 262-7m56 9q102 18 216-21M187 335q192-29 322 6" fill="none" stroke="#e4f2e7" stroke-width="5" stroke-linecap="round"/>`+artPiece('lighthouse',535,239,1.1)+artPiece('boat',284,303,1)+artPiece('shell',434,352,.55)+artGroup('observation-card',140,245,1,`<rect x="-45" y="-70" width="90" height="83" rx="5" fill="#fff8de" transform="rotate(-7)"/>${artPiece('shell',0,-28,.55)}<path d="M-32 18v34m58-36v35" stroke="#a58b66" stroke-width="5"/>`)+artTree(628,257,.8,'#99b8a3');
  if(realm==='kindness') objects=`<path d="M211 310q-24-170 85-189 142-43 187 12 43 44 23 170" fill="none" stroke="#b7b48a" stroke-width="15"/><path d="M207 231q150-44 305 2" fill="none" stroke="#b7b48a" stroke-width="6"/>`+artPiece('mailbox',339,274,1.4)+artPiece('envelope',520,298,.8)+[130,194,562,628].map((x,i)=>artPiece('flower',x,286+(i%2)*46,.9)).join('')+artPiece('heart',381,121,.6)+artTree(96,232,.9,'#c6aaa0')+artPiece('envelope',424,194,.48);
  if(realm==='life') objects=`<path d="M122 311H621" stroke="#f7eed3" stroke-width="42" stroke-linecap="round"/><path d="M122 311H621" stroke="#c6b98c" stroke-width="2" stroke-dasharray="9 12"/>`+artHouse(189,266,1.2,'#c8aa63')+artHouse(407,240,.85,'#b3b285')+artPiece('shelf',579,273,1)+artPiece('bear',547,240,.35)+artPiece('book',608,288,.37)+artPiece('car',367,330,.8)+artPiece('block',599,336,.6)+artTree(85,275,.8,'#a8b680');
  return `<g data-scene="${realm}">${artTerrain(380,310,331,88,c[1])}<path d="M106 302q261-72 545 0" fill="none" stroke="${c[0]}" stroke-width="19" opacity=".65"/>${objects}</g>`;
}
function sceneLandscapeSVG(realm) {
  requireWorldScene(realm);
  return artSVG(760,440,worldScene(realm).title,`<rect width="760" height="440" rx="28" fill="${artPalette[realm][0]}"/><circle cx="638" cy="76" r="35" fill="#fff9dc"/>${artPiece('cloud',153,74,.8)}${artPiece('cloud',539,54,.6)}${artRoom(realm)}`,'data-art="scene"');
}
function worldLandscapeSVG() {
  const positions={story:[27,112],maker:[417,40],courage:[807,112],nature:[807,562],kindness:[27,562],life:[417,636]};
  const routes=`<g data-object="paths" fill="none" stroke-linecap="round"><path d="M600 470 210 297M600 470V220M600 470 990 297M600 470 990 730M600 470 210 730M600 470V790" stroke="#85b6b4" stroke-width="23" opacity=".25"/><path d="M600 460 210 287M600 460V210M600 460 990 287M600 460 990 720M600 460 210 720M600 460V780" stroke="#e7d5ad" stroke-width="13" stroke-dasharray="2 9"/></g>`;
  const zones=Object.entries(positions).map(([realm,[x,y]])=>`<g data-zone="${realm}" transform="translate(${x} ${y}) scale(.48)">${artRoom(realm)}</g>`).join('');
  const plaza=artGroup('plaza',600,458,1,`${artTerrain(0,0,139,66,'#cfdbaf')}<ellipse cy="-7" rx="76" ry="32" fill="#f2e7c9"/><path d="M-77-7H77M0-37v61" stroke="#d7cba9" stroke-width="3"/><path d="M-19-40q19-29 38 0v45h-38Z" fill="#c39b73"/><path d="m-49-39 49-35 49 35Z" fill="#dfb18d"/><path d="M-32-38v52m64-52v52" stroke="#f8edcf" stroke-width="7"/>${artPiece('flower',-100,-11,.44)}${artPiece('flower',101,5,.44)}`);
  return artSVG(1200,900,'五位伙伴的六境小岛',`<rect width="1200" height="900" rx="40" fill="#e7f1e9"/><path d="M-20 408q235-164 436-10t388-15 440-2v150q-223-121-434 20T409 527-20 561Z" fill="#c5e0dc"/><g fill="none" stroke="#f9fcf1" stroke-width="3" opacity=".8"><path d="M45 446q59-18 112-1m799 61q79-24 151-1M79 511q45-13 74-5m678-104 60-7"/></g>${routes}${artPiece('bridge',402,391,.6)}${artPiece('bridge',800,582,.6)}${zones}${plaza}${artPiece('boat',1100,450,.62)}${artPiece('cloud',80,57,1)}${artPiece('cloud',1095,76,.85)}${artPiece('bird',753,71,.48)}`,'data-art="world"');
}
function creationPreviewSVG(creation) {
  const realm=creation&&creation.type;
  requireWorldScene(realm);
  const draft=normalizeSceneDraft(realm,{title:creation.title,payload:creation.payload});
  const p=draft.payload, c=artPalette[realm];
  let body='';
  if(realm==='story') body=artPiece(p.character,71,114,.6)+artLabel(p.name,120,101,28,1)+artLabel(p.wish,120,127,28,1)+p.frames.map((frame,i)=>`<g><rect x="${24+i*207}" y="160" width="192" height="206" rx="12" fill="#fff9e9"/>${artPiece('book',120+i*207,218,1.56)}${artPiece(frame.symbol,120+i*207,205,.43)}${artLabel(frame.text,37+i*207,287,9,3)}</g>`).join('');
  if(realm==='maker') body=`<rect x="25" y="104" width="610" height="218" rx="12" fill="#fff8e6"/><path d="M40 306H619" stroke="#dbbf93" stroke-width="6"/>${p.parts.map(part=>artPiece(part.kind,55+part.x*.9,136+part.y*.51,.55)).join('')}${artLabel(p.problem,32,86,31,1)}${artLabel(p.function,32,352,32,2)}`;
  if(realm==='courage') body=`<path d="M72 305q94 34 147-47t111-25 117-94 145-28" fill="none" stroke="#c7b4db" stroke-width="44" stroke-linecap="round"/><path d="M72 305q94 34 147-47t111-25 117-94 145-28" fill="none" stroke="#fcf0d4" stroke-width="4" stroke-dasharray="5 9"/>${artLabel(p.goal,30,88,32,1)}${p.steps.map((step,i)=>`${artPiece('flag',105+i*204,248-i*53,.64)}${artText(i+1,93+i*204,211-i*53,20)}${artLabel(step,30+i*211,327,10,3)}`).join('')}`;
  if(realm==='nature') body=p.rows.map((row,i)=>artGroup('observation-card',24+i*211,90,1,`<rect width="191" height="235" rx="12" fill="#fffbed"/><path d="M0 160h191v63q-96-15-191 0Z" fill="#cee6e4"/>${artPiece('boat',95,126,.53)}${artLabel(row.name,12,32,9,2)}${artText('猜想：'+({unknown:'不确定',float:'浮起来',sink:'沉下去'}[row.guess]),12,184,16)}${artText('观察：'+({untried:'还没试',unknown:'不确定',float:'浮起来',sink:'沉下去'}[row.observed]),12,212,16)}`)).join('')+artLabel(p.discovery,28,356,32,2);
  if(realm==='kindness') {
    const moodArt={
      thanks:['#fff3df','<path d="M48 102h560" stroke="#e6bfb4" stroke-width="6"/>'],
      sun:['#fff1bb','<circle cx="565" cy="131" r="28" fill="#edc66c"/><path d="M565 88v-14m0 115v-14m-43-44h-14m114 0h-14" stroke="#dfa947" stroke-width="5" stroke-linecap="round"/>'],
      rain:['#e4eff4','<path d="M500 115q27-37 58-3 33-7 43 21H500Z" fill="#a8c4d0"/><path d="m517 149-8 18m39-18-8 18m39-18-8 18" stroke="#6b9eb4" stroke-width="5" stroke-linecap="round"/>'],
      cloud:['#eef2e7','<path d="M501 128q13-38 43-24 29-29 52 10 22 10 14 28H501Z" fill="#cad9d1"/>']
    }[p.mood];
    body=`<rect x="37" y="87" width="585" height="274" rx="12" fill="${moodArt[0]}"/>${moodArt[1]}<path d="M450 105v234" stroke="#e8ccbf" stroke-width="2" stroke-dasharray="5 7"/>${artPiece(p.decoration,541,219,.67)}${artPiece('envelope',539,292,.58)}${artText('送给'+({dad:'爸爸',mom:'妈妈',brother:'哥哥',sister:'妹妹'}[p.recipient]),60,122)}${artLabel(p.message,60,161,19,4)}${artLabel(p.contributions.map(item=>({dad:'爸爸',mom:'妈妈',brother:'哥哥',sister:'妹妹'}[item.memberId])+': '+item.text).join(' · '),60,279,19,3)}`;
  }
  if(realm==='life') body=p.groups.map((group,i)=>`${artPiece('shelf',111+i*218,203,1.35)}${artLabel(group,34+i*218,101,9,2)}${p.items.filter(item=>item.group===i).map((item,j)=>artPiece(item.kind,72+i*218+(j%3)*37,167+Math.floor(j/3)*28,.29)).join('')}`).join('')+p.items.filter(item=>item.group===-1).map((item,j)=>artPiece(item.kind,45+j*50,317,.35)).join('')+artLabel(p.rule,28,363,32,2);
  // A creation's title is stored on its parent work; callers may supply it for a preview.
  const title=draft.title||worldScene(realm).workLabel;
  const titleChars=Array.from(title);
  return artSVG(660,420,title,`<rect width="660" height="420" rx="20" fill="${c[0]}"/>${artText(titleChars.slice(0,26).join('')+(titleChars.length>26?'…':''),27,42,22)}${body}`,`data-creation="${realm}"`);
}
