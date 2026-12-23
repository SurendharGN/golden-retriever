const $=s=>document.querySelector(s),canvas=$('canvas'),ctx=canvas.getContext('2d'),desktop=window.companion
if(desktop)document.body.className='desktop'
const read=k=>{try{return localStorage.getItem(k)}catch{}}
function save(k,v){try{localStorage.setItem(k,v)}catch{}}
function label(){$('#title').textContent=read('name')||'Golden Retriever'}
label()
$('#title').onclick=()=>{$('input').value=read('name')||'';$('dialog').showModal()}
$('button[value=cancel]').onclick=()=>$('dialog').close()
$('form').onsubmit=()=>{save('name',$('input').value.trim());label()}
let W,H,floor,x,goal,home,dir=1,pose='listen',next='sit',until=0,last=0,clock=0,travel=0,idle=0,manual=false,ball=null,near=false,affection=0,scene
const clamp=n=>Math.min(W-25,Math.max(25,n))
function resize(){
 const scale=desktop?2.5:Math.max(1,Math.min(innerWidth/156,innerHeight/128,Math.max(innerWidth/300,innerHeight/225)))
 const ratio=x/W||Number(read('spot'))||.5
 W=canvas.width=Math.round(innerWidth/scale);H=canvas.height=Math.round(innerHeight/scale)
 floor=desktop?H-2:Math.round(H*.76)
 x=clamp(ratio*W);goal=home=x;ball=null;set('listen',1.8);scene=null
}
function rect(a,b,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(a),Math.round(b),w,h)}
function garden(){
 if(scene){ctx.putImageData(scene,0,0);return}
 const horizon=floor-24
 rect(0,0,W,H,'#ffe9be')
 for(let i=0;i<7;i++)rect(0,horizon-56+i*8,W,8,['#ffe6b4','#ffe1ad','#ffdda6','#ffd89f','#ffd098','#ffca92','#ffc28b'][i])
 function round(a,b,r,c){for(let j=-r;j<=r;j++){const d=Math.round(Math.sqrt(r*r-j*j));rect(a-d,b+j,2*d+1,1,c)}}
 round(W*.75,horizon-27,13,'#fff9d8')
 for(const a of [.06,.27,.82]){
  const b=horizon-(a===.27?30:45)
  rect(W*a,b,28,2,'#fff3d9');rect(W*a+6,b-3,16,4,'#fff3d9');rect(W*a+10,b-5,7,2,'#fff3d9')
 }
 for(let k=0;k<3;k++)for(let i=0;i<W+15;i+=9){
  const j=horizon+k*8+Math.round(6*Math.sin(i/29+k)+3*Math.cos(i*.3))
  round(i,j,11,['#bbba83','#839d72','#517c62'][k])
 }
 rect(0,horizon+12,W,H,'#689061')
 rect(0,horizon+17,W,H,'#91aa68')
 for(let i=0;i<W;i+=17){
  rect(i,horizon+2,4,13,'#fff0ba');rect(i,horizon+2,4,1,'#fffadb')
 }
 rect(0,horizon+6,W,2,'#f9dda4')
 for(let i=0;i<W*2;i++){
  const a=i*73%W,b=horizon+18+i*31%(H-horizon-18)
  rect(a,b,2,1,i%3?'#a9ba72':'#7e9e5e')
  if(i%13===0){rect(a,b,1,4,'#517c50');rect(a-1,b,3,1,'#fff6ca');rect(a,b-1,1,3,'#fff6ca');rect(a,b,1,1,'#edaa46')}
 }
 scene=ctx.getImageData(0,0,W,H)
}
function set(p,d=Infinity){pose=p;until=clock+d;$('#nap').textContent=p==='sleep'||p==='rest'?'Wake':'Nap'}
function go(to,mode,after){goal=clamp(to);dir=goal>=x?1:-1;next=after;set(mode)}
function action(a,target=W/2){
 idle=clock;manual=false;ball=null
 if(a==='nap'&&!['sleep','rest'].includes(pose)){manual=true;set('rest',2);return}
 if(a==='pet'){save('spot',x/W);affection=clock+2;set('pet',1.6)}
 else if(a==='fetch'){
  home=x;ball={to:clamp(x>W/2?32:W-32),start:clock};dir=ball.to>x?1:-1;set('bow',.7)
 }else if(a==='call')go(target,'walk','listen')
 else if(a==='paw')set('paw',2.5)
 else set('listen',2)
}
document.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>action(b.dataset.act))
function pointer(e){
 const a=e.clientX*W/innerWidth,b=e.clientY*H/innerHeight
 const hit=Math.abs(a-x)<24&&b>=floor-40&&b<=floor
 
 if(e.type==='pointerdown')action(hit?'pet':'call',a)
 else if(!manual){
  if(clock-idle>3&&['sleep','rest'].includes(pose))set('rest',1.5)
  idle=clock
  if(hit&&!near&&pose==='sit')set('listen',2)
  near=hit
 }
}
canvas.onpointerdown=canvas.onpointermove=pointer
if(desktop){desktop.onAction(action);desktop.onActivity(()=>{if(!manual){if(clock-idle>3&&pose==='sleep')set('rest',1.8);idle=clock}})}
function advance(dt){
 if(['walk','run','carry'].includes(pose)){
  const d=Math.min(Math.abs(goal-x),dt*(pose==='walk'?12:31))
  x+=dir*d;travel+=d
  if(Math.abs(goal-x)<.01){
   if(next==='retrieve'){ball=null;go(home,'carry','offer')}
   else if(next==='offer'){affection=clock+1;set('paw',2)}
   else set(next,2.5)
  }
 }else if(clock>=until){
  if(pose==='bow'&&ball)go(ball.to,'run','retrieve')
  else if(pose==='rest'&&(manual||clock-idle>45))set('sleep')
  else if(clock-idle>45)set('rest',3)
  else if(pose==='sit'&&Math.random()<.65)go(x+(Math.random()-.5)*W*.55,'walk','sniff')
  else if(pose==='sit')set('bow',1.4)
  else set('sit',4+Math.random()*6)
 }
}
function draw(t){
 const dt=Math.min(.1,(t-last)/1000);last=t;clock+=dt
 advance(dt)
 if(desktop){ctx.clearRect(0,0,W,H);desktop.position(x*innerWidth/W)}
 else{garden();rect(x-17,floor-1,34,2,'#718c56')}
 const moving=['walk','run','carry'].includes(pose)
 const f=moving?Math.floor(travel)%12:Math.floor(clock*(pose==='sleep'?1:2))%4
 const wag=pose==='sleep'?0:Math.floor(clock*(affection>clock||moving||pose==='bow'?15:5))%8
 const pixels=retriever(pose,f,wag,clock%4.9<.14)
 pixels.forEach((row,j)=>row.forEach((c,i)=>{if(c!=='.')rect(x-24+(dir===1?i:47-i),floor-40+j,1,1,colors[c])}))
 if(ball){
  const k=Math.min(1,(clock-ball.start)/1.25),a=home+(ball.to-home)*k,b=floor-4-Math.sin(k*Math.PI)*36
  rect(a-3,b-2,7,5,colors.k);rect(a-2,b-3,5,7,colors.k);rect(a-2,b-2,5,5,colors.b);rect(a-1,b-1,2,1,colors.l)
 }
 if(affection>clock){
  const a=x+dir*9,b=floor-41-(2-affection+clock)*4
  rect(a,b,2,2,'#cd5348');rect(a+3,b,2,2,'#cd5348');rect(a,b+1,5,2,'#cd5348');rect(a+1,b+3,3,1,'#cd5348');rect(a+2,b+4,1,1,'#cd5348')
 }
 setTimeout(()=>requestAnimationFrame(draw),33)
}
onresize=resize;resize();requestAnimationFrame(draw)
if(location.protocol==='https:'){
 navigator.serviceWorker?.register('./sw.js')
 let version
 async function check(){
  try{
   const files=await Promise.all(['./','./app.js','./retriever.js'].map(f=>fetch(f,{cache:'no-store'})))
   if(files.some(r=>!r.ok))return
   const v=JSON.stringify(await Promise.all(files.map(r=>r.text())))
   if(version&&version!==v&&!$('dialog').open)location.reload()
   else if(!version)version=v
  }catch{}
 }
 check();setInterval(check,180000);addEventListener('focus',check);addEventListener('online',check)
}


