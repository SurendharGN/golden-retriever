const {app,BrowserWindow,screen,ipcMain,Tray,Menu,session,nativeImage}=require('electron')
const path=require('path')
const url='https://surendhargn.github.io/golden-retriever/web/'
const local=process.platform==='win32'
const fs=require('fs')
const settings=path.join(app.getPath('userData'),'size.json')
const sizes=[40,50,60,70,80,90,100]
let size=50
try{
 const saved=JSON.parse(fs.readFileSync(settings,'utf8'))
 if(sizes.includes(saved))size=saved
}catch{}
let win,tray
if(!app.requestSingleInstanceLock())app.quit()
app.whenReady().then(async()=>{
 app.dock?.hide()
 const bounds=()=>{
  const {x,y,width,height}=screen.getPrimaryDisplay().workArea
  return {x,y,width,height}
 }
 win=new BrowserWindow({...bounds(),frame:false,transparent:true,hasShadow:false,focusable:false,resizable:false,skipTaskbar:true,show:false,webPreferences:{preload:path.join(__dirname,'preload.js'),nodeIntegration:false,sandbox:true,contextIsolation:true}})
 win.setAlwaysOnTop(true,'floating')
 win.setVisibleOnAllWorkspaces(true)
 win.setIgnoreMouseEvents(true,{forward:true})
 session.defaultSession.setPermissionRequestHandler((_w,_p,reply)=>reply(false))
 session.defaultSession.setPermissionCheckHandler(()=>false)
 const wc=win.webContents
 wc.on('did-finish-load',()=>{wc.send('size',size);if(!local)wc.send('action','hello')})
 wc.setWindowOpenHandler(()=>({action:'deny'}))
 for(const event of ['will-navigate','will-redirect','will-attach-webview'])wc.on(event,e=>e.preventDefault())
 screen.on('display-metrics-changed',()=>win.setBounds(bounds()))
 let center=-500,paws,over=false,prev,held=false
 const trusted=e=>e.sender===wc&&e.senderFrame===wc.mainFrame
 ipcMain.on('hold',(e,active)=>{
  if(trusted(e))held=active===true
 })
 wc.on('unresponsive',()=>{held=false;center=-500})
 wc.on('did-start-loading',()=>{held=false;center=-500})
 wc.on('render-process-gone',()=>{held=false;center=-500})
 ipcMain.on('position',(e,n,y)=>{
  if(!trusted(e)||!Number.isFinite(n))return
  center=n
  paws=Number.isFinite(y)?y:undefined
 })
 const poll=setInterval(()=>{
  if(win.isDestroyed())return
  const p=screen.getCursorScreenPoint(),b=win.getBounds()
  const scale=size/40
  // Use the same rounded canvas dimensions as resize() in the renderer.
  const sx=b.width/Math.round(b.width/scale),sy=b.height/Math.round(b.height/scale)
  const line=b.y+(paws??(b.height-2*sy))
  const hit=held||(Math.abs(p.x-b.x-center)<24*sx&&p.y>=line-40*sy&&p.y<line)
  if(hit!==over){
   over=hit
   if(hit)win.setIgnoreMouseEvents(false)
   else win.setIgnoreMouseEvents(true,{forward:true})
  }
  if(prev&&(p.x!==prev.x||p.y!==prev.y))wc.send('activity',p.x-b.x,p.y-b.y)
  prev=p
 },16)
 win.once('closed',()=>clearInterval(poll))
 tray=new Tray(nativeImage.createFromPath(path.join(__dirname,'../web/icon.png')).resize({width:19,height:19}))
 tray.setToolTip('Golden Hour')
 const menu=Menu.buildFromTemplate([
  {label:'Size',submenu:sizes.map(value=>({
    label:value+'%',type:'radio',checked:value===size,
    click:()=>{
     size=value
     wc.send('size',size)
     fs.writeFileSync(settings,JSON.stringify(size))
    }
  }))},
  ...[['Sit','sit'],['Stand','stand'],['Take a walk','walk'],['Come here','call'],['Pet','pet'],['Paw','paw'],['Fetch','fetch'],['Sleep / wake','nap']].map(([label,a])=>({label,click:()=>wc.send('action',a)})),
  ...[{label:'Play',submenu:[['Zoomies','zoomies'],['Chase a leaf','leaves'],['Give a biscuit','treat'],['Follow a scent','trail'],['Dig','dig'],['Play bows','bounce'],['Stretch','stretch']].map(([label,a])=>({label,click:()=>wc.send('action',a)}))}],
  {type:'separator'},{label:'Quit Golden Hour',click:()=>app.quit()}
 ])
 tray.setContextMenu(menu)
 ipcMain.on('pet-menu',e=>{if(trusted(e)&&over)menu.popup({window:win})})
 const online=()=>win.loadURL(url,{extraHeaders:'Cache-Control: no-cache\n'})
 if(local){
  await win.loadFile(path.join(__dirname,'../web/index.html'))
  win.showInactive()
  return
 }
 try{await online()}catch{
  const fallback=()=>win.loadFile(path.join(__dirname,'../web/index.html'))
  await fallback()
  const retry=setInterval(async()=>{try{await online();clearInterval(retry)}catch{await fallback()}},180000)
 }
 win.showInactive()
})
