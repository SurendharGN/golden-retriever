const $=s=>document.querySelector(s),canvas=$('canvas'),ctx=canvas.getContext('2d'),desktop=window.companion
if(desktop)document.body.className='desktop'
const read=k=>{try{return localStorage.getItem(k)}catch{}}
function save(k,v){try{localStorage.setItem(k,v)}catch{}}
function label(){$('#title').textContent=read('name')||'Golden Hour'}
label()
$('#title').onclick=()=>{$('input').value=read('name')||'';$('dialog').showModal()}
$('button[value=cancel]').onclick=()=>$('dialog').close()
$('form').onsubmit=()=>{save('name',$('input').value.trim());label()}
let W,H,floor,x,goal,home,dir=1,pose='listen',next='sit',until=0,last=0,clock=0,travel=0,idle=0,manual=false,ball=null,near=false,affection=0,scene
let desktopScale=1.25,speed=0
const clamp=n=>Math.min(W-25,Math.max(25,n))
const freePlay=!!desktop?.freePlay
const life=typeof retrieverLife==='function'?retrieverLife():null
const movingPose=()=>['walk','run','carry','trot'].includes(pose)
let flight=null,press=null,dirty=null
const clampFloor=y=>Math.min(H-2,Math.max(42,y))
function resize(){
 const oldH=H,previousFloor=floor
 dirty=null
 const scale=desktop?desktopScale:Math.max(1,Math.min(innerWidth/156,innerHeight/128,Math.max(innerWidth/300,innerHeight/225)))
 const oldWidth=W, ratio=x/W||Number(read('spot'))||.5
 W=canvas.width=Math.round(innerWidth/scale);H=canvas.height=Math.round(innerHeight/scale)
 floor=desktop?H-2:Math.round(H*.76)
 if(freePlay&&oldH)floor=clampFloor(42+(previousFloor-42)*(H-44)/Math.max(1,oldH-44))
 x=clamp(ratio*W);scene=null
 if(oldWidth){
  const remap=v=>clamp(v*W/oldWidth)
  life?.resize(W/oldWidth)
  goal=remap(goal);home=remap(home)
  if(ball)ball.to=remap(ball.to)
 }else{goal=home=x;set('listen',1.8)}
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
const resting=()=>['settle','kneel','rest','sleep'].includes(pose)
function set(p,d=Infinity){
 pose=p
 life?.changed()
 until=clock+d
 $('#nap').textContent=resting()?'Wake':'Nap'
}
function go(to,mode,after){
 goal=clamp(to)
 dir=goal>=x?1:-1
 next=after
 travel=0
 speed=0
 set(mode)
}
function wake(){
 life?.cancel()
 manual=false
 idle=clock
 set('wake',1.2)
}
function activity(px,py){
 life?.watch(px,py)
 if(manual)return
 if(resting())wake()
 idle=clock
}
function startFetch(){
 home=x
 dir=x>W/2?-1:1
 ball={to:clamp(x+dir*Math.min(280,W*.45)),start:clock}
 set('bow',.65)
}
function action(a,target=W/2){
 life?.cancel()
 flight=null
 idle=clock
 manual=false
 ball=null
 affection=0
 if(life&&['hello','zoomies','leaves','treat','trail','dig','bounce','stretch'].includes(a)){
  life.plan(a)
  return
 }
 if(a==='nap'){
  if(resting())wake()
  else{manual=true;set('settle',.85)}
  return
 }
 if(a==='pet'){save('spot',x/W);affection=clock+2;if(life)life.pet();else set('pet',1.6)}
 else if(a==='stand')set('stand',20)
 else if(a==='sit')set('sit',12)
 else if(a==='walk')go(x+(x>W/2?-1:1)*Math.min(W*.4,160),'walk','sniff')
 else if(a==='fetch')startFetch()
 else if(a==='call')go(target,'walk','listen')
 else if(a==='paw')set('ready',.35)
 else set('listen',2)
}
document.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>action(b.dataset.act))
// Motion samples are in screen pixels so changing sprite size never changes throw strength.
function sampleHand(e){
 const hand=press.history
 hand.push({x:e.clientX,y:e.clientY,t:e.timeStamp})
 while(hand.length>1&&hand[0].t<e.timeStamp-110)hand.shift()
}
function release(e){
 const held=press
 press=null
 desktop.hold(false)
 canvas.style.cursor=''
 if(!held.drag&&e.type==='pointerup'){action('pet');return}
 if(held.drag)save('spot',x/W)
 action('sit')
 if(!freePlay||!held.drag||e.type!=='pointerup')return
 const first=held.history[0],ms=e.timeStamp-first.t
 if(ms<8)return
 const vx=(e.clientX-first.x)*1000/ms,vy=(e.clientY-first.y)*1000/ms
 const speed=Math.hypot(vx,vy)
 if(speed<110)return
 const gain=Math.min(1,2100/speed)
 flight={vx:vx*gain*W/innerWidth,vy:vy*gain*H/innerHeight,bounces:0}
 if(Math.abs(vx)>40)dir=Math.sign(vx)
 set('run')
}
function fly(dt){
 const f=flight,scale=H/innerHeight
 // Small integration steps keep contacts stable after a slow frame.
 while(dt>0&&flight){
  const step=Math.min(dt,1/120)
  dt-=step
  f.vy+=1850*scale*step
  x+=f.vx*step
  floor+=f.vy*step
  if(x<25||x>W-25){
   x=clamp(x)
   f.vx*=-.52
   dir=Math.sign(f.vx)||dir
  }
  if(floor<42){floor=42;f.vy=Math.abs(f.vy)*.42}
  if(floor>=H-2){
   floor=H-2
   if(f.bounces===0&&Math.abs(f.vx)>160*scale&&f.vy<200*scale)f.vy=650*scale
   if(f.vy>320*scale&&f.bounces<2){
    f.vy*=-.32
    f.vx*=.72
    f.bounces++
   }else{
    flight=null
    save('spot',x/W)
    if(life)life.plan('land');else set('bow',.36)
    affection=clock+1.4
   }
  }
 }
}
function pointer(e){
 const a=e.clientX*W/innerWidth,b=e.clientY*H/innerHeight
 const hit=Math.abs(a-x)<24&&b>=floor-40&&b<=floor
 if(press){
  if(press.id!==e.pointerId||e.type==='pointerdown')return
  if(e.type==='pointermove'||e.type==='pointerup'){
   sampleHand(e)
   if(!press.drag&&Math.hypot(e.clientX-press.start,e.clientY-press.top)>=4){
    press.drag=true
    canvas.style.cursor='grabbing'
   }
   if(press.drag){
    x=clamp(a-press.offset)
    if(freePlay)floor=clampFloor(b-press.dy)
   }
   if(e.type==='pointermove'){
    if(!(e.buttons&1))release({type:'cancel'})
    return
   }
  }
  release(e)
  return
 }
 if(e.type==='pointerdown'){
  if(e.button!==0)return
  if(!desktop||!desktop.hold){action(hit?'pet':'call',a);return}
  if(!hit)return
  canvas.setPointerCapture(e.pointerId)
  press={id:e.pointerId,start:e.clientX,top:e.clientY,offset:a-x,dy:b-floor,drag:false,history:[]}
  sampleHand(e)
  desktop.hold(true)
  action('listen')
 }else if(e.type==='pointermove'){
  canvas.style.cursor=hit?'grab':''
  if(manual)return
  activity()
  if(hit&&!near&&pose==='sit')set('listen',2)
  near=hit
 }
}
window.addEventListener('blur',()=>{if(press)release({type:'cancel'})})
canvas.onpointerdown=canvas.onpointermove=canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=pointer
if(desktop?.menu)canvas.oncontextmenu=e=>{
 e.preventDefault()
 if(!press)desktop.menu()
}
if(desktop){
 desktop.onSize(n=>{desktopScale=n/40;resize()})
 desktop.onAction(action)
 desktop.onActivity(activity)
}
function advance(dt){
 if(press)return
 if(flight)return fly(dt)
 life?.tick(dt)
 if(movingPose()){
  const left=Math.abs(goal-x)
  const pace=pose==='walk'?22:pose==='run'?83:pose==='trot'?44:46
  const accel=pace*2.8
  speed=Math.min(pace,speed+dt*accel,Math.sqrt(2*accel*left))
  const d=Math.min(left,dt*Math.max(4,speed))
  const previous=Math.round(x)
  x+=dir*d
  travel+=Math.abs(Math.round(x)-previous)
  if(Math.abs(goal-x)<.01){
   if(next==='routine')life.runStep()
   else if(next==='retrieve')set('sniff',.45)
   else if(next==='offer'){affection=clock+1;set('ready',.4)}
   else set(next,2.5)
  }
 }else if(clock>=until){
  if(pose==='bow'&&ball)go(ball.to-dir*19,'run','retrieve')
  else if(pose==='sniff'&&ball){ball=null;go(home,'carry','offer')}
  else if(life?.pending)life.runStep()
  else if(desktop&&pose==='sniff')set('stand',4)
  else if(pose==='ready')set('paw',2.5)
  else if(pose==='settle')set('kneel',.6)
  else if(pose==='kneel')set('rest',1.6)
  else if(pose==='rest')set('sleep')
  else if(pose==='wake')set('rise',.65)
  else if(pose==='rise'&&life)life.plan('return')
  else if(pose==='rise')set('listen',1.8)
  else if(life&&clock-idle>45)life.plan('bedtime')
  else if(life)life.plan()
  else if(clock-idle>45)set('settle',.85)
  else if(pose==='sit'&&Math.random()<.65)go(x+(Math.random()-.5)*Math.min(W*.55,260),'walk','sniff')
  else if(pose==='sit')set('bow',1.4)
  else set('sit',4+Math.random()*6)
 }
}
function draw(t){
 const dt=Math.min(.1,(t-last)/1000);last=t;clock+=dt
 advance(dt)
 if(desktop){
  if(dirty)ctx.clearRect(...dirty)
  // Clear only the last drawing, including any ball and floating heart.
  const left=Math.min(x-26,ball?Math.min(home,ball.to)-5:x)
  const right=Math.max(x+26,ball?Math.max(home,ball.to)+5:x)
  const toy=life?.prop
  const a=toy?Math.min(left,toy.to-34):left,b=toy?Math.max(right,toy.to+34):right
  dirty=[Math.floor(a),Math.floor(floor)-92,Math.ceil(b-a)+2,94]
  desktop.position(x*innerWidth/W,floor*innerHeight/H)
 }
 else{garden();rect(x-17,floor-1,34,2,'#718c56')}
 life?.drawToy()
 const moving=movingPose()
 const animated={lower:4.9,lift:4.9,pant:7,lick:7,yawn:2.45,tilt:2.8,shake:12,scratch:10,dig:10,scent:4,stretch:2,pounce:7.5,lounge:1.2,sniff:4}
 const rate=life&&animated[pose]
 const f=flight?0:moving?travel:rate?Math.floor(life.age*rate)%4:Math.floor(clock*(pose==='sleep'?1:1.6))%4
 const wag=pose==='sleep'?0:life?life.wag:Math.floor(clock*(affection>clock||moving||pose==='bow'?15:5))%8
 const pixels=retriever(pose,f,wag,life?life.blink:clock%4.9<.14)
 const hop=pose==='pounce'?Math.round(10*Math.sin(Math.PI*Math.min(1,life.age/.54))):0
 pixels.forEach((row,j)=>row.forEach((c,i)=>{if(c!=='.')rect(x-24+(dir===1?i:47-i),floor-40-hop+j,1,1,colors[c])}))
 if(ball){
  const k=Math.min(1,(clock-ball.start)/1.25),a=home+(ball.to-home)*k,b=floor-4-Math.sin(k*Math.PI)*36
  rect(a-3,b-2,7,5,colors.k);rect(a-2,b-3,5,7,colors.k);rect(a-2,b-2,5,5,colors.b);rect(a-1,b-1,2,1,colors.v)
 }
 if(affection>clock){
  const a=x+dir*9,b=Math.max(0,floor-41-(2-affection+clock)*4)
  rect(a,b,2,2,'#cd5348');rect(a+3,b,2,2,'#cd5348');rect(a,b+1,5,2,'#cd5348');rect(a+1,b+3,3,1,'#cd5348');rect(a+2,b+4,1,1,'#cd5348')
 }
 if(moving||press||pose==='pounce')requestAnimationFrame(draw)
 else setTimeout(()=>requestAnimationFrame(draw),33)
}
onresize=resize;resize();if(!desktop&&life)action('hello');requestAnimationFrame(draw)
if(location.protocol==='https:'){
 navigator.serviceWorker?.register('./sw.js')
 let version
 async function check(){
  try{
   const files=await Promise.all(['./','./app.js','./life.js','./retriever.js','./manifest.webmanifest','./sw.js'].map(f=>fetch(f,{cache:'no-store'})))
   if(files.some(r=>!r.ok))return
   const v=JSON.stringify(await Promise.all(files.map(r=>r.text())))
   if(version&&version!==v){
    if(!press&&!flight&&!$('dialog').open)location.reload()
    return
   }
   else if(!version)version=v
  }catch{}
 }
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()})
 check();setInterval(check,180000);addEventListener('focus',check);addEventListener('online',check)
}


