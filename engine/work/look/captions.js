// ===== LK captions: 2-3 word phrases, word-by-word karaoke highlight (Montserrat Black, white + thick dark stroke)
// LK_capInit(words,{key:/regex/,y:68,size:84}) once; LK_capTick(t,{key,y,yAt:t=>y%|null}) every frame.
const LK_cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const LK_back=(x,s=1.9)=>{x=LK_cl(x);return 1+(s+1)*Math.pow(x-1,3)+s*Math.pow(x-1,2);};
let LK_PHR=[],LK_box=null,LK_cur=-1,LK_sp=[];
function LK_capInit(words,opts={}){
  const clean=s=>s.replace(/[\p{Extended_Pictographic}\u200d\ufe0f]/gu,'').trim();
  LK_PHR=[];let cur=null;
  for(const w0 of words){const w={w:clean(w0.w),s:w0.s,e:w0.e};if(!w.w)continue;
    if(cur&&(cur.ws.length>=3||cur.txt.length+w.w.length>15||/[.,!?;:]["”]?$/.test(cur.txt)||w.s-cur.e>.3)){LK_PHR.push(cur);cur=null;}
    if(!cur)cur={txt:w.w,s:w.s,e:w.e,ws:[w]};else{cur.txt+=' '+w.w;cur.e=w.e;cur.ws.push(w);}}
  if(cur)LK_PHR.push(cur);
  if(!document.getElementById('lkcss')){const st=document.createElement('style');st.id='lkcss';st.textContent=
    `.lkc{position:absolute;left:50%;font-family:Mont;font-weight:900;white-space:nowrap;line-height:1;letter-spacing:-1px;text-align:center;pointer-events:none;will-change:transform,opacity}
     .lkc span{display:inline-block;margin:0 .34em;color:#fff;paint-order:stroke fill;-webkit-text-stroke:16px #120d0a;text-shadow:0 7px 0 rgba(10,6,4,.55),0 10px 22px rgba(0,0,0,.35);transform-origin:50% 60%;will-change:transform}`;
    document.head.appendChild(st);}
  const ui=document.getElementById('ui');LK_box=document.createElement('div');LK_box.className='lkc';LK_box.style.fontSize=(opts.size||84)+'px';LK_box.style.display='none';ui.appendChild(LK_box);LK_cur=-1;
  return LK_PHR;}
function LK_capTick(t,opts={}){
  if(!LK_box)return;let ci=-1;
  for(let i=0;i<LK_PHR.length;i++){const p=LK_PHR[i],n=LK_PHR[i+1],e=n&&n.s-p.e<.35?n.s:p.e+.2;if(t>=p.s-.02&&t<e){ci=i;}}
  if(ci<0){LK_box.style.display='none';return;}
  const p=LK_PHR[ci],key=opts.key;
  if(ci!==LK_cur){LK_cur=ci;LK_box.textContent='';LK_sp=p.ws.map(w=>{const s=document.createElement('span');s.textContent=w.w;LK_box.appendChild(s);return s;});
    LK_box.style.transform='translate(-50%,-50%)';const fs=opts.size||84;LK_box.style.fontSize=fs+'px';const wd=LK_box.offsetWidth;if(wd>960)LK_box.style.fontSize=Math.floor(fs*960/wd)+'px';}
  LK_box.style.display='block';
  const ya=opts.yAt?opts.yAt(t):null;LK_box.style.top=(ya??opts.y??68)+'%';
  const x=(t-(p.s-.02))/.15,sc=.78+.22*LK_back(x),rise=20*(1-LK_cl(x)*(2-LK_cl(x)));
  LK_box.style.opacity=LK_cl(x*3).toFixed(3);LK_box.style.transform=`translate(-50%,-50%) translateY(${rise.toFixed(1)}px) scale(${sc.toFixed(4)})`;
  let ai=-1;p.ws.forEach((w,j)=>{if(t>=w.s-.03)ai=j;});
  p.ws.forEach((w,j)=>{const s=LK_sp[j];if(!s)return;
    if(j===ai){const y=(t-(w.s-.03))/.16;s.style.color='#ffd91a';s.style.transform=`scale(${(1+.12*LK_back(y,2.6)).toFixed(4)})`;}
    else{s.style.color=key&&key.test(w.w)?'#ffab2e':'#fff';s.style.transform='none';}});
}
