const {app,BrowserWindow,screen,ipcMain,Tray,Menu,session,nativeImage}=require('electron')
const path=require('path')
const url='https://surendhargn.github.io/golden-retriever/web/'
let win,tray
if(!app.requestSingleInstanceLock())app.quit()
app.whenReady().then(async()=>{
 app.dock?.hide()
 const bounds=()=>{
  const {x,y,width,height}=screen.getPrimaryDisplay().workArea
  return {x,y:y+height-128,width,height:128}
 }
 win=new BrowserWindow({...bounds(),frame:false,transparent:true,hasShadow:false,focusable:false,resizable:false,skipTaskbar:true,show:false,webPreferences:{preload:path.join(__dirname,'preload.js'),nodeIntegration:false,sandbox:true,contextIsolation:true}})
 win.setAlwaysOnTop(true,'floating')
 win.setVisibleOnAllWorkspaces(true)
 win.setIgnoreMouseEvents(true,{forward:true})
 session.defaultSession.setPermissionRequestHandler((_w,_p,reply)=>reply(false))
 session.defaultSession.setPermissionCheckHandler(()=>false)
 const wc=win.webContents
 wc.setWindowOpenHandler(()=>({action:'deny'}))
 for(const event of ['will-navigate','will-redirect','will-attach-webview'])wc.on(event,e=>e.preventDefault())
 screen.on('display-metrics-changed',()=>win.setBounds(bounds()))
 let center=-500,over=false,prev
 ipcMain.on('position',(e,n)=>{
  if(e.sender===wc&&e.senderFrame===wc.mainFrame&&Number.isFinite(n))center=n
 })
 setInterval(()=>{
  const p=screen.getCursorScreenPoint(),b=win.getBounds()
  const hit=Math.abs(p.x-b.x-center)<57&&p.y>=b.y+23&&p.y<b.y+b.height
  if(hit!==over){over=hit;win.setIgnoreMouseEvents(!hit,{forward:true})}
  if(prev&&(p.x!==prev.x||p.y!==prev.y))wc.send('activity')
  prev=p
 },100)
 tray=new Tray(nativeImage.createFromPath(path.join(__dirname,'../web/icon.png')).resize({width:19,height:19}))
 tray.setToolTip('Golden Retriever')
 tray.setContextMenu(Menu.buildFromTemplate([
  ...[['Come here','call'],['Pet','pet'],['Paw','paw'],['Fetch','fetch'],['Sleep / wake','nap']].map(([label,a])=>({label,click:()=>wc.send('action',a)})),
  {type:'separator'},{label:'Quit Golden Retriever',click:()=>app.quit()}
 ]))
 const online=()=>win.loadURL(url)
 try{await online()}catch{
  const fallback=()=>win.loadFile(path.join(__dirname,'../web/index.html'))
  await fallback()
  const retry=setInterval(async()=>{try{await online();clearInterval(retry)}catch{await fallback()}},180000)
 }
 win.showInactive()
})
