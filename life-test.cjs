const {app,BrowserWindow}=require('electron')
const path=require('path')
app.setPath('userData',path.resolve('out/life-profile'))
app.whenReady().then(async()=>{
 const w=new BrowserWindow({width:1440,height:860,show:false,webPreferences:{preload:path.resolve('mac/preload.js'),sandbox:true,contextIsolation:true,backgroundThrottling:false}})
 const wc=w.webContents
 wc.on('console-message',e=>console.log(e.message))
 await w.loadFile(path.resolve('web/index.html'))
 console.log(await wc.executeJavaScript(`(()=>{
 let seed=871
 Math.random=()=>((seed=(seed*16807)%2147483647)/2147483647)
 const seen=new Set(),check=(ok,msg)=>{if(!ok){console.log(msg,pose);throw Error(msg+': '+pose)}}
 let distance=0
 function sim(seconds,active){
  let path=[]
  for(let i=0;i<seconds*20;i++){
   if(i%12===0&&active)activity(520,440)
   let lastX=x
   clock+=.05;advance(.05)
   check(Number.isFinite(x)&&x>0&&x<W,'boundary')
   distance+=Math.abs(x-lastX)
   if(path.at(-1)!==pose)path.push(pose)
   if(!seen.has(pose))retriever(pose)
   seen.add(pose)
  }
  return path.join(' ')
 }
 localStorage.removeItem('spot');x=W/2;action('hello')
 console.log(sim(10,true))
 sim(600,true)
 const report=[...seen].join(' ');check(!seen.has('wake')&&seen.has('lounge'),'resting')
 check(distance>2800,'too still')
 check(!seen.has('sleep'),'unexpected sleep')
 for(const p of ['zoomies','leaves','trail','stretch','dig','treat','bounce','fetch']){
  action(p)
  const seq=sim(15,true)
  if(p==='fetch')check(seq.includes('carry'),'retrieve')
  if(p==='leaves')check(seq.includes('pounce'),'pounce')
  action('pet')
  check(!life.prop&&!ball&&pose==='pet','interrupt')
 }
 action('nap');sim(10,true);check(pose==='sleep','manual sleep')
 action('nap');sim(8,true);check(pose!=='sleep','wake')
 const nap=sim(80,false)
 check(pose==='sleep','automatic sleep')
 activity(300,300)
 const hello=sim(12,true)
 check(hello.includes('stretch')&&hello.includes('paw'),'welcome')
 return {report,distance,nap,hello}
 })()`))
 app.exit(0)
}).catch(e=>{console.error(e);app.exit(1)})



