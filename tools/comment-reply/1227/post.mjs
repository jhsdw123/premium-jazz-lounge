const ONLY=__ONLY__;const fs=await import("node:fs/promises");
const B="/Users/dexter/Desktop/Premium-jazz-lounge/premium-jazz-lounge/tools/comment-reply/1227/";
const L=JSON.parse(await fs.readFile(B+"올릴답글.json","utf8")).filter(x=>ONLY.includes(x.n));
const RF=B+"결과.json";let R={};try{R=JSON.parse(await fs.readFile(RF,"utf8"))}catch{}
const SP="PJL 댓글 답글 1227";const task=(await listTaskSpaces()).some(x=>x.name===SP)?await useTaskSpace(SP):await createTaskSpace(SP);const page=task.page("p1");
const chunkOf=t=>t.split(/\p{Extended_Pictographic}|\uFE0F/u).map(x=>x.trim()).sort((a,b)=>b.length-a.length)[0].slice(0,40);
let cur="";
for(const P of L){ if(R[P.n]?.posted){console.log(P.n,"이미 올림");continue}
 try{
  if(!cur){await page.goto("https://studio.youtube.com/channel/UC1n1yN5DbDVe5UCyNI4Uflg/comments/inbox?authuser=0&filter=%5B%7B%22name%22%3A%22SORT_BY%22%2C%22value%22%3A%22SORT_BY_NEWEST%22%7D%5D",{timeout:45000});await page.waitForFunction(()=>document.querySelector("ytcp-comment-thread"),undefined,{timeout:30000});await page.waitForTimeout(3500);cur=1;await page.mouse.move(900,600)}
  else {await page.evaluate(()=>{document.querySelector("ytcp-activity-section").scrollTop=0});await page.waitForTimeout(700)}
  let f=null;
  for(let i=0;i<30&&!f;i++){f=await page.evaluate(id=>{const t=[...document.querySelectorAll("ytcp-comment-thread")].find(t=>t.data?.comment?.commentRenderer?.commentId===id);if(!t)return null;document.querySelectorAll("[data-cid]").forEach(x=>x.removeAttribute("data-cid"));t.setAttribute("data-cid",id);t.scrollIntoView({block:"center"});const tx=x=>x?.simpleText??(x?.runs||[]).map(r=>r.text??"").join("");return{a:tx(t.data.comment.commentRenderer.authorText),own:(t.data.replies?.commentRepliesRenderer?.contents||[]).map(z=>z.commentRenderer).filter(z=>z?.authorIsChannelOwner).map(z=>tx(z.contentText)),n:t.data.comment.commentRenderer.replyCount||0}},P.id);
   if(!f){await page.mouse.wheel(0,600,{label:"scroll comments list"});await page.waitForTimeout(450)}}
  if(!f)throw new Error("댓글 못 찾음");
  const ck=chunkOf(P.text);
  if(f.own.some(t=>t.includes(ck.slice(0,25)))){R[P.n]={posted:true,note:"이미 있음"};console.log(P.n,"이미 있음");continue}
  if(P.n<7&&(f.a!==P.who||f.own.length))throw new Error("작성자 다름/이미 답글 있음 "+JSON.stringify(f));
  const TH=`ytcp-comment-thread[data-cid="${P.id}"]`,C=TH+" > ytcp-comment#comment",BOX=TH+" ytcp-commentbox#reply-dialog-id";
  await page.click("loc=css:"+C+" ytcp-comment-button#reply-button button",{label:"open reply box"});
  await page.waitForSelector("loc=css:"+BOX+" textarea#textarea",{timeout:10000});
  await page.fill("loc=css:"+BOX+" textarea#textarea",P.text);await page.waitForTimeout(700);
  const av=await page.evaluate(b=>[...document.querySelectorAll(b+" img")].map(i=>i.src).join(" "),BOX);
  if(!av.includes("6mPsRl8dGCl43YrermKgcJDvLLfJ3lF19AneaCOUh25kHb2n3XnacTja2zJRxDfpEcTRX")){await page.click("loc=css:"+BOX+" ytcp-comment-button#cancel-button button",{label:"cancel reply box"});throw new Error("PJL 이름이 아님: "+av)}
  const v=await page.evaluate(b=>document.querySelector(b+" textarea#textarea")?.value,BOX);if(v!==P.text)throw new Error("입력값 다름: "+v);
  await page.click("loc=css:"+BOX+" ytcp-comment-button#submit-button button",{label:"post the reply"});
  R[P.n]={posted:"unknown",at:new Date().toISOString()};
  await page.waitForFunction(b=>!document.querySelector(b),BOX,{timeout:20000});await page.waitForTimeout(2000);
  const who=await page.evaluate(([t,c])=>{const n=x=>x.replace(/\s+/g," ");const m=[...document.querySelectorAll(t+" ytcp-comment")].filter(x=>x.id!=="comment"&&n(x.innerText).includes(n(c)));return m.length?m.at(-1).innerText.trim().split("\n")[0]:null},[TH,ck]);
  const ok=/^@PremiumJazzLounge/.test(who||"");console.log("   작성자 표시:",who);
  R[P.n]={posted:ok,at:new Date().toISOString(),who:P.who,text:P.text};console.log(P.n,P.who,ok?"올림·보임":"화면에 안 보임");
  if(!ok)break;
 }catch(e){console.log(P.n,"오류",e.message);await page.screenshot({path:"/private/tmp/claude-502/s/679522760261/scratchpad/err.png"});break}
 finally{await fs.writeFile(RF,JSON.stringify(R,null,1))}
}
if(ONLY.length===1)await page.screenshot({path:"/private/tmp/claude-502/s/679522760261/scratchpad/post1.png"});
