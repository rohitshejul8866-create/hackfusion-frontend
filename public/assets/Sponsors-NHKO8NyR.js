import{X as e,Y as t,ln as n,mn as r,pn as i,t as a}from"./index-D6l1-94a.js";var o=r(i(),1),s=`/assets/tech-frame-BMS7-IPi.webp`,c=`/assets/bg-BlHjQVWt.webp`,l=`/assets/frame-top-DVtYOJO9.webp`,u=`/assets/frame-mid-Sov1utb0.webp`,d=`/assets/frame-bot-C3BDDL_m.webp`,f=`/assets/hackfusion-logo-KHsOEsTU.webp`,p=`/assets/float-cube-D2VWe6zM.webp`,m=`/assets/float-chest-Bsr4h4wS.webp`,h=`/assets/board-Dje7hKr1.webp`,g=`/assets/sponsor-btn-DbsmEyb-.webp`,_=`/assets/brochure-btn-Dk8qLFuA.webp`,v=`/assets/brochure-CT70JPZU.pdf`,y=n(),b={cube:p,chest:m},x=`HackFusion 4`,S=`swag@sggs.ac.in`,C=v,w=`clamp(56px, 11vw, 170px)`,T=.5,E=70,D=[{id:`tech`,name:`Beestack - Technology Sponsor`,logo:a,frame:s,slot:`19% 14% 14.5%`,bg:`#fff`,pad:`3% 6%`}],O={W:1254,TOP:385,MID:115,BOT:596,LOGO_TOP:172,LOGO_W:560,X:172,CONTENT_TOP:318,CONTENT_BOTTOM:120,MAX:1600},k=[.1,.7,.35,.9,.5,.2,.8,.4];function A({rootRef:e,bgRef:t,floatRef:n,footRef:r,setItems:i}){(0,o.useEffect)(()=>{let a=e.current,o=t.current,s=n.current,c=r.current;if(!a||!o||!s||!c)return;let l=()=>{let e=window.innerHeight,t=a.offsetHeight-c.offsetHeight;return o.style.height=`${Math.max(e,t)}px`,o.parentElement&&(o.parentElement.style.height=`${t}px`),s.parentElement&&(s.parentElement.style.height=`${t}px`),s.style.setProperty(`--track`,`${t}px`),s.style.setProperty(`--dur`,`${(t+380)/E}s`),{vh:e,contentH:t}},u=-1,d=-1,f=(e,t)=>{let n=Math.max(240,e*T);return Math.min(14,Math.max(2,Math.round(t/n)))},p=e=>{d=e,i(Array.from({length:e},(t,n)=>({k:n%2?`chest`:`cube`,side:n%2?`right`:`left`,x:1+k[n%8]*7,ph:n/e})))},m=()=>{let{vh:e,contentH:t}=l(),n=Math.abs(u-window.innerWidth)>2,r=f(e,t);(n||d<0||Math.abs(r-d)>=2)&&(u=window.innerWidth,p(r))},h=0,g=()=>{h||=requestAnimationFrame(()=>{h=0,m()})};m();let _=()=>g();window.addEventListener(`load`,_);let v=new ResizeObserver(g);return v.observe(a),v.observe(c),window.addEventListener(`resize`,g),window.addEventListener(`orientationchange`,g),()=>{v.disconnect(),cancelAnimationFrame(h),window.removeEventListener(`load`,_),window.removeEventListener(`resize`,g),window.removeEventListener(`orientationchange`,g)}},[e,t,n,r,i])}function j(){let n=(0,o.useRef)(null),r=(0,o.useRef)(null),i=(0,o.useRef)(null),a=(0,o.useRef)(null),[s,p]=(0,o.useState)([]);return A({rootRef:n,bgRef:r,floatRef:i,footRef:a,setItems:p}),(0,o.useEffect)(()=>{let e=document.querySelectorAll(`.sp-card`);if(!e.length)return;let t=new IntersectionObserver(e=>{e.forEach(e=>{e.target.style.setProperty(`--anim-play`,e.isIntersecting?`running`:`paused`)})},{rootMargin:`200px`});return e.forEach(e=>t.observe(e)),()=>t.disconnect()},[]),(0,y.jsxs)(`div`,{className:`sp-root`,ref:n,children:[(0,y.jsx)(`style`,{children:M}),(0,y.jsx)(`div`,{className:`sp-nav`,children:(0,y.jsx)(e,{})}),(0,y.jsx)(`div`,{className:`sp-layers`,"aria-hidden":`true`,children:(0,y.jsx)(`div`,{className:`sp-bg`,ref:r,style:{backgroundImage:`url(${c})`}})}),(0,y.jsx)(`div`,{className:`sp-layers sp-floaters`,"aria-hidden":`true`,children:(0,y.jsx)(`div`,{className:`sp-fl`,ref:i,children:s.map((e,t)=>(0,y.jsx)(`div`,{className:`sp-float-pos`,style:{[e.side]:`${e.x}%`,"--ph":e.ph,"--dir":e.side===`left`?1:-1},children:(0,y.jsx)(`img`,{className:`sp-float sp-${e.k}`,src:b[e.k],alt:``,draggable:`false`})},t))})}),(0,y.jsx)(`div`,{className:`sp-page`,children:(0,y.jsxs)(`div`,{className:`sp-stage`,children:[(0,y.jsx)(`div`,{className:`sp-fr sp-fr-top`,style:{backgroundImage:`url(${l})`},"aria-hidden":`true`}),(0,y.jsx)(`div`,{className:`sp-fr sp-fr-mid`,style:{backgroundImage:`url(${u})`},"aria-hidden":`true`}),(0,y.jsx)(`div`,{className:`sp-fr sp-fr-bot`,style:{backgroundImage:`url(${d})`},"aria-hidden":`true`}),(0,y.jsx)(`h1`,{className:`sp-logo`,children:(0,y.jsx)(`img`,{src:f,alt:`${x} Sponsorship`,width:`1000`,height:`184`})}),(0,y.jsx)(`div`,{className:`sp-grid sp-n${D.length}`,id:`sponsors`,children:D.map(e=>(0,y.jsxs)(`div`,{className:`sp-card`,id:`sponsor-${e.id}`,style:{"--frame-mask":`url(${e.frame})`},children:[(0,y.jsx)(`div`,{className:`sp-slot`,style:e.slot?{inset:e.slot,background:e.bg,padding:e.pad}:void 0,children:(0,y.jsx)(`img`,{src:e.logo,alt:e.name})}),(0,y.jsx)(`img`,{src:e.frame,alt:``,"aria-hidden":`true`,draggable:`false`})]},e.id))}),(0,y.jsxs)(`div`,{className:`sp-board`,children:[(0,y.jsx)(`img`,{src:h,alt:`Light up ${x} together with us.`,draggable:`false`}),(0,y.jsxs)(`div`,{className:`sp-btns`,children:[(0,y.jsx)(`a`,{href:`mailto:${S}?subject=${encodeURIComponent(x+` sponsorship`)}`,"aria-label":`Sponsor us: email ${S}`,children:(0,y.jsx)(`img`,{src:g,alt:`Sponsor us`,draggable:`false`})}),(0,y.jsx)(`a`,{href:C,target:`_blank`,rel:`noopener noreferrer`,"aria-label":`Open the sponsorship brochure`,children:(0,y.jsx)(`img`,{src:_,alt:`Brochure`,draggable:`false`})})]})]})]})}),(0,y.jsx)(`div`,{className:`sp-foot`,ref:a,children:(0,y.jsx)(t,{})})]})}var M=`
.sp-root{--edge:clamp(4px,1vw,14px);--u:calc(min(100vw - 2 * var(--edge),${O.MAX}px) / ${O.W});
  --amp:clamp(18px,4vw,52px);       /* how wide the curve swings sideways */
  position:relative;overflow:hidden;width:100%;min-height:100vh;min-height:100svh;display:flex;flex-direction:column;background:#050b12;color:#f4f1ea}

.sp-root *{box-sizing:border-box}
.sp-root .sp-nav{position:absolute;top:0;left:0;right:0;z-index:100}
.sp-root .sp-foot{position:relative;z-index:100}

.sp-root .sp-layers{position:absolute;top:0;left:0;right:0;overflow:hidden;pointer-events:none}
.sp-root .sp-bg{
  position:absolute;left:var(--edge);right:var(--edge);
  top:max(0px,calc(${w} - ${O.LOGO_TOP} * var(--u) + 6px));
  max-width:${O.MAX}px;margin:0 auto;
  background-size:cover;
  background-position:top center;
  background-repeat:no-repeat;
  will-change:transform;
  backface-visibility:hidden
}
.sp-root .sp-floaters{z-index:2}
.sp-root .sp-fl{position:absolute;left:0;top:0;width:100%;height:100%;will-change:transform}

/* each object travels the whole page: it enters below the bottom edge, climbs to above the top edge,
   then restarts at the bottom, forever. --track (page height) and --dur (one lap) are set by JS;
   --ph (0..1) spaces the objects evenly along the path so they never bunch up. */
.sp-root .sp-float-pos{position:absolute;top:0;
  animation:sp-rise var(--dur,16s) linear infinite;
  animation-delay:calc(var(--dur,16s) * var(--ph,0) * -1);
  will-change:transform}
/* the image sways side to side (a separate element from the wrapper, so the two transforms never collide),
   which turns the straight climb into a smooth S-curve */
.sp-root .sp-float{position:relative;display:block;height:auto;user-select:none;
  filter:drop-shadow(0 10px 16px rgba(0,0,0,.55));
  animation:sp-curve 7s ease-in-out infinite;
  animation-delay:calc(var(--ph,0) * -7s);
  will-change:transform}
.sp-root .sp-cube{width:clamp(96px,16vw,260px)}
.sp-root .sp-chest{width:clamp(116px,19vw,310px)}

/* bottom of the page (just off-screen) -> above the top of the page; the layer clips what is outside */
@keyframes sp-rise{
  from{transform:translate3d(0,calc(var(--track,1200px) + 40px),0)}
  to{transform:translate3d(0,-340px,0)}
}
/* one full sine wave per sway, mirrored for right-side objects via --dir */
@keyframes sp-curve{
  0%,50%,100%{transform:translateX(0) rotate(0deg)}
  25%{transform:translateX(calc(var(--amp) * var(--dir,1))) rotate(8deg)}
  75%{transform:translateX(calc(var(--amp) * var(--dir,1) * -1)) rotate(-8deg)}
}

/* the stone frame fills the screen width; the logo sits right under the navbar */
.sp-root .sp-page{position:relative;flex:1 0 auto;display:flex;justify-content:center;
  padding:max(0px,calc(${w} - ${O.LOGO_TOP} * var(--u) + 6px)) var(--edge) 0}
.sp-root .sp-stage{position:relative;width:100%;max-width:${O.MAX}px;display:flex;flex-direction:column;gap:calc(6 * var(--u));
  padding:calc(${O.CONTENT_TOP} * var(--u)) calc(${O.X} * var(--u)) calc(${O.CONTENT_BOTTOM} * var(--u))}
.sp-root .sp-fr{position:absolute;left:0;width:100%;z-index:1;background-repeat:no-repeat;pointer-events:none}
.sp-root .sp-fr-top{top:0;height:calc(${O.TOP} * var(--u));background-size:100% 100%}
.sp-root .sp-fr-bot{bottom:0;height:calc(${O.BOT} * var(--u));background-size:100% 100%}
.sp-root .sp-fr-mid{top:calc(${O.TOP} * var(--u));bottom:calc(${O.BOT} * var(--u));background-size:100% calc(${O.MID} * var(--u));background-repeat:no-repeat round}

.sp-root .sp-logo{position:absolute;z-index:3;margin:0;padding:0;left:50%;transform:translateX(-50%);top:calc(${O.LOGO_TOP} * var(--u));width:calc(${O.LOGO_W} * var(--u))}
.sp-root .sp-logo img{display:block;width:100%;height:auto;filter:drop-shadow(0 4px 12px rgba(0,0,0,.6))}

/* sponsor frames: a row on tablets/laptops (2 x 2 for four frames), a column on phones */
.sp-root .sp-grid{position:relative;z-index:3;display:grid;grid-template-columns:repeat(var(--cols,3),minmax(0,1fr));gap:calc(6 * var(--u))}
.sp-root .sp-grid.sp-n1{width:62%;align-self:center}
.sp-root .sp-n1{--cols:1}.sp-root .sp-n2{--cols:2}.sp-root .sp-n3{--cols:3}.sp-root .sp-n4{--cols:2}
.sp-root .sp-card{position:relative;aspect-ratio:1/1;animation:sp-pop .7s cubic-bezier(.34,1.56,.64,1) both;
  transition:transform .18s cubic-bezier(.34,1.56,.64,1), filter .18s ease;transform-origin:center center;
  will-change:transform;
  animation-play-state:var(--anim-play, running);cursor:pointer}
.sp-root .sp-card:nth-child(2){animation-delay:.12s}
.sp-root .sp-card:nth-child(3){animation-delay:.24s}
.sp-root .sp-card:hover,.sp-root .sp-card:focus-within{
  transform:scale(1.15);
  filter:brightness(1.15) drop-shadow(0 0 22px rgb(255, 255, 255));
  z-index:10;
}
.sp-root .sp-card:active{transform:scale(1.08)}

.sp-root .sp-slot{position:absolute;inset:13%;display:flex;align-items:center;justify-content:center;overflow:hidden;z-index:1;
  box-shadow:inset 0 2px 6px rgba(0,0,0,.45), inset 0 -1px 3px rgba(255,255,255,.08), inset 0 0 0 1px rgba(80,200,220,.12)}
.sp-root .sp-slot img{width:100%;height:100%;object-fit:contain;display:block}
.sp-root .sp-card>img{position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none;user-select:none;
  filter:drop-shadow(0 6px 10px rgba(0,0,0,.4)) drop-shadow(0 0 2px rgba(120,220,235,.18));
  transition:filter .25s ease}
.sp-root .sp-card:hover>img{filter:drop-shadow(0 10px 16px rgba(0,0,0,.5)) drop-shadow(0 0 4px rgba(120,220,235,.3))}

/* metallic shimmer inside the logo slot (unchanged behaviour, kept) */
.sp-root .sp-slot::after{content:"";position:absolute;inset:0;z-index:2;pointer-events:none;
  background:linear-gradient(110deg,transparent 35%,rgba(255,255,255,.5) 44%,rgba(255,255,255,.95) 50%,rgba(255,255,255,.5) 56%,transparent 65%);
  background-size:250% 100%;background-repeat:no-repeat;background-position:150% 0;animation:sp-shimmer 2.8s ease-in-out infinite;
  animation-play-state:var(--anim-play, running)}

/* diagonal shine sweep — clipped to the frame art's own alpha shape, not the full square */
.sp-root .sp-card::before{content:"";position:absolute;inset:0;z-index:3;pointer-events:none;
  background:linear-gradient(115deg,transparent 30%,rgba(210,240,250,.22) 42%,rgba(255,255,255,.55) 50%,rgba(210,240,250,.22) 58%,transparent 70%);
  background-size:300% 100%;background-repeat:no-repeat;background-position:160% 0;
  animation:sp-sweep 5.5s ease-in-out infinite;will-change:background-position;
  animation-play-state:var(--anim-play, running);
  -webkit-mask-image:var(--frame-mask);mask-image:var(--frame-mask);
  -webkit-mask-size:100% 100%;mask-size:100% 100%;
  -webkit-mask-repeat:no-repeat;mask-repeat:no-repeat}
.sp-root .sp-card:nth-child(2)::before{animation-delay:.9s}
.sp-root .sp-card:nth-child(3)::before{animation-delay:1.8s}
.sp-root .sp-card:nth-child(4)::before{animation-delay:2.7s}

@keyframes sp-shimmer{0%{background-position:150% 0}60%,100%{background-position:-50% 0}}
@keyframes sp-sweep{0%,15%{background-position:160% 0}55%{background-position:-60% 0}100%{background-position:-60% 0}}
@keyframes sp-pop{from{transform:scale(.4);opacity:.2}to{transform:none;opacity:1}}

/* closing board, inside the frame */
.sp-root .sp-board{position:relative;z-index:3;width:72%;align-self:center}
.sp-root .sp-board>img{display:block;width:100%;height:auto;filter:drop-shadow(0 8px 18px rgba(0,0,0,.55));user-select:none}
.sp-root .sp-btns{position:absolute;left:7%;right:7%;top:75%;transform:translateY(-50%);display:flex;justify-content:center;align-items:center;gap:8%}
.sp-root .sp-btns a{display:block;width:46%;transition:transform .2s}
.sp-root .sp-btns a img{display:block;width:100%;height:auto}
.sp-root .sp-btns a:hover{transform:scale(1.05)}
.sp-root .sp-btns a:active{transform:scale(.96)}
.sp-root .sp-btns a:focus-visible{outline:3px solid #fff;outline-offset:3px}

@media(max-width:640px),(max-width:1023px) and (orientation:portrait){
  .sp-root .sp-grid,.sp-root .sp-grid.sp-n1{grid-template-columns:minmax(0,1fr);gap:calc(18 * var(--u));width:100%}
  .sp-root .sp-board{width:100%}
}
@media(prefers-reduced-motion:reduce){
  .sp-root .sp-card{animation:none}
  .sp-root .sp-float-pos{animation:none;top:calc(var(--ph,0) * var(--track,1200px))}
  .sp-root .sp-float{animation:none}
  .sp-root .sp-slot::after,.sp-root .sp-card::before{display:none}
  .sp-root .sp-card:hover,.sp-root .sp-card:focus-within{transform:none;filter:none}
}
`;export{j as default};