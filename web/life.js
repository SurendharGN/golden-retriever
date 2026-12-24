// Shared routines use the same pose clock and movement controller as direct commands.
// Each step is a timed gesture, a destination, or a prop change.
function retrieverLife(){
 let queue=[],recent=[],prop=null,energy=78,contact=-100,lastLook=-100
 let cursor=null,visits=0,lastTrip=-100,started=0,beat=0,blinkAt=3,blinkUntil=0
 const between=(a,b)=>a+Math.random()*(b-a)
 const step=(name,time)=>({name,time})
 const move=(name,to)=>({name,to})
 const toy=(kind,to)=>({kind,to})
 const energetic=['zoomies','fetch','leaves','dig','bounce']
 const travelling=['trail','explore','home','visit',...energetic]
 const quiet=['groom','watch','snooze','stretch']
 const memories=()=>Number(read('spot'))||.5
 function choose(){
  const options=clock-lastTrip>9?travelling:energy<28?quiet:[...quiet,...travelling]
  const pool=options.filter(name=>!recent.includes(name)&&
    !(energy<28&&energetic.includes(name))&&
    !(name==='visit'&&!cursor)&&!(name==='home'&&Math.abs(memories()*W-x)<70))
  return pool[Math.floor(Math.random()*pool.length)]||'trail'
 }
 function plan(name=choose()){
  recent=[name,...recent.filter(n=>n!==name)].slice(0,4)
  const side=x<W*.34?1:x>W*.66?-1:Math.random()<.5?-1:1
  const near=clamp(x+side*between(48,88))
  const far=clamp(x+side*Math.min(W*.35,between(125,235)))
  const target=cursor?.x??W/2
  const visit=clamp(x+Math.sign(target-x)*Math.min(180,Math.max(0,Math.abs(target-x)-45)))
  const face=step('tilt',1.3),lick=step('lick',.68),pant=step('pant',2.2)
  const pause=step('stand',.65),nose=step('sniff',1.15),bow=step('bow',.75)
  const play=step('pounce',.54),shake=step('shake',.86),wait=step('sit',between(1.6,3.1))
  const routines={
   hello:[face,bow,move('trot',near),pause,shake,pant],
   trail:[step('scent',1.15),move('walk',near),nose,move('walk',near+side*24),nose,move('trot',far),pause,face],
   explore:[pause,move('trot',far),step('scent',1.5),move('walk',far-side*47),nose,face],
   zoomies:[bow,play,move('run',far),step('bow',.45),move('run',x),play,move('trot',near),pant,shake],
   bounce:[face,bow,play,move('run',near),bow,play,move('trot',x),step('paw',1.6),pant],
   dig:[move('trot',near),nose,step('dig',1.55),nose,step('dig',.85),shake,face],
   leaves:[toy('leaf',far),step('scent',.85),bow,move('run',far-side*19),play,nose,toy(null),shake,face],
   treat:[toy('biscuit',near),step('scent',.85),move('trot',near-side*19),nose,toy(null),lick,step('pant',1.2),step('paw',1.4)],
   home:[move('trot',x+Math.max(-255,Math.min(255,memories()*W-x))),nose,step('lower',.7),step('lounge',4),step('lift',.72),face],
   visit:[move('trot',visit),face,step('paw',1.7),wait],
   groom:[wait,step('scratch',1.65),shake,lick,step('listen',1.2)],
   stretch:[step('yawn',1.65),step('stretch',2),shake,move('walk',near),pause],
   watch:[face,step('scent',1.5),step('listen',1.65),lick,wait],
   snooze:[step('yawn',1.8),step('lower',.8),step('lounge',4.6),step('lift',.8),step('stretch',1.8)],
   return:[step('stretch',1.55),shake,move('trot',visit),face,step('paw',1.55),pant],
   fuss:[step('pet',1.25),lick,visits%3===0?step('paw',1.5):face,wait],
   land:[step('bow',.4),shake,pant,face],
   bedtime:[step('yawn',1.75),step('settle',.9)]
  }
  if(name==='fetch'){
   lastTrip=clock
   energy-=10
   startFetch()
   return
  }
  queue=routines[name]
  if(energetic.includes(name))energy-=10
  runStep()
 }
 function runStep(){
  while(queue.length){
   const s=queue.shift()
   if('kind' in s){prop=s.kind?{...s,start:clock}:null;continue}
   if('to' in s){
    if(Math.abs(clamp(s.to)-x)<5)continue
    lastTrip=clock
    go(s.to,s.name,'routine')
   }else set(s.name,s.time)
   return
  }
  plan(clock-idle>45?'bedtime':choose())
 }
 function cancel(){queue=[];prop=null}
 function tick(dt){
  energy=Math.max(0,Math.min(100,energy+dt*(['run','carry'].includes(pose)?-3:
   ['sleep','lounge','sit','pant','rest'].includes(pose)?3.4:pose==='trot'?-1:.25)))
  if(clock>blinkAt){blinkUntil=clock+.14;blinkAt=clock+between(2.6,6.2)}
  beat+=dt*(pose==='sleep'?0:affection>clock||['paw','bow','pant','pounce','run','trot','carry'].includes(pose)?15:pose==='lounge'?2:6)
 }
 function watch(px,py){
  if(!Number.isFinite(px)||!Number.isFinite(py))return
  const distance=Math.hypot(px-x*innerWidth/W,py-(floor-20)*innerHeight/H)
  cursor={x:px*W/innerWidth}
  if(clock-idle>42||distance>160||distance<28||clock-lastLook<14||clock-contact<5||press||flight||ball||prop||manual)return
  if(['sit','lounge','pant'].includes(pose)){
   lastLook=clock
   dir=cursor.x>x?1:-1
   set('tilt',1.15)
  }
 }
 function drawToy(){
  if(!prop)return
  const t=Math.min(1,(clock-prop.start)/2.15)
  const leaf=prop.kind==='leaf'
  const a=prop.to+(leaf?Math.sin(t*10)*(1-t)*27:0)
  const b=floor-5-(leaf?(1-t)*Math.min(floor-6,78):Math.max(0,1-t*4)*18)
  if(leaf){
   rect(a-3,b,6,3,'#a45325');rect(a-2,b-2,4,4,'#d58931')
   rect(a+1,b-3,3,2,'#ffd672');rect(a-4,b+3,3,1,colors.k)
  }else{
   rect(a-4,b,9,3,colors.d)
   for(const dx of [-4,2]){rect(a+dx,b-1,3,5,colors.d);rect(a+dx,b-1,3,3,colors.h)}
   rect(a-2,b,6,2,colors.l)
  }
 }
 return {cancel,plan,runStep,tick,watch,drawToy,
  get pending(){return queue.length>0},
  get prop(){return prop},
  get blink(){return clock<blinkUntil},
  get wag(){return Math.floor(beat)%8},
  get age(){return clock-started},
  changed(){started=clock},
  pet(){visits++;contact=clock;energy=Math.min(100,energy+6);plan('fuss')},
  resize(ratio){for(const s of [...queue,prop])if(s&&s.to!=null)s.to*=ratio}
 }
}


