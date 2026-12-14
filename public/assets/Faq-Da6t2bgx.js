import{Q as e,X as t,Y as n,at as r,et as i,it as a,ln as o,mn as s,pn as c,rt as l}from"./index-D6l1-94a.js";var u=s(c(),1);function d(){!a.current&&l();let[e]=(0,u.useState)(r.current);return e}var f=`/assets/faq-sunset-background-cggdipj9.webp`,p=`/assets/faq-cherry-blossom-tree-BwytJrdZ.webp`,m=`/assets/faq-tab-sand-texture-CavQklnk.webp`,h=o(),g=[{question:`What is HackFusion 4?`,answer:`HackFusion 4 is a national 36-hour hackathon organised in late 2026`},{question:`What is the registration fee and refund policy?`,answer:`The fee is ₹749 per team and includes food. Teams not selected for Stage 2 get a refund; participant-initiated cancellations are not refundable.`},{question:`How do we pay the registration fee?`,answer:`Pay using the QR code on the Account Details page. Keep your payment screenshot and UTR number, and upload the screenshot when requested.`},{question:`What are the stages of the hackathon?`,answer:`Stage 1 is abstract submission and PPT-based selection. Stage 2 is the grand finale at SGGSIE&T, Nanded, Maharashtra.`},{question:`What should we bring to the hackathon?`,answer:`Bring a laptop and charger, phone, headphones, notebook and pen, USB drive, ID, water bottle, medicines, backup drive or USB hub, snacks, comfortable clothes, nap essentials, toiletries, and required software installed.`},{question:`Which academic years and branches can participate?`,answer:`Students from any academic year and branch can participate.`},{question:`Is a girl team member compulsory?`,answer:`No.`},{question:`Are a PPT & abstract required?`,answer:`Yes, abstract and PPT are both required. Explain your approach to solving the problem statement.`},{question:`What is the last date to register?`,answer:`The last date to register is 10th December 2026.`},{question:`Can we leave the venue during the hackathon?`,answer:`Only in an emergency.`},{question:`Can we use ChatGPT during the competition?`,answer:`Yes. You may use open-source tools, but make sure you understand your solution and approach.`},{question:`What do winning teams get besides prize money?`,answer:`Benefits include skill development, networking, portfolio and career growth, personal growth, and internship opportunities.`},{question:`Will there be sleeping or rest areas?`,answer:`Yes.`},{question:`Will reliable internet be available?`,answer:`Yes, internet will be available.`},{question:`Can teammates be from different colleges?`,answer:`Yes, participants from different colleges can form a team.`},{question:`I didn't receive an OTP email. What should I do?`,answer:`Check your spam folder or contact the organizers.`},{question:`What will the problem statement be like?`,answer:`Check the official problem statement for details.`},{question:`Will refreshments and breakfast be provided?`,answer:`Yes, refreshments and breakfast will be provided at regular intervals.`},{question:`Is lunch and dinner included in the registration fee?`,answer:`Yes, meals are included in the registration fee.`},{question:`Can I get a refund?`,answer:`You can get a refund if your team is not selected for Stage 2.`}],_=`
@import url('https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap');

.faq-btn span:nth-child(2) { min-width: 0; overflow-wrap: anywhere; }
.faq-tip { overflow-wrap: anywhere; }
.faq-page-title {
  padding: 12px clamp(12px, 2vw, 20px);
  border: 3px solid #000;
  background-image:
    linear-gradient(180deg, rgba(60,36,16,.55), rgba(30,18,8,.68)),
    var(--title-tex);
  background-size: auto, 900px;
  background-position: center;
  box-shadow:
    inset 3px 3px 0 rgba(255,235,190,.28),
    inset -3px -3px 0 rgba(0,0,0,.4),
    0 6px 0 rgba(0,0,0,.5);
}

/* question panel */
.faq-card {
  position: relative;
  width: 100%;
  margin-inline: auto;
  border: 3px solid #000;
  background-image:
    linear-gradient(180deg, rgba(60,36,16,.55), rgba(30,18,8,.68)),
    var(--tex);
  background-size: auto, 900px;
  background-position: center;
  box-shadow:
    inset 3px 3px 0 rgba(255,235,190,.28),
    inset -3px -3px 0 rgba(0,0,0,.4),
    0 6px 0 rgba(0,0,0,.5);
  transition: filter .15s steps(3), box-shadow .15s steps(3);
}
.faq-card:hover { filter: brightness(1.15); }
.faq-card.is-open {
  box-shadow:
    inset 3px 3px 0 rgba(255,235,190,.35),
    inset -3px -3px 0 rgba(0,0,0,.4),
    0 6px 0 rgba(0,0,0,.5);
}

.faq-btn {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 11px 12px;
  text-align: left;
  background: transparent;
  border: 0;
  color: #fff;
  font: inherit;
  font-size: 10px;
  line-height: 1.6;
  text-shadow: 2px 2px 0 #000;
  cursor: pointer;
}
.faq-btn:focus-visible { outline: none; }
.faq-btn:focus-visible span:nth-child(2) {
  text-decoration: underline;
  text-decoration-color: #ffe48a;
  text-decoration-thickness: 2px;
  text-underline-offset: 4px;
}
@media (min-width: 640px) {
  .faq-btn { font-size: 12px; padding: 13px 16px; gap: 12px; }
}

/* pink "XP" number badge */
.faq-badge {
  flex-shrink: 0;
  min-width: 34px;
  padding: 7px 5px 5px;
  text-align: center;
  font-size: 9px;
  color: #fff;
  background: linear-gradient(180deg, #ff8ec7 0%, #ea5ea5 100%);
  border: 2px solid #000;
  box-shadow: inset 2px 2px 0 #ffc2dd, inset -2px -2px 0 #a6276a;
  text-shadow: 2px 2px 0 #5d0f36;
}

/* +/- button */
.faq-toggle {
  flex-shrink: 0;
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  font-size: 14px;
  color: #fff;
  background: #8b8b8b;
  border: 3px solid #000;
  box-shadow: inset 2px 2px 0 #c6c6c6, inset -2px -2px 0 #555;
  text-shadow: 2px 2px 0 #3f3f3f;
}
.faq-btn:hover .faq-toggle { background: #7b8fd1; }

/* answer shown as an item tooltip */
.faq-tip {
  margin: 0 12px 12px;
  padding: 11px;
  font-size: 9px;
  line-height: 2;
  color: #fff;
  background: rgba(16, 0, 16, .94);
  border: 3px solid #8f245d;
  box-shadow: inset 0 0 0 2px #e85a9d, 0 0 0 2px #100010;
  text-shadow: 2px 2px 0 #3f3f3f;
}
@media (min-width: 640px) {
  .faq-tip { margin: 0 16px 16px; padding: 14px; font-size: 11px; }
}

@media (max-width: 420px) {
  .faq-btn { gap: 8px; padding: 10px 8px; font-size: clamp(8px, 2.55vw, 10px); line-height: 1.55; }
  .faq-badge { min-width: 32px; padding: 7px 4px 5px; font-size: 8px; border-width: 2px; }
  .faq-toggle { width: 30px; height: 30px; border-width: 3px; font-size: 14px; flex-shrink: 0; }
  .faq-tip { margin: 0 8px 10px; padding: 10px; border-width: 3px; font-size: 9px; line-height: 1.8; }
}
@media (max-width: 350px) {
  .faq-btn { gap: 6px; padding: 8px 6px; font-size: 8px; }
  .faq-badge { min-width: 28px; padding: 6px 3px 4px; }
  .faq-toggle { width: 26px; height: 26px; border-width: 2px; }
  .faq-tip { margin-inline: 6px; padding: 8px; font-size: 8px; }
}
@media (max-width: 640px) {
  .faq-blossom { display: none; }
}
`;function v(){let[r,a]=(0,u.useState)(null),[o,s]=(0,u.useState)([]),c=d(),l=(0,u.useRef)(0),v=(0,u.useRef)(0);(0,u.useEffect)(()=>{window.scrollTo({top:0,left:0,behavior:`instant`})},[]);let y=e=>{let t=e.currentTarget.getBoundingClientRect(),n=Array.from({length:2},()=>({id:v.current++,x:e.clientX-t.left+(Math.random()-.5)*14,y:e.clientY-t.top+(Math.random()-.5)*14,size:4+Math.random()*5,drift:(Math.random()-.5)*36,rise:22+Math.random()*28}));s(e=>[...e,...n].slice(-36))};return(0,h.jsxs)(h.Fragment,{children:[(0,h.jsx)(t,{}),(0,h.jsxs)(`section`,{className:`faq-section relative isolate min-h-svh overflow-x-clip bg-[#1f3a1a] text-white [font-family:'Press_Start_2P',monospace]`,"aria-labelledby":`faq-title`,onPointerMove:e=>{if(e.pointerType!==`mouse`&&e.pointerType!==`pen`&&e.pointerType!==`touch`||e.pointerType===`touch`&&e.buttons===0||c)return;let t=performance.now();t-l.current<55||(l.current=t,y(e))},onPointerDown:e=>{e.pointerType!==`touch`||c||(l.current=performance.now(),y(e))},children:[(0,h.jsx)(`style`,{children:_}),(0,h.jsx)(`div`,{"aria-hidden":`true`,className:`pointer-events-none absolute inset-0 overflow-x-clip`,children:(0,h.jsxs)(`div`,{className:`sticky top-0 h-svh w-full overflow-hidden`,children:[(0,h.jsx)(`img`,{className:`pointer-events-none absolute inset-0 z-[-1] h-full w-full object-cover object-center`,src:f,alt:``,"aria-hidden":`true`,loading:`lazy`,decoding:`async`,draggable:`false`}),(0,h.jsx)(`div`,{className:`pointer-events-none absolute inset-0 z-0 bg-[linear-gradient(180deg,rgba(0,0,0,.12),rgba(0,0,0,.3))]`,"aria-hidden":`true`}),(0,h.jsx)(`div`,{className:`pointer-events-none absolute inset-0 z-0 bg-[rgba(236,72,153,.2)] mix-blend-soft-light`,"aria-hidden":`true`}),(0,h.jsx)(`img`,{className:`faq-blossom pointer-events-none absolute inset-y-0 left-0 z-[3] h-full w-auto max-w-[40vw] -translate-x-[40%] object-contain object-left-bottom select-none`,src:p,alt:``,"aria-hidden":`true`,loading:`lazy`,decoding:`async`,draggable:`false`}),(0,h.jsx)(`img`,{className:`faq-blossom pointer-events-none absolute inset-y-0 right-0 z-[3] h-full w-auto max-w-[40vw] translate-x-[40%] -scale-x-100 object-contain object-right-bottom select-none`,src:p,alt:``,"aria-hidden":`true`,loading:`lazy`,decoding:`async`,draggable:`false`})]})}),o.map(t=>(0,h.jsx)(e.span,{className:`pointer-events-none absolute z-[5] -translate-x-1/2 -translate-y-1/2 border border-[#ffb6dc] bg-[#ff8bd1] shadow-[0_0_8px_#ff4fb8] [image-rendering:pixelated]`,style:{left:t.x,top:t.y,width:t.size,height:t.size},initial:{opacity:0,scale:.3},animate:{x:t.drift,y:-t.rise,opacity:[0,1,0],scale:[.3,1,0]},transition:{duration:.7,ease:`easeOut`},onAnimationComplete:()=>s(e=>e.filter(({id:e})=>e!==t.id)),"aria-hidden":`true`},t.id)),(0,h.jsxs)(`div`,{className:`faq-content relative z-[4] mx-auto flex w-full max-w-[1020px] flex-col px-[clamp(.75rem,3vw,2rem)] pb-16 pt-[clamp(7.5rem,15vh,9.5rem)] sm:px-8 sm:pb-24`,children:[(0,h.jsx)(e.div,{className:`faq-heading shrink-0`,initial:!c&&{opacity:0,y:-30},animate:{opacity:1,y:0},transition:{duration:.6,ease:`easeOut`},children:(0,h.jsx)(`h2`,{id:`faq-title`,className:`faq-page-title mb-10 max-w-full text-center text-pretty text-[clamp(1.5rem,4.4vw,3.2rem)] font-extrabold leading-[1.5] text-[#fff4dc] [text-shadow:3px_3px_0_#35190d,0_8px_22px_rgba(0,0,0,.45)] max-[640px]:!text-[clamp(1.15rem,5vw,1.65rem)] max-[640px]:!leading-[1.6]`,style:{"--title-tex":`url("${m}")`},children:`Frequently Asked Questions`})}),(0,h.jsx)(`div`,{className:`faq-scroll mx-auto w-[80%] pt-1 max-[640px]:w-[92%]`,children:(0,h.jsx)(`div`,{className:`grid gap-3 pb-3 sm:gap-4`,children:g.map(({question:t,answer:n},o)=>{let s=r===o,l=`faq-answer-${o+1}`;return(0,h.jsxs)(e.article,{className:`faq-card ${s?`is-open`:``}`,style:{"--tex":`url("${m}")`},initial:!c&&{opacity:0,y:28},whileInView:{opacity:1,y:0},viewport:{once:!0,amount:.15},transition:{duration:.5,delay:Math.min(o*.025,.2),ease:`easeOut`},whileHover:c?void 0:{x:6},children:[(0,h.jsx)(`h3`,{className:`m-0`,children:(0,h.jsxs)(`button`,{className:`faq-btn`,type:`button`,"aria-expanded":s,"aria-controls":l,onClick:()=>a(s?null:o),children:[(0,h.jsx)(`span`,{className:`faq-badge`,children:String(o+1).padStart(2,`0`)}),(0,h.jsx)(`span`,{className:`min-w-0 flex-1`,children:t}),(0,h.jsx)(`span`,{className:`faq-toggle`,"aria-hidden":`true`,children:s?`-`:`+`})]})}),(0,h.jsx)(i,{initial:!1,children:s&&(0,h.jsx)(e.div,{className:`overflow-hidden`,id:l,initial:!c&&{height:0,opacity:0},animate:{height:`auto`,opacity:1},exit:{height:0,opacity:0},transition:{duration:c?0:.28,ease:`easeOut`},children:(0,h.jsx)(`p`,{className:`faq-tip`,children:n})},`answer`)})]},t)})})})]})]}),(0,h.jsx)(n,{})]})}export{v as default};