(function(){
const D=DATA, $=s=>document.querySelector(s);
const col=id=>D.themes.find(t=>t.id===id);
const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));

/* ---------- tabs ---------- */
function show(v){
  document.querySelectorAll('.view').forEach(e=>e.classList.toggle('on',e.id===v));
  document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.view===v));
  history.replaceState(null,'','#'+v);
  if(v==='mindmap') drawMap();
}
document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>show(b.dataset.view));

/* ---------- slides ---------- */
const slides=[];
slides.push(`<div class="slide cover" style="--c:#0f5132"><div class="big">${D.titleAr}</div><h1>${D.title}</h1><p>ملخص الآيات ١–٣٠</p><p>${D.source}</p></div>`);
slides.push(`<div class="slide" style="--c:#0f5132"><h2>الفهرس</h2><div class="agenda">${D.themes.map(t=>{
  const n=D.topics.filter(x=>x.theme===t.id).length;
  return `<div style="--c:${t.color}" data-theme="${t.id}"><b>${t.name}</b><small>${n} موضوعات</small></div>`}).join('')}</div></div>`);
D.topics.forEach((t,i)=>{
  const th=col(t.theme);
  slides.push(`<div class="slide" id="s${i}" style="--c:${th.color}"><span class="tag">${th.name} · ${/^[\d٠-٩]/.test(t.v)?'الآية '+t.v:t.v}</span><h2>${esc(t.title)}</h2>${t.ar?`<div class="arq ar">${t.ar}</div>`:''}<ul>${t.points.map(p=>`<li>${esc(p)}</li>`).join('')}</ul></div>`);
});
slides.push(`<div class="slide cover" style="--c:#0f5132"><div class="big">الحمد لله</div><h1>تم الملخص</h1><p>راجع الدرس عبر «الخريطة الذهنية» و«البطاقات» من الأعلى</p></div>`);
$('#stage').innerHTML=slides.join('');
const els=[...document.querySelectorAll('.slide')];
let cur=0;
function go(n){cur=Math.max(0,Math.min(els.length-1,n));els.forEach((e,i)=>e.classList.toggle('on',i===cur));$('#count').textContent=(cur+1)+' / '+els.length;els[cur].scrollTop=0;}
$('#prev').onclick=()=>go(cur-1);$('#next').onclick=()=>go(cur+1);
$('#full').onclick=()=>{const s=$('#slides');document.fullscreenElement?document.exitFullscreen():s.requestFullscreen&&s.requestFullscreen()};
document.addEventListener('keydown',e=>{
  if(!$('#slides').classList.contains('on')||e.target.tagName==='INPUT')return;
  if(['ArrowLeft','PageDown',' '].includes(e.key)){e.preventDefault();go(cur+1)}
  if(['ArrowRight','PageUp'].includes(e.key))go(cur-1);
  if(e.key==='Home')go(0);if(e.key==='End')go(els.length-1);
});
let tx=null;$('#stage').addEventListener('touchstart',e=>tx=e.touches[0].clientX,{passive:true});
$('#stage').addEventListener('touchend',e=>{if(tx==null)return;const d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>60)go(cur+(d<0?1:-1));tx=null});
document.querySelectorAll('.agenda div').forEach(d=>d.onclick=()=>{
  const i=D.topics.findIndex(t=>t.theme===d.dataset.theme);go(i+2)});
window.goSlide=i=>{show('slides');go(i+2)};

/* ---------- mind map ---------- */
const collapsed=new Set();
function wrap(s,n){const out=[];let l='';for(const w of s.split(/(?<=[\s·–:—])|(?<=[)])/)){ if((l+w).length>n&&l){out.push(l);l=w}else l+=w}if(l)out.push(l);return out.slice(0,3)}
let Z=1,MW=1500,MH=900;
function applyZ(){const s=$('#map');s.style.width=MW*Z+'px';s.style.height=MH*Z+'px';$('#zval').textContent=Math.round(Z*100)+'%'}
function setZ(n,fx,fy){const w=$('#mapwrap'),o=Z;Z=Math.max(.3,Math.min(3,n));fx=fx??w.clientWidth/2;fy=fy??w.clientHeight/2;const px=(w.scrollLeft+fx)/o,py=(w.scrollTop+fy)/o;applyZ();w.scrollLeft=px*Z-fx;w.scrollTop=py*Z-fy}
function drawMap(){
  const svg=$('#map'),NS='http://www.w3.org/2000/svg';
  const rowH=34, W=1500, cx=W/2;
  // layout: left/right columns of branches
  const branches=D.themes.map(t=>({t,leaves:D.topics.map((x,i)=>({x,i})).filter(o=>o.x.theme===t.id)}));
  const half=Math.ceil(branches.length/2), sides=[branches.slice(0,half),branches.slice(half)];
  const hOf=b=>collapsed.has(b.t.id)?rowH*1.6:Math.max(rowH*1.6,b.leaves.length*rowH);
  const total=side=>side.reduce((a,b)=>a+hOf(b)+14,0);
  const H=Math.max(total(sides[0]),total(sides[1]))+60, cy=H/2;
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);MW=W;MH=H;applyZ();
  let g='';
  g+=`<ellipse cx="${cx}" cy="${cy}" rx="105" ry="48" fill="#0f5132"/><text x="${cx}" y="${cy-2}" text-anchor="middle" fill="#f5d98b" font-size="26" font-family="Amiri,serif">السجدة</text><text x="${cx}" y="${cy+24}" text-anchor="middle" fill="#fff" font-size="15">سورة السجدة</text>`;
  sides.forEach((side,si)=>{
    const dir=si?1:-1; let y=(H-total(side))/2+7;
    side.forEach(b=>{
      const h=hOf(b),by=y+h/2,bx=cx+dir*270,c=b.t.color,bw=190;
      g+=`<path d="M${cx+dir*100},${cy} C${cx+dir*190},${cy} ${bx-dir*bw/2-60*dir},${by} ${bx-dir*bw/2},${by}" stroke="${c}" stroke-width="3" fill="none"/>`;
      const lines=wrap(b.t.name,16);
      g+=`<g class="node" data-b="${b.t.id}"><rect x="${bx-bw/2}" y="${by-22}" width="${bw}" height="44" rx="12" fill="${c}"/>`+
         lines.map((l,k)=>`<text x="${bx}" y="${by+4-(lines.length-1)*8+k*16}" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">${esc(l)}</text>`).join('')+
         `<text x="${bx+dir*(bw/2+14)}" y="${by+5}" text-anchor="middle" fill="${c}" font-size="16" font-weight="700">${collapsed.has(b.t.id)?'＋':'−'}</text></g>`;
      if(!collapsed.has(b.t.id)){
        const lx=bx+dir*(bw/2+40);
        b.leaves.forEach((o,k)=>{
          const ly=y+k*rowH+rowH/2+(h-b.leaves.length*rowH)/2, lw=330;
          const label=(/^[\d٠-٩]/.test(o.x.v)?'آ'+o.x.v+' · ':'')+o.x.title;
          const t=label.length>38?label.slice(0,37)+'…':label;
          g+=`<path d="M${bx+dir*bw/2},${by} C${bx+dir*(bw/2+25)},${by} ${lx-dir*25},${ly} ${lx},${ly}" stroke="${c}" stroke-width="1.6" fill="none" opacity=".6"/>`;
          const rx=dir>0?lx:lx-lw;
          g+=`<g class="node" data-s="${o.i}"><rect x="${rx}" y="${ly-14}" width="${lw}" height="28" rx="8" fill="#fff" stroke="${c}"/><text x="${rx+lw-10}" text-anchor="end" y="${ly+5}" font-size="13" fill="#1f2937">${esc(t)}</text><title>${esc(o.x.title)}</title></g>`;
        });
      }
      y+=h+14;
    });
  });
  svg.innerHTML=g;
  svg.querySelectorAll('[data-b]').forEach(n=>n.onclick=()=>{const id=n.dataset.b;collapsed.has(id)?collapsed.delete(id):collapsed.add(id);drawMap()});
  svg.querySelectorAll('[data-s]').forEach(n=>n.onclick=()=>goSlide(+n.dataset.s));
  const w=$('#mapwrap'); if(!w.dataset.c){w.dataset.c=1;Z=Math.min(1,(w.clientWidth-8)/W);applyZ();w.scrollLeft=(W*Z-w.clientWidth)/2}
}

/* zoom controls */
$('#zin').onclick=()=>setZ(Z*1.2);$('#zout').onclick=()=>setZ(Z/1.2);
$('#z100').onclick=()=>setZ(1);$('#zfit').onclick=()=>{const w=$('#mapwrap');setZ((w.clientWidth-8)/MW);w.scrollLeft=0;w.scrollTop=0};
(function(){const w=$('#mapwrap');
  w.addEventListener('wheel',e=>{if(!(e.ctrlKey||e.metaKey))return;e.preventDefault();const r=w.getBoundingClientRect();setZ(Z*Math.exp(-e.deltaY*.01),e.clientX-r.left,e.clientY-r.top)},{passive:false});
  let drag=null,moved=false;
  w.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return;drag={x:e.clientX,y:e.clientY,l:w.scrollLeft,t:w.scrollTop};moved=false});
  window.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>4){moved=true;w.classList.add('pan')}w.scrollLeft=drag.l-dx;w.scrollTop=drag.t-dy});
  window.addEventListener('pointerup',()=>{drag=null;w.classList.remove('pan')});
  w.addEventListener('click',e=>{if(moved){e.stopPropagation();e.preventDefault();moved=false}},true);
  let pd=null;const dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
  w.addEventListener('touchstart',e=>{if(e.touches.length===2)pd={d:dist(e.touches),z:Z}},{passive:true});
  w.addEventListener('touchmove',e=>{if(e.touches.length===2&&pd){e.preventDefault();const r=w.getBoundingClientRect();setZ(pd.z*dist(e.touches)/pd.d,(e.touches[0].clientX+e.touches[1].clientX)/2-r.left,(e.touches[0].clientY+e.touches[1].clientY)/2-r.top)}},{passive:false});
  w.addEventListener('touchend',()=>pd=null);
})();
/* slide text zoom */
let SZ=1;const setSZ=n=>{SZ=Math.max(.7,Math.min(1.8,n));$('#stage').style.setProperty('--sz',SZ)};
$('#sin').onclick=()=>setSZ(SZ+.1);$('#sout').onclick=()=>setSZ(SZ-.1);

/* ---------- cards ---------- */
let active='all', order=D.cards.map((_,i)=>i);
$('#filters').innerHTML=`<button class="chip on" style="--c:#0f5132" data-f="all">الكل</button>`+D.themes.map(t=>`<button class="chip" style="--c:${t.color}" data-f="${t.id}">${t.name}</button>`).join('');
$('#filters').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;active=b.dataset.f;document.querySelectorAll('.chip').forEach(c=>c.classList.toggle('on',c===b));renderCards()};
$('#q').oninput=renderCards;
$('#shuffle').onclick=()=>{for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}renderCards()};
function renderCards(){
  const q=$('#q').value.trim();
  const list=order.map(i=>D.cards[i]).filter(c=>(active==='all'||c[0]===active)&&(!q||(c[1]+c[2]).includes(q)));
  $('#grid').innerHTML=list.map(c=>{const t=col(c[0]);return `<div class="fc" style="--c:${t.color}"><div class="in"><div class="f"><small>${t.name}</small><b>${esc(c[1])}</b></div><div class="b">${esc(c[2])}</div></div></div>`}).join('');
  $('#ccount').textContent=list.length+' بطاقة';
  document.querySelectorAll('.fc').forEach(f=>f.onclick=()=>f.classList.toggle('flip'));
}
renderCards();go(0);
const h=location.hash.slice(1);if(['slides','mindmap','cards'].includes(h))show(h);
})();
