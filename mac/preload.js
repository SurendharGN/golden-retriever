const {ipcRenderer,contextBridge}=require('electron')
contextBridge.exposeInMainWorld('companion',{
 position:n=>ipcRenderer.send('position',n),
 onAction:fn=>ipcRenderer.on('action',(_,a)=>fn(a)),
 onActivity:fn=>ipcRenderer.on('activity',()=>fn())
})
