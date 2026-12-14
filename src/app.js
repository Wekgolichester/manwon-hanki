(function(){
"use strict";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const D=window.DATA, IMG=window.IMG||{};
const MENUS=['김치찌개','짜장면','알리오올리오'];
const ICON={'김치찌개':'kimchi-up','짜장면':'jjajang-up','알리오올리오':'aglio-up'};  // 똑바른 그림 (인트로 그림은 일부러 기울인 것)
const won=v=>Math.round(v).toLocaleString('ko-KR');
const fmt=v=>won(v)+'원';
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 이미지 채우기 ---------- */
$$('img[data-img]').forEach(i=>{if(IMG[i.dataset.img])i.src=IMG[i.dataset.img];});

/* ---------- 마스크 제목: 줄마다 감싸기 ---------- */
$$('.mask').forEach(m=>{
  m.querySelectorAll('.ln').forEach((ln,i)=>{const inn=document.createElement('span');inn.className='in';inn.style.setProperty('--i',i);
    while(ln.firstChild)inn.appendChild(ln.firstChild);ln.appendChild(inn);});
});
// 같은 화면 안의 두 번째 문단은 첫 문단 다음에 이어서 올라오게
$$('.screen').forEach(sc=>{let n=0;sc.querySelectorAll('.mask').forEach(m=>{m.querySelectorAll('.in').forEach(x=>x.style.setProperty('--d',(n*95)+'ms'));n+=m.querySelectorAll('.ln').length;});});

/* ---------- 화면 진입/이탈 ---------- */
const hlTimers=new Map();
function enter(sc){
  sc.classList.remove('off');void sc.offsetWidth;sc.classList.add('on');
  const lines=sc.querySelectorAll('.mask .ln').length;
  clearTimeout(hlTimers.get(sc));
  hlTimers.set(sc,setTimeout(()=>sc.querySelectorAll('.hl').forEach(h=>h.classList.add('drawn')),RM?0:lines*95+950));
  sc.dispatchEvent(new Event('enter'));
}
function leave(sc){
  if(!sc.classList.contains('on'))return;
  sc.classList.remove('on');sc.classList.add('off');
  sc.querySelectorAll('.hl').forEach(h=>h.classList.remove('drawn'));
  sc.dispatchEvent(new Event('leave'));
}
const io=new IntersectionObserver(es=>es.forEach(e=>{
  const sc=e.target, need=sc.classList.contains('tall')?0.3:0.55;
  if(e.intersectionRatio>=need)enter(sc);else if(e.intersectionRatio<0.12)leave(sc);
}),{threshold:[0,.12,.3,.55,.8]});
$$('.screen').forEach(s=>{if(s.id!=='methods')io.observe(s);});
$('#methods').classList.add('on');

/* ---------- 1-1 메뉴판 흐름 ---------- */
(function(){
  const cards=[['m-kim','kimchi-up','김치찌개 ???원'],['m-agl','aglio-up','알리오올리오 ???원'],['m-jja','jjajang-up','짜장면 ???원'],
               ['m-q','sil-kimchi-up','???원'],['m-q','sil-aglio-up','???원'],['m-q','sil-jjajang-up','???원']];
  const one=cards.map(([c,k,t])=>`<div class="mcard ${c}"><div class="im">${k.startsWith('sil')?`<div class="sil" style="-webkit-mask-image:url(${IMG[k]});mask-image:url(${IMG[k]})"></div>`:`<img alt="" src="${IMG[k]||''}">`}</div><b>${t}</b></div>`).join('');
  const tr=$('#track');tr.innerHTML=one+one+one+one;
  // 이미지 디코딩이 끝난 뒤 흐름 시작(첫 바퀴에 빈 칸·끊김 방지). 2.5초 넘으면 그냥 시작
  const imgs=[...tr.querySelectorAll('img')];imgs.forEach(i=>{i.decoding='sync';i.loading='eager';});
  const go=()=>tr.classList.add('go');
  Promise.race([Promise.all(imgs.map(i=>i.decode?i.decode().catch(()=>{}):Promise.resolve())),new Promise(r=>setTimeout(r,2500))]).then(()=>requestAnimationFrame(go));
})();

/* ---------- 1-5 서울시 목록 → 네이버 지도 (스크롤 따라 탭 넘김) ---------- */
(function(){
  const rows=[['○○식당','한식','서울특별시 중구 ○○동','영업','k'],['△△반점','중국식','서울특별시 마포구 ○○동','영업','j'],['□□카페','커피숍','서울특별시 성동구 ○○동','영업',''],
    ['◇◇키친','경양식','서울특별시 강남구 ○○동','영업','a'],['☆☆분식','분식','서울특별시 관악구 ○○동','영업',''],['○○집','한식','서울특별시 노원구 ○○동','영업','k'],
    ['△△루','중국식','서울특별시 도봉구 ○○동','영업','j'],['□□호프','호프/통닭','서울특별시 광진구 ○○동','영업',''],['◇◇파스타','기타','서울특별시 용산구 ○○동','영업','a'],
    ['☆☆식당','한식','서울특별시 강서구 ○○동','영업','k'],['○○횟집','횟집','서울특별시 송파구 ○○동','영업',''],['△△각','중국식','서울특별시 은평구 ○○동','영업','j']];
  $('#xlRows').innerHTML=rows.map(r=>`<div class="xl-row ${r[4]?'hit '+r[4]:'dim'}"><span>${r[0]}</span><span>${r[1]}</span><span>${r[2]}</span><span>${r[3]}</span></div>`).join('');
  $('#nvList').innerHTML=[['△△반점','짜장면','8,000'],['△△루','간짜장','9,000'],['△△각','짜장면','7,000']]
    .map(([n,m,p])=>`<div class="nv-item"><b>${n}<small>중식당</small></b><div class="meta">영업 중 · <i>★</i> 4.○ · 리뷰 ○○○</div><div class="mn"><span>${m}</span><span>${p}원</span></div></div>`).join('');
  const sec=$('#p15'),win=$('#desk');
  function upd(){const r=sec.getBoundingClientRect(),p=Math.min(1,Math.max(0,-r.top/(r.height-innerHeight)));win.classList.toggle('n',p>0.45);}
  addEventListener('scroll',upd,{passive:true});upd();
})();

/* ---------- 1-5b 지워지고 쭈르륵 추첨 ---------- */
(function(){
  const ex=D.example;$('#exTitle').textContent=`짜장면_${ex.gu}.xlsx`;
  const body=$('#exRows');
  body.innerHTML=ex.rows.map(r=>`<div class="xl-row" data-k="${r.kind}"><span>${r.name}</span><span>${r.price?won(r.price):'-'}</span><span class="why">${r.kind==='대상아님'?(r.why.includes('인')?'2인분 이상':r.why.includes('탕수육')?'탕수육 포함':r.why.includes('세트')?'세트':'다른 메뉴'):''}</span></div>`).join('');
  const nEx=ex.rows.filter(r=>r.kind==='대상아님').length,nC=ex.rows.length-nEx,nS=ex.rows.filter(r=>r.kind==='표본').length;
  const M=D.meta;
  const li=(a,b,c)=>`<li class="${c||''}"><span>${a}</span><b>${b}</b><i class="pb"><b></b></i></li>`;
  // 중구 예시는 화살표로 이어지는 3단계, 서울 전체는 따로 떨어진 요약 카드
  $('#flowList').innerHTML=[[`${ex.gu} 짜장면 수집`,`${ex.rows.length}개`],[`1인분 아닌·다른 메뉴 걸러냄`,`−${nEx}개`],[`남은 후보에서 추첨`,`${nS}곳`]].map(([a,b])=>li(a,b)).join('');
  $('#flowSeoul').innerHTML=[[`수집한 메뉴`,`${M.rows_total.toLocaleString()}개`],[`1인분 아닌·다른 메뉴 걸러냄`,`−${M.rows_excluded.toLocaleString()}개`],
    [`추첨되지 않은 후보`,`−${M.rows_reserve.toLocaleString()}개`],[`최종 분석 표본`,`${M.rows_sample.toLocaleString()}개`,'fin']].map(([a,b,c])=>li(a,b,c)).join('');
  const sec=$('#p16'),lis=[...$('#flowList').children,...$('#flowSeoul').children];let ts=[];
  const at=(ms,f)=>ts.push(setTimeout(f,RM?0:ms));
  function reset(){ts.forEach(clearTimeout);ts=[];body.style.transition='none';body.style.transform='none';
    body.querySelectorAll('.xl-row').forEach(r=>{r.className='xl-row';if(r.dataset.k==='표본')r.lastElementChild.textContent='';});lis.forEach(l=>{l.classList.remove('on','cutline','run');l.style.removeProperty('--dur');});}
  sec.addEventListener('enter',()=>{reset();
    const rows=[...body.children];
    const step=(i,ms,dur,cls)=>at(ms,()=>{const l=lis[i];l.style.setProperty('--dur',(RM?0:dur)+'ms');l.classList.add('on',...(cls||[]));requestAnimationFrame(()=>requestAnimationFrame(()=>l.classList.add('run')));});
    step(0,500,800);
    // ① 1인분이 아닌 메뉴에 빨간 줄 → 잠시 보여 준 뒤 지워짐 (발표용으로 천천히)
    let q=0;rows.forEach(r=>{if(r.dataset.k==='대상아님'){at(1400+q*320,()=>r.classList.add('cut'));q++;}});
    at(1400+q*320+600,()=>rows.forEach(r=>{if(r.dataset.k==='대상아님')r.classList.add('gone');}));
    // ② 쭈르륵 스크롤하며 20곳 노란 하이라이트
    const T=1400+q*320+1050;
    step(1,1300,T-1300,['cutline']);
    step(2,T,2900);
    at(T,()=>{const view=body.parentElement.clientHeight,h=body.scrollHeight;
      body.style.transition=RM?'none':'transform 1.6s cubic-bezier(.5,0,.2,1)';body.style.transform=`translateY(${-Math.max(0,h-view)}px)`;
      setTimeout(()=>{body.style.transition=RM?'none':'transform 1.1s cubic-bezier(.4,0,.2,1)';body.style.transform='none';},RM?0:1700);});
    let j=0;rows.forEach(r=>{if(r.dataset.k==='표본'){at(T+100+j*70,()=>{r.classList.add('pick');r.lastElementChild.textContent='추첨 ✓';});j++;}});
    step(3,T+2900,450);step(4,T+3350,450);step(5,T+3800,450);step(6,T+4250,700);
  });
  sec.addEventListener('leave',reset);
  const CH=(D.cham||[]).filter(r=>r.cham),NC=(D.cham||[]).filter(r=>!r.cham);
  if(CH.length)$('#chamLine').innerHTML=`<b>검증</b> 우리가 모은 가격의 평균은 한국소비자원 참가격(서울 외식비 평균)보다 ${CH.map(r=>`${r.menu} <b>${(Math.round(r.pct*10)/10).toFixed(1)}%</b>`).join(', ')} 높은 정도로, 실제 시세와 크게 다르지 않습니다.${NC.length?` (${NC.map(r=>r.menu).join('·')}는 참가격 품목이 없습니다.)`:''}`;
})();

/* ---------- 1-7 기본·변형 ---------- */
(function(){
  const EX={'김치찌개':[['김치찌개'],['참치 김치찌개','묵은지 김치찌개','스팸 김치찌개']],
            '짜장면':[['짜장면','옛날 짜장'],['간짜장','삼선짜장','유니짜장']],
            '알리오올리오':[['알리오올리오','갈릭 오일 파스타'],['새우 알리오올리오','명란 알리오올리오','우삼겹 알리오올리오']]};
  const V=D.variant;let i=0;
  $('#vgrid').innerHTML=MENUS.map(m=>{const b=V[m]['기본'],v=V[m]['변형'];
    const chip=(t,k)=>`<span class="chip ${k}" style="--j:${i++}">${t}</span>`;
    return `<div class="vcol"><img alt="" src="${IMG[ICON[m]]}"><h3>${m}</h3>
      <div class="vrow"><b class="tag t-b">기본 ${b.n}곳</b>${EX[m][0].map(x=>chip(x,'cb')).join('')}</div>
      <div class="vrow"><b class="tag t-v">변형 ${v.n}곳</b>${EX[m][1].map(x=>chip(x,'cv')).join('')}</div>
      <p class="vmed">가운데 값: 기본 <b>${fmt(b.median)}</b> / 변형 <b>${fmt(v.median)}</b></p></div>`;}).join('');
  {const v=D.variant['짜장면'];$('#vnote').innerHTML=`변형 메뉴는 대체로 더 비싸서(짜장면 가운데 값 ${won(v['기본'].median)}원 → ${won(v['변형'].median)}원), 변형 메뉴가 많이 잡힌 동네는 가격이 높게 보일 수 있습니다. 그래서 Q1 그래프와 예산 지도에서는 <b>변형 메뉴를 뺀 비교</b>도 따로 볼 수 있습니다. 2인분·세트처럼 양이 다른 메뉴는 처음부터 뺐습니다.`;}
})();

/* ================= 데이터 ================= */
const idx={};D.cells.forEach(c=>idx[c.gu+'|'+c.menu+'|'+c.range]=c);
const cell=(g,m,r)=>idx[g+'|'+m+'|'+r];
const base=(m,r)=>D.base[r+'|'+m];

/* 지도 만들기 (경계: TopoJSON mesh 한 겹) */
const obj=TOPO.objects[Object.keys(TOPO.objects)[0]];
const feats=topojson.feature(TOPO,obj).features;
const meshG=topojson.mesh(TOPO,obj);
function makeMap(sel,onPick){
  const svg=d3.select(sel),gF=svg.append('g'),gM=svg.append('g'),gS=svg.append('g'),gT=svg.append('g');
  const proj=d3.geoMercator(),path=d3.geoPath(proj);
  const paths=gF.selectAll('path').data(feats).join('path').attr('class','gu').attr('tabindex',0).attr('role','button')
    .on('mousedown',e=>e.preventDefault())
    .on('click',(e,d)=>onPick(d.properties.name))
    .on('keydown',(e,d)=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onPick(d.properties.name);}});
  paths.append('title');
  const mesh=gM.append('path').attr('class','mesh').datum(meshG);
  const selP=gS.append('path').attr('class','sel');
  const labs=gT.selectAll('g').data(feats).join('g');
  labs.append('text').text(d=>d.properties.name);
  let w=0,h=0;
  function layout(){const r=svg.node().getBoundingClientRect();if((r.width|0)===w&&(r.height|0)===h||r.width<10||r.height<10)return;w=r.width|0;h=r.height|0;
    svg.attr('viewBox',`0 0 ${w} ${h}`);proj.fitExtent([[4,4],[w-4,h-4]],{type:'FeatureCollection',features:feats});
    paths.attr('d',path);mesh.attr('d',path);labs.attr('transform',d=>`translate(${path.centroid(d)})`);api.select(api.cur);}
  const api={paths,cur:null,
    // 고른 구: 검게 칠하지 않고, 같은 색 그대로 흰 테두리를 두르고 살짝 떠오르며 커짐(작은 구일수록 더 크게)
    select(g){const prev=api.cur;api.cur=g;const f=feats.find(x=>x.properties.name===g);
      labs.classed('on',d=>d.properties.name===g).filter(d=>d.properties.name===g).raise();
      if(!f||!w){selP.attr('d',null);return;}
      const fill=paths.filter(d=>d.properties.name===g).attr('fill')||'#ddd';
      const [[x0,y0],[x1,y1]]=path.bounds(f),cx=(x0+x1)/2,cy=(y0+y1)/2,k=1+Math.max(.1,Math.min(.38,16/(Math.max(x1-x0,y1-y0)||1)));
      const T=s=>`translate(${cx},${cy}) scale(${s}) translate(${-cx},${-cy})`;
      selP.attr('d',path(f)).style('fill',fill);
      if(prev!==g&&!RM)selP.interrupt().attr('transform',T(1)).transition().duration(560).ease(SPRING).attr('transform',T(k));
      else selP.interrupt().attr('transform',T(k));},layout};
  new ResizeObserver(layout).observe(svg.node());
  return api;
}

/* 메뉴 버튼 */
function dishes(el,get,set){
  el.innerHTML=MENUS.map(m=>`<button class="dish" data-m="${m}"><span class="c"><img alt="" src="${IMG[ICON[m]]||''}"></span><span>${m}</span></button>`).join('');
  el.querySelectorAll('button').forEach(b=>b.onclick=()=>set(b.dataset.m));
  return()=>el.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m===get())));
}
const seoulDom=(m,r)=>{const cs=D.cells.filter(c=>c.menu===m&&c.range===r&&c.n);return [d3.min(cs,c=>c.min),d3.max(cs,c=>c.max)];};
// 바탕 회색 줄 = 서울의 모든 가게(양 끝 글자는 서울 기준이라 구를 바꿔도 그대로), 색칠한 막대 = 고른 구의 가장 싼 곳~가장 비싼 곳
function rangeBar(c,dom,budget){
  const x=v=>((v-dom[0])/(dom[1]-dom[0])*100),pc=v=>x(v).toFixed(2)+'%',mid=Math.max(16,Math.min(84,(x(c.min)+x(c.max))/2));
  return `<div class="rseg"><span style="left:${mid.toFixed(2)}%">${c.gu} ${c.n}곳 · ${won(c.min)}~${won(c.max)}원</span></div>
    <div class="rbar"><span class="rt"></span><span class="rg" style="left:${pc(c.min)};width:calc(${pc(c.max)} - ${pc(c.min)})"></span><span class="md" style="left:${pc(c.median)}"></span>${budget!=null?`<span class="bg" style="left:${pc(Math.min(Math.max(budget,dom[0]),dom[1]))}"></span>`:''}</div>
    <div class="rlab"><span>서울에서 가장 싼 곳 ${fmt(dom[0])}</span><span>서울에서 가장 비싼 곳 ${fmt(dom[1])}</span></div>`;
}
const menuDom=(m,r)=>{const cs=D.cells.filter(c=>c.menu===m&&c.range===r&&c.n);return [Math.floor(d3.min(cs,c=>c.min)/1000)*1000,Math.ceil(d3.max(cs,c=>c.max)/1000)*1000];};

// 순위 상관(스피어만, 같은 값은 평균 순위)과 두쪽 p값(t 근사, 자유도 n−2: scipy spearmanr과 같은 방식)
function rankAvg(a){const s=a.map((v,i)=>[v,i]).sort((p,q)=>p[0]-q[0]),r=Array(a.length);let i=0;while(i<s.length){let k=i;while(k+1<s.length&&s[k+1][0]===s[i][0])k++;for(let t=i;t<=k;t++)r[s[t][1]]=(i+k)/2;i=k+1;}return r;}
function spear(x,y){const a=rankAvg(x),b=rankAvg(y),ma=d3.mean(a),mb=d3.mean(b);return d3.sum(a,(v,i)=>(v-ma)*(b[i]-mb))/Math.sqrt(d3.sum(a,v=>(v-ma)**2)*d3.sum(b,v=>(v-mb)**2));}
function lgam(z){const c=[0.99999999999980993,676.5203681218851,-1259.1392167224028,771.32342877765313,-176.61502916214059,12.507343278686905,-0.13857109526572012,9.9843695780195716e-6,1.5056327351493116e-7];
  if(z<0.5)return Math.log(Math.PI/Math.sin(Math.PI*z))-lgam(1-z);z-=1;let x=c[0];for(let i=1;i<9;i++)x+=c[i]/(z+i);const t=z+7.5;return 0.5*Math.log(2*Math.PI)+(z+0.5)*Math.log(t)-t+Math.log(x);}
function betacf(a,b,x){const F=1e-300;let qab=a+b,qap=a+1,qam=a-1,c=1,d=1-qab*x/qap;if(Math.abs(d)<F)d=F;d=1/d;let h=d;
  for(let m=1;m<=300;m++){const m2=2*m;let aa=m*(b-m)*x/((qam+m2)*(a+m2));d=1+aa*d;if(Math.abs(d)<F)d=F;c=1+aa/c;if(Math.abs(c)<F)c=F;d=1/d;h*=d*c;
    aa=-(a+m)*(qab+m)*x/((a+m2)*(qap+m2));d=1+aa*d;if(Math.abs(d)<F)d=F;c=1+aa/c;if(Math.abs(c)<F)c=F;d=1/d;const del=d*c;h*=del;if(Math.abs(del-1)<3e-12)break;}return h;}
function ibeta(x,a,b){if(x<=0)return 0;if(x>=1)return 1;const bt=Math.exp(lgam(a+b)-lgam(a)-lgam(b)+a*Math.log(x)+b*Math.log(1-x));return x<(a+1)/(a+b+2)?bt*betacf(a,b,x)/a:1-bt*betacf(b,a,1-x)/b;}
function spearP(r,n){if(Math.abs(r)>=1)return 0;const df=n-2,t=r*Math.sqrt(df/(1-r*r));return ibeta(df/(df+t*t),df/2,.5);}
const pf=p=>p<0.001?'< 0.001':p.toFixed(3),pEq=p=>p<0.001?'p < 0.001':'p = '+p.toFixed(3);
// 유동인구 지표 하나 × 메뉴 하나: 상위·하위 5개 구 가운데 값 평균, 차이(%·원), 순위 상관과 p값
function flowStat(m,ik,nofr=false){
  const F=D.flow;if(!F)return null;const I=F.ind.find(d=>d.key===ik);if(!I)return null;
  const pts=D.cells.filter(c=>c.menu===m&&c.range==='all'&&c.n).map(c=>({gu:c.gu,x:I.values[c.gu],y:nofr?c.median_nofr:c.median}));
  const srt=[...pts].sort((a,b)=>b.x-a.x),top=d3.mean(srt.slice(0,5),p=>p.y),bot=d3.mean(srt.slice(-5),p=>p.y),r=spear(pts.map(p=>p.x),pts.map(p=>p.y));
  return {I,top,bot,diff:(top/bot-1)*100,won:top-bot,rho:r,p:spearP(r,pts.length),n:pts.length,topGu:srt.slice(0,5).map(p=>p.gu)};}

/* ---------- 공통 부품 ---------- */
// 메뉴별 지도 색: 김치찌개 빨강, 짜장면 초록, 알리오올리오 노랑~갈색
const PAL={
  '김치찌개':{ramp:['#FCE6E1','#F6B9AB','#EC8670','#D65038','#A52B1B'],med:[8250,8750,9250,9750],rel:[-6,-2,2,6],ink:'#A52B1B',lite:'#F6B9AB',tint:'#FFF7F5'},
  '짜장면':{ramp:['#E5F3E8','#B6DEC0','#7FC293','#3E9A5D','#0A5E22'],med:[7250,7750,8250,8750],rel:[-6,-2,2,6],ink:'#0A5E22',lite:'#B6DEC0',tint:'#F5FBF6'},
  '알리오올리오':{ramp:['#FBF0C8','#F5DA8A','#EBBD57','#DB9B37','#BE7726','#94551A','#663A10'],med:[12000,13000,14000,15000,16000,17000],rel:[-12,-6,-2,2,6,12],ink:'#94551A',lite:'#F5DA8A',tint:'#FFFAF0'}};

// 곡선: Lucian 공통 토큰의 --ux-spring(.34,1.45,.64,1)과 --ux-ease(.2,.8,.2,1)를 d3 이징으로
function bez(x1,y1,x2,y2){const cx=3*x1,bx=3*(x2-x1)-cx,ax=1-cx-bx,cy=3*y1,by=3*(y2-y1)-cy,ay=1-cy-by;
  const X=t=>((ax*t+bx)*t+cx)*t,Y=t=>((ay*t+by)*t+cy)*t,dX=t=>(3*ax*t+2*bx)*t+cx;
  return p=>{if(p<=0)return 0;if(p>=1)return 1;let t=p;for(let i=0;i<8;i++){const e=X(t)-p,d=dX(t);if(Math.abs(e)<1e-6||!d)break;t-=e/d;}return Y(Math.min(1,Math.max(0,t)));};}
const SPRING=bez(.34,1.45,.64,1),EASE=bez(.2,.8,.2,1);

// 숫자 통계(Lucian #426): 자리마다 주행 거리계처럼 굴러 멈춤. 값이 바뀌면 한 바퀴 더 굴러 새 숫자로
const DIG='01234567890123456789'.split('').map(d=>`<b>${d}</b>`).join('');
function odo(el,str){
  str=String(str);const shape=str.replace(/\d/g,'#');
  if(el.dataset.shape!==shape){
    el.dataset.shape=shape;el.innerHTML='';el.classList.add('odo');let k=0;el._c=[];
    for(const ch of str){
      if(/\d/.test(ch)){const c=document.createElement('span');c.className='col';c.innerHTML=`<span style="--k:${k++}">${DIG}</span>`;el.appendChild(c);el._c.push(c.firstChild);c.firstChild.dataset.d=0;}
      else{const i=document.createElement('i');i.textContent=ch;el.appendChild(i);}
    }
  }
  el.setAttribute('aria-label',str);
  const digs=str.replace(/\D/g,'').split('').map(Number);
  const from=el._c.map(c=>+c.dataset.d%10);
  el._c.forEach((c,i)=>c.dataset.d=digs[i]);
  if(RM){el._c.forEach(c=>c.style.setProperty('--d',c.dataset.d));return;}
  roll(el._c,from);
}
function roll(cols,from){
  cols.forEach((c,i)=>{c.style.transition='none';c.style.setProperty('--d',from[i]||0);});
  void document.body.offsetWidth;
  cols.forEach(c=>{c.style.transition='';c.style.setProperty('--d',+c.dataset.d+10);});
}

// 탭(Lucian #416): 손잡이가 앞쪽 끝부터 늘어났다 뒤쪽 끝이 따라붙는 젤리 이동
function jelly(seg,key){
  let th=seg.querySelector('.th');if(!th){th=document.createElement('span');th.className='th';seg.prepend(th);th.style.transition='none';}
  const bs=[...seg.querySelectorAll('button')],i=bs.findIndex(b=>b.dataset.k===key);if(i<0)return;
  const prev=+(seg.dataset.cur??i),d=i>=prev?1:-1,b=bs[i],W=seg.clientWidth;
  bs.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
  th.style.setProperty('--tl',d>0?'.62s':'.38s');th.style.setProperty('--tr',d>0?'.38s':'.62s');
  th.style.setProperty('--l',b.offsetLeft+'px');th.style.setProperty('--r',(W-b.offsetLeft-b.offsetWidth)+'px');
  seg.dataset.cur=i;requestAnimationFrame(()=>th.style.transition='');
}
const segRO=new ResizeObserver(es=>es.forEach(e=>{const s=e.target,b=s.querySelector('button[aria-pressed=true]'),th=s.querySelector('.th');if(!b||!th)return;th.style.transition='none';th.style.setProperty('--l',b.offsetLeft+'px');th.style.setProperty('--r',(s.clientWidth-b.offsetLeft-b.offsetWidth)+'px');requestAnimationFrame(()=>th.style.transition='');}));
$$('.seg').forEach(s=>segRO.observe(s));

// 스위치(Lucian #433): 누르는 동안 손잡이가 말랑하게 늘어남
$$('.sw-row').forEach(sw=>{
  sw.addEventListener('pointerdown',e=>{if(e.button===0)sw.classList.add('is-press');});
  ['pointerup','pointerleave','pointercancel'].forEach(t=>sw.addEventListener(t,()=>sw.classList.remove('is-press')));
});

/* ---------- 공통: 이야기 장표 색 ---------- */
// 장표마다 강조색은 하나: '만 원 이하'는 파랑, Q1은 알리오올리오 갈색, Q2는 주황 실선
const WON='#2E6BD8',WONL='#C9DAF8',ACC2='#E0531F',GREY='#B5AFA4';
const i10=D.meta.steps.indexOf(10000);
const share=c=>c.kb[i10]/c.n*100;
const pct1=v=>(Math.round(v*10)/10).toFixed(1);
const KN=['','한','두','세','네','다섯','여섯','일곱','여덟','아홉','열'];
const josa=(w,a,b)=>{const c=w.charCodeAt(w.length-1)-0xAC00;return w+(c>=0&&c<11172&&c%28?a:b);};
const C_=(m,r='all')=>D.cells.filter(c=>c.menu===m&&c.range===r&&c.n);

/* ---------- 답 먼저: 만 원 이하 비율 ---------- */
(function(){
  const sec=$('#secAns'),S=MENUS.map(m=>{const b=base(m,'all');return {m,k:b.k,n:b.n,p:b.k/b.n*100};});
  const [k,j,a]=S,lowTen=Math.floor(Math.min(k.p,j.p)/10);
  $('#ansH').innerHTML=`만 원이면 김치찌개·짜장면은 거의 어디서나 됩니다.<br>알리오올리오는 <b>열 곳 중 ${KN[Math.ceil(a.p/10)]} 곳도 안 됩니다</b>.`;
  $('#ansRows').innerHTML=S.map(s=>`<div class="arow" data-m="${s.m}"><div class="aname"><img alt="" src="${IMG[ICON[s.m]]}"><b>${s.m}</b></div>
    <div class="atrack"><i style="--w:${s.p.toFixed(2)}%"></i></div>
    <div class="anum"><span class="big"></span><small>서울 표본 ${s.n}곳 중 ${s.k}곳</small></div></div>`).join('');
  $('#ansSrc').innerHTML=`만 원 이하 = 메뉴 가격 10,000원 이하(같은 금액 포함). 표본: 네이버 지도에서 직접 수집한 서울 25개 구 메뉴 ${D.meta.rows_sample.toLocaleString()}개(프랜차이즈 포함).`;
  const nums=[...sec.querySelectorAll('.anum .big')];
  sec.addEventListener('enter',()=>{sec.classList.remove('grow');void sec.offsetWidth;sec.classList.add('grow');S.forEach((s,i)=>setTimeout(()=>odo(nums[i],pct1(s.p)+'%'),RM?0:350+i*160));});
  S.forEach((s,i)=>odo(nums[i],pct1(s.p)+'%'));
})();

/* ---------- 메뉴별 분포: 같은 가격 축 세 히스토그램 + 만 원 선 ---------- */
(function(){
  const SV=D.seoul,sec=$('#secSeoul');if(!SV){sec.remove();return;}
  $('#svH').innerHTML=`짜장면은 보통 ${SV['짜장면'].median/1000}천 원, 김치찌개는 ${SV['김치찌개'].median/1000}천 원.<br>알리오올리오만 <b>만 원을 훌쩍 넘습니다</b>.`;
  $('#svSub').textContent=`보통 가격 = 가게들을 가격순으로 줄 세웠을 때 딱 가운데 값(알리오올리오 ${fmt(SV['알리오올리오'].median)}). 세 메뉴를 같은 가격 축에 놓았고, 파란 막대가 만 원 이하 가게입니다.`;
  $('#svRows').innerHTML=MENUS.map(m=>`<div class="sv-row" data-m="${m}">
    <div class="sv-name"><img alt="" src="${IMG[ICON[m]]}"><div><b>${m}</b><small>서울 표본 ${SV[m].n}곳</small></div></div>
    <div class="sv-plot"><svg role="img" aria-label="${m} 가격 분포"></svg></div>
    <div class="sv-stats"><div><span class="big" data-k="median"></span><small>가운데 값</small></div><div class="won"><span class="big sm" data-k="k10"></span><small>만 원 이하(파란 막대 합)</small></div><div><span class="big sm" data-k="mean"></span><small>평균</small></div></div></div>`).join('');
  const H0=SV[MENUS[0]].hist,LO=H0.lo,HI=34000,P={};
  function draw(grow){
    MENUS.forEach(m=>{
      const row=sec.querySelector(`.sv-row[data-m="${m}"]`),A=SV[m],el=row.querySelector('.sv-plot');
      const W=el.clientWidth||600,H=innerHeight<820&&innerWidth>900?84:100,mg={t:26,b:20},x=d3.scaleLinear().domain([LO,HI]).range([40,W-6]);
      let p=P[m];
      if(!p||Math.abs(p.W-W)>1||p.H!==H){
        const sv=d3.select(el).select('svg').attr('viewBox',`0 0 ${W} ${H}`).style('height',H+'px');sv.selectAll('*').remove();
        sv.append('g').attr('class','hbars');sv.append('g').attr('class','ax').attr('transform',`translate(0,${H-mg.b})`);sv.append('g').attr('class','ax yax').attr('transform','translate(36,0)');
        sv.append('line').attr('class','wonl');sv.append('text').attr('class','wont');sv.append('line').attr('class','mdl');sv.append('text').attr('class','mdt');
        p=P[m]={sv,W,H};
      }
      const sv=p.sv,c=A.hist.counts,mx=d3.max(MENUS,mm=>d3.max(SV[mm].hist.counts)),y=d3.scaleLinear().domain([0,mx]).range([0,H-mg.t-mg.b-4]),bw=x(LO+A.hist.w)-x(LO);
      const bars=sv.select('.hbars').selectAll('rect').data(c).join(en=>en.append('rect').call(r=>r.append('title')))
        .attr('x',(d,i)=>x(A.hist.lo+i*A.hist.w)+.5).attr('width',Math.max(1,bw-1.5)).attr('rx',1.5)
        .classed('in',(d,i)=>A.hist.lo+(i+1)*A.hist.w<=10000);
      bars.select('title').text((d,i)=>`${(A.hist.lo+i*A.hist.w+1).toLocaleString()}~${(A.hist.lo+(i+1)*A.hist.w).toLocaleString()}원 · ${d}곳`);
      (grow&&!RM?bars.attr('y',H-mg.b).attr('height',0).transition().delay((d,i)=>i*14).duration(500).ease(EASE):bars).attr('y',d=>H-mg.b-y(d)).attr('height',d=>y(d));
      sv.select('.yax').call(d3.axisLeft(d3.scaleLinear().domain([0,mx]).range([H-mg.b,H-mg.b-y(mx)])).tickValues([0,mx]).tickSize(3).tickFormat(v=>v+'곳'));
      sv.select('.ax').call(d3.axisBottom(x).tickValues([5000,10000,15000,20000,25000,30000]).tickSize(3).tickFormat(v=>v.toLocaleString()));
      const xw=x(10000),xm=x(A.median),left=A.median<=10000;
      sv.select('.wonl').attr('x1',xw).attr('x2',xw).attr('y1',mg.t-14).attr('y2',H-mg.b);
      sv.select('.mdl').attr('x1',xm).attr('x2',xm).attr('y1',mg.t-14).attr('y2',H-mg.b);
      // 가운데 값 글자와 '만 원' 글자는 같은 줄에서 서로 반대쪽으로
      sv.select('.mdt').attr('text-anchor',left?'end':'start').attr('x',xm+(left?-5:5)).attr('y',mg.t-5).text(`가운데 ${won(A.median)}원`);
      sv.select('.wont').attr('text-anchor',left?'start':'end').attr('x',xw+(left?5:-5)).attr('y',mg.t-5).text('만 원');
      odo(row.querySelector('[data-k=median]'),won(A.median)+'원');odo(row.querySelector('[data-k=mean]'),won(A.mean)+'원');{const b=base(m,'all');odo(row.querySelector('[data-k=k10]'),`${pct1(b.k/b.n*100)}% (${b.k}곳)`);}
    });
  }
  $('#svAx').textContent=`가로축: 한 그릇 가격(원) · 막대 하나 = 1,000원 구간(예: 9,001~10,000원) · 세로축: 가게 수(곳, 세 메뉴 같은 눈금) · 출처: 네이버 지도에서 직접 수집한 서울 표본 ${D.meta.rows_sample.toLocaleString()}개(프랜차이즈 포함)`;
  // 왜 가운데 값? — 평균이 가장 많이 끌려간 구를 예로(문장 속 숫자는 모두 표본에서 계산)
  const ex=MENUS.map(m=>({m,...SV[m]})).sort((a,b)=>b.gu.gap-a.gu.gap)[0];
  $('#svWhy').innerHTML=`<h3>왜 평균 대신 가운데 값을 쓸까요?</h3>
    <p>구를 비교할 때는 구마다 <b>20곳씩만</b> 봅니다. 가게가 20곳뿐이면 비싼 가게 한두 곳이 평균을 크게 끌어올립니다. 예를 들어 ${ex.gu.gu} ${josa(ex.m,'은','는')} 가운데 값이 <b>${fmt(ex.gu.median)}</b>인데 평균은 <b>${fmt(ex.gu.mean)}(+${ex.gu.gap}%)</b>입니다. 그래서 이후 비교는 몇 곳의 극단값에 덜 흔들리는 <b>가운데 값</b>으로 했습니다.</p>`;
  sec.addEventListener('enter',()=>draw(true));
  new ResizeObserver(()=>draw(false)).observe($('#svRows'));
})();

/* ---------- Q1: 25개 구를 서울 대비 %로 (점 그래프) ---------- */
(function(){
  const sec=$('#secQ1'),el=$('#q1Plot'),S={basic:false},A=MENUS[2];
  const rowsOf=r=>MENUS.map(m=>{const b=base(m,r),cs=C_(m,r).map(c=>({gu:c.gu,n:c.n,med:c.median,v:(c.median/b.median-1)*100}));
    const lo=d3.min(cs,c=>c.med),hi=d3.max(cs,c=>c.med);
    return {m,b,cs,lo,hi,loC:cs.filter(c=>c.med===lo),hiC:cs.filter(c=>c.med===hi),spread:(hi-lo)/b.median*100};});
  const ALL=rowsOf('all'),BAS=rowsOf('basic');
  // 제목: 구별 가운데 값이 가장 싼 구와 비싼 구의 차이(원)
  const [rk,rj,ra]=ALL,g=r=>r.hi-r.lo;
  $('#q1H').innerHTML=`알리오올리오 한 접시, 동네 따라 최대 <b>${fmt(g(ra))}</b>까지 차이 납니다.`;
  $('#q1Sub').innerHTML=`김치찌개·짜장면은 가장 싼 구와 비싼 구 차이가 ${g(rk)===g(rj)?fmt(g(rk))+'뿐입니다':`각각 ${fmt(g(rk))}, ${fmt(g(rj))}입니다`}. 구별 보통 가격이 김치찌개는 ${won(rk.lo)}~${won(rk.hi)}원, 짜장면은 ${won(rj.lo)}~${won(rj.hi)}원 사이인데, 알리오올리오는 ${ra.loC[0].gu} ${fmt(ra.lo)}부터 ${ra.hiC[0].gu} ${fmt(ra.hi)}까지 벌어집니다. 아래 그림은 25개 구를 서울 전체 가운데 값 대비(%)로 놓은 것입니다.`;
  const M=Math.ceil(d3.max([...ALL,...BAS].flatMap(r=>r.cs.map(c=>Math.abs(c.v))))/10)*10;
  let P=null;
  function build(){
    const W=el.clientWidth||900,mob=W<620,r=mob?3.6:innerHeight<980?4:5,step=r*2+.6;
    // 같은 자리에 겹치는 점은 위아래로 번갈아 쌓기(벌집). 두 모드 중 가장 높이 쌓이는 줄에 맞춰 줄 높이를 고정
    const mg={l:mob?92:168,r:mob?14:30,t:30,b:46},x=d3.scaleLinear().domain([-M,M]).range([mg.l,W-mg.r]);
    const swarm=cs=>{const out=[],srt=[...cs].sort((a,b)=>a.v-b.v);srt.forEach(c=>{const px=x(c.v);let k=0,o=0;
        for(;;k++){o=((k+1)>>1)*step*(k%2?-1:1);if(!out.some(q=>Math.abs(q.px-px)<step-.01&&Math.abs(q.o-o)<step-.01))break;}out.push({...c,px,o});});return out;};
    const half=d3.max([...ALL,...BAS],rw=>d3.max(swarm(rw.cs),q=>Math.abs(q.o)))+r+4,rowH=Math.max(mob?80:96,half*2+(mob?44:30)),H=mg.t+rowH*3+mg.b;
    el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" style="height:${H}px"></svg>`;const sv=d3.select(el).select('svg');
    const gx=sv.append('g').attr('class','grid');
    d3.range(-M,M+1,mob?20:10).forEach(t=>{gx.append('line').attr('class',t?'gl':'gl z').attr('x1',x(t)).attr('x2',x(t)).attr('y1',mg.t-6).attr('y2',H-mg.b+4);
      gx.append('text').attr('class','tk').attr('x',x(t)).attr('y',H-mg.b+18).text(t>0?`+${t}%`:t<0?`−${-t}%`:'0');});
    sv.append('text').attr('class','zt').attr('x',x(0)).attr('y',mg.t-12).text('서울 전체 가운데 값');
    sv.append('text').attr('class','axt').attr('x',x(-M)).attr('y',H-6).attr('text-anchor','start').text('← 서울보다 싸다');
    sv.append('text').attr('class','axt').attr('x',x(M)).attr('y',H-6).attr('text-anchor','end').text('서울보다 비싸다 →');
    if(!mob)sv.append('text').attr('class','axt c').attr('x',x(0)).attr('y',H-6).text('서울 전체 가운데 값 대비(%)');
    const rows=sv.selectAll('g.row').data(MENUS).join('g').attr('class',m=>'row'+(m===A?' acc':'')).attr('transform',(m,i)=>`translate(0,${mg.t+rowH*i+rowH/2})`);
    rows.append('line').attr('class','sep').attr('x1',0).attr('x2',W).attr('y1',rowH/2).attr('y2',rowH/2);
    rows.append('text').attr('class','rn').attr('x',0).attr('y',-6).text(m=>m);
    rows.append('text').attr('class','rs').attr('x',0).attr('y',14);
    rows.append('line').attr('class','rng');
    rows.append('g').attr('class','dots');
    rows.append('text').attr('class','el lo');rows.append('text').attr('class','el hi');
    P={sv,x,r,swarm,rowH,half,mob,W};
  }
  function draw(anim){
    if(!P||Math.abs((el.clientWidth||900)-P.W)>1)build();
    const {sv,x,r,swarm,rowH,half,mob}=P,R=S.basic?BAS:ALL,T=anim&&!RM?700:0;
    sv.selectAll('g.row').each(function(m,i){
      const g=d3.select(this),rw=R[i],pts=swarm(rw.cs),acc=m===A;
      g.select('.rs').text(`최대 구별 차이 ${pct1(rw.spread)}%p`);
      const tr=s=>T?s.transition().duration(T).ease(SPRING):s;
      const yR=Math.min(half,rowH/2-(mob?22:8));
      tr(g.select('.rng')).attr('x1',x((rw.lo/rw.b.median-1)*100)).attr('x2',x((rw.hi/rw.b.median-1)*100)).attr('y1',yR).attr('y2',yR);
      const d=g.select('.dots').selectAll('circle').data(pts,p=>p.gu).join(en=>en.append('circle').attr('r',r).attr('cx',x(0)).attr('cy',0).call(c=>c.append('title')));
      d.classed('hol',p=>p.n<15).classed('ext',p=>p.med===rw.lo||p.med===rw.hi);
      d.select('title').text(p=>`${p.gu} · ${m} 가운데 값 ${fmt(p.med)} (서울 대비 ${p.v>=0?'+':'−'}${pct1(Math.abs(p.v))}%) · 표본 ${p.n}곳`);
      (T?d.transition().duration(T).ease(SPRING).delay((p,k)=>anim==='enter'?k*18:0):d).attr('cx',p=>p.px).attr('cy',p=>p.o);
      // 양 끝 구 이름만
      const lab=(cs,v)=>`${cs[0].gu}${cs.length>1?` 외 ${cs.length-1}곳`:''} ${won(v)}원`;
      const lx=x((rw.lo/rw.b.median-1)*100),hx=x((rw.hi/rw.b.median-1)*100);
      tr(g.select('.el.lo').text(lab(rw.loC,rw.lo))).attr('x',mob?Math.max(2,lx-4):lx).attr('y',yR+(mob?27:15)).attr('text-anchor',mob?'start':'middle');
      tr(g.select('.el.hi').text(lab(rw.hiC,rw.hi))).attr('x',mob?hx+4:hx).attr('y',yR+(mob?14:15)).attr('text-anchor',mob?'end':'middle');
    });
    const say=$('#q1Say');
    if(!S.basic)say.innerHTML='새우·차돌처럼 재료가 더해진 <b>변형 메뉴</b>를 빼고 보려면 오른쪽 위 스위치를 눌러 보세요.';
    else{const ch=MENUS.map((m,i)=>`${m} ${pct1(ALL[i].spread)} → <b>${pct1(BAS[i].spread)}%p</b>`).join(', ');
      const grow=BAS[2].spread>=ALL[2].spread;
      say.innerHTML=`기본 메뉴만 보면 최대 구별 차이는 ${ch}입니다. 알리오올리오의 동네 차이는 ${grow?'줄지 않고 오히려 커져서, 변형 메뉴가 섞인 탓만은 아닙니다':'줄어들어, 일부는 변형 메뉴 때문입니다'}. 기본 메뉴만 보면 표본이 줄어 테두리 점(15곳 미만)이 많아집니다.`;}
  }
  $('#q1Basic').onchange=e=>{S.basic=e.target.checked;draw(true);};
  $('#q1Src').textContent=`점 하나 = 자치구 하나의 가운데 값. 서울 대비(%) = (구 가운데 값 ÷ 서울 전체 가운데 값 − 1) × 100. 출처: 네이버 지도에서 직접 수집, 구마다 메뉴별 최대 20곳 추첨(프랜차이즈 포함). ${C_(A).filter(c=>c.n<20).map(c=>`${c.gu} ${c.menu} ${c.n}곳`).join(', ')}.`;
  sec.addEventListener('enter',()=>{if(!P)build();sec.querySelectorAll('.dots circle').forEach(c=>{c.setAttribute('cx',P.x(0));c.setAttribute('cy',0);});draw('enter');});
  new ResizeObserver(()=>{if(P&&Math.abs(el.clientWidth-P.W)>1){P=null;draw(false);}}).observe(el);
  draw(false);
})();

/* ---------- 3. 동네별 가격 ---------- */
(function(){
  const S={menu:'김치찌개',unit:'median',gu:'중구',view:'map'};let lastView='map';
  const sec=$('#secPrice');
  const map=makeMap('#mapPrice',g=>{S.gu=g;draw();});
  const syncD=dishes(document.querySelector('.dishes[data-for=price]'),()=>S.menu,m=>{S.menu=m;draw();});
  $$('#unitSeg button').forEach(b=>b.onclick=()=>{S.unit=b.dataset.k;draw();});
  $$('#viewSeg button').forEach(b=>b.onclick=()=>{S.view=b.dataset.k;draw();});
  // 정리 화면의 '직접 보기' 버튼이 보내는 선택(메뉴·구·탭)
  $('#secPrice').addEventListener('pick',e=>{const d=e.detail;if(d.menu)S.menu=d.menu;if(d.gu)S.gu=d.gu;if(d.view)S.view=d.view;draw();});
  // 패널은 한 번만 만들고 숫자만 바꿔 굴립니다
  const pan=$('#panPrice');
  pan.innerHTML=`<h3 class="pt"></h3>
    <div class="stats"><div><span class="big" id="pMed"></span><small>가운데 값</small></div><div><span class="big" id="pRel"></span><small id="pRelL">서울 기준보다</small></div><div><span class="big" id="pMean"></span><small>평균</small></div></div>
    <div class="pbar"></div><div class="pkey" hidden></div><p class="cap" id="pCap"></p>`;
  const scaleOf=()=>{const P=PAL[S.menu],th=S.unit==='median'?P.med:P.rel;return {th,col:P.ramp,q:d3.scaleThreshold().domain(th).range(P.ramp)};};
  function draw(){
    syncD();jelly($('#unitSeg'),S.unit);jelly($('#viewSeg'),S.view);
    const m=S.menu,b=base(m,'all'),P=PAL[m],sc=scaleOf();
    sec.style.setProperty('--tint',P.tint);sec.style.setProperty('--mink',P.ink);sec.style.setProperty('--mlite',P.lite);
    const box=S.view==='box';$('#mapPrice').style.visibility=box?'hidden':'';$('#mapPrice').parentElement.classList.toggle('isbox',box);$('#boxPrice').hidden=!box;
    $('#unitSeg').hidden=true;$('#legPrice').hidden=box;if(box)boxplot(lastView!=='box'?'enter':'move');lastView=S.view;
    map.paths.attr('fill',d=>{const c=cell(d.properties.name,m,'all');return c&&c.n?sc.q(c[S.unit]):'#eee';})
      .select('title').text(d=>{const c=cell(d.properties.name,m,'all');return `${d.properties.name} · ${fmt(c.median)} (서울 대비 ${c.rel>0?'+':''}${c.rel}%) · 표본 ${c.n}곳`;});
    map.select(S.gu);
    const f=S.unit==='median'?(v=>v.toLocaleString()):(v=>(v>0?'+':v<0?'−':'')+Math.abs(v));
    const lab=i=>i===0?`${f(sc.th[0])} 미만`:i===sc.th.length?`${f(sc.th[i-1])} 이상`:`${f(sc.th[i-1])}~`;
    $('#legPrice').innerHTML=`<span class="t">${S.unit==='median'?`${m} 구별 가운데 가격(원)`:`서울 기준 ${fmt(b.median)} 대비(%)`}</span><div class="lsw">${sc.col.map(c=>`<span><i style="background:${c}"></i></span>`).join('')}</div><div class="ltk">${sc.th.map((t,i)=>`<small style="left:${(i+1)/sc.col.length*100}%">${f(t)}</small>`).join('')}</div>`;
    const c=cell(S.gu,m,'all');
    pan.querySelector('.pt').innerHTML=`<mark class="gh">${S.gu}</mark> · ${m}${c.n<20?` (표본 ${c.n}곳)`:''}`;
    odo($('#pMed'),won(c.median)+'원');odo($('#pRel'),(c.rel>0?'+':c.rel<0?'−':'')+Math.abs(c.rel).toFixed(1)+'%');odo($('#pMean'),won(c.mean)+'원');
    $('#pRelL').textContent=`서울 기준(${fmt(b.median)})보다`;
    const pb=pan.querySelector('.pbar'),pk=pan.querySelector('.pkey');pb.hidden=box;pk.hidden=!box;
    const hi=c.mean-c.median>500?' 비싼 가게 몇 곳 때문에 평균이 가운데 값보다 높습니다.':'';
    if(box){keyPlot(pk,c);$('#pCap').textContent=`구별 분포의 줄 하나를 크게 그린 모양입니다. 상자는 가운데 절반 가게의 가격대, 진한 선은 딱 가운데 값, 양쪽 선 끝은 가장 싼 곳과 가장 비싼 곳입니다.${hi}`;}
    else{pb.innerHTML=rangeBar(c,seoulDom(m,'all'));$('#pCap').textContent=`회색 줄은 서울의 모든 ${m} 가게(가장 싼 곳~가장 비싼 곳), 색칠한 막대는 ${c.gu} 가게 ${c.n}곳의 가장 싼 곳~가장 비싼 곳, 진한 선은 ${c.gu} 가운데 값입니다.${hi}`;}
    $('#notePrice').innerHTML=`지도 색 = ${m} 구별 가운데 값(원). 출처: 네이버 지도에서 직접 수집, 구마다 최대 20곳 추첨(프랜차이즈 포함)${C_(m).some(z=>z.n<20)?` · *표본 20곳 미만: ${C_(m).filter(z=>z.n<20).map(z=>`${z.gu} ${z.n}곳`).join(', ')}`:''}.`;
  }
  // 구별 분포(Lucian #159·#175 참고): 줄을 구 이름으로 기억해 두고 다시 그리지 않음.
  //  - 메뉴를 바꾸면 상자·선·가운데 선이 새 값으로 미끄러지고(스프링 .7s), 순위가 바뀐 구는 위아래로 자리를 옮김
  //  - 구를 누르면 그 줄이 칠해지고 상자가 살짝 두꺼워지며(.4s), 위 '읽는 법'이 그 구의 값으로 옮겨 감
  //  - 탭을 처음 열면 상자들이 서울 가운데 값 선에서 양옆으로 펼쳐짐
  // 패널 속 '읽는 법'(상자그림 한 줄을 크게): 고른 구의 실제 값으로 상자·선·글자가 미끄러져 옮겨 감
  const KP={};
  function keyPlot(el,sel){
    const W=el.clientWidth||400,narrow=W<520,KH=narrow?118:84,ky=narrow?48:46;
    let anim=true;
    if(!KP.sv||Math.abs(KP.W-W)>1){
      el.innerHTML=`<svg viewBox="0 0 ${W} ${KH}" style="height:${KH}px"></svg>`;const sv=d3.select(el).select('svg');
      sv.append('text').attr('class','kt').attr('x',0).attr('y',12);
      sv.append('line').attr('class','wh');sv.append('rect').attr('class','bx');sv.append('line').attr('class','md');
      ['k-min','k-max','k-box','k-med'].forEach(c=>sv.append('text').attr('class','kl '+c));sv.select('.k-med').classed('km',true);
      Object.assign(KP,{sv,W});anim=false;
    }
    const sv=KP.sv,T=anim&&!RM?700:0,tr=s=>T?s.transition().duration(T).ease(SPRING):s;
    const pad=narrow?8:Math.min(150,W*.24),kx=d3.scaleLinear().domain([sel.min,sel.max===sel.min?sel.min+1:sel.max]).range([pad,W-pad]);
    sv.select('.kt').text(`${sel.gu} 가게 ${sel.n}곳을 싼 순서로 줄 세우면`);
    tr(sv.select('line.wh')).attr('x1',kx(sel.min)).attr('x2',kx(sel.max)).attr('y1',ky).attr('y2',ky);
    tr(sv.select('rect.bx')).attr('x',kx(sel.q1)).attr('width',Math.max(3,kx(sel.q3)-kx(sel.q1))).attr('y',ky-9).attr('height',18);
    tr(sv.select('line.md')).attr('x1',kx(sel.median)).attr('x2',kx(sel.median)).attr('y1',ky-12).attr('y2',ky+12);
    const cl=narrow?.3:.22,cx=v=>Math.max(W*cl,Math.min(W*(1-cl),v));
    const L=(c,xx,yy,an,t)=>tr(sv.select('.'+c).attr('text-anchor',an).text(t)).attr('x',xx).attr('y',yy);
    if(narrow){L('k-min',kx(sel.min),ky+30,'start',`${sel.gu}에서 가장 싼 곳 ${won(sel.min)}`);L('k-max',kx(sel.max),ky+30,'end',`${sel.gu}에서 가장 비싼 곳 ${won(sel.max)}`);}
    else{L('k-min',kx(sel.min)-10,ky+4,'end',`${sel.gu}에서 가장 싼 곳 ${won(sel.min)}`);L('k-max',kx(sel.max)+10,ky+4,'start',`${sel.gu}에서 가장 비싼 곳 ${won(sel.max)}`);}
    L('k-box',cx((kx(sel.q1)+kx(sel.q3))/2),ky-17,'middle',`상자 = ${sel.gu} 가운데 절반 ${won(sel.q1)}~${won(sel.q3)}`);
    // 글자 앞 표시는 실제 가운데 선과 같은 굵기의 막대로
    const mt=`딱 가운데 ${won(sel.median)}`,mx=cx(kx(sel.median))+6,my=ky+(narrow?50:30);
    L('k-med',mx,my,'middle',mt);
    const mw=sv.select('.k-med').node().getComputedTextLength();
    let mk=sv.select('rect.kmk');if(mk.empty())mk=sv.append('rect').attr('class','kmk').attr('width',3).attr('height',13).attr('rx',1);
    tr(mk).attr('x',mx-mw/2-9).attr('y',my-11);
  }
  const BX={};
  function boxplot(mode='move'){
    const m=S.menu,el=$('#boxPrice'),cs=D.cells.filter(c=>c.menu===m&&c.range==='all'&&c.n).sort((a,b)=>b.median-a.median||b.q3-a.q3);
    const W=el.getBoundingClientRect().width||700,H=(el.getBoundingClientRect().height||600)-(el.getBoundingClientRect().width<560?74:48);
    const dom=menuDom(m,'all'),b=base(m,'all');
    const mg={l:72,r:16,t:58,b:26},rh=(H-mg.t-mg.b)/cs.length;
    const x=d3.scaleLinear().domain(dom).range([mg.l,W-mg.r]);
    if(!BX.sv||Math.abs(BX.W-W)>1||Math.abs(BX.H-H)>1){
      el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" style="height:${H}px"></svg><p class="bkey"></p>`;
      const sv=d3.select(el).select('svg');
      sv.append('g').attr('class','ax').attr('transform',`translate(0,${H-mg.b})`);
      sv.append('g').attr('class','ax axt').attr('transform',`translate(0,${mg.t-30})`);
      sv.append('line').attr('class','ref');sv.append('text').attr('class','bl');
      sv.append('g').attr('class','rows');
      Object.assign(BX,{sv,W,H});if(mode==='move')mode='none';
    }
    const sv=BX.sv,T=mode==='none'||RM?0:700,tr=(s,e=SPRING)=>T?s.transition().duration(T).ease(e):s;
    // ② 축과 서울 기준선
    tr(sv.select('g.ax:not(.axt)'),EASE).call(d3.axisBottom(x).ticks(6).tickFormat(v=>(v/1000)+'천원'));
    tr(sv.select('g.axt'),EASE).call(d3.axisTop(x).ticks(6).tickFormat(v=>(v/1000)+'천원'));
    tr(sv.select('line.ref'),EASE).attr('x1',x(b.median)).attr('x2',x(b.median)).attr('y1',mg.t-8).attr('y2',H-mg.b);
    tr(sv.select('text.bl').text(`서울 전체 가운데 ${fmt(b.median)}`),EASE).attr('x',x(b.median)+4).attr('y',mg.t-10);
    // ③ 25개 구: 구 이름을 열쇠로 이어 붙임
    const yOf=i=>mg.t+i*rh+rh/2,bh=Math.min(12,rh*.6),bhs=Math.min(16,rh*.8),mh=Math.min(8,rh*.4),x0=x(b.median);
    const g=sv.select('g.rows').selectAll('g.r').data(cs,c=>c.gu).join(en=>{
      const g=en.append('g').attr('class','r').attr('tabindex',0).attr('role','button').attr('transform',(c,i)=>`translate(0,${yOf(i)})`);
      g.append('rect').attr('class','hit');g.append('rect').attr('class','bar');
      g.append('text').attr('class','gl').attr('dy','.35em');
      g.append('line').attr('class','wh').attr('x1',x0).attr('x2',x0);
      g.append('rect').attr('class','bx').attr('x',x0).attr('width',0).attr('y',-bh/2).attr('height',bh);
      g.append('line').attr('class','md').attr('x1',x0).attr('x2',x0);g.append('title');return g;});
    if(mode==='enter'&&T){g.select('.wh').attr('x1',x0).attr('x2',x0);g.select('.bx').attr('x',x0).attr('width',0);g.select('.md').attr('x1',x0).attr('x2',x0);}
    const pick=gu=>{S.gu=gu;draw();};
    g.classed('on',c=>c.gu===S.gu).attr('aria-pressed',c=>String(c.gu===S.gu)).attr('aria-label',c=>`${c.gu} ${m} 가격 분포 보기`)
      .on('mousedown',e=>e.preventDefault()).on('click',(e,c)=>pick(c.gu))
      .on('keydown',(e,c)=>{
        if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(c.gu);}
        else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const n=cs[cs.findIndex(z=>z.gu===c.gu)+(e.key==='ArrowDown'?1:-1)];
          if(n){pick(n.gu);sv.selectAll('g.r').filter(z=>z.gu===n.gu).node()?.focus({preventScroll:true});}}});
    g.select('title').text(c=>`${c.gu} · 가장 싼 곳 ${fmt(c.min)} · 가운데 절반 ${fmt(c.q1)}~${fmt(c.q3)} · 딱 가운데 ${fmt(c.median)} · 가장 비싼 곳 ${fmt(c.max)} (${c.n}곳)`);
    g.select('.hit').attr('x',0).attr('y',-rh/2).attr('width',W).attr('height',rh);
    g.select('.bar').attr('x',0).attr('y',-rh/2+2).attr('width',4).attr('height',Math.max(2,rh-4)).attr('rx',2);
    g.select('.gl').attr('x',mg.l-8).text(c=>c.gu+(c.n<20?'*':''));
    // 순위가 바뀐 구는 위아래로 이동(튀지 않게), 상자·선은 스프링으로 새 값까지
    (T&&mode==='move'?g.transition().duration(T).ease(EASE):g).attr('transform',(c,i)=>`translate(0,${yOf(i)})`);
    const tc=s=>T?s.transition().duration(T).ease(SPRING).delay((c,i)=>mode==='enter'?i*22:0):s;
    tc(g.select('.wh')).attr('x1',c=>x(c.min)).attr('x2',c=>x(c.max));
    tc(g.select('.bx')).attr('x',c=>x(c.q1)).attr('width',c=>Math.max(2,x(c.q3)-x(c.q1)));
    tc(g.select('.md')).attr('x1',c=>x(c.median)).attr('x2',c=>x(c.median)).attr('y1',-mh).attr('y2',mh);
    // #159: 고른 줄의 상자만 살짝 두꺼워짐
    (RM||mode==='none'?g.select('.bx'):g.select('.bx').transition('sel').duration(400).ease(EASE))
      .attr('y',c=>-(c.gu===S.gu?bhs:bh)/2).attr('height',c=>c.gu===S.gu?bhs:bh);
    el.querySelector('.bkey').textContent=`가로축: 한 그릇 가격(원) · 위에서부터 가운데 값이 비싼 구 순서입니다. 상자가 오른쪽에 있을수록 그 동네 가게 대부분이 비싸고, 선이 길수록 싼 곳과 비싼 곳의 차이가 큽니다. 줄을 누르면 그 구의 숫자와 ‘읽는 법’ 그림이 바뀝니다.${cs.some(c=>c.n<20)?' *표본 20곳 미만':''}`;
  }
  new ResizeObserver(()=>{if(S.view!=='box')return;const w=$('#boxPrice').getBoundingClientRect().width;if(w&&Math.abs(w-(BX.W||0))>1)boxplot('none');}).observe($('#boxPrice').parentElement);
  draw();
})();

/* ---------- 4. 유동인구 산점도 ---------- */
(function(){
  const F=D.flow,S={menu:'알리오올리오',ind:'work',trend:true,sel:null};const box=$('#scatter');
  const syncD=dishes(document.querySelector('.dishes[data-for=flow]'),()=>S.menu,m=>{S.menu=m;draw(true);playHL(850);});
  $('#secFlow').addEventListener('pick',e=>{const d=e.detail;if(d.menu)S.menu=d.menu;if(d.ind)S.ind=d.ind;if('sel' in d)S.sel=d.sel;draw(true);});
  if(F){$('#indSeg').innerHTML=['work','res','ha'].map(k=>F.ind.find(d=>d.key===k)).map(d=>`<button data-k="${d.key}">${d.short}</button>`).join('');segRO.observe($('#indSeg'));
    $$('#indSeg button').forEach(b=>b.onclick=()=>{S.ind=b.dataset.k;draw(true);playHL(850);});}
  else{$('#indSeg').hidden=true;}
  const IDESC={res:'<b>핫플 지표</b> = 그 구 길거리를 지나간 사람 수 ÷ 그 구에 사는 사람 수(주민 1명당 유동인구). 사는 사람에 비해 밖에서 많이 찾아오는 구일수록 큽니다.',
    work:'<b>직장가 지표</b> = 그 구에서 일하는 사람 수 ÷ 그 구에 사는 사람 수(직장인구 ÷ 주거인구, 1ha당 기준). 1보다 크면 사는 사람보다 일하는 사람이 많은 구입니다.',
    ha:'<b>1ha당 유동인구</b> = 1ha(100m×100m) 넓이마다 지나간 사람 수. 사람이 얼마나 빽빽한지(밀도)를 봅니다. 주택가가 촘촘한 구도 높게 나옵니다. (본문 Q2에는 넣지 않은 보조 지표)'};
  $('#trendOn').onchange=e=>{S.trend=e.target.checked;draw(true);};
  const xf=(I,v)=>I.key==='work'?v.toFixed(2)+'배':v.toLocaleString()+I.unit;
  const kf=v=>v>=1e8?(v/1e8).toFixed(1)+'억':v>=1e4?(v/1e4).toFixed(v>=1e5?0:1)+'만':v.toLocaleString();
  function rank(a){const s=a.map((v,i)=>[v,i]).sort((p,q)=>p[0]-q[0]),r=Array(a.length);let i=0;while(i<s.length){let k=i;while(k+1<s.length&&s[k+1][0]===s[i][0])k++;for(let t=i;t<=k;t++)r[s[t][1]]=(i+k)/2;i=k+1;}return r;}
  function spearman(x,y){const a=rank(x),b=rank(y),ma=d3.mean(a),mb=d3.mean(b);return d3.sum(a,(v,i)=>(v-ma)*(b[i]-mb))/Math.sqrt(d3.sum(a,v=>(v-ma)**2)*d3.sum(b,v=>(v-mb)**2));}
  // 글자 배치: 점 가까이 12군데 후보 중 다른 글자·점과 겹치지 않는 자리를 고름(왼쪽 끝 기준 x를 돌려줌 → 이동할 때 튀지 않음)
  function layoutLabels(pts,x,y,W,H,mobile,keep,wOf,obst=[]){
    const placed=[...obst],out=[],dots=pts.map(p=>({x:x(p.x),y:y(p.y)}));
    const ov=(a,b)=>!(a.x2<b.x1||a.x1>b.x2||a.y2<b.y1||a.y1>b.y2);
    const hitDot=r=>dots.some(d=>d.x+8>r.x1&&d.x-8<r.x2&&d.y+8>r.y1&&d.y-8<r.y2);
    const order=[...pts].sort((a,b)=>(keep.has(b.gu)-keep.has(a.gu))||a.x-b.x);
    const C=[[11,0,'start'],[-11,0,'end'],[0,-14,'middle'],[0,16,'middle'],[9,-11,'start'],[-9,-11,'end'],[9,13,'start'],[-9,13,'end'],[16,-20,'start'],[-16,-20,'end'],[16,22,'start'],[-16,22,'end']];
    order.forEach(p=>{
      if(mobile&&!keep.has(p.gu))return;
      const px=x(p.x),py=y(p.y),w=wOf(p.gu),h=13;let best=null,bs=1e9;
      for(const [dx,dy,an] of C){
        const lx=an==='start'?px+dx:an==='end'?px+dx-w:px+dx-w/2,r={x1:lx-1,x2:lx+w+1,y1:py+dy-h/2,y2:py+dy+h/2};
        if(r.x1<60||r.x2>W-4||r.y1<2||r.y2>H-40)continue;
        const s=placed.filter(q=>ov(q,r)).length*10+(hitDot(r)?3:0)+Math.hypot(dx,dy)/40;
        if(s<bs){bs=s;best={dx,dy,lx,r};}
        if(s<1)break;
      }
      if(!best||bs>=10)return;
      placed.push(best.r);
      out.push({gu:p.gu,x:best.lx,y:py+best.dy,lead:Math.hypot(best.dx,best.dy)>18?{x1:px,y1:py,x2:px+best.dx*.6,y2:py+best.dy*.6}:null});
    });
    return out;
  }
  // 산점도는 한 번만 만들고 값만 바꿈(Lucian #175처럼 점이 새 자리로 스프링 이동 .75s).
  // 점을 누르면 그 구가 고정 선택(Lucian #155) → 메뉴·지표를 바꿔도 그 점이 어디로 가는지 따라갈 수 있음
  const SC={wc:{},flt:null};
  function build(){
    box.innerHTML=`<p class="head"></p><div class="plot"><svg><defs><clipPath id="scClip"><rect></rect></clipPath></defs><g clip-path="url(#scClip)"><path class="band"></path><line class="trend"></line></g><rect class="region"></rect><line class="redge"></line><line class="ref"></line><text class="reft"></text><text class="xlab" text-anchor="end"></text><g class="ax gy"></g><g class="ax gx"></g><g class="leads"></g><g class="pts"></g><g class="labs"></g><g class="r2lg"><rect></rect><line></line><text></text></g><text class="lab meas" visibility="hidden"></text></svg><div class="tip"></div></div><p class="sline"></p><p class="pstat" aria-live="polite"></p><p class="note"></p>`;
    SC.sv=d3.select(box).select('svg');SC.tip=box.querySelector('.tip');SC.W=SC.H=0;
  }
  const rk=(arr,v)=>1+arr.filter(z=>z>v).length;
  function stat(){
    const el=box.querySelector('.pstat');if(!el)return;const p=SC.pts&&SC.pts.find(z=>z.gu===S.sel);
    if(!p){el.innerHTML=`점을 누르면 그 구의 수치가 여기 고정됩니다. 메뉴나 지표를 바꾸면 고른 점이 어디로 움직이는지 따라가 보세요.`;return;}
    const I=SC.I,xs=SC.pts.map(z=>z.x),ys=SC.pts.map(z=>z.y);
    el.innerHTML=`<b>${p.gu}</b> · ${I.short}${I.short!==I.label?`(${I.label})`:''} ${xf(I,p.x)} (${rk(xs,p.x)}위) · ${SC.m} 가운데 값 <b>${fmt(p.y)}</b> (${rk(ys,p.y)}위, ${p.n}곳) <span class="kn">· 다시 누르면 해제</span>`;
  }
  function applySel(){
    const g=SC.sv.selectAll('g.p').classed('sel',p=>p.gu===S.sel).attr('aria-pressed',p=>String(p.gu===S.sel));
    const s=g.filter(p=>p.gu===S.sel).raise();
    if(!RM)s.select('.halo').interrupt().attr('r',7).transition().duration(420).ease(d3.easeBackOut.overshoot(2.2)).attr('r',13);else s.select('.halo').attr('r',13);
    stat();
  }
  // #155 필터 영역: 상위/하위 5개 구가 있는 쪽을 옅게 칠하고 나머지 점은 흐리게
  function applyFlt(dur=450){
    const sv=SC.sv;if(!sv||!SC.pts)return;const k=SC.flt,grp=k==='t'?SC.T5:k==='b'?SC.B5:new Set();
    sv.classed('flt',!!k).classed('flt-b',k==='b');
    sv.selectAll('g.p').classed('in',p=>grp.has(p.gu));sv.selectAll('.labs .lab').classed('in',d=>grp.has(d.gu));
    if(!k)return;
    const {x,mg,W}=SC,SH=SC.H,xs=SC.pts.filter(p=>grp.has(p.gu)).map(p=>x(p.x));
    const a=k==='t'?Math.min(...xs)-16:mg.l,bnd=k==='t'?W-mg.r:Math.max(...xs)+16,edge=k==='t'?a:bnd;
    const t=s=>dur&&!RM?s.transition('flt').duration(dur).ease(EASE):s;
    t(sv.select('.region')).attr('x',a).attr('width',Math.max(0,bnd-a)).attr('y',mg.t).attr('height',SH-mg.b-mg.t);
    t(sv.select('.redge')).attr('x1',edge).attr('x2',edge).attr('y1',mg.t).attr('y2',SH-mg.b);
  }
  function toggleSel(gu){S.sel=S.sel===gu?null:gu;applySel();}
  // 화면에 들어오면: '상위 5개 구'가 빨갛게 칠해지며 그 점들이 커졌다 돌아오고, 이어서 '하위 5개 구'가 초록으로 같은 동작
  const HL={t:false,b:false};let hlT=[],inV=false;
  function applyHL(){box.querySelectorAll('.hk.t').forEach(e=>e.classList.toggle('on',HL.t));box.querySelectorAll('.hk.b').forEach(e=>e.classList.toggle('on',HL.b));}
  // 점 맥박: SVG r 값을 직접 키웠다 줄임(브라우저 상관없이 동작). 한 그룹 안에서는 살짝 시차
  function pulse(sel){if(RM)return;d3.select(box).selectAll(sel+' circle.dot').interrupt().attr('r',7)
    .transition().delay((d,i)=>i*90).duration(420).ease(d3.easeCubicOut).attr('r',18)
    .transition().duration(700).ease(d3.easeBackOut.overshoot(2)).attr('r',7);}
  // 순서: 상위 5개 구(글자 칠하기 + 오른쪽 영역 + 빨간 점 맥박) → 하위 5개 구(영역이 왼쪽으로 미끄러짐 + 초록 점 맥박) → 영역 걷힘
  function playHL(d0=900){hlT.forEach(clearTimeout);HL.t=HL.b=false;applyHL();SC.flt=null;applyFlt(0);d3.select(box).selectAll('circle.dot').interrupt().attr('r',7);
    hlT=[setTimeout(()=>{HL.t=true;applyHL();SC.flt='t';applyFlt(0);pulse('.top');},d0),
         setTimeout(()=>{HL.b=true;applyHL();SC.flt='b';applyFlt(650);pulse('.bot');},d0+1900),
         setTimeout(()=>{SC.flt=null;applyFlt();},d0+1900+2000)];}
  new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&!inV){inV=true;playHL();}else if(!e.isIntersecting&&inV){inV=false;hlT.forEach(clearTimeout);HL.t=HL.b=false;applyHL();SC.flt=null;applyFlt(0);}}),{threshold:.55}).observe($('#secFlow'));
  // 제목의 '상위 5개 구' / '하위 5개 구'를 누르면 그 묶음만 남기는 필터(다시 누르면 해제)
  const hkAct=h=>{const k=h.classList.contains('t')?'t':'b';hlT.forEach(clearTimeout);if(k==='t')HL.t=true;else HL.b=true;applyHL();SC.flt=SC.flt===k?null:k;applyFlt();if(SC.flt)pulse(k==='t'?'.top':'.bot');};
  box.addEventListener('click',e=>{const h=e.target.closest('.hk');if(h)hkAct(h);});
  box.addEventListener('keydown',e=>{const h=e.target.closest('.hk');if(h&&(e.key==='Enter'||e.key===' ')){e.preventDefault();hkAct(h);}});
  function draw(anim){
    syncD();const m=S.menu;if(F)jelly($('#indSeg'),S.ind);
    if(!F){box.innerHTML=`<div class="empty"><div><b>유동인구 자료를 결합하기 전입니다</b>구별 유동인구 파일을 넣고 다시 만들면 점이 찍힙니다.</div></div>`;return;}
    if(!SC.sv)build();
    const I=F.ind.find(d=>d.key===S.ind);$('#indDesc').innerHTML=IDESC[S.ind]||I.note;
    const pts=D.cells.filter(c=>c.menu===m&&c.range==='all'&&c.n).map(c=>({gu:c.gu,y:c.median,n:c.n,x:I.values[c.gu]}));
    const srt=[...pts].sort((a,b)=>b.x-a.x),top=srt.slice(0,5),bot=srt.slice(-5);
    const tm=d3.mean(top,p=>p.y),bm=d3.mean(bot,p=>p.y),diff=(tm/bm-1)*100,rho=spearman(pts.map(p=>p.x),pts.map(p=>p.y));
    // 추세선(Lucian #398 참고): 최소제곱 직선 + 95% 신뢰 띠 + 결정계수
    const n=pts.length,mx=d3.mean(pts,p=>p.x),my=d3.mean(pts,p=>p.y),sxx=d3.sum(pts,p=>(p.x-mx)**2),sxy=d3.sum(pts,p=>(p.x-mx)*(p.y-my)),syy=d3.sum(pts,p=>(p.y-my)**2);
    const bb=sxy/sxx,aa=my-bb*mx,sse=d3.sum(pts,p=>(p.y-(aa+bb*p.x))**2),se=Math.sqrt(sse/(n-2)),r2=1-sse/syy;
    const head=Math.abs(diff)<3?`${I.short} 상위 5개 구와 하위 5개 구의 가격이 비슷합니다.`:`${I.short} 상위 5개 구가 하위 5개 구보다 ${Math.abs(diff).toFixed(0)}% ${diff>0?'비쌉니다':'쌉니다'}.`;
    const mk=(t,c)=>`<mark class="hk ${c}" role="button" tabindex="0" title="누르면 이 묶음만 남겨 봅니다">${t}</mark>`;
    box.querySelector('.head').innerHTML=`<b>${head.replace('상위 5개 구',mk('상위 5개 구','t')).replace('하위 5개 구',mk('하위 5개 구','b'))}</b><br><span class="hsub">(상위·하위 5개 구 가운데 값 평균의 차이: ${tm>=bm?'':'−'}${fmt(Math.abs(Math.round((tm-bm)/10)*10))} = ${fmt(Math.round(tm/10)*10)} − ${fmt(Math.round(bm/10)*10)})</span>`;
    const pv=spearP(rho,pts.length),sig=pv<0.05;
    box.querySelector('.sline').innerHTML=`${sig?(rho>0?'25개 구 전체로 보면 <b>지표가 높은 구일수록 가격도 높은 편</b>입니다.':'25개 구 전체로 보면 <b>지표가 높은 구일수록 오히려 싼 편</b>입니다.'):'25개 구 전체로는 <b>뚜렷한 경향이 없습니다</b>.'} <span class="fnum">(스피어만 순위 상관 ρ = ${rho.toFixed(2)}, ${pEq(pv)})</span>`;
    applyHL();
    const wrap=box.querySelector('.plot'),W=wrap.getBoundingClientRect().width||900,SH=wrap.getBoundingClientRect().height||440,mg={l:64,r:30,t:14,b:40};
    if(Math.abs(W-SC.W)>1)SC.wc={};
    const T=anim&&!RM&&SC.W?750:0;
    const sv=SC.sv.attr('viewBox',`0 0 ${W} ${SH}`),tip=SC.tip;
    const x=d3.scaleLinear().domain(d3.extent(pts,p=>p.x)).nice().range([mg.l,W-mg.r]);
    const y=d3.scaleLinear().domain([Math.floor(d3.min(pts,p=>p.y)/1000-.5)*1000,Math.ceil(d3.max(pts,p=>p.y)/1000+.5)*1000]).range([SH-mg.b,mg.t]);
    Object.assign(SC,{W,H:SH,x,y,mg,I,m,pts,T5:new Set(top.map(p=>p.gu)),B5:new Set(bot.map(p=>p.gu))});
    const tr=(s,e=EASE)=>T?s.transition().duration(T).ease(e):s;
    sv.select('#scClip rect').attr('x',mg.l).attr('y',mg.t).attr('width',W-mg.l-mg.r).attr('height',SH-mg.t-mg.b);
    tr(sv.select('.gy').attr('transform',`translate(${mg.l},0)`)).call(d3.axisLeft(y).ticks(5).tickFormat(v=>v.toLocaleString()+'원'));
    tr(sv.select('.gx').attr('transform',`translate(0,${SH-mg.b})`)).call(d3.axisBottom(x).ticks(6).tickFormat(v=>I.key==='work'?v+'배':kf(v)));
    // 추세선·범위: 직선과 띠가 새 기울기로 기울어짐
    const [x0,x1]=x.domain(),xs=d3.range(0,21).map(i=>x0+(x1-x0)*i/20),w=h=>1.96*se*Math.sqrt(1/n+(h-mx)**2/sxx);
    tr(sv.select('.band')).attr('d',d3.area().x(h=>x(h)).y0(h=>y(aa+bb*h-w(h))).y1(h=>y(aa+bb*h+w(h)))(xs)).style('opacity',S.trend?.12:0);
    tr(sv.select('.trend')).attr('x1',x(x0)).attr('y1',y(aa+bb*x0)).attr('x2',x(x1)).attr('y2',y(aa+bb*x1)).style('opacity',S.trend?1:0);
    const sAll=d3.median(pts,p=>p.y);
    tr(sv.select('.ref')).attr('x1',mg.l).attr('x2',W-mg.r).attr('y1',y(sAll)).attr('y2',y(sAll));
    // '25개 구의 중간' 글자: 네 군데 후보(오른쪽/왼쪽 × 선 위/아래) 중 점·추세선과 안 겹치는 자리
    const meas0=sv.select('text.meas'),rt=`25개 구의 중간 ${fmt(sAll)}`,rw=meas0.text(rt).node().getComputedTextLength(),ry=y(sAll);
    const trY=h=>y(aa+bb*x.invert(h));
    const rc=[[W-mg.r-rw,ry-6],[W-mg.r-rw,ry+15],[mg.l+8,ry-6],[mg.l+8,ry+15]].map(([lx,by])=>{
      const r={x1:lx-4,x2:lx+rw+4,y1:by-11,y2:by+3};
      const hit=pts.filter(p=>{const px=x(p.x),py=y(p.y);return px+9>r.x1&&px-9<r.x2&&py+9>r.y1&&py-9<r.y2;}).length;
      const tl=S.trend&&[r.x1,(r.x1+r.x2)/2,r.x2].some(h=>{const t=trY(h);return t>r.y1-3&&t<r.y2+3;});
      return {lx,by,r,s:hit*10+(tl?4:0)};});
    const rb=rc.reduce((a,b)=>b.s<a.s?b:a);
    tr(sv.select('.reft').attr('text-anchor','start').text(rt)).attr('x',rb.lx).attr('y',rb.by);
    sv.select('.xlab').attr('x',W-mg.r).attr('y',SH-4).text(I.axis);
    let r2box=null;
    { const g=sv.select('.r2lg').style('display',S.trend?null:'none'),t=g.select('text').text(`추세선 R² ${r2.toFixed(2)}`),tw=t.node().getComputedTextLength(),bx=W-mg.r-tw-40,by=mg.t+2;
      g.select('rect').attr('x',bx).attr('y',by).attr('width',tw+36).attr('height',22).attr('rx',6);
      g.select('line').attr('x1',bx+8).attr('x2',bx+24).attr('y1',by+11).attr('y2',by+11);t.attr('x',bx+29).attr('y',by+15);if(S.trend)r2box={x1:bx,x2:bx+tw+36,y1:by,y2:by+22}; }
    // 점: 구 이름을 열쇠로 이어 붙여서, 바뀐 값 자리로 이동
    const idx=new Map(pts.map((p,i)=>[p.gu,i])),dl=gu=>T?(idx.get(gu)||0)*8:0;
    const g=sv.select('.pts').selectAll('g.p').data(pts,p=>p.gu).join(en=>{
      const g=en.append('g').attr('class','p').attr('tabindex',0).attr('role','button').attr('transform',p=>`translate(${x(p.x)},${y(p.y)})`);
      g.append('circle').attr('class','halo').attr('r',13);g.append('circle').attr('class','dot').attr('r',7);return g;});
    g.classed('top',p=>SC.T5.has(p.gu)).classed('bot',p=>SC.B5.has(p.gu))
      .attr('aria-label',p=>`${p.gu}, ${I.short} ${xf(I,p.x)}, ${m} 가운데 값 ${fmt(p.y)}`)
      .on('pointerenter',(e,p)=>{if(e.pointerType&&e.pointerType!=='mouse')return;tip.innerHTML=`<b>${p.gu}</b> · ${I.short} ${xf(I,p.x)}<br>${m} 가운데 값 ${fmt(p.y)} (${p.n}곳)`;tip.style.left=(SC.x(p.x)/SC.W*100)+'%';tip.style.top=(SC.y(p.y)/SC.H*100)+'%';tip.style.opacity=1;})
      .on('pointerleave',()=>tip.style.opacity=0)
      .on('mousedown',e=>e.preventDefault()).on('click',(e,p)=>toggleSel(p.gu))
      .on('keydown',(e,p)=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggleSel(p.gu);}});
    (T?g.transition('mv').duration(T).ease(SPRING).delay(p=>dl(p.gu)):g).attr('transform',p=>`translate(${x(p.x)},${y(p.y)})`);
    // 이름표·안내선도 점을 따라 같은 곡선으로 이동. 새로 생기는 이름표는 도착할 즈음 나타남
    const meas=sv.select('text.meas'),wOf=gu=>SC.wc[gu]??(SC.wc[gu]=meas.text(gu).node().getComputedTextLength());
    const LB=layoutLabels(pts,x,y,W,SH,W<600,new Set([...SC.T5,...SC.B5]),wOf,[rb.r,...(r2box?[r2box]:[])]);
    const fadeIn=s=>s.style('opacity',0).transition('fade').delay(T?T*.55:0).duration(T?300:0).style('opacity',1);
    const fadeOut=s=>T?s.transition('fade').duration(200).style('opacity',0).remove():s.remove();
    const lt=sv.select('.labs').selectAll('text.lab').data(LB,d=>d.gu).join(
      en=>en.append('text').attr('class','lab').attr('dy','.35em').attr('x',d=>d.x).attr('y',d=>d.y).text(d=>d.gu).call(fadeIn),
      up=>up.interrupt('fade').style('opacity',1),ex=>fadeOut(ex));
    (T?lt.transition('mv').duration(T).ease(SPRING).delay(d=>dl(d.gu)):lt).attr('x',d=>d.x).attr('y',d=>d.y);
    const LD=LB.filter(d=>d.lead);
    const ld=sv.select('.leads').selectAll('line').data(LD,d=>d.gu).join(
      en=>en.append('line').attr('class','lead').attr('x1',d=>d.lead.x1).attr('y1',d=>d.lead.y1).attr('x2',d=>d.lead.x2).attr('y2',d=>d.lead.y2).call(fadeIn),
      up=>up.interrupt('fade').style('opacity',1),ex=>fadeOut(ex));
    (T?ld.transition('mv').duration(T).ease(SPRING).delay(d=>dl(d.gu)):ld).attr('x1',d=>d.lead.x1).attr('y1',d=>d.lead.y1).attr('x2',d=>d.lead.x2).attr('y2',d=>d.lead.y2);
    applySel();applyFlt(T);
    box.querySelector('.note').innerHTML=`<span class="lg"><i class="lt"></i>${I.short} 상위 5개 구 <i class="lb"></i>하위 5개 구${S.trend?' <i class="ltr"></i>추세선·95% 범위':''}</span> ${I.note}. 출처: ${I.basis}. 가격은 네이버 지도에서 직접 수집한 표본의 구별 가운데 값(프랜차이즈 포함). 점이 25개뿐인 구 단위 비교라 추세선은 경향을 보는 참고선이고, 구 안의 특정 동네(핫플) 효과나 원인을 뜻하지는 않습니다.`;
  }
  new ResizeObserver(()=>{const p=box.querySelector('.plot');if(!p){draw(false);return;}const r=p.getBoundingClientRect();if(Math.abs(r.width-(SC.W||0))>1||Math.abs(r.height-(SC.H||0))>1)draw(false);}).observe(box);
})();

/* ---------- 5. 만 원 예산 ---------- */
(function(){
  const S={menu:'짜장면',budget:10000,basic:false,gu:'중구'};
  const st=D.meta.steps,sec=$('#secBudget');
  const map=makeMap('#mapBudget',g=>{S.gu=g;draw();});
  const syncD=dishes(document.querySelector('.dishes[data-for=budget]'),()=>S.menu,m=>{S.menu=m;draw(true);});
  const rg=$('#bRange');rg.oninput=()=>{S.budget=+rg.value;draw();};
  $('#basicOnly').onchange=e=>{S.basic=e.target.checked;draw(true);};
  sec.addEventListener('pick',e=>{const d=e.detail;if(d.menu)S.menu=d.menu;if(d.gu)S.gu=d.gu;if(d.budget){S.budget=d.budget;rg.value=d.budget;}draw(true);});
  const level=c=>{if(!c||!c.n)return -1;const k=c.kb[st.indexOf(S.budget)];return k/c.n>0.5?2:k>0?1:0;};
  // 가격 분포(Lucian #024): 서울 전체 표본을 500원 칸으로 나눈 막대. 예산 안 막대만 색을 띠고 솟음
  const hist=$('#bHist');hist.innerHTML=d3.range(6000,20000,1000).map(()=>'<span class="hb"><i></i></span>').join('');const hbs=[...hist.children];
  const pan=$('#panBudget');
  pan.innerHTML=`<h3 class="pt"></h3><p class="say"></p>
    <div class="stats"><div><span class="big" id="bK"></span><small id="bKl"></small></div><div><span class="big" id="bMed"></span><small>가운데 값</small></div></div>
    <div class="pbar"></div><p class="cap" id="bCap"></p>`;
  let lastKey='';
  function draw(force){
    syncD();const m=S.menu,r=S.basic?'basic':'all',i=st.indexOf(S.budget),P=PAL[m];
    sec.style.setProperty('--g2',P.ink);sec.style.setProperty('--g1',P.lite);sec.style.setProperty('--mink',P.ink);sec.style.setProperty('--mlite',P.lite);
    $('#bVal').textContent=fmt(S.budget);
    rg.style.setProperty('--p',((S.budget-6000)/14000*100).toFixed(2));
    const cs=feats.map(f=>cell(f.properties.name,m,r)),all=D.cells.filter(c=>c.menu===m&&c.range===r&&c.n);
    const K=j=>d3.sum(all,c=>c.kb[j]),N=d3.sum(all,c=>c.n);
    // 가격이 대부분 천 원 단위라 막대는 1,000원 간격(첫 칸은 7,000원 이하, 끝 칸은 19,000원 초과 전부)
    const E=d3.range(6000,20001,1000),KE=v=>K(st.indexOf(v)),nb=E.length-1;
    const cnt=d3.range(nb).map(j=>j===0?KE(E[1]):j===nb-1?N-KE(E[j]):KE(E[j+1])-KE(E[j])),mx=d3.max(cnt);
    // 예산 안에 들어온(색칠된) 막대 위에만 가게 수를 띄움
    hbs.forEach((h,j)=>{h.style.setProperty('--h',Math.max(4,cnt[j]/mx*100).toFixed(1));h.classList.toggle('in',E[j+1]<=S.budget);h.firstChild.textContent=cnt[j];h.title=`${j===0?'7,000원 이하':j===nb-1?'19,000원 초과':`${(E[j]+1).toLocaleString()}~${E[j+1].toLocaleString()}원`} · ${cnt[j]}곳`;});
    const L=cs.map(level),n2=L.filter(v=>v===2).length,n1=L.filter(v=>v===1).length,n0=L.filter(v=>v===0).length;
    $('#bSum').innerHTML=`${m}${S.basic?'(기본 메뉴만)':''}, 25개 구 중 <b>${n2}개 구</b>에서 절반 넘는 가게가 가능${n1?` · ${n1}개 구는 일부 가게만`:''}${n0?` · ${n0}개 구는 예산 안 메뉴가 표본에 없음`:''}`;
    $('#bAll').innerHTML=`서울 표본 <b>${N.toLocaleString()}곳</b> 중 <b class="odo-host" id="bAllK"></b>곳이 예산 안`;odo($('#bAllK'),K(i).toLocaleString());
    const COL=['#E9E6E0',P.lite,P.ink];
    map.paths.attr('fill',d=>{const l=level(cell(d.properties.name,m,r));return l<0?'#fff':COL[l];})
      .select('title').text(d=>{const c=cell(d.properties.name,m,r);return c&&c.n?`${d.properties.name} · ${fmt(S.budget)} 이하 ${c.kb[i]}/${c.n}곳`:`${d.properties.name} · 자료 없음`;});
    map.select(S.gu);
    const c=cell(S.gu,m,r),l=level(c);
    const say=['먹기 어렵습니다','일부 가게만 가능합니다','절반 넘는 가게에서 가능합니다'];
    pan.querySelector('.pt').innerHTML=`<mark class="gh">${S.gu}</mark> · ${m}`;
    if(!c||!c.n){pan.querySelector('.say').textContent='자료 없음';return;}
    const sy=pan.querySelector('.say');sy.className='say g'+l;sy.textContent=`${fmt(S.budget)}이면 ${say[l]}`;
    odo($('#bK'),`${c.kb[i]}/${c.n}`);$('#bKl').textContent=`${fmt(S.budget)} 이하 가게 (${Math.round(c.kb[i]/c.n*100)}%)`;
    const key=S.gu+m+r;if(force||key!==lastKey){odo($('#bMed'),won(c.median)+'원');lastKey=key;}
    pan.querySelector('.pbar').innerHTML=rangeBar(c,seoulDom(m,r),S.budget);
    $('#bCap').innerHTML=`회색 줄은 서울의 모든 ${m} 가게, 색칠한 막대는 ${c.gu} 가게 ${c.n}곳의 가장 싼 곳~가장 비싼 곳, 진한 선은 ${c.gu} 가운데 값, 점선은 지금 예산입니다.${S.basic?' (기본 메뉴만)':''} 출처: 네이버 지도 직접 수집(프랜차이즈 포함).<details class="more"><summary>‘먹기 어렵습니다’는 무슨 뜻인가요?</summary>추첨한 ${c.n}곳 중 예산 안의 메뉴가 없었다는 뜻이지, 그 동네에 아예 없다는 뜻은 아닙니다.</details>`;
  }
  draw(true);
})();

/* ---------- Q2: 직장가·핫플 × 3메뉴 (작은 산점도 6개, 가로 로그 눈금) ---------- */
(function(){
  const sec=$('#secQ2'),grid=$('#q2Grid'),F=D.flow;if(!F){sec.remove();return;}
  const IND=['work','res'].map(k=>F.ind.find(d=>d.key===k));
  const ST={};IND.forEach(I=>MENUS.forEach(m=>ST[I.key+m]=flowStat(m,I.key)));
  const W5=MENUS.map(m=>({m,s:ST['work'+m]})),wAll=W5.every(o=>o.s.rho>0&&o.s.p<0.05),top2=[...W5].sort((a,b)=>b.s.rho-a.s.rho).slice(0,2).map(o=>o.m);
  const resSig=MENUS.filter(m=>ST['res'+m].p<0.05&&ST['res'+m].rho>0),resNo=MENUS.filter(m=>!resSig.includes(m));
  $('#q2H').innerHTML=wAll?'직장인이 많은 동네일수록 한 끼 값도 <b>더 비싼 편</b>이었습니다.':'직장인이 많은 동네라고 꼭 비싸지는 않았습니다.';
  $('#q2Sub').innerHTML=`${wAll?`세 메뉴 모두 그랬고, ${top2[0]}이 가장 뚜렷했습니다. `:''}방문객이 많은 동네(핫플 지표: 주민 1명당 유동인구)로 보면 ${resSig.length?`${resSig.join('·')}에서만 같은 경향이 보이고, ${josa(resNo.join('·'),'은','는')} 차이가 없습니다`:'세 메뉴 모두 차이가 없습니다'}. 점 하나가 자치구 하나이고, 선은 뚜렷한 관계(통계적으로 유의, 각주)만 그렸습니다.`;
  $('#q2Def').innerHTML=`<p><b>직장가 지표</b> = 그 구에서 일하는 사람 수 ÷ 그 구에 사는 사람 수. 1보다 크면 사는 사람보다 일하러 오는 사람이 많은 구입니다. (중구 ${F.ind.find(d=>d.key==='work').values['중구'].toFixed(1)}배)</p><p><b>핫플 지표</b> = 그 구 길거리를 지나간 사람 수 ÷ 그 구에 사는 사람 수(주민 1명당 유동인구). 사는 사람에 비해 밖에서 많이 찾아오는 구일수록 큽니다.</p>`;
  const TK={work:[0.05,0.1,0.2,0.5,1,2],res:[150,200,300,400]},TKM={work:[0.1,0.5,2],res:[150,250,400]},TF={work:v=>v+'배',res:v=>v+'명'};
  const XT={work:'직장가 지표 = 직장인구 ÷ 주거인구 (로그 눈금)',res:'핫플 지표 = 주민 1명당 유동인구, 명 (로그 눈금)'};
  grid.innerHTML=`<div></div>${MENUS.map(m=>`<div class="q2m"><img alt="" src="${IMG[ICON[m]]}"><b>${m}</b></div>`).join('')}`+
    IND.map(I=>`<div class="q2r"><b>${I.short}</b><small>${I.key==='work'?'일하러 오는 사람':'방문하는 사람'}</small></div>${MENUS.map(m=>`<div class="q2c" data-k="${I.key}" data-m="${m}"><p class="q2cl">${m}</p><svg role="img" aria-label="${I.short}와 ${m} 가격"></svg></div>`).join('')}`).join('');
  const yDom=m=>{const v=C_(m).map(c=>c.median);return [Math.floor((d3.min(v)-300)/1000)*1000,Math.ceil((d3.max(v)+300)/1000)*1000];};
  let LW=0;
  function draw(anim){
    const cells=[...grid.querySelectorAll('.q2c')],W=cells[0].clientWidth||300;if(!anim&&Math.abs(W-LW)<1)return;LW=W;
    const H=Math.max(140,Math.min(200,Math.round(W*.62))),mg={l:46,r:10,t:16,b:30};
    cells.forEach(cel=>{
      const I=F.ind.find(d=>d.key===cel.dataset.k),m=cel.dataset.m,st=ST[I.key+m],sig=st.p<0.05;
      const pts=C_(m).map(c=>({gu:c.gu,x:I.values[c.gu],y:c.median}));
      const xe=d3.extent(pts,p=>p.x),x=d3.scaleLog().domain([xe[0]*.85,xe[1]*1.15]).range([mg.l,W-mg.r]),y=d3.scaleLinear().domain(yDom(m)).range([H-mg.b,mg.t]);
      const sv=d3.select(cel).select('svg').attr('viewBox',`0 0 ${W} ${H}`).style('height',H+'px');sv.selectAll('*').remove();
      sv.append('g').attr('class','ax').attr('transform',`translate(0,${H-mg.b})`).call(d3.axisBottom(x).tickValues((W<300?TKM:TK)[I.key].filter(t=>t>=x.domain()[0]&&t<=x.domain()[1])).tickSize(3).tickFormat(TF[I.key]));
      sv.append('g').attr('class','ax').attr('transform',`translate(${mg.l},0)`).call(d3.axisLeft(y).ticks(4).tickSize(3).tickFormat(v=>(v/1000).toLocaleString()+'천원'));
      sv.append('g').attr('class','dt').selectAll('circle').data(pts).join('circle').attr('cx',p=>x(p.x)).attr('cy',p=>y(p.y)).attr('r',W<240?3.2:4.2).append('title').text(p=>`${p.gu} · ${I.short} ${I.key==='work'?p.x.toFixed(2)+'배':p.x.toLocaleString()+'명'} · ${m} 가운데 값 ${fmt(p.y)}`);
      // 가로축 값이 가장 큰 두 구만 이름
      [...pts].sort((a,b)=>b.x-a.x).slice(0,2).forEach((p,i)=>sv.append('text').attr('class','gn').attr('x',x(p.x)-6).attr('y',y(p.y)+(i?12:-7)).attr('text-anchor','end').text(p.gu));
      if(sig){ // 로그 눈금 위 최소제곱 직선(경향 참고)
        const lx=pts.map(p=>Math.log10(p.x)),mx=d3.mean(lx),my=d3.mean(pts,p=>p.y),b=d3.sum(pts,(p,i)=>(lx[i]-mx)*(p.y-my))/d3.sum(lx,v=>(v-mx)**2),a=my-b*mx;
        const [x0,x1]=xe,ln=sv.append('line').attr('class','fit').attr('x1',x(x0)).attr('y1',y(a+b*Math.log10(x0))).attr('x2',x(x0)).attr('y2',y(a+b*Math.log10(x0)));
        (RM?ln:ln.transition().delay(anim?250:0).duration(anim?800:0).ease(EASE)).attr('x2',x(x1)).attr('y2',y(a+b*Math.log10(x1)));
        sv.append('text').attr('class','tag on').attr('x',mg.l+6).attr('y',mg.t+2).text('높을수록 비싼 경향');
      }else sv.append('text').attr('class','tag').attr('x',mg.l+6).attr('y',mg.t+2).text('뚜렷한 관계 없음');
    });
  }
  const foot=IND.map(I=>`${I.short} — ${MENUS.map(m=>{const s=ST[I.key+m];return `${m} ρ = ${s.rho.toFixed(2)}, ${pEq(s.p)}`;}).join(' · ')}`).join(' / ');
  $('#q2Src').innerHTML=`<span class="fn">각주</span> 25개 구 스피어만 순위 상관(두쪽 검정, p &lt; 0.05를 뚜렷한 관계로 봄): ${foot}. 선은 로그 눈금 위의 최소제곱 직선(경향 참고용)입니다. 구 25개를 비교한 경향이라 원인을 뜻하지는 않습니다. 가로축: ${XT.work} · ${XT.res}. 출처: ${F.basis_w} / ${F.basis}. 가격: 네이버 지도 직접 수집, 구별 가운데 값(프랜차이즈 포함).`;
  sec.addEventListener('enter',()=>{LW=0;draw(true);});
  new ResizeObserver(()=>draw(false)).observe(grid);
})();

/* ---------- Q3: 만 원 이하 가게 비율 지도 (알리오올리오 크게 + 김치찌개·짜장면 작게, 같은 구간) ---------- */
(function(){
  const sec=$('#secQ3');
  const BIN=[{t:'0%',c:'#F1EDE5',f:p=>p===0},{t:'1~24%',c:'#E3DACB',f:p=>p>0&&p<25},{t:'25~49%',c:'#CCBFA6',f:p=>p>=25&&p<50},
             {t:'50~74%',c:'#A9C3F1',f:p=>p>=50&&p<75},{t:'75~99%',c:'#5C8FE3',f:p=>p>=75&&p<100},{t:'100%',c:'#1F4FA8',f:p=>p>=100}];
  const col=p=>BIN.find(b=>b.f(p)).c;
  const S=MENUS.map(m=>{const cs=C_(m);return {m,cs,by:Object.fromEntries(cs.map(c=>[c.gu,c])),all50:cs.every(c=>share(c)>=50),none50:cs.every(c=>share(c)<50)};});
  const [k,j,a]=S;
  $('#q3H').innerHTML=k.all50&&j.all50&&a.none50?`만 원 이하의 알리오올리오는<br><b>어느 동네에서든 찾기 어렵습니다</b>.`
    :`만 원 이하 가게 비율은 메뉴에 따라 크게 다릅니다.`;
  const amax=a.cs.reduce((p,c)=>share(c)>share(p)?c:p),az=a.cs.filter(c=>c.kb[i10]===0);
  $('#q3Sub').innerHTML=`${k.all50&&j.all50?'김치찌개·짜장면은 25개 구 모두 절반이 넘습니다. ':''}자치구마다 추첨한 가게 중 만 원 이하 가게의 비율입니다. 알리오올리오는 가장 높은 ${amax.gu}도 ${Math.round(share(amax))}%(${amax.n}곳 중 ${amax.kb[i10]}곳)이고, ${az.length}개 구는 0%입니다.`;
  $('#q3Leg').innerHTML=`<p>만 원 이하 가게 비율</p><div class="lsw">${BIN.map((b,i)=>`<span${i===3?' class="half"':''}><i style="background:${b.c}"></i><small>${b.t}</small></span>`).join('')}</div><p class="lh">파랑 = 절반 넘는 가게가 만 원 이하</p>`;
  [['#q3MapA','#q3CapA',a,true],['#q3MapK','#q3CapK',k,false],['#q3MapJ','#q3CapJ',j,false]].forEach(([sel,cap,o,big])=>{
    $(cap).innerHTML=`<b>${o.m}</b>${big?' · 구별 만 원 이하 가게 비율':''}`;
    const svg=d3.select(sel).attr('aria-label',`${o.m} 구별 만 원 이하 가게 비율 지도`),proj=d3.geoMercator(),path=d3.geoPath(proj);
    const ps=svg.append('g').selectAll('path').data(feats).join('path').attr('class','gu').attr('fill',d=>{const c=o.by[d.properties.name];return c?col(share(c)):'#fff';});
    ps.append('title').text(d=>{const c=o.by[d.properties.name];return c?`${d.properties.name} · ${o.m} 만 원 이하 ${c.kb[i10]}/${c.n}곳 (${Math.round(share(c))}%)`:d.properties.name;});
    const mesh=svg.append('path').attr('class','mesh').datum(meshG);
    const lt=big?svg.append('g').selectAll('text').data(feats).join('text').attr('class',d=>{const c=o.by[d.properties.name];return c&&share(c)>=75?'lt w':'lt';}):null;
    if(lt){lt.append('tspan').attr('class','nm').attr('x',0).attr('dy','-.2em').text(d=>d.properties.name.replace(/구$/,''));lt.append('tspan').attr('class','pv').attr('x',0).attr('dy','1.15em').text(d=>{const c=o.by[d.properties.name];return c?Math.round(share(c))+'%':'';});}
    let w=0,h=0;
    new ResizeObserver(()=>{const r=svg.node().getBoundingClientRect();if(r.width<10||r.height<10||((r.width|0)===w&&(r.height|0)===h))return;w=r.width|0;h=r.height|0;
      svg.attr('viewBox',`0 0 ${w} ${h}`);proj.fitExtent([[3,3],[w-3,h-3]],{type:'FeatureCollection',features:feats});ps.attr('d',path);mesh.attr('d',path);
      if(lt)lt.attr('transform',d=>`translate(${path.centroid(d)})`);}).observe(svg.node());
  });
  $('#q3Src').textContent=`만 원 이하 = 메뉴 가격 10,000원 이하(같은 금액 포함). 구마다 추첨한 최대 20곳 기준이라, 그 동네에 만 원 가게가 아예 없다는 뜻은 아닙니다(${C_(MENUS[2]).filter(c=>c.n<20).map(c=>`${c.gu} 알리오올리오 ${c.n}곳`).join(', ')}). 출처: 네이버 지도 직접 수집(프랜차이즈 포함) · 자치구 경계: 통계청.`;
  sec.addEventListener('enter',()=>{sec.classList.remove('grow');void sec.offsetWidth;sec.classList.add('grow');});
})();

/* ---------- 결론: Q1~Q3 한 줄 답 ---------- */
(function(){
  const goTo=id=>$(id).scrollIntoView({behavior:RM?'auto':'smooth'});
  document.addEventListener('click',e=>{const b=e.target.closest('.cgo');if(b)goTo(b.dataset.go);});
  const R=MENUS.map(m=>{const cs=C_(m),lo=cs.reduce((a,c)=>c.median<a.median?c:a),hi=cs.reduce((a,c)=>c.median>a.median?c:a);return {m,lo,hi,gap:hi.median-lo.median};});
  const sh=m=>{const b=base(m,'all');return b.k/b.n*100;},ra=R[2];
  const W=D.flow?MENUS.map(m=>flowStat(m,'work')):null,Rs=D.flow?MENUS.map(m=>flowStat(m,'res')):null;
  const wAll=W&&W.every(s=>s.rho>0&&s.p<0.05),resSig=Rs?MENUS.filter((m,i)=>Rs[i].p<0.05&&Rs[i].rho>0):[],resNo=MENUS.filter(m=>!resSig.includes(m));
  $('#endH').innerHTML='만 원으로 먹을 수 있느냐는<br>어느 동네냐보다 무슨 메뉴냐에 더 달려 있었습니다.';
  $('#endSub').innerHTML=`김치찌개·짜장면은 서울 어디서나 만 원이면 대부분 먹을 수 있지만, 알리오올리오는 만 원 이하 가게가 <b>${pct1(sh(MENUS[2]))}%</b>뿐이고 동네에 따라 가운데 값이 <b>${fmt(ra.gap)}</b>까지 벌어집니다.${wAll?' 직장 인구가 많은 구일수록 세 메뉴 모두 비싼 경향도 보였습니다.':''}`;
  const allNone=C_(MENUS[2]).every(c=>share(c)<50),allOver=MENUS.slice(0,2).every(m=>C_(m).every(c=>share(c)>=50));
  const cards=[
    {q:'Q1 · 동네마다 값이 다를까?',a:'알리오올리오는 동네 따라 값이 꽤 다릅니다.',t:`가장 싼 구와 가장 비싼 구의 가운데 값 차이: ${R.map(r=>`${r.m} <b>${fmt(r.gap)}</b>`).join(' · ')} (알리오올리오 ${ra.lo.gu} ${fmt(ra.lo.median)} ~ ${ra.hi.gu} ${fmt(ra.hi.median)})`,go:'#secQ1'},
    {q:'Q2 · 직장인·방문객이 많은 동네일수록 비쌀까?',a:wAll?'직장인이 많은 동네일수록 조금 더 비쌌습니다.':'일부 메뉴에서만 그렇습니다.',t:`핫플 지표로는 ${resSig.length?`${resSig.join('·')}만 같은 경향이고 ${josa(resNo.join('·'),'은','는')} 차이 없음`:'세 메뉴 모두 차이 없음'}. 구 25개를 비교한 경향이라 원인까지는 말할 수 없습니다.`,go:'#secQ2'},
    {q:'Q3 · 만 원이면 어디서든 먹을 수 있을까?',a:allOver&&allNone?'김치찌개·짜장면은 어디서나, 알리오올리오는 어디서도 쉽지 않습니다.':'메뉴에 따라 크게 다릅니다.',t:`서울 표본 중 만 원 이하: ${MENUS.map(m=>`${m} <b>${pct1(sh(m))}%</b>`).join(' · ')}`,go:'#secQ3'}];
  $('#endCards').innerHTML=cards.map(o=>`<div class="hcard"><p class="hh">${o.q}</p><p class="hv">${o.a}</p><p class="ht">${o.t}</p><button type="button" class="cgo" data-go="${o.go}">다시 보기 →</button></div>`).join('');
  $('#endLim').textContent='한계: 구 단위·구마다 20곳 표본으로 비교해서, 같은 구 안의 동네 차이나 가격이 오르는 원인까지는 말할 수 없습니다. 자세한 방법은 아래 ‘방법과 출처’에 있습니다.';
})();

/* ---------- 직접 탐색하기: 본문에서 덜어 낸 비교·통계를 탭으로 ---------- */
(function(){
  const S={k:'gu',menu:'짜장면'},body=$('#expBody');
  $$('#expSeg button').forEach(b=>{b.setAttribute('role','tab');b.onclick=()=>{S.k=b.dataset.k;draw();};});
  function guTab(){
    const m=S.menu,cs=C_(m).map(c=>({...c,g:(c.mean/c.median-1)*100})).sort((a,b)=>b.g-a.g),n5=cs.filter(c=>Math.abs(c.g)>5).length,top=cs.slice(0,8),dom=menuDom(m,'all');
    const x=v=>((v-dom[0])/(dom[1]-dom[0])*100).toFixed(2)+'%';
    body.innerHTML=`<div class="xrow"><div class="dishes inline" data-for="exp" role="group" aria-label="메뉴"></div></div>
      <p class="xsay">구 하나(20곳)로 좁히면 비싼 가게 몇 곳이 평균을 끌어올립니다. ${josa(m,'은','는')} 25개 구 중 <b>${n5}개 구</b>에서 평균이 가운데 값보다 5% 넘게 벌어집니다. 평균이 많이 끌려간 순서로 8개 구입니다.</p>
      <div class="mm">${top.map(c=>`<div class="mmr" style="--mink:${PAL[m].ink}"><b>${c.gu}</b><div class="mmt"><span class="mml" style="left:${x(Math.min(c.median,c.mean))};width:calc(${x(Math.max(c.median,c.mean))} - ${x(Math.min(c.median,c.mean))})"></span><i class="mmd" style="left:${x(c.median)}" title="가운데 값"></i><i class="mmn" style="left:${x(c.mean)}" title="평균"></i></div><span>가운데 ${won(c.median)} · 평균 ${won(c.mean)}원 <em>${c.g>=0?'+':'−'}${pct1(Math.abs(c.g))}%</em></span></div>`).join('')}</div>
      <p class="xnote"><i class="mmd"></i>가운데 값 <i class="mmn"></i>평균 · 가로 범위: 서울 ${m} 가게 가장 싼 곳 ${fmt(dom[0])} ~ 가장 비싼 곳 ${fmt(dom[1])}</p>`;
    const sync=dishes(body.querySelector('.dishes'),()=>S.menu,mm=>{S.menu=mm;draw();});sync();
  }
  function frTab(){
    const rows=MENUS.map(m=>{const b=base(m,'all'),w1=flowStat(m,'work'),w0=flowStat(m,'work',true),r1=flowStat(m,'res'),r0=flowStat(m,'res',true);
      return `<tr><td>${m}</td><td>${b.n-b.n_nofr}곳 (${pct1((b.n-b.n_nofr)/b.n*100)}%)</td><td>${pct1(b.k/b.n*100)}% → ${pct1(b.k_nofr/b.n_nofr*100)}%</td><td>${w1.rho.toFixed(2)} → ${w0.rho.toFixed(2)}</td><td>${r1.rho.toFixed(2)} → ${r0.rho.toFixed(2)}</td></tr>`;}).join('');
    const fs=MENUS.map(m=>{const b=base(m,'all');return (b.n-b.n_nofr)/b.n*100;});
    body.innerHTML=`<p class="xsay">본문은 프랜차이즈(가맹점 100곳 이상)를 포함한 표본 전체로 계산했습니다. 프랜차이즈는 메뉴마다 표본의 <b>${pct1(d3.min(fs))}~${pct1(d3.max(fs))}%</b>뿐이라, 빼고 계산해도 숫자가 거의 같습니다.</p>
      <table class="xt"><thead><tr><th>메뉴</th><th>프랜차이즈 가게</th><th>만 원 이하 (포함 → 제외)</th><th>직장가 지표 ρ (포함 → 제외)</th><th>핫플 지표 ρ (포함 → 제외)</th></tr></thead><tbody>${rows}</tbody></table>
      <p class="xnote">ρ = 25개 구 스피어만 순위 상관. 프랜차이즈 기준: 공정위 2025년 가맹점 100곳 이상 브랜드.</p>`;
  }
  function chamTab(){
    const CH=(D.cham||[]).filter(r=>r.cham),NC=(D.cham||[]).filter(r=>!r.cham);
    if(!CH.length){body.innerHTML='<p class="xsay">참가격 비교 자료가 없습니다.</p>';return;}
    const lo=Math.floor(d3.min(CH,r=>Math.min(r.cham,r.ours))/500)*500-500,hi=Math.ceil(d3.max(CH,r=>Math.max(r.cham,r.ours))/500)*500+500,pc=v=>((v-lo)/(hi-lo)*100).toFixed(2)+'%';
    body.innerHTML=`<div class="panel sv-cham"><p class="ctake">우리가 모은 가격의 평균은 공식 통계(참가격)보다 <b>${CH.map(r=>`${r.menu} ${pct1(r.pct)}%`).join(', ')}</b> 높아, 실제 시세와 크게 다르지 않습니다.</p>${CH.map(r=>`<div class="cr" style="--mink:${PAL[r.menu].ink}"><div class="ct"><b>${r.menu}</b><span>표본 평균 ${fmt(r.ours)} · 참가격 ${fmt(r.cham)} · <b>${r.pct>0?'+':''}${pct1(r.pct)}%</b></span></div>
      <div class="crail"><i class="d0" style="--pos:${pc(r.cham)}" title="참가격"></i><i class="d1" data-pos="${pc(r.ours)}" style="--pos:${pc(r.cham)}" title="표본 평균"></i></div></div>`).join('')}
      <p class="cn"><i class="d0"></i>참가격(서울 평균) <i class="d1"></i>우리 표본 평균 · 참가격은 한국소비자원 가격정보포털 참가격(www.price.go.kr)의 외식비 통계, 표본 평균은 네이버 지도에서 직접 모은 가격(${CH.map(r=>`${r.menu} ${r.stores}곳`).join('·')})입니다. ${NC.length?`${josa(NC.map(r=>r.menu).join('·'),'은','는')} 참가격 품목이 없습니다. `:''}참가격 김치찌개는 ‘김치찌개백반’ 기준이고 조사 방식이 달라 참고로만 봅니다.</p></div>`;
    $$('#expBody .crail .d1').forEach((d,i)=>setTimeout(()=>d.style.setProperty('--pos',d.dataset.pos),RM?0:250+i*180));
  }
  function statTab(){
    const rows=(D.flow?['work','res','ha'].map(k=>D.flow.ind.find(d=>d.key===k)):[]).map(I=>MENUS.map((m,j)=>{const s=flowStat(m,I.key);return `<tr>${j?'':`<td rowspan="3">${I.short}<small>${I.label}</small></td>`}<td>${m}</td><td>${s.rho.toFixed(2)}</td><td>${pf(s.p)}</td><td>${s.p<0.05?'뚜렷함':'차이 없음'}</td><td>${s.won>=0?'+':'−'}${fmt(Math.abs(Math.round(s.won/10)*10))} (${s.diff>=0?'+':'−'}${Math.abs(s.diff).toFixed(0)}%)</td></tr>`;}).join('')).join('');
    body.innerHTML=`<p class="xsay">Q2 화면의 각주에 있는 통계 수치를 지표 세 개 모두 모았습니다. 본문에 없는 <b>1ha당 유동인구</b>(넓이당 밀도)는 세 메뉴 모두 관계가 없었습니다.</p>
      <table class="xt st"><thead><tr><th>지표</th><th>메뉴</th><th>ρ</th><th>p</th><th>판단(p &lt; 0.05)</th><th>상위 5개 구 − 하위 5개 구</th></tr></thead><tbody>${rows}</tbody></table>
      <p class="xnote">ρ = 25개 구 스피어만 순위 상관, p = 두쪽 검정(t 근사). 상위·하위 5개 구 = 지표 값 기준, 금액은 그 구들 가운데 값의 평균 차이. 가격은 프랜차이즈 포함.</p>`;
  }
  function draw(){jelly($('#expSeg'),S.k);$$('#expSeg button').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.k===S.k)));
    ({gu:guTab,fr:frTab,cham:chamTab,stat:statTab})[S.k]();}
  draw();
})();

/* ---------- 방법·출처 ---------- */
(function(){
  const rows=[];['all','basic'].forEach(r=>MENUS.forEach(m=>{const b=base(m,r);rows.push(`<tr><td>${m}</td><td>${r==='all'?'기본+변형':'기본만'}</td><td>${b.n}</td><td>${fmt(b.median)}</td><td>${b.k}/${b.n} (${(b.k/b.n*100).toFixed(1)}%)</td><td>${b.sd_rel}%p</td></tr>`);}));
  const M=D.meta;
  $('#methods').innerHTML=`<div class="wrap"><h2>방법과 출처</h2>
  <h3>자료</h3><ul>
  <li>서울 열린데이터 광장 「서울시 일반음식점 인허가 정보」(2026년 10월 8일 내려받음)에서 업태(한식·중국식·기타/경양식)로 가게를 고르고, 네이버 지도에서 메뉴 가격을 수집(일부 수기 보완). 수집 메뉴 ${M.rows_total.toLocaleString()}개 중 1인분이 아닌 메뉴 등 ${M.rows_excluded}개를 걸러내고, 구·메뉴마다 고정 추첨번호로 최대 20곳을 뽑아 ${M.rows_sample.toLocaleString()}개를 분석했습니다. ${MENUS.flatMap(m=>C_(m).filter(c=>c.n<20).map(c=>`${c.gu} ${c.menu} ${c.n}곳`)).join(', ')}은 20곳이 되지 않습니다.</li>
  <li>‘기본 메뉴만’(Q1의 ‘변형 메뉴 빼고 보기’, 예산 지도)은 새우·목살처럼 재료가 더해진 변형 메뉴가 기록된 가게를 뺀 비교입니다. 분모와 가게 구성이 함께 달라집니다.</li>
  <li>프랜차이즈(공정위 2025년 기준 가맹점 100곳 이상)를 포함한 표본 전체를 모든 화면에 썼습니다. 빼고 계산한 값은 ‘더 자세히 보기 → 프랜차이즈 빼면’에 있습니다.</li>
  <li>입력 파일: ${M.source} · SHA-256 앞 16자리 ${M.sha256}</li></ul>
  <h3>지표</h3><ul><li>가운데 값(중앙값): 구·메뉴별 표본 가격을 줄 세운 가운데 값. 구마다 20곳이라 몇 곳의 극단값에 덜 흔들리는 가운데 값을 대표로 쓰고(이유는 ‘메뉴별 가격 분포’ 화면), 평균과 분포(상자그림)는 ‘구별 분포’에서 함께 보여 줍니다.</li>
  <li>Q2의 지표: 직장가 지표 = 직장인구 ÷ 주거인구(1ha당 값끼리), 핫플 지표 = 유동인구 ÷ 주거인구(주민 1명당 유동인구). 보조 지표 1ha당 유동인구(넓이당 밀도)는 ‘직접 보기’ 산점도와 ‘더 자세히 보기’에만 있습니다. ‘구 전체 유동인구’(1ha당 × 구 면적)는 팀 논의로 뺐습니다. Q2 산점도의 가로축은 로그 눈금입니다.</li>
  <li>서울 대비(%) = (구별 가운데 값 ÷ 서울 전체 표본 가운데 값 − 1) × 100</li>
  <li>예산 지도: 예산 이하(같은 금액 포함) 가게 수 k ÷ 표본 n. k/n이 50%를 넘으면 ‘절반 넘는 가게에서 가능’, 0보다 크면 ‘일부 가게만’, 0이면 ‘표본에서 0곳’. Q3 지도는 같은 k/n을 0%·1~24%·25~49%·50~74%·75~99%·100% 여섯 구간으로 칠했습니다.</li><li>통계: 25개 구 스피어만 순위 상관과 두쪽 p값(t 근사, 자유도 n−2). p &lt; 0.05일 때만 ‘뚜렷한 관계’로 썼습니다.</li></ul>
  <table><thead><tr><th>메뉴</th><th>범위</th><th>n</th><th>서울 가운데 값</th><th>1만 원 이하</th><th>구별 편차</th></tr></thead><tbody>${rows.join('')}</tbody></table>
  <h3>검증</h3><ul><li>한국소비자원 참가격과의 비교(표본 1,489곳 기준)는 ‘더 자세히 보기 → 참가격과 비교’에 있습니다.</li></ul>
  <h3>한계</h3><ul><li>수집 목록 안에서의 추첨이라 서울 모든 식당의 무작위 표본은 아닙니다.</li><li>가게마다 수집된 대표 메뉴 가격이라, 그 가게에서 가장 싼 주문이라는 보장은 없습니다.</li><li>구 단위 비교라 같은 구 안의 동네 차이는 보이지 않습니다.</li></ul>
  <h3>출처</h3><ul>
  <li>외식물가 기사: <a href="https://www.m-i.kr/news/articleView.html?idxno=2022037" target="_blank" rel="noopener">매일일보</a> · 참고: <a href="https://news.kbs.co.kr/news/pc/view/view.do?ncd=8220182" target="_blank" rel="noopener">KBS</a> · <a href="https://www.bsstv.co.kr/news/516875" target="_blank" rel="noopener">BSS TV</a></li>
  <li>음식점 목록: 서울 열린데이터 광장 <a href="https://data.seoul.go.kr/dataList/OA-23056/S/1/datasetView.do" target="_blank" rel="noopener">「서울시 일반음식점 인허가 정보」</a> (2026년 10월 8일 내려받음)</li>
  <li>유동인구·주거인구: ${D.flow?D.flow.basis:'-'}</li>
  <li>직장인구: ${D.flow?D.flow.basis_w:'-'}</li>
  <li>참가격: 한국소비자원 가격정보포털 참가격(<a href="https://www.price.go.kr" target="_blank" rel="noopener">www.price.go.kr</a>) 외식비 통계, 서울 평균. 비교한 표본 평균은 네이버 지도에서 직접 모은 가격(표본 1,489곳 기준)</li>
  <li>자치구 경계: 통계청 2013 (southkorea/seoul-maps)</li>
  <li>글꼴: HS활공굴림, SUIT</li></ul>
</div>`;
})();



/* ---------- 오른쪽 목차: 지금 보는 장이 진해지고 막대가 걸친 장만큼 늘어남 ---------- */
(function(){
  const CH=[['요즘 점심',['.p11','.p12','.p13','.p14','#secQ']],['어떻게 모았나',['#p15','#p16','#p17']],['답부터 먼저',['#secAns','#secSeoul']],['Q1 동네별 가격',['#secQ1','#secPrice']],['Q2 직장가·핫플',['#secQ2','#secFlow']],['Q3 만 원 한 끼',['#secQ3','#secBudget']],['결론',['#secEnd']],['더 자세히 보기',['#secExp']],['방법·출처',['#methods']]]
    .map(([t,sels])=>({t,els:sels.map(s=>$(s))}));
  const nav=$('#toc'),ul=nav.querySelector('ul'),mk=nav.querySelector('.mk');
  const items=CH.map(c=>{const li=document.createElement('li'),b=document.createElement('button');b.type='button';b.textContent=c.t;
    b.onclick=()=>scrollTo({top:c.els[0].offsetTop,behavior:RM?'auto':'smooth'});li.appendChild(b);ul.appendChild(li);return b;});
  let raf=0;
  function draw(){raf=0;
    const top=scrollY,bot=top+innerHeight;let first=-1,lastI=-1,best=-1,bv=0;
    document.body.classList.toggle('toc-on',top>innerHeight*.6);
    CH.forEach((c,i)=>{const a=c.els[0].offsetTop,z=c.els.at(-1).offsetTop+c.els.at(-1).offsetHeight,vis=Math.max(0,Math.min(z,bot)-Math.max(a,top))/Math.min(z-a,innerHeight);
      if(vis>.12){if(first<0)first=i;lastI=i;}if(vis>bv){bv=vis;best=i;}});
    if(first<0)first=lastI=Math.max(0,best);
    items.forEach((b,i)=>{b.classList.toggle('on',i===best);if(i===best)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current');});
    const y0=items[first].parentNode.offsetTop,y1=items[lastI].parentNode.offsetTop+items[lastI].parentNode.offsetHeight;
    mk.style.transform=`translateY(${y0}px)`;mk.style.height=(y1-y0)+'px';
  }
  addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(draw);},{passive:true});addEventListener('resize',draw);draw();
  $('#toTop').onclick=()=>scrollTo({top:0,behavior:RM?'auto':'smooth'});
  // 평소엔 '목차' 글자만, 호버하거나 누르면 펼쳐짐
  const hd=nav.querySelector('p'),setOpen=o=>{nav.classList.toggle('open',o);hd.setAttribute('aria-expanded',o);};
  hd.onclick=()=>setOpen(!nav.classList.contains('open'));
  hd.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();hd.onclick();}};
  items.forEach(b=>b.addEventListener('click',()=>setOpen(false)));
  document.addEventListener('pointerdown',e=>{if(!nav.contains(e.target))setOpen(false);});
})();

/* ---------- 화면에 달라붙는 스크롤 ----------
   휠·터치를 가로채지 않음. 스크롤이 멈추면 움직인 방향의 다음 화면 시작점으로 부드럽게 붙임.
   화면보다 긴 구간(모바일 데이터 화면, 방법·출처)은 그 안에서 자유롭게 스크롤. */
(function(){
  const vh=()=>innerHeight;
  let last=0,busy=false,touching=false,timer=0,target=null,intent=0;
  const mark=()=>intent=Date.now();
  addEventListener('wheel',mark,{passive:true});addEventListener('touchmove',mark,{passive:true});
  addEventListener('keydown',e=>{if(['PageDown','PageUp','ArrowDown','ArrowUp','Space',' ','Home','End'].includes(e.key)&&!/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName||''))mark();});
  addEventListener('pointerdown',e=>{if(e.clientX>=document.documentElement.clientWidth)mark();});
  function points(){const P=[];$$('.screen').forEach(s=>{const t=s.offsetTop;P.push(t);if(s.classList.contains('tall'))P.push(t+vh());});return P.sort((a,b)=>a-b);}
  function freeZone(y){
    for(const s of $$('.screen')){if(s.classList.contains('tall'))continue;const t=s.offsetTop,h=s.offsetHeight;
      if(h>vh()+20&&y>t+4&&y<t+h-vh()-4)return true;
      if(s.id==='methods'&&y>t+4)return true;}
    return false;}
  function settle(){
    if(touching)return;const y=scrollY;
    if(busy){if(target!=null&&Math.abs(y-target)<3){busy=false;last=y;}return;}
    if(Date.now()-intent>1500){last=y;return;}
    if(freeZone(y)){last=y;return;}
    const P=points();if(P.some(p=>Math.abs(p-y)<2)){last=y;return;}
    // 시작 위치(last) 기준: 화면 높이의 6% 넘게 움직였을 때만 '한 화면' 넘김. 덜 움직였으면 제자리로.
    const st=last,moved=y-st,th=vh()*0.06;let t;
    if(Math.abs(moved)<th){t=P.reduce((m,p)=>Math.abs(p-st)<Math.abs(m-st)?p:m,P[0]);}
    else if(moved>0){t=P.find(p=>p>st+2);if(t==null)t=P[P.length-1];}
    else{t=[...P].reverse().find(p=>p<st-2);if(t==null)t=P[0];
      for(const s of $$('.screen')){const t0=s.offsetTop,h=s.offsetHeight;if(!s.classList.contains('tall')&&h>vh()+20&&y>t0&&y<t0+h){last=y;return;}}}
    if(Math.abs(t-y)<2){last=y;return;}
    target=t;busy=true;scrollTo({top:t,behavior:RM?'auto':'smooth'});
    setTimeout(()=>{busy=false;last=scrollY;},1000);
  }
  addEventListener('scroll',()=>{clearTimeout(timer);timer=setTimeout(settle,220);},{passive:true});
  if('onscrollend' in window)addEventListener('scrollend',()=>{clearTimeout(timer);settle();});
  addEventListener('touchstart',()=>{touching=true;},{passive:true});
  addEventListener('touchend',()=>{touching=false;clearTimeout(timer);timer=setTimeout(settle,160);},{passive:true});
  addEventListener('resize',()=>{last=scrollY;});
})();
addEventListener('keydown',e=>{if(e.key==='Tab')document.body.classList.add('kbd');});
addEventListener('pointerdown',()=>document.body.classList.remove('kbd'));
})();
