const {ipcRenderer,contextBridge}=require('electron')
contextBridge.exposeInMainWorld('companion',{
 hold:active=>ipcRenderer.send('hold',active),
 menu:()=>ipcRenderer.send('pet-menu'),
 freePlay:true,
 position:(n,y)=>ipcRenderer.send('position',n,y),
 onAction:fn=>ipcRenderer.on('action',(_,a)=>fn(a)),
 onSize:fn=>ipcRenderer.on('size',(_,n)=>fn(n)),
 onActivity:fn=>ipcRenderer.on('activity',(_,x,y)=>fn(x,y))
})
