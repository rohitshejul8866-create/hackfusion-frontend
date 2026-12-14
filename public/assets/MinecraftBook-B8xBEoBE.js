import{ln as e,mn as t,pn as n}from"./index-D6l1-94a.js";var r=t(n(),1),i=`/assets/book-DIyK88xw.webp`,a=`/assets/arrow_next-CQXwgj35.webp`,o=`/assets/arrow_prev-45Q5LmzA.webp`,s=e(),c=220,l=85,u=240;function d({text:e,index:t,total:n,phase:r}){let[i,...a]=e.split(`
`);return(0,s.jsxs)(`div`,{className:`absolute inset-0 text-[#2c1d11]`,children:[(0,s.jsxs)(`div`,{className:`absolute top-[6.5%] right-[14%] text-[clamp(9px,2.2cqw,14px)] text-[#5c4033] font-bold ${r===`hidden`?`opacity-0`:``}`,children:[`Page `,t+1,` of `,n]}),(0,s.jsxs)(`div`,{className:`absolute left-[13.5%] right-[12.5%] top-[11.5%] bottom-[12.5%] overflow-hidden break-words max-[600px]:left-[11%] max-[600px]:right-[11%] max-[600px]:top-[9.5%] max-[600px]:bottom-[10%]`,"aria-live":`polite`,children:[(0,s.jsx)(`h2`,{className:`mb-[.7em] text-center text-[clamp(13px,3.8cqw,24px)] font-bold min-[601px]:text-[clamp(11px,3.2cqw,21px)] leading-[1.3] text-[#3b1d0e] tracking-[0.05em] uppercase max-[600px]:text-[clamp(10px,3.1cqw,16px)] max-[600px]:leading-[1.2] ${r===`hidden`?`opacity-0`:r===`out`?`[animation:mcb-line-out_220ms_ease-in_forwards]`:r===`in`?`opacity-0 [animation:mcb-line-in_220ms_ease-out_forwards]`:``} motion-reduce:[animation-duration:1ms]`,children:i}),(0,s.jsx)(`div`,{className:`whitespace-pre-wrap text-[clamp(9px,2.5cqw,17px)] leading-[1.65] min-[601px]:text-[clamp(8.5px,2.2cqw,15px)] break-words [overflow-wrap:anywhere] max-[600px]:text-[clamp(7.5px,2.1cqw,12.5px)] max-[600px]:leading-[1.45]`,children:a.map((e,n)=>{let i=e.trim().startsWith(`-`),a=e.trim().startsWith(`  -`)||e.trim().startsWith(`-   -`)||e.startsWith(`  `)&&e.trim().startsWith(`-`);return(0,s.jsx)(`span`,{className:`block min-h-[1.4em] max-[600px]:min-h-[1.2em] break-words [overflow-wrap:anywhere] ${i?`pl-[1.2em] -indent-[1.2em] my-[0.15em]`:``} ${a?`pl-[2.4em] -indent-[1.2em] my-[0.1em] text-[#422c1b]`:``} ${r===`hidden`?`opacity-0`:r===`out`?`[animation:mcb-line-out_220ms_ease-in_forwards]`:r===`in`?`opacity-0 [animation:mcb-line-in_220ms_ease-out_forwards] [animation-delay:calc(var(--line-index)_*_85ms)]`:``} motion-reduce:[animation-duration:1ms] motion-reduce:[animation-delay:0ms]`,style:{"--line-index":n+1},children:e.replace(/^\s*-\s*/,`• `)},`${t}-${n}`)})})]})]})}function f({pages:e=[`WELCOME TO HACKFUSION 4

TO ENSURE A FAIR, ENJOYABLE, AND
INNOVATIVE EXPERIENCE FOR ALL
PARTICIPANTS, WE HAVE OUTLINED THE
FOLLOWING RULES AND GUIDELINES.
PLEASE READ CAREFULLY AND ADHERE TO
THEM THROUGHOUT THE EVENT.`,`TEAM & EVENT FORMAT

- EACH TEAM MUST HAVE 3-4 MEMBERS.

- THE HACKATHON HAS 2 STAGES:
  STAGE 1: ABSTRACT SUBMISSION AND
  PPT-BASED SELECTION (PPT OPTIONAL)

  STAGE 2: GRAND FINALE AT SGGSIE&T,
  NANDED, MAHARASHTRA`,`REGISTRATION & PROJECTS

- SUBMIT AN ABSTRACT FOR STAGE 1;
  PPT SUBMISSION IS COMPULSORY.
- SELECTED TEAMS ADVANCE TO STAGE 2.
- FEE: RS. 749 PER TEAM; FOOD INCLUDED.
- IF NOT SELECTED, THE FEE IS REFUNDED.
  TEAM CANCELLATIONS ARE NOT REFUNDABLE.
- BUILD AN ORIGINAL SOFTWARE PROJECT (WEB, MOBILE, OR RELEVANT TECH)
  DURING THE HACKATHON.
- DO NOT USE PRE-EXISTING CODE OR
  PROJECTS UNLESS ORGANIZERS ALLOW IT.
- SUBMIT WITHIN 36 HOURS.`,`FAIR PLAY & SCHEDULE

- FOLLOW THE EVENT SCHEDULE AND ATTEND
  MANDATORY OPENING AND CLOSING SESSIONS.
- DO NOT SABOTAGE, STEAL IDEAS, OR
  INTERFERE WITH ANOTHER TEAM'S WORK.
- SHARE POWER, INTERNET, AND WORKSPACE
  RESPONSIBLY.
- TREAT EVERYONE WITH RESPECT.
  HARASSMENT, DISCRIMINATION, OR
  MISCONDUCT MAY LEAD TO DISQUALIFICATION.
- HELP KEEP THE EVENT INCLUSIVE.`,`JUDGING & PRIZES

- PROJECTS ARE JUDGED ON:
  - INNOVATION AND ORIGINALITY
  - FUNCTIONALITY AND PROBLEM-SOLVING
  - FEASIBILITY
  - PRESENTATION AND DEMO CLARITY
  - CODE QUALITY AND DOCUMENTATION
- JUDGES' DECISIONS ARE FINAL.
- TOTAL PRIZE POOL: RS. 2,30,000.
- SPECIAL PRIZES FOR ALL-GIRLS TEAMS
  AND TEAMS WITH PARTICIPANTS WITH
  DISABILITIES.
- CERTIFICATES, TROPHIES, AND INDUSTRY
  NETWORKING; DETAILS AT THE EVENT.`,`ORGANIZERS & CONTACT

- ORGANIZERS MAY UPDATE THESE RULES
  AND WILL NOTIFY PARTICIPANTS.
- REGISTERING MEANS ACCEPTING THESE
  RULES AND ORGANIZER DECISIONS.
- THE COMMITTEE RESOLVES DISPUTES.

CONTACT THE ORGANIZERS:

Khushwant Singh Mahajan  
+91 7020942799

Hrishikesh Karale   
+91 97677533091

Priyanka Shinde
+91 8482820885

support@hackfusion.in
swag@sggs.ac.in
gdg@sggs.ac.in
`]}){let[t,n]=(0,r.useState)(0),[f,p]=(0,r.useState)(null),[m,h]=(0,r.useState)([]),[g,_]=(0,r.useState)([]),[v,y]=(0,r.useState)(()=>typeof window<`u`&&window.matchMedia(`(max-width: 600px)`).matches),b=(0,r.useRef)(null),x=(0,r.useRef)(null),S=(0,r.useRef)(!1),C=e.length,w=v?1:2;(0,r.useEffect)(()=>{let e=window.matchMedia(`(max-width: 600px)`),t=()=>y(e.matches);return t(),e.addEventListener(`change`,t),()=>e.removeEventListener(`change`,t)},[]),(0,r.useEffect)(()=>()=>{clearTimeout(b.current),clearTimeout(x.current)},[]);let T=r=>{if(S.current)return;let i=t+(r===`next`?w:-w);if(i<0||i>=C)return;S.current=!0,h([]),clearTimeout(x.current);let a=v?[t]:[t,...t+1<C?[t+1]:[]];_(a),b.current=window.setTimeout(()=>{p({from:t,to:i,dir:r}),b.current=window.setTimeout(()=>{let t=v?[i]:[i,...i+1<C?[i+1]:[]],r=Math.max(...t.map(t=>Math.max(0,e[t].split(`
`).length-1)));n(i),p(null),_([]),h(t),S.current=!1,x.current=window.setTimeout(()=>{h([])},c+r*l+40)},720)},u)},E=(n,r)=>(0,s.jsxs)(`div`,{className:`relative h-full min-w-0 flex-1 [container-type:inline-size]`,children:[(0,s.jsxs)(`div`,{className:`absolute inset-0 overflow-hidden`,children:[(0,s.jsx)(`div`,{className:`absolute inset-0 bg-center bg-no-repeat [background-size:100%_100%]`,style:{backgroundImage:`url(${i})`,transform:r===`left`&&!v?`scaleX(-1)`:void 0}}),(0,s.jsx)(d,{text:e[n],index:n,total:C,phase:g.includes(n)?`out`:m.includes(n)?`in`:null})]}),t>0&&(r===`left`||v)&&!f&&(0,s.jsx)(`button`,{className:`absolute bottom-[3.5%] left-[15%] z-10 h-[6.2%] w-[14.5%] cursor-pointer border-0 bg-transparent p-0 transition-[filter] duration-[100ms] hover:brightness-125 active:translate-y-px focus-visible:outline-2 focus-visible:outline-dashed focus-visible:outline-[#7b2a1a]`,onClick:()=>T(`prev`),"aria-label":`Previous page`,children:(0,s.jsx)(`img`,{src:o,alt:``,className:`h-full w-full object-contain`,style:{filter:`contrast(1.5) drop-shadow(0 2px 3px rgba(12,6,2,1)) drop-shadow(0 0 5px rgba(18,9,2,.95)) drop-shadow(0 0 4px rgba(244,173,61,.45))`}})}),r===`right`&&t+w<C&&!f&&(0,s.jsx)(`button`,{className:`absolute bottom-[3.5%] right-[15%] z-10 h-[6.2%] w-[14.5%] cursor-pointer border-0 bg-transparent p-0 transition-[filter] duration-[100ms] hover:brightness-125 active:translate-y-px focus-visible:outline-2 focus-visible:outline-dashed focus-visible:outline-[#7b2a1a]`,onClick:()=>T(`next`),"aria-label":`Next page`,children:(0,s.jsx)(`img`,{src:a,alt:``,className:`h-full w-full object-contain`,style:{filter:`contrast(1.5) drop-shadow(0 2px 3px rgba(12,6,2,1)) drop-shadow(0 0 5px rgba(18,9,2,.95)) drop-shadow(0 0 4px rgba(244,173,61,.45))`}})})]},`${r}-${n}`),D=f?v?f.from:f.dir===`next`?Math.min(f.from+1,C-1):f.from:0,O=f?v?f.to:f.dir===`next`?Math.min(f.to,C-1):Math.min(f.to+1,C-1):0;return(0,s.jsxs)(`div`,{className:`relative mx-auto flex h-full w-full select-none [perspective:1800px] [font-family:'Press_Start_2P',monospace] ${v?`flex-col [aspect-ratio:736/904]`:`flex-row [aspect-ratio:1472/904]`}`,children:[v?E(t,`right`):(0,s.jsxs)(s.Fragment,{children:[E(t,`left`),t+1<C&&E(t+1,`right`)]}),f&&(0,s.jsxs)(`div`,{className:`mcb-page-roll absolute top-0 z-20 h-full overflow-visible [transform-style:preserve-3d] ${v?`mcb-mobile-fold left-0 w-full`:f.dir===`next`?`left-1/2 w-1/2 origin-left`:`left-0 w-1/2 origin-right`}`,style:{transformOrigin:v?f.dir===`next`?`left center`:`right center`:void 0,animation:`${v?`mcb-mobile-fold`:`mcb-page-roll`}-${f.dir} 720ms cubic-bezier(.42,0,.18,1) both`},"aria-hidden":`true`,children:[(0,s.jsxs)(`div`,{className:`absolute inset-0 overflow-hidden bg-[#fff8dc] [backface-visibility:hidden]`,children:[(0,s.jsx)(`div`,{className:`absolute inset-0 bg-center bg-no-repeat [background-size:100%_100%]`,style:{backgroundImage:`url(${i})`,transform:!v&&f.dir===`prev`?`scaleX(-1)`:void 0}}),(0,s.jsx)(d,{text:e[D],index:D,total:C,phase:`hidden`})]}),(0,s.jsxs)(`div`,{className:`absolute inset-0 overflow-hidden bg-[#fff8dc] [transform:rotateY(180deg)] [backface-visibility:hidden]`,children:[(0,s.jsx)(`div`,{className:`absolute inset-0 bg-center bg-no-repeat [background-size:100%_100%]`,style:{backgroundImage:`url(${i})`,transform:!v&&f.dir===`next`?`scaleX(-1)`:void 0}}),(0,s.jsx)(d,{text:e[O],index:O,total:C,phase:`hidden`})]})]}),(0,s.jsx)(`style`,{children:`.mcb-mobile-fold{filter:drop-shadow(10px 0 12px rgba(0,0,0,.34))}.mcb-mobile-fold::before{content:"";position:absolute;inset:0;z-index:5;pointer-events:none;background:linear-gradient(90deg,transparent 55%,rgba(38,20,8,.08) 72%,rgba(22,10,4,.4) 96%,rgba(255,236,196,.3) 100%);opacity:0;animation:mcb-mobile-fold-shade 720ms cubic-bezier(.42,0,.18,1) both}@keyframes mcb-mobile-fold-shade{0%{opacity:0}28%{opacity:.45}58%{opacity:.9}100%{opacity:0}}@keyframes mcb-mobile-fold-next{0%{transform:rotateY(0) translateZ(0)}48%{transform:rotateY(-92deg) translateZ(8px)}100%{transform:rotateY(-180deg) translateZ(0)}}@keyframes mcb-mobile-fold-prev{0%{transform:rotateY(0) translateZ(0)}48%{transform:rotateY(92deg) translateZ(8px)}100%{transform:rotateY(180deg) translateZ(0)}}@keyframes mcb-line-in{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}@keyframes mcb-line-out{from{opacity:1;transform:translateY(0)}to{opacity:0;transform:translateY(-4px)}}@keyframes mcb-page-roll-next{from{transform:rotateY(0)}to{transform:rotateY(-180deg)}}@keyframes mcb-page-roll-prev{from{transform:rotateY(0)}to{transform:rotateY(180deg)}}@media(prefers-reduced-motion:reduce){.mcb-page-roll{animation-duration:1ms!important}}`})]})}export{f as default};