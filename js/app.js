/* App gia phả: giao diện và logic. Dữ liệu: data/giapha.json, ảnh: photos/. Lưu bằng GitHub API. */
{
const $=s=>document.querySelector(s);
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[đĐ]/g,'d').toLowerCase();
const cap=s=>s?s[0].toUpperCase()+s.slice(1):'';
const BR={nha:'Gia đình mình',nc:'Nội chồng',ngc:'Ngoại chồng',nv:'Nội vợ',ngv:'Ngoại vợ'};
const BK=['nc','ngc','nv','ngv'];
const bk=b=>Object.prototype.hasOwnProperty.call(BR,b)?b:'nha';
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const sv=p=>`<svg viewBox="0 0 24 24">${p}</svg>`;
const IC={chev:sv('<path d="m9 6 6 6-6 6"/>'),x:sv('<path d="M6 6l12 12M18 6 6 18"/>'),plus:sv('<path d="M12 5v14M5 12h14"/>'),pen:sv('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>'),cam:sv('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),link:sv('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>')};

const CAN=['Giáp','Ất','Bính','Đinh','Mậu','Kỷ','Canh','Tân','Nhâm','Quý'],CHI=['Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'];
const canChi=y=>CAN[(y+6)%10]+' '+CHI[(y+8)%12];
const WD=['Chủ nhật','Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy'];
const T0=new Date(),TD={d:T0.getDate(),m:T0.getMonth()+1,y:T0.getFullYear()},TJ=jdn(TD.d,TD.m,TD.y);

/* ---------- Trạng thái ---------- */
let isOwner=false,editPref=store.get('gp-edit',true),SYNC='',syncBusy=false;
let P=Object.create(null),KIDS=Object.create(null),S={},got=false,note='',ROOT='',REL=Object.create(null),MEPATH=new Set();
const EXP=new Map();
let tab='cay',treeBr=store.get('gp-br','nc'),lsBr='all',q='',stack=[],F=null,busy=false,SM='';
if(treeBr!=='all'&&!BK.includes(treeBr))treeBr='nc';
const ed=()=>isOwner&&editPref;
const brL=k=>(S.branches&&typeof S.branches[k]==='string'&&S.branches[k].trim())||BR[k]||BR.nha;
const all=()=>Object.values(P);
const tenOf=n=>{const w=String(n||'').trim().split(/\s+/);return w[w.length-1]||''};
const shortName=p=>p?String(p.nick||tenOf(p.name)):'';
const initial=p=>(tenOf(p.name)[0]||'?').toUpperCase();

function parseD(s){s=String(s||'').trim();if(!s)return null;let m=s.match(/^(\d{1,2})\s*[\/.\-]\s*(\d{1,2})(?:\s*[\/.\-]\s*(\d{4}))?$/);if(m&&+m[1]>=1&&+m[1]<=31&&+m[2]>=1&&+m[2]<=12)return{d:+m[1],m:+m[2],y:m[3]?+m[3]:0};m=s.match(/(^|\D)(\d{4})(\D|$)/);return m?{d:0,m:0,y:+m[2]}:null}
function years(p){const b=parseD(p.birth),d=parseD(p.deathDate);if(p.dead){if(!b?.y&&!d?.y)return'Đã mất';return(b?.y||'?')+'–'+(d?.y||'?')}return b?.y?'Sinh '+b.y:''}
function ageOf(p){const b=parseD(p.birth);if(!b||!b.y||p.dead)return null;let a=TD.y-b.y;if(b.m&&(TD.m<b.m||(TD.m===b.m&&TD.d<b.d)))a--;return a>=0&&a<130?a:null}
const okey=p=>{const b=parseD(p.birth);return b&&b.y?b.y*10000+b.m*100+b.d:99999999};
function sib(a,b){const A=P[a],B=P[b];return((+A.order||99)-(+B.order||99))||(okey(A)-okey(B))||String(A.name).localeCompare(String(B.name),'vi')}

/* ---------- Quan hệ ---------- */
const kidsOf=id=>KIDS[id]||[];
const spOf=p=>(Array.isArray(p.spouses)?p.spouses:[]).filter(s=>P[s]&&s!==p.id);
function sibsOf(id){const p=P[id];const s=new Set([...kidsOf(p.father),...kidsOf(p.mother)]);s.delete(id);return[...s].sort(sib)}
function older(a,b){const A=P[a],B=P[b];const same=(A.father&&A.father===B.father)||(A.mother&&A.mother===B.mother);if(same&&+A.order&&+B.order&&+A.order!==+B.order)return +B.order<+A.order;const x=parseD(A.birth),y=parseD(B.birth);if(x?.y&&y?.y){if(x.y!==y.y)return y.y<x.y;if(x.m&&y.m&&okey(A)!==okey(B))return okey(B)<okey(A)}return null}
function sibLab(a,b){const o=older(a,b),g=P[b].gender;if(o===true)return g==='f'?'chị gái':g==='m'?'anh trai':'anh/chị';if(o===false)return g==='f'?'em gái':g==='m'?'em trai':'em';return g==='f'?'chị/em gái':g==='m'?'anh/em trai':'anh chị em'}
const kidLab=c=>P[c].gender==='f'?'con gái':P[c].gender==='m'?'con trai':'con';
const spLab=s=>P[s].gender==='f'?'vợ':P[s].gender==='m'?'chồng':'vợ/chồng';
function edges(id){const p=P[id],o=[];if(P[p.father])o.push([p.father,'bố']);if(P[p.mother])o.push([p.mother,'mẹ']);for(const s of sibsOf(id))o.push([s,sibLab(id,s)]);for(const s of spOf(p))o.push([s,spLab(s)]);for(const c of kidsOf(id))o.push([c,kidLab(c)]);return o}
function bfs(r){const R=Object.create(null);if(!r)return R;R[r]=[];const qq=[r];while(qq.length){const x=qq.shift();if(R[x].length>=8)continue;for(const[y,l]of edges(x))if(!(y in R)){R[y]=[...R[x],l];qq.push(y)}}return R}
const TERMS={'bố>bố':'ông nội','bố>mẹ':'bà nội','mẹ>bố':'ông ngoại','mẹ>mẹ':'bà ngoại','con trai>vợ':'con dâu','con gái>chồng':'con rể','anh trai>vợ':'chị dâu','em trai>vợ':'em dâu','chị gái>chồng':'anh rể','em gái>chồng':'em rể'};
for(const w of['vợ','chồng'])Object.assign(TERMS,{[w+'>bố']:'bố '+w,[w+'>mẹ']:'mẹ '+w,[w+'>bố>bố']:'ông nội '+w,[w+'>bố>mẹ']:'bà nội '+w,[w+'>mẹ>bố']:'ông ngoại '+w,[w+'>mẹ>mẹ']:'bà ngoại '+w,[w+'>anh trai']:'anh '+w,[w+'>chị gái']:'chị '+w,[w+'>em trai']:'em '+w,[w+'>em gái']:'em '+w});
for(const a of['con trai','con gái'])for(const b of['con trai','con gái','con'])TERMS[a+'>'+b]=a==='con trai'?'cháu nội':'cháu ngoại';
for(const s of['anh trai','chị gái','em trai','em gái','anh/em trai','chị/em gái'])for(const k of['con trai','con gái','con'])TERMS[s+'>'+k]='cháu';
function relTxt(id){const c=REL[id];if(!c||!c.length)return null;return{t:c.slice().reverse().join(' của '),term:TERMS[c.join('>')]||''}}
function relShort(id){const r=relTxt(id);if(!r)return'';if(r.term)return cap(r.term);return REL[id].length<=3?cap(r.t):''}

function derive(){
  KIDS=Object.create(null);
  for(const p of all())for(const k of[p.father,p.mother])if(k&&P[k]&&k!==p.id)(KIDS[k]=KIDS[k]||[]).push(p.id);
  for(const k in KIDS)KIDS[k]=[...new Set(KIDS[k])].sort(sib);
  const r=store.get('gp-root','');ROOT=r&&P[r]?r:(S.meId&&P[S.meId]?S.meId:'');
  REL=bfs(ROOT);
  MEPATH=new Set();const st=[ROOT];while(st.length){const x=st.pop();if(!x||MEPATH.has(x)||!P[x])continue;MEPATH.add(x);st.push(P[x].father,P[x].mother)}
  const t=String(S.title||'').trim()||'Gia phả bốn họ';$('#ttlT').textContent=t;document.title=t;
  $('#sub').textContent=got?(all().length+' người'+(isOwner&&SYNC?' · '+SYNC:(ROOT?' · góc nhìn: '+shortName(P[ROOT]):''))):(note?'Không tải được dữ liệu':'Đang tải…');
}

/* ---------- Hiển thị chung ---------- */
function av(p,c=''){const ph=(Array.isArray(p.photos)?p.photos:[])[0];return`<span class="av ${c}${p.dead?' dead':''}" style="--c:var(--${bk(p.branch)})">${E(initial(p))}${ph?`<img src="${E(phSrc(ph))}" alt="" loading="lazy">`:''}</span>`}
const SOLO=new Set(['ông nội','bà nội','ông ngoại','bà ngoại','cụ','vợ','chồng']);
function dn(p){if(!p)return'';const c=String(p.call||'').trim(),t=String(p.nick||tenOf(p.name)).trim();
  if(c){if(SOLO.has(c.toLowerCase())||norm(c)===norm(p.name)||norm(c).endsWith(norm(t)))return c;return c+' '+t}
  const r=REL[p.id];if(r&&r.length===1&&(r[0]==='bố'||r[0]==='mẹ'))return cap(r[0])+' '+t;
  return String(p.nick||p.name||'(chưa có tên)')}
function l2(p){const a=[];const d=dn(p);if(p.name&&norm(d)!==norm(p.name))a.push(p.name);else{const r=relShort(p.id);if(r)a.push(r)}const y=years(p);if(y)a.push(y);return a.join(' · ')}
const meTag=p=>p.id===ROOT?` <i class="me">${isOwner&&ROOT===S.meId?'Tôi':'Góc nhìn'}</i>`:'';
function who(p,cls=''){return`<button class="who ${cls}" data-open="${E(p.id)}">${av(p)}<span class="tx"><b>${E(dn(p))}${meTag(p)}</b><small>${E(l2(p))}</small></span></button>`}
function chips(sel,keys,attr){return keys.map(k=>`<button class="chip${sel===k?' on':''}" data-${attr}="${k}" style="--c:var(--${k==='all'?'ink':k})">${k==='all'?'':'<i></i>'}${E(k==='all'?'Tất cả':brL(k))}</button>`).join('')}
function emptyMsg(){
  if(note==='err')return`<div class="empty"><b>Không tải được dữ liệu</b>Kiểm tra mạng rồi mở lại trang.</div>`;
  if(!got)return`<div class="empty"><b>Đang tải gia phả…</b></div>`;
  return`<div class="empty"><b>Gia phả chưa có ai</b>${ed()?`Bắt đầu từ chính bạn, rồi thêm bố mẹ, ông bà từ hồ sơ của bạn.<br><button class="btn pri" id="startMe">${IC.plus}Thêm chính bạn</button>`:'Chủ gia phả chưa nhập dữ liệu.'}</div>`}

/* ---------- Cây ---------- */
const hasPar=p=>!!(P[p.father]||P[p.mother]);
function roots(br){
  const cand=all().filter(p=>!hasPar(p)&&(br==='all'||bk(p.branch)===br)).sort((a,b)=>okey(a)-okey(b)||((a.gender==='m'?0:1)-(b.gender==='m'?0:1)));
  const out=[],seen=new Set();
  for(let p of cand){const sp=spOf(p).map(s=>P[s]);if(sp.some(hasPar))continue;if(p.gender!=='m'){const m=sp.find(s=>s.gender==='m');if(m)p=m}if(seen.has(p.id))continue;seen.add(p.id);spOf(p).forEach(s=>seen.add(s));out.push(p.id)}
  return out}
function countTree(rs){const s=new Set(),st=[...rs];while(st.length){const x=st.pop();if(!P[x]||s.has(x))continue;s.add(x);spOf(P[x]).forEach(y=>s.add(y));st.push(...kidsOf(x))}return s.size}
let VIS=new Set();
const isOpen=(id,d)=>EXP.has(id)?EXP.get(id):(d<2||MEPATH.has(id));
function trow(p,cls=''){const sp=spOf(p);return`<div class="tw ${cls}"><button class="who" data-open="${E(p.id)}">${av(p)}<span class="tx"><b>${E(dn(p))}</b></span></button>${sp.map(x=>`<span class="sep">-</span><button class="nb" data-open="${E(x)}">${E(dn(P[x]))}</button>`).join('')}</div>`}
function node(id,d){
  const p=P[id];if(!p)return'';
  if(VIS.has(id))return`<div class="node"><div class="row"><span class="tog"></span><div class="rc">${trow(p,'ref')}</div></div></div>`;
  VIS.add(id);const ks=kidsOf(id),op=isOpen(id,d);
  if(HID.has(d))return ks.map(k=>node(k,d+1)).join('');
  return`<div class="node${id===ROOT?' isme':''}"><div class="row">${ks.length?`<button class="tog" data-tog="${E(id)}" aria-expanded="${op}" aria-label="${op?'Thu gọn':'Mở'} các con">${IC.chev}</button>`:'<span class="tog"></span>'}<div class="rc">${trow(p)}</div></div>${ks.length&&op?`<div class="kids">${ks.map(k=>node(k,d+1)).join('')}</div>`:''}</div>`}
function renderTree(){
  $('#brChips').innerHTML=chips(treeBr,[...BK,'all'],'br');
  const box=$('#tree'),info=$('#treeInfo');
  if(!got||!all().length){info.textContent='';box.innerHTML=emptyMsg();return}
  const rs=roots(treeBr);
  if(!rs.length){info.textContent='';box.innerHTML=`<div class="empty"><b>Nhánh ${E(brL(treeBr))} chưa có ai</b>${ed()?'Mở hồ sơ của bạn (hoặc vợ), bấm “Thêm bố” hoặc “Thêm mẹ”. App tự xếp người mới vào đúng nhánh.':'Chủ gia phả chưa nhập nhánh này.'}</div>`;return}
  info.textContent=countTree(rs)+' người';
  const mx=maxDepth(rs);$('#genBar').innerHTML='<span>Hiện đời:</span>'+Array.from({length:mx+1},(_,i)=>`<button class="gb${HID.has(i)?'':' on'}" data-gen="${i}" aria-pressed="${!HID.has(i)}">${i+1}</button>`).join('');
  if(treeMode==='chart')return renderChart(rs);
  VIS=new Set();box.innerHTML=rs.map(r=>node(r,0)).join('')}

/* ---------- Ẩn/hiện từng đời ---------- */
let HID=new Set((store.get('gp-hid',[])||[]).filter(n=>Number.isInteger(n)));
function maxDepth(rs){let m=0;const seen=new Set(),st=rs.map(r=>[r,0]);while(st.length){const[x,d]=st.pop();if(!P[x]||seen.has(x))continue;seen.add(x);m=Math.max(m,d);for(const k of kidsOf(x))st.push([k,d+1])}return m}
function togGen(i){const mx=maxDepth(roots(treeBr));if(!HID.has(i)){let vis=0;for(let k=0;k<=mx;k++)if(!HID.has(k))vis++;if(vis<=1)return toast('Phải để hiện ít nhất một đời')}HID.has(i)?HID.delete(i):HID.add(i);store.set('gp-hid',[...HID]);renderTree()}
/* ---------- Sơ đồ (phả đồ) ---------- */
let treeMode=store.get('gp-mode','list'),CZ=0,CWD=0,CHT=0;
const CW=124,CH=114,SG=4,HG=18,VG=56,PADL=44,PADT=20;
function cBuild(id,VS,d){const p=P[id];if(!p)return null;
  if(VS.has(id))return{id,d,ref:true,mem:[id],kids:[]};
  VS.add(id);return{id,d,mem:[id,...spOf(p)],kids:kidsOf(id).map(k=>cBuild(k,VS,d+1)).filter(Boolean)}}
function cFlat(n){const ks=n.kids.flatMap(cFlat);if(HID.has(n.d))return ks;n.kids=ks;return[n]}
function cMeasure(n){n.uw=n.mem.length*CW+(n.mem.length-1)*SG;n.kids.forEach(cMeasure);n.kw=n.kids.reduce((a,k)=>a+k.w,0)+HG*Math.max(0,n.kids.length-1);n.w=Math.max(n.uw,n.kw)}
let ROWS=[];
function cPlace(n,x,out){n.ux=x+(n.w-n.uw)/2;n.y=PADT+ROWS.indexOf(n.d)*(CH+VG);out.push(n);let cx=x+(n.w-n.kw)/2;for(const k of n.kids){cPlace(k,cx,out);cx+=k.w+HG}}
function cCard(p,x,y,ref){return`<button class="cc${p.id===ROOT?' cme':''}${ref?' ref':''}" data-open="${E(p.id)}" style="left:${x}px;top:${y}px;--c:var(--${bk(p.branch)})">${av(p)}<b>${E(dn(p))}</b><small>${E(years(p))}</small></button>`}
function renderChart(rs){
  const box=$('#tree'),old=$('#cwrap'),keep=old?{l:old.scrollLeft,t:old.scrollTop}:null;
  const VS=new Set(),out=[];let x=PADL;
  const tops=rs.map(r=>cBuild(r,VS,0)).filter(Boolean).flatMap(cFlat);tops.forEach(cMeasure);
  const lv=new Set();(function walk(ns){for(const n of ns){lv.add(n.d);walk(n.kids)}})(tops);ROWS=[...lv].sort((a,b)=>a-b);
  for(const t of tops){cPlace(t,x,out);x+=t.w+HG*2}
  CWD=Math.max(x-HG*2+24,200);CHT=PADT*2+Math.max(1,ROWS.length)*(CH+VG)-VG;
  let cards='',d='';
  for(const n of out){n.mem.forEach((m,i)=>{cards+=cCard(P[m],n.ux+i*(CW+SG),n.y,n.ref)});
    if(n.kids.length){const bx=n.ux+(n.mem.length>1?CW+SG/2:CW/2),by=n.y+CH,my=by+VG/2,kx=n.kids.map(k=>k.ux+CW/2);
      d+=`M${bx} ${by}V${my}M${Math.min(bx,...kx)} ${my}H${Math.max(bx,...kx)}`;for(const k of kx)d+=`M${k} ${my}V${my+VG/2}`}}
  let gens='';ROWS.forEach((d,i)=>{gens+=`<span class="gen" style="top:${PADT+i*(CH+VG)+CH/2-12}px">${d+1}</span>`});
  box.innerHTML=`<div class="cwrap" id="cwrap"><div class="csz" id="csz"><div class="chart" id="chart" style="width:${CWD}px;height:${CHT}px"><svg width="${CWD}" height="${CHT}" style="width:${CWD}px;height:${CHT}px" aria-hidden="true"><path d="${d}"/></svg>${gens}${cards}</div></div></div><p class="hint" style="margin:6px 0 0">Kéo để xem, chụm hai ngón hoặc dùng nút − + để phóng to, thu nhỏ. Số bên trái là đời.</p>`;
  const w=$('#cwrap');if(!CZ)CZ=Math.max(w.clientWidth<600?.8:.55,Math.min(1,(w.clientWidth-8)/CWD));applyZ();
  if(keep){w.scrollLeft=keep.l;w.scrollTop=keep.t}else{const me=w.querySelector('.cc.cme')||w.querySelector('.cc');if(me){w.scrollLeft=Math.max(0,(parseFloat(me.style.left)+CW/2)*CZ-w.clientWidth/2)}}}
function applyZ(){const c=$('#chart'),z=$('#csz');if(!c)return;c.style.transform=`scale(${CZ})`;z.style.width=CWD*CZ+'px';z.style.height=CHT*CZ+'px'}
function setZ(v){const w=$('#cwrap');if(!w)return;const cx=(w.scrollLeft+w.clientWidth/2)/CZ,cy=(w.scrollTop+w.clientHeight/2)/CZ;CZ=Math.max(.3,Math.min(1.8,v));applyZ();w.scrollLeft=cx*CZ-w.clientWidth/2;w.scrollTop=cy*CZ-w.clientHeight/2}
let pz=null;
document.addEventListener('touchstart',e=>{if(e.touches.length===2&&e.target.closest&&e.target.closest('#cwrap')){const[a,b]=e.touches;pz={d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),s:CZ}}},{passive:true});
document.addEventListener('touchmove',e=>{if(pz&&e.touches.length===2){e.preventDefault();const[a,b]=e.touches;setZ(pz.s*Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)/pz.d)}},{passive:false});
document.addEventListener('touchend',e=>{if(e.touches.length<2)pz=null});
document.addEventListener('gesturestart',e=>{if(e.target.closest&&e.target.closest('#cwrap'))e.preventDefault()});
document.addEventListener('wheel',e=>{if(e.ctrlKey&&e.target.closest&&e.target.closest('#cwrap')){e.preventDefault();setZ(CZ*(e.deltaY<0?1.1:0.9))}},{passive:false});
function updMode(){document.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('on',b.dataset.mode===treeMode));$('#listBtns').hidden=treeMode==='chart';$('#zoomBtns').hidden=treeMode!=='chart'}

/* ---------- Danh sách ---------- */
function renderList(){
  $('#lsChips').innerHTML=chips(lsBr,['all','nha',...BK],'lbr');
  const box=$('#list'),info=$('#lsInfo');
  if(!got||!all().length){info.textContent='';box.innerHTML=emptyMsg();return}
  const nq=norm(q.trim());
  let ps=all().filter(p=>lsBr==='all'||bk(p.branch)===lsBr);
  if(nq)ps=ps.filter(p=>norm([p.name,p.nick,p.call,dn(p),p.place,p.job,p.note,relShort(p.id)].join(' ')).includes(nq));
  ps.sort((a,b)=>tenOf(a.name).localeCompare(tenOf(b.name),'vi')||String(a.name).localeCompare(String(b.name),'vi'));
  info.textContent=nq?ps.length+' kết quả':ps.length+' người, xếp theo tên';
  if(!ps.length){box.innerHTML='<div class="empty"><b>Không tìm thấy</b>Thử gõ không dấu, chỉ tên, ví dụ “hoang”.</div>';return}
  if(nq||lsBr!=='all'){box.innerHTML=ps.map(p=>who(p)).join('');return}
  box.innerHTML=['nha',...BK].map(k=>{const g=ps.filter(p=>bk(p.branch)===k);return g.length?`<div class="ghead" style="--c:var(--${k})"><i></i>${E(brL(k))} · ${g.length}</div>`+g.map(p=>who(p)).join(''):''}).join('')}

/* ---------- Ngày giỗ, sinh nhật ---------- */
function gioOf(p){if(!p.dead)return null;const g=parseD(p.gio);if(g&&g.m&&g.d<=30)return{d:g.d,m:g.m,auto:false};const d=parseD(p.deathDate);if(d&&d.y&&d.m){const l=s2l(d.d,d.m,d.y);return{d:l[0],m:l[1],auto:true}}return null}
function nextLunar(d,m){const ly=s2l(TD.d,TD.m,TD.y)[2];for(const y of[ly,ly+1]){let s=l2s(d,m,y,0);if(!s[0])continue;if(d===30&&s2l(s[0],s[1],s[2])[1]!==m)s=l2s(29,m,y,0);const j=jdn(s[0],s[1],s[2]);if(j>=TJ)return{s,days:j-TJ}}return null}
function nextSolar(d,m){for(const y of[TD.y,TD.y+1]){const lp=y%4===0&&(y%100!==0||y%400===0);const dd=m===2&&d===29&&!lp?28:d;const j=jdn(dd,m,y);if(j>=TJ)return{s:[dd,m,y],days:j-TJ}}return null}
function events(){const out=[];for(const p of all()){if(p.dead){const g=gioOf(p);if(g){const n=nextLunar(g.d,g.m);if(n)out.push({p,k:'gio',n,g})}}else{const b=parseD(p.birth);if(b&&b.m&&b.d){const n=nextSolar(b.d,b.m);if(n)out.push({p,k:'sn',n,age:b.y?n.s[2]-b.y:0})}}}return out.sort((a,b)=>a.n.days-b.n.days)}
const left=n=>n===0?'Hôm nay':n===1?'Ngày mai':'Còn '+n+' ngày';
function evRow(e){const p=e.p,[d,m,y]=e.n.s,wd=WD[new Date(y,m-1,d).getDay()];
  const t=(e.k==='gio'?'Giỗ ':'Sinh nhật ')+dn(p)+(norm(dn(p))!==norm(p.name)?' ('+p.name+')':'');
  const s=e.k==='gio'?`${e.g.d}/${e.g.m} âm lịch${e.g.auto?', tính từ ngày mất':''} · ${wd} ${d}/${m}/${y}`:`${e.age?'Tròn '+e.age+' tuổi · ':''}${wd} ${d}/${m}/${y}`;
  return`<button class="ev ${e.k}" data-open="${E(p.id)}"><span class="dt"><b>${d}</b><small>Th ${m}</small></span><span class="tx"><b>${E(t)}</b><small>${E(s)}</small></span><span class="left">${left(e.n.days)}</span></button>`}
function renderEv(){
  const l=s2l(TD.d,TD.m,TD.y);
  $('#today').innerHTML=`<small>Hôm nay</small><b>${WD[T0.getDay()]}, ${TD.d}/${TD.m}/${TD.y}</b><span>Âm lịch ${l[0]}/${l[1]}${l[3]?' (nhuận)':''}, năm ${canChi(l[2])}</span>`;
  const box=$('#evs');if(!got||!all().length){box.innerHTML=emptyMsg();return}
  const ev=events();
  if(!ev.length){box.innerHTML='<div class="empty"><b>Chưa có ngày nào để nhắc</b>Nhập ngày sinh đủ ngày/tháng, hoặc ngày giỗ âm lịch trong hồ sơ, app sẽ xếp lịch ở đây.</div>';return}
  const a=ev.filter(e=>e.n.days<=30),b=ev.filter(e=>e.n.days>30);
  box.innerHTML=`<h3 class="sec">30 ngày tới</h3>${a.length?a.map(evRow).join(''):'<p class="muted">Không có ngày giỗ hay sinh nhật nào.</p>'}${b.length?'<h3 class="sec">Các tháng sau</h3>'+b.map(evRow).join(''):''}`}

/* ---------- Hồ sơ ---------- */
const cur=()=>stack[stack.length-1];
function openP(id){if(!P[id])return;const dt=$('#dt');if(dt.classList.contains('open')){if(cur()!==id)stack.push(id)}else stack=[id];renderDetail();openS('dt');dt.scrollTop=0}
function mc(p,role,cls=''){const tag=cls==='cur'?'div':'button';const sub=[role,norm(dn(p))!==norm(p.name)?p.name:'',years(p)].filter(Boolean).join(' · ');return`<${tag} class="mc ${cls}"${tag==='button'?` data-open="${E(p.id)}"`:''} style="--c:var(--${bk(p.branch)})">${av(p)}<span><b>${E(dn(p))}</b><small>${E(sub)}</small></span></${tag}>`}
function renderDetail(){
  const id=cur(),p=P[id],box=$('#dtB');
  $('#dtBack').style.visibility=stack.length>1?'visible':'hidden';
  if(!p){$('#dtT').textContent='';box.innerHTML='<div class="empty"><b>Hồ sơ này không còn</b></div>';return}
  $('#dtT').textContent=dn(p);
  const e=ed(),ph=Array.isArray(p.photos)?p.photos:[],r=relTxt(id),rn=shortName(P[ROOT]);
  const relH=id===ROOT?'<p class="relx">Đây là người làm góc nhìn để tính quan hệ.</p>':r?`<p class="relx">Với <b>${E(rn)}</b>: ${E(cap(r.t))}${r.term?` · <b>${E(r.term)}</b>`:''}</p>`:ROOT?`<p class="relx">Chưa nối được với ${E(rn)} trong cây.</p>`:'';
  const fx=[],add=(k,v)=>{if(v)fx.push(`<div><dt>${k}</dt><dd>${v}</dd></div>`)};
  add('Tên thường gọi',E(p.nick));
  add('Giới tính',p.gender==='m'?'Nam':p.gender==='f'?'Nữ':'');
  const ag=ageOf(p);add('Ngày sinh',p.birth?E(p.birth)+(ag!=null?` <span class="muted">(${ag} tuổi)</span>`:''):'');
  if(p.dead)add('Ngày mất',p.deathDate?E(p.deathDate):'Đã mất, chưa rõ ngày');
  const g=gioOf(p);if(g){const n=nextLunar(g.d,g.m);add('Ngày giỗ',`${g.d}/${g.m} âm lịch${g.auto?' <span class="muted">(tính từ ngày mất)</span>':''}${n?`<br><span class="muted">Lần tới: ${n.s[0]}/${n.s[1]}/${n.s[2]} · ${left(n.days).toLowerCase()}</span>`:''}`)}
  add('Quê quán, nơi ở',E(p.place));
  if(p.phone){const t=String(p.phone).replace(/[^\d+]/g,'');add('Điện thoại',`<a href="tel:${E(t)}">${E(p.phone)}</a> <button class="lnk sm" data-copy="${E(p.phone)}">Sao chép</button>`)}
  add('Nghề nghiệp',E(p.job));
  add('Con thứ',p.order?E(p.order):'');
  add('Thuộc nhánh',E(brL(bk(p.branch))));
  add('Ghi chú',E(p.note));
  const fa=P[p.father],mo=P[p.mother],sps=spOf(p),ks=kidsOf(id),sb=sibsOf(id);
  const ab=(rel,t)=>e?`<button class="mc add" data-add="${rel}">${IC.plus}${t}</button>`:'';
  let fam='';
  if(fa||mo||e)fam+=`<div class="flab">Bố mẹ</div><div class="mcs">${fa?mc(fa,'Bố'):ab('father','Thêm bố')}${mo?mc(mo,'Mẹ'):ab('mother','Thêm mẹ')}</div><div class="vline"></div>`;
  fam+=`<div class="flab">${sps.length?'Vợ chồng':'Bản thân'}</div><div class="mcs">${mc(p,'Đang xem','cur')}${sps.map(s=>mc(P[s],cap(spLab(s)))).join('')}${sps.length?'':ab('spouse',p.gender==='f'?'Thêm chồng':p.gender==='m'?'Thêm vợ':'Thêm vợ/chồng')}</div>`;
  if(ks.length||e)fam+=`<div class="vline"></div><div class="flab">Con${ks.length?' · '+ks.length:''}</div><div class="mcs">${ks.map(k=>mc(P[k],cap(kidLab(k)))).join('')}${ab('child','Thêm con')}</div>`;
  if(sb.length||e)fam+=`<div class="flab" style="margin-top:22px">Anh chị em${sb.length?' · '+sb.length:''}</div><div class="mcs">${sb.map(s=>mc(P[s],cap(sibLab(id,s)))).join('')}${ab('sibling','Thêm anh/chị/em')}</div>`;
  box.innerHTML=`<div class="hero" style="--c:var(--${bk(p.branch)})">${ph.length?`<button class="avb" data-lb="0" aria-label="Xem ảnh">${av(p,'big')}</button>`:av(p,'big')}<h2>${E(dn(p))}</h2>${norm(dn(p))!==norm(p.name)?`<p class="fulln">${E(p.name)}</p>`:''}<div class="badges"><span class="bd"><i class="dot"></i>${E(brL(bk(p.branch)))}</span>${p.dead?'<span class="bd">Đã mất</span>':''}</div>${relH}</div>
  <div class="acts">${e?`<button class="btn pri" data-act="edit">${IC.pen}Sửa</button>`:''}<button class="btn" data-act="link">${IC.link}Chép link</button>${e?'<button class="btn dng" data-act="del">Xóa</button>':''}</div>
  ${fx.length?`<h3 class="sec">Thông tin</h3><dl class="facts">${fx.join('')}</dl>`:''}
  ${ph.length>1?`<h3 class="sec">Ảnh · ${ph.length}</h3><div class="gal">${ph.map((x,i)=>`<button data-lb="${i}" aria-label="Ảnh ${i+1}"><img src="${E(phSrc(x))}" alt="" loading="lazy"></button>`).join('')}</div>`:''}
  <h3 class="sec">Gia đình</h3>${fam}`}

/* ---------- Thêm / sửa ---------- */
function parentBr(b,rel){const me=P[S.meId];if(b.id===S.meId)return rel==='father'?'nc':'ngc';if(me&&spOf(me).includes(b.id))return rel==='father'?'nv':'ngv';return bk(b.branch)}
function quickAdd(rel){
  const b=P[cur()];if(!b)return;const d={branch:bk(b.branch)};
  if(rel==='father'||rel==='mother'){d.gender=rel==='father'?'m':'f';d.branch=parentBr(b,rel);const o=P[rel==='father'?b.mother:b.father];if(o)d.spouses=[o.id]}
  if(rel==='spouse'){d.gender=b.gender==='m'?'f':b.gender==='f'?'m':'';d.spouses=[b.id];if(String(b.call).trim().toLowerCase()==='o')d.call='Dượng'}
  if(rel==='child'){const sp=spOf(b)[0];if(b.gender==='f'){d.mother=b.id;if(sp)d.father=sp}else{d.father=b.id;if(sp)d.mother=sp}}
  if(rel==='sibling'){if(!P[b.father]&&!P[b.mother]){toast('Hãy thêm bố hoặc mẹ trước, rồi mới nối được anh chị em.');return}d.father=b.father||'';d.mother=b.mother||''}
  openForm('',{base:b.id,rel},d)}
const TT={father:'Thêm bố',mother:'Thêm mẹ',spouse:'Thêm vợ/chồng',child:'Thêm con',sibling:'Thêm anh/chị/em',me:'Thêm chính bạn'};
function openForm(id,ctx,def){
  const p=id?P[id]:Object.assign({gender:'',branch:treeBr!=='all'?treeBr:'nha'},def||{});if(!p)return;
  F={id:id||'',ctx:ctx||null,father:p.father||'',mother:p.mother||'',spouses:(Array.isArray(p.spouses)?p.spouses:[]).filter(s=>P[s]),photos:[...(Array.isArray(p.photos)?p.photos:[])],newUp:[]};
  $('#fmT').textContent=id?'Sửa thông tin':ctx&&TT[ctx.rel]?TT[ctx.rel]+(P[ctx.base]?' cho '+shortName(P[ctx.base]):''):'Thêm người';
  const v=(k,x)=>{$(k).value=x??''};
  v('#fName',p.name);v('#fNick',p.nick);v('#fCall',p.call);v('#fBirth',p.birth);v('#fOrder',p.order);v('#fDeath',p.deathDate);v('#fGio',p.gio);v('#fPlace',p.place);v('#fPhone',p.phone);v('#fJob',p.job);v('#fNote',p.note);
  $('#fBr').innerHTML=['nha',...BK].map(k=>`<option value="${k}"${bk(p.branch)===k?' selected':''}>${E(brL(k))}</option>`).join('');
  document.querySelectorAll('input[name=fg]').forEach(r=>{r.checked=r.value===p.gender});
  $('#fDead').checked=!!p.dead;$('#deadBox').hidden=$('#gioHint').hidden=!p.dead;
  fRel();fPh();openS('fm');$('#fm').scrollTop=0}
function fRel(){const nm=i=>P[i]?E(P[i].name):'<span class="muted">Chưa chọn</span>';
  $('#fFa').innerHTML=nm(F.father)+IC.chev;$('#fMo').innerHTML=nm(F.mother)+IC.chev;
  $('#fSp').innerHTML=F.spouses.map(s=>`<span class="tagx">${E(P[s]?.name)}<button type="button" class="x" data-rmsp="${E(s)}" aria-label="Bỏ">${IC.x}</button></span>`).join('')+'<button type="button" class="btn sm" id="fSpAdd">+ Chọn</button>'}
function fPh(){$('#fPh').innerHTML=F.photos.map((x,i)=>`<div class="ph"><img src="${E(phSrc(x))}" alt="">${i?`<button type="button" class="st" data-main="${i}">Làm ảnh chính</button>`:'<span class="st">Ảnh chính</span>'}<button type="button" class="x" data-rmph="${i}" aria-label="Xóa ảnh">${IC.x}</button></div>`).join('')+(isOwner?`<label class="addph"><input type="file" id="fFile" accept="image/*" multiple hidden>${IC.cam}<span>Thêm ảnh</span></label>`:'')}
async function shrink(f){const url=URL.createObjectURL(f);try{const img=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=url});const k=Math.min(1,1400/Math.max(img.naturalWidth,img.naturalHeight));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.naturalWidth*k));c.height=Math.max(1,Math.round(img.naturalHeight*k));c.getContext('2d').drawImage(img,0,0,c.width,c.height);const b=await new Promise(r=>c.toBlob(r,'image/jpeg',0.85));if(!b)throw new Error('canvas');return b}finally{URL.revokeObjectURL(url)}}
async function onFiles(files){if(!isOwner||!F)return;let n=0;
  for(const f of files){toast('Đang tải ảnh lên GitHub…',true);try{let b;try{b=await shrink(f)}catch(e){if(/^image\/(jpeg|png|webp|gif)$/.test(f.type))b=f;else throw new Error('Không đọc được định dạng ảnh này')}
    const ext=(b.type.split('/')[1]||'jpg').replace('jpeg','jpg'),name=newId()+'.'+ext,data=await blobB64(b);
    await gq(()=>ghPut(CFG.photoDir+name,data,'Thêm ảnh'));CACHE[name]=URL.createObjectURL(b);if(!F)return delPhoto(name);F.photos.push(name);F.newUp.push(name);n++;fPh()}catch(e){toast('Không tải được ảnh: '+errMsg(e),true);return}}
  if(n)toast('Đã tải '+n+' ảnh lên. Nhớ bấm Lưu.')}
function delPhoto(name){if(!name)return;gq(()=>ghDel(CFG.photoDir+name,'Xóa ảnh')).catch(()=>{})}
const FS=['id','name','nick','call','gender','branch','birth','order','dead','deathDate','gio','place','phone','job','note','father','mother','spouses','photos','created','updated'];
function clean(o){const r={};for(const k of FS)if(o[k]!==undefined&&o[k]!==null)r[k]=o[k];return r}
const newId=()=>'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
function saveForm(ev){
  if(ev)ev.preventDefault();if(!F)return;
  const val=k=>$(k).value.trim(),name=val('#fName');if(!name){toast('Cần nhập họ và tên');$('#fName').focus();return}
  const id=F.id||newId(),old=P[id]||{};
  const gEl=document.querySelector('input[name=fg]:checked'),dead=$('#fDead').checked;
  const data={id,name,nick:val('#fNick'),call:val('#fCall'),gender:gEl?gEl.value:'',branch:bk($('#fBr').value),birth:val('#fBirth'),order:+val('#fOrder')||0,dead,deathDate:dead?val('#fDeath'):'',gio:dead?val('#fGio'):'',place:val('#fPlace'),phone:val('#fPhone'),job:val('#fJob'),note:val('#fNote'),
    father:F.father!==id&&P[F.father]?F.father:'',mother:F.mother!==id&&P[F.mother]?F.mother:'',spouses:[...new Set(F.spouses)].filter(s=>s!==id&&P[s]),photos:F.photos,created:old.created||Date.now(),updated:Date.now()};
  const firstOne=!all().length&&!(S.meId&&P[S.meId]);
  const before=new Set(spOf(old)),after=new Set(data.spouses);
  P[id]=data;
  for(const s of after)if(!before.has(s)&&P[s]&&!spOf(P[s]).includes(id))P[s]=Object.assign({},P[s],{spouses:[...spOf(P[s]),id]});
  for(const s of before)if(!after.has(s)&&P[s])P[s]=Object.assign({},P[s],{spouses:spOf(P[s]).filter(x=>x!==id)});
  const c=F.ctx;if(!F.id&&c&&P[c.base]&&(c.rel==='father'||c.rel==='mother'))P[c.base]=Object.assign({},P[c.base],{[c.rel]:id});
  if(!F.id&&(c&&c.rel==='me'||firstOne))S.meId=id;
  const removed=(Array.isArray(old.photos)?old.photos:[]).filter(x=>!data.photos.includes(x));
  const wasEdit=!!F.id;F=null;closeS('fm');
  persist((wasEdit?'Sửa ':'Thêm ')+name);removed.forEach(delPhoto);
  toast(wasEdit?'Đã lưu thay đổi':'Đã thêm '+name)}
function cancelForm(){if(F)F.newUp.forEach(delPhoto);F=null;closeS('fm')}
async function delP(id){
  const p=P[id];if(!p)return;
  if(!await ask(`Xóa ${p.name} khỏi gia phả? Ảnh của người này cũng bị xóa. Lịch sử trên GitHub vẫn giữ bản cũ.`,'Xóa'))return;
  for(const o of all()){if(o.id===id)continue;const u={};if(o.father===id)u.father='';if(o.mother===id)u.mother='';if(spOf(o).includes(id))u.spouses=spOf(o).filter(x=>x!==id);if(Object.keys(u).length)P[o.id]=Object.assign({},o,u)}
  delete P[id];if(S.meId===id)S.meId='';
  persist('Xóa '+p.name);(Array.isArray(p.photos)?p.photos:[]).forEach(delPhoto);
  stack=stack.filter(x=>x!==id);stack.length?renderDetail():closeS('dt');toast('Đã xóa '+p.name)}

/* ---------- Chọn người ---------- */
let pkR=null,pkX=new Set(),pkF=null;
function pick(title,excl=[],fn=null,none=true){return new Promise(res=>{pkR=res;pkX=new Set(excl);pkF=fn;$('#pkT').textContent=title;$('#pkNone').hidden=!none;$('#pkQ').value='';renderPick();openS('pk');$('#pk').scrollTop=0})}
function renderPick(){const nq=norm($('#pkQ').value.trim());let ps=all().filter(p=>!pkX.has(p.id)&&(!pkF||pkF(p)));if(nq)ps=ps.filter(p=>norm([p.name,p.nick,p.call].join(' ')).includes(nq));ps.sort((a,b)=>String(a.name).localeCompare(String(b.name),'vi'));
  $('#pkL').innerHTML=ps.slice(0,300).map(p=>`<button class="who" data-pk="${E(p.id)}">${av(p)}<span class="tx"><b>${E(dn(p))}</b><small>${E([brL(bk(p.branch)),l2(p)].filter(Boolean).join(' · '))}</small></span></button>`).join('')||'<div class="empty"><b>Không có ai phù hợp</b>Hãy thêm người đó trước.</div>'}
function pkDone(v){closeS('pk');const r=pkR;pkR=null;if(r)r(v)}

/* ---------- Cài đặt ---------- */
function renderSet(){
  $('#sRoot').innerHTML=(P[ROOT]?E(P[ROOT].name):'<span class="muted">Chưa chọn</span>')+IC.chev;
  $('#sLogin').hidden=isOwner;$('#sOwn').hidden=!isOwner;if(!isOwner)return;
  $('#sWho').textContent=`Đang sửa kho ${CFG.owner}/${CFG.repo} (nhánh ${CFG.branch}).`;
  $('#sMe').innerHTML=(P[SM]?E(P[SM].name):'<span class="muted">Chưa chọn</span>')+IC.chev}
function openSet(){SM=S.meId||'';$('#sTitle').value=S.title||'';BK.forEach(k=>{$('#sB_'+k).value=(S.branches&&S.branches[k])||''});$('#sJson').hidden=true;renderSet();openS('st');$('#st').scrollTop=0}
function saveSet(){const b={};BK.forEach(k=>{const v=$('#sB_'+k).value.trim();if(v)b[k]=v});S.title=$('#sTitle').value.trim();S.meId=P[SM]?SM:'';S.branches=b;persist('Sửa cài đặt');toast('Đã lưu cài đặt')}
function backup(){const j=JSON.stringify(snapshot(),null,1);const t=$('#sJson');t.value=j;t.hidden=false;
  if(navigator.clipboard)navigator.clipboard.writeText(j).then(()=>toast('Đã sao chép. Dán vào Ghi chú hoặc gửi cho chính mình để cất.'),()=>{t.select();toast('Dữ liệu ở ô bên dưới, hãy tự sao chép.')});else{t.select();toast('Dữ liệu ở ô bên dưới, hãy tự sao chép.')}}
async function imp(){let d;try{d=JSON.parse($('#sImp').value)}catch(e){toast('Dữ liệu không đúng định dạng JSON');return}
  const ps=Array.isArray(d)?d:d&&d.people;if(!Array.isArray(ps)){toast('Không thấy danh sách người trong dữ liệu');return}
  const ok=ps.filter(p=>p&&typeof p.id==='string'&&/^[A-Za-z0-9_-]{1,64}$/.test(p.id)&&typeof p.name==='string'&&p.name.trim());
  if(!ok.length){toast('Không có người nào hợp lệ');return}
  if(!await ask(`Nhập ${ok.length} người? Người trùng mã sẽ bị ghi đè bằng bản sao lưu.`,'Nhập'))return;
  for(const p of ok)P[p.id]=clean(p);if(!Array.isArray(d)&&d.settings&&typeof d.settings==='object'&&!S.meId)S=Object.assign({},d.settings);
  persist('Khôi phục '+ok.length+' người từ sao lưu');$('#sImp').value='';toast(`Đã nhập ${ok.length} người`)}

/* ---------- Tiện ích ---------- */
function errMsg(e){const s=e&&e.status;if(s===401)return'Token GitHub sai hoặc đã hết hạn.';if(s===403)return'GitHub từ chối: token thiếu quyền, hoặc gọi quá nhiều lần.';if(s===404)return'Không thấy kho GitHub. Kiểm tra tên kho trong js/config.js và quyền của token.';if(e instanceof TypeError)return'Mất mạng, chưa lưu được.';return(e&&e.message)||'Lỗi không rõ'}
let tT=0;function toast(m,stay){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>t.classList.remove('on'),stay?8000:2800)}
function ask(msg,ok){return new Promise(r=>{$('#dlgM').textContent=msg;$('#dlgOk').textContent=ok;const d=$('#dlg');d.classList.add('open');const done=v=>{d.classList.remove('open');$('#dlgOk').onclick=$('#dlgNo').onclick=null;r(v)};$('#dlgOk').onclick=()=>done(true);$('#dlgNo').onclick=()=>done(false)})}
function openS(id){$('#'+id).classList.add('open');document.body.classList.add('lock')}
function closeS(id){$('#'+id).classList.remove('open');if(!document.querySelector('.sheet.open'))document.body.classList.remove('lock')}
function closeTop(id){if(id==='dt'){stack=[];closeS('dt')}else if(id==='fm')cancelForm();else if(id==='pk')pkDone(undefined);else closeS(id)}
let lbI=0;
function openLB(i){const p=P[cur()];const ph=p&&Array.isArray(p.photos)?p.photos:[];if(!ph.length)return;$('#lbs').innerHTML=ph.map(x=>`<div><img src="${E(phSrc(x))}" alt=""></div>`).join('');$('#lbP').hidden=$('#lbN').hidden=ph.length<2;$('#lb').classList.add('open');lbI=i;requestAnimationFrame(()=>{const s=$('#lbs');s.scrollLeft=s.clientWidth*i})}
function lbStep(k){const s=$('#lbs'),n=s.children.length;lbI=Math.max(0,Math.min(n-1,Math.round(s.scrollLeft/s.clientWidth)+k));s.scrollTo({left:s.clientWidth*lbI,behavior:'smooth'})}
function updChrome(){const eb=$('#editBtn');eb.hidden=!isOwner;eb.textContent=editPref?'Xong':'Sửa';eb.classList.toggle('on',editPref);eb.setAttribute('aria-pressed',String(editPref));$('#fab').hidden=!(ed()&&tab!=='ngay-gio')}
function render(){derive();if(tab==='cay')renderTree();else if(tab==='danh-sach')renderList();else renderEv();if($('#dt').classList.contains('open'))renderDetail();if($('#pk').classList.contains('open'))renderPick()}
function setTab(t){if(!['cay','danh-sach','ngay-gio'].includes(t))t='cay';tab=t;document.querySelectorAll('.view').forEach(v=>{v.hidden=v.id!=='v-'+t});document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===t));updChrome();render();window.scrollTo(0,0)}

/* ---------- Sự kiện ---------- */
document.addEventListener('click',e=>{
  const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(d.pk!==undefined)return pkDone(d.pk);
  if(d.open)return openP(d.open);
  if(d.tog){EXP.set(d.tog,t.getAttribute('aria-expanded')!=='true');return renderTree()}
  if(d.tab){if(location.hash.slice(1)!==d.tab)location.hash=d.tab;else setTab(d.tab);return}
  if(d.br){treeBr=d.br;store.set('gp-br',treeBr);CZ=0;return renderTree()}
  if(d.gen!==undefined)return togGen(+d.gen);
  if(d.mode){treeMode=d.mode;store.set('gp-mode',treeMode);updMode();return renderTree()}
  if(d.z!==undefined){return +d.z===0?(CZ=0,renderTree()):setZ(CZ*(+d.z>0?1.25:0.8))}
  if(d.lbr){lsBr=d.lbr;return renderList()}
  if(d.lb!==undefined)return openLB(+d.lb);
  if(d.add)return quickAdd(d.add);
  if(d.act==='edit')return openForm(cur());
  if(d.act==='del')return delP(cur());
  if(d.act==='link'){const u=location.origin+location.pathname+'#nguoi-'+encodeURIComponent(cur());if(navigator.clipboard)navigator.clipboard.writeText(u).then(()=>toast('Đã chép link hồ sơ, dán vào Zalo hay Messenger để gửi'),()=>toast(u,true));else toast(u,true);return}
  if(d.copy){if(navigator.clipboard)navigator.clipboard.writeText(d.copy).then(()=>toast('Đã sao chép'),()=>toast('Không sao chép được'));return}
  if(d.close)return closeTop(d.close);
  if(d.rmsp){F.spouses=F.spouses.filter(x=>x!==d.rmsp);return fRel()}
  if(d.rmph!==undefined){const i=+d.rmph,x=F.photos[i];F.photos.splice(i,1);if(F.newUp.includes(x)){F.newUp=F.newUp.filter(y=>y!==x);delPhoto(x)}return fPh()}
  if(d.main!==undefined){const[x]=F.photos.splice(+d.main,1);F.photos.unshift(x);return fPh()}
  switch(t.id){
    case'editBtn':editPref=!editPref;store.set('gp-edit',editPref);updChrome();render();break;
    case'setBtn':openSet();break;
    case'fab':openForm('',null,{});break;
    case'startMe':openForm('',{rel:'me'},{branch:'nha'});break;
    case'dtBack':stack.pop();renderDetail();$('#dt').scrollTop=0;break;
    case'fFa':pick('Chọn bố',[F.id],p=>p.gender!=='f').then(v=>{if(v!==undefined&&F){F.father=v;fRel()}});break;
    case'fMo':pick('Chọn mẹ',[F.id],p=>p.gender!=='m').then(v=>{if(v!==undefined&&F){F.mother=v;fRel()}});break;
    case'fSpAdd':pick('Chọn vợ/chồng',[F.id,...F.spouses],null,false).then(v=>{if(v&&F){F.spouses.push(v);fRel()}});break;
    case'fSave':saveForm();break;
    case'fCancel':cancelForm();break;
    case'pkNone':pkDone('');break;
    case'expAll':for(const id in P)EXP.set(id,true);renderTree();break;
    case'colAll':for(const id in P)EXP.set(id,false);renderTree();break;
    case'sRoot':pick('Tính quan hệ theo ai?',[],null,false).then(v=>{if(v){store.set('gp-root',v);render();renderSet()}});break;
    case'sMe':pick('Bạn là ai trong gia phả?',[],null,false).then(v=>{if(v){SM=v;renderSet()}});break;
    case'sSave':saveSet();break;
    case'sCopy':backup();break;
    case'sImpBtn':imp();break;
    case'sLoginBtn':login();break;
    case'sLogout':logout();break;
    case'lbX':$('#lb').classList.remove('open');break;
    case'lbP':lbStep(-1);break;
    case'lbN':lbStep(1);break;
  }});
document.addEventListener('input',e=>{if(e.target.id==='q'){q=e.target.value;renderList()}else if(e.target.id==='pkQ')renderPick()});
document.addEventListener('change',e=>{if(e.target.id==='fFile'){const fs=[...e.target.files];e.target.value='';onFiles(fs)}else if(e.target.id==='fDead'){$('#deadBox').hidden=$('#gioHint').hidden=!e.target.checked}});
document.addEventListener('error',e=>{const t=e.target;if(t&&t.tagName==='IMG')t.style.visibility='hidden'},true);
document.addEventListener('keydown',e=>{if($('#lb').classList.contains('open')){if(e.key==='Escape')$('#lb').classList.remove('open');if(e.key==='ArrowLeft')lbStep(-1);if(e.key==='ArrowRight')lbStep(1);return}if(e.key==='Escape'){const o=[...document.querySelectorAll('.sheet.open')].sort((a,b)=>+b.style.zIndex-+a.style.zIndex)[0];if(o)closeTop(o.id)}});
$('#pf').addEventListener('submit',saveForm);
function route(){const h=decodeURIComponent(location.hash.slice(1));if(h.startsWith('nguoi-')){if(tab!=='cay')setTab('cay');if(P[h.slice(6)])openP(h.slice(6))}else setTab(h)}
window.addEventListener('hashchange',route);

/* ---------- GitHub: nơi lưu dữ liệu và ảnh ---------- */
const CFG=Object.assign({owner:'',repo:'',branch:'main',dataPath:'data/giapha.json',photoDir:'photos/'},window.GP_CONFIG||{});
(()=>{const m=location.hostname.match(/^([^.]+)\.github\.io$/i);if(!m)return;if(!CFG.owner)CFG.owner=m[1];const seg=location.pathname.split('/').filter(Boolean)[0];if(!CFG.repo)CFG.repo=seg&&!/\.html?$/.test(seg)?seg:m[1]+'.github.io'})();
const CACHE=Object.create(null);
const phSrc=n=>CACHE[n]||(CFG.photoDir+encodeURIComponent(n));
const tok=()=>store.get('gp-token','');
function gh(path,opt={}){return fetch('https://api.github.com'+path,Object.assign({},opt,{cache:'no-store',headers:Object.assign({'Accept':'application/vnd.github+json','Authorization':'Bearer '+tok(),'X-GitHub-Api-Version':'2022-11-28'},opt.headers||{})}))}
const repoPath=()=>`/repos/${encodeURIComponent(CFG.owner)}/${encodeURIComponent(CFG.repo)}`;
const cpath=p=>repoPath()+'/contents/'+p.split('/').map(encodeURIComponent).join('/');
function b64u8(u8){let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s)}
const b64str=t=>b64u8(new TextEncoder().encode(t));
const unb64=s=>new TextDecoder().decode(Uint8Array.from(atob(String(s).replace(/\s/g,'')),c=>c.charCodeAt(0)));
const blobB64=async b=>b64u8(new Uint8Array(await b.arrayBuffer()));
let gQ=Promise.resolve();
function gq(fn){const p=gQ.then(()=>fn());gQ=p.catch(()=>{});return p}
async function ghErr(r){let m='';try{m=(await r.json()).message||''}catch(e){}const e=new Error(m||('GitHub báo lỗi '+r.status));e.status=r.status;return e}
async function ghGet(path){const r=await gh(cpath(path)+'?ref='+encodeURIComponent(CFG.branch));if(r.status===404)return null;if(!r.ok)throw await ghErr(r);return r.json()}
async function ghPut(path,content,message,sha){const body={message,content,branch:CFG.branch};if(sha)body.sha=sha;const r=await gh(cpath(path),{method:'PUT',body:JSON.stringify(body)});if(!r.ok)throw await ghErr(r);return r.json()}
async function ghDel(path,message){const g=await ghGet(path);if(!g)return;const r=await gh(cpath(path),{method:'DELETE',body:JSON.stringify({message,sha:g.sha,branch:CFG.branch})});if(!r.ok&&r.status!==404)throw await ghErr(r)}
let SHA=null;
async function ghLoadData(){const j=await ghGet(CFG.dataPath);if(!j)return{data:null,sha:null};let t=j.content?unb64(j.content):'';
  if(!t){const r=await gh(repoPath()+'/git/blobs/'+j.sha);if(!r.ok)throw await ghErr(r);t=unb64((await r.json()).content)}return{data:t?JSON.parse(t):null,sha:j.sha}}
async function verify(){const r=await gh(repoPath());if(!r.ok)throw await ghErr(r);const j=await r.json();return !!(j.permissions&&j.permissions.push)}
function snapshot(){return{app:'gia-pha',version:1,updated:new Date().toISOString(),settings:S,people:all().sort((a,b)=>String(a.id).localeCompare(String(b.id)))}}
function apply(d){d=d&&typeof d==='object'?d:{};const n=Object.create(null);for(const p of(Array.isArray(d.people)?d.people:[]))if(p&&typeof p.id==='string'&&p.id)n[p.id]=Object.assign({},p);P=n;S=d.settings&&typeof d.settings==='object'?Object.assign({},d.settings):{}}
let saveT=0,msgs=[];
const setSync=t=>{SYNC=t;derive()};
function persist(msg){msgs.push(msg);render();clearTimeout(saveT);setSync('Đang lưu…');saveT=setTimeout(()=>{const m=msgs.splice(0).join('; ');gq(()=>saveData(m))},700)}
async function saveData(msg){syncBusy=true;const body=b64str(JSON.stringify(snapshot(),null,1)),m=(msg||'Cập nhật gia phả').slice(0,180);
  try{let r;try{r=await ghPut(CFG.dataPath,body,m,SHA)}catch(e){if(e.status!==409&&e.status!==422)throw e;const g=await ghGet(CFG.dataPath);SHA=g?g.sha:null;r=await ghPut(CFG.dataPath,body,m,SHA)}
    SHA=r.content.sha;setSync(msgs.length?'Đang lưu…':'Đã lưu lên GitHub')}catch(e){setSync('Chưa lưu được');toast(errMsg(e),true)}finally{syncBusy=false}}
window.addEventListener('beforeunload',e=>{if(msgs.length||syncBusy){e.preventDefault();e.returnValue=''}});
async function login(){const t=$('#sTok').value.trim();if(!t)return toast('Dán token vào ô trước');
  if(!CFG.owner||!CFG.repo)return toast('Chưa có tên kho GitHub: điền vào js/config.js',true);
  store.set('gp-token',t);toast('Đang kiểm tra token…',true);
  try{if(!await verify())throw new Error('Token này không có quyền ghi vào kho '+CFG.owner+'/'+CFG.repo);const x=await ghLoadData();SHA=x.sha;if(x.data)apply(x.data);isOwner=true;got=true;$('#sTok').value='';toast('Đã đăng nhập. Bấm “Sửa” để thêm người.');updChrome();render();renderSet()}
  catch(e){store.set('gp-token','');isOwner=false;toast(errMsg(e),true)}}
function logout(){store.set('gp-token','');isOwner=false;SYNC='';updChrome();render();renderSet();toast('Đã đăng xuất trên máy này')}

/* ---------- Khởi động ---------- */
async function init(){
  updMode();
  {const h=location.hash.slice(1);setTab(h.startsWith('nguoi-')?'cay':h)}
  let d=null;
  if(tok()&&CFG.owner&&CFG.repo){try{isOwner=await verify();if(isOwner){const x=await ghLoadData();d=x.data||{};SHA=x.sha}}catch(e){isOwner=false;toast('Chưa đăng nhập GitHub được: '+errMsg(e),true)}}
  if(!d){try{const r=await fetch(CFG.dataPath+'?v='+Date.now(),{cache:'no-store'});if(r.ok)d=await r.json();else if(r.status===404)d={};else note='err'}catch(e){note='err'}}
  if(d){apply(d);got=true}
  updChrome();render();if(location.hash.startsWith('#nguoi-'))route();
  if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('sw.js').catch(()=>{})}
init();
}
