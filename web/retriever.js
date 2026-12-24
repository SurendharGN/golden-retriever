// Five fixed keys on the same 48 x 40 grid as the desktop renderer.
// Only these keys are authored. No frame cache or animation export.
const colors={k:'#45271e',e:'#241916',d:'#af5e29',s:'#e79533',g:'#ffbf52',l:'#ffdb87',h:'#fff0be',p:'#f58176',b:'#518965',v:'#d6e78b'}
// A rounded plume with the seated dog's upswept tip and pale feathering.
// The base follows the hip while the outer half trails the wag.
function plume(plot,root,base,curve,phase,light='l'){
 const length=root-2
 for(let i=0;i<=length;i++){
  const u=i/length
  const sweep=Math.sin(phase+u*1.3)*Math.min(2,curve*.25)*(1-u)
  const y=base+(i===0?1:0)+Math.round(-curve*(1-u)**2+1.2*Math.sin(Math.PI*u)-sweep)
  const depth=Math.min(6,3+2*i,4+length-i)
  for(let j=0;j<depth;j++)plot(i+2,y+j,j===0?'s':j>=depth-2?light:'g')
 }
}

// Each pair is a paw's horizontal offset and clearance above the ground.
// One stride unit equals one pixel travelled. Feet slide back one unit
// while planted, then flex through the wrist or hock on the return.
const tracks={
 walk:{
  stride:20, step:2,
  front:[[7,0],[5,0],[3,0],[1,0],[-1,0],[-3,0],[-5,0],[-6,2],[-2,4],[4,2]],
  rear:[[-5,0],[-6,2],[-3,4],[2,3],[7,1],[5,0],[3,0],[1,0],[-1,0],[-3,0]]
 },
 carry:{
  stride:28, step:2,
  front:[[7,0],[5,0],[3,0],[1,0],[-1,0],[-3,0],[-5,0],[-7,1],[-8,3],[-6,5],[-2,6],[3,5],[7,3],[8,1]],
  rear:[[-7,1],[-8,3],[-6,5],[-2,6],[3,5],[7,3],[8,1],[7,0],[5,0],[3,0],[1,0],[-1,0],[-3,0],[-5,0]]
 },
 run:{
  stride:36, step:3,
  front:[[10,3],[9,0],[6,0],[3,0],[0,0],[-3,0],[-6,1],[-7,4],[-5,7],[0,8],[5,7],[9,5]],
  rear:[[-10,2],[-10,5],[-7,7],[-2,8],[3,7],[7,5],[9,2],[7,0],[4,0],[1,0],[-2,0],[-5,0]]
 }
}
function sample(track,leg,phase){
 const keys=track[leg], t=(phase+track.stride)%track.stride/track.step
 const i=Math.floor(t), frac=t-i
 return keys[i].map((v,k)=>v+(keys[(i+1)%keys.length][k]-v)*frac)
}

function retriever(pose,frame=0,wag=0,blink=false){
 // Reuse each body silhouette, then articulate the ears, muzzle, neck and paws.
 const gesture=pose,beat=frame%4
 const base={lower:'kneel',lift:'kneel',tilt:'sit',shake:'sit',scratch:'sit',pant:'sit',lick:'sit',yawn:'sit',
  dig:'bow',stretch:'bow',lounge:'rest',trot:'carry',scent:'stand',pounce:'run'}
 pose=base[pose]||pose
 if(gesture==='pounce')frame=[7,0,0,5][beat]
 if(pose==='ready')pose='listen'
 if(pose==='rise')pose='kneel'
 const blank=()=>Array.from({length:40},()=>Array(48).fill('.'))
 let grid=blank()
 const sitting=['sit','pet','listen','paw','settle'].includes(pose)
 const rest=['rest','sleep','wake'].includes(pose)
 const run=pose==='run', track=tracks[pose],tick=track?frame%track.stride:0
 const cycle=track?tick/track.stride*2*Math.PI:0
 const phase=wag*Math.PI/4
 const bob=Math.round((run?1.5:1)*Math.sin(cycle*(run?1:2)))
 const breath=gesture==='lower'?[-3,-1,1,3][beat]:gesture==='lift'?[3,1,-1,-3][beat]:gesture==='scent'?[0,-1,-2,-1][beat]:
  gesture==='dig'?[1,0,-1,0][beat]:gesture==='stretch'?[0,2,3,1][beat]:
  gesture==='sniff'?[0,1,0,-1][beat]:[0,-1,-1,0][frame%4]
 let vertical=0
 function dot(x,y,c){
  y+=vertical
  if(x<1||x>46||y<1||y>38||!colors[c])throw Error([pose,x,y,c])
  grid[y][x]=c
 }
 function stamp(x,y,pattern,flip=false){
  pattern.split('/').forEach((row,j)=>[...row].forEach((c,i)=>{
   if(c!=='.')dot(x+(flip?-i:i),y+j,c)
  }))
 }
 function shape(c,...points){
  const pts=[]
  for(let i=0;i<points.length;i+=2)pts.push(points.slice(i,i+2))
  for(let y=1;y<39;y++){
   const xs=[]
   pts.forEach(([a,b],i)=>{
    const [u,v]=pts[(i+1)%pts.length]
    if(sitting&&y===b)dot(a,b,c)
    if(y>=Math.min(b,v)&&y<Math.max(b,v))xs.push(Math.round(a+(u-a)*(y-b)/(v-b)))

   })
   xs.sort((a,b)=>a-b)
   for(let i=0;i<xs.length;i+=2)for(let x=xs[i];x<=xs[i+1];x++)dot(x,y,c)
  }
 }
 function face(x,y,turn=0,closed=false){
  const shake=gesture==='shake'?[0,-3,0,3][beat]:0
  const tilt=gesture==='tilt'?[0,1,1,0][beat]:0
  x+=shake+tilt
  if(gesture==='shake'||gesture==='scratch'||gesture==='yawn')closed=true
  stamp(x,y,'.....llllll/...llggggggll/..lggggggggggg/.gggggggggggggg/.gggggggggggggg/gggggggggggggggg/gggggggggggggggg/gggggggggggggggg/gggggggggggggggg/.gggggggggggggg/.sggggggggggggs/..sggggggggggs/...ssggggggss/.....ssssss')
  for(let i=0;i<2;i++){
   const ear='...sss/..sggs/.sgggk/sgggsk/sggssk/sggssk/dgsssk/.dssk/..dd'
   const flap=gesture==='shake'?(i?-1:1)*Math.sign(shake):0
   const flick=gesture==='scratch'&&!i?beat%2:0
   stamp(x+(i?19:-4)-Math.sign(shake),y+2+flap+(i?tilt:-tilt)-flick,ear,!!i)
   const a=x+(i?11:3)+turn,b=y+5+(pose==='listen'?i:0)+(i?tilt:0)
   stamp(a,b-1,'ll')
   stamp(a,b,closed||blink||pose==='pet'?'.../ekk':'he/ee/ee')
  }
  const m=x+3+turn
  stamp(m,y+7,'...hhhh/.hhhhhhhh/hhheeeehhh/hhhheehhhh/khhhkkhhhk/.kkkkkkkk/..keeeek/..kepppk/...kppk')
  if(closed||pose==='listen'||gesture==='tilt'||gesture==='lick')stamp(m,y+11,'hhhhkkhhhh/hhkkhhkkhh/.hhhhhhhh/..llllll/...ssss')
  if(gesture==='pant')stamp(m+3,y+14,beat<2?'kppk/kppk/.kk':'kppk/.kk')
  if(gesture==='lick'&&beat!==0)stamp(m+4,y+(beat===2?9:11),'.ppp/ppp/pp')
  if(gesture==='yawn'&&beat!==0){
   stamp(m+2,y+12,beat===2?'keeeek/keeeek/keeeek/keeeek/kppppk/.kppk/..kk':'.keek/keeeek/kppppk/.kkkk')
  }
 }
 function profile(y,fast){
   stamp(26,y,'.....llllll/...llggggggll/..lggggggggggg/.ggggggggggggg/.gggggggggggggg/ggggggggggggggg/gggggggggggggghhhh/gggggggggggghhhhheeee/ggggggggggghhhhhheee/gggggggggghhhhhhhhe/.ggggggggghhhhhhhk/..ggggggggkheeeee/...ggggggggkkeppk/....ggggggggkppk/.....sssssss.kk')
   stamp(36,y+4,blink?'ll/../ee':'ll/he/ee/ee')
   stamp(fast?22:23,y+2+Math.round(Math.sin(cycle)),'....sss/...sgggs/..sggggk/.sgggggk/sgggggsk/sggggssk/dgggssk/.dgssk/..ddk')

  if(gesture==='carry')stamp(38,y+11,'..kkkk/.kbbbbk/kbvbbbbk/kbbvvbbk/kbbbbvbk/.kbbbbk/..kkkk')
 }
 // Draw each leg separately from its approved extended silhouette.
 // The upper thigh stays attached to the hip; only the foot takes
 // the full stride. Render the far pair behind the chest.
 function limb(leg,far,paint){
  const rear=leg==='rear'
  const offset=far?(run?(rear?-7:7):track.stride/2):0
  const [reach,up]=sample(track,leg,tick+offset)
  const anchor=rear?22:23
  const foot=run?(far?(rear?34:33):(rear?36:35)):(far?(rear?34:35):38)
  const neutral=rear?(far?18:15):(far?32:31)
  const target=neutral+reach*(run ? .85 : .9)
  // Ease from the drawn extension into the contact positions.
  const blend=Math.min(1,Math.min(tick,track.stride-tick)/(run?6:4))
  const mix=pose==='carry'?1:blend
  const height=Math.round(foot+(38-Number(far)-up-foot)*mix)
  const layer=grid
  grid=blank()
  paint()
  const mask=grid
  grid=layer
  const top=anchor-bob
  for(let y=top;y<=height;y++){
   const f=(y-top)/(height-top)
   const src=anchor+Math.round(f*(foot-anchor))
   const row=mask[src]
   const left=row.findIndex(c=>c!=='.')
   if(left<0)continue
   const right=row.findLastIndex(c=>c!=='.')
   const root=(rear?15:31)+Number(far)
   // Set the knee ahead of the hock, and fold the wrist on recovery.
   const arc=rear?2.2*Math.sin(f*2*Math.PI):-Math.sin(f*Math.PI)*(1+up*.34)
   const centre=root+(target-root)*f+arc
   const width=y===height?5:f<.28?(rear?7:5):f<.55&&rear?5:3
   const a=Math.round(left+(centre-(width-1)/2-left)*mix)
   const count=Math.round((right-left+1)*(1-mix)+width*mix)
   for(let j=0;j<count;j++){
    const paintX=left+Math.floor(j*(right-left+1)/count)
    dot(Math.max(1,Math.min(46,a+j)),y,row[paintX])
   }
  }
 }

 function tail(base,height,rest=false){
  for(let j=0;j<14;j++){
   const t=j/13,y=base+Math.round((height-2*Math.sin(phase))*(1-t)**2+Math.sin(t*Math.PI)*(rest?1:2))
   const depth=Math.min(j,5,16-j)
   for(let k=0;k<=depth;k++)dot(2+j,y+k,k===0?'s':k>depth-2?'l':'g')
  }
 }
 if(sitting){
  tail(31,-7,true)
  shape('s',12,29,15,24,21,18,23,12,34,12,37,21,35,27,29,36,15,36,12,34)
  shape('g',13,30,20,23,25,14,34,13,37,22,33,28,25,35,14,34)
  shape('l',21,15,33,14,37,19,35,26,30,29,24,24)
  shape('h',23,17,31,19,35,16,34,22,30,26,26,23)
  stamp(14,28,'..ggggs/...ggggk/...ggggk/...ggglk/..ggglkk/..ggglk/.gggglk/ggggglllgg/.gggggggggg/..sssssssss')
  stamp(24,26,'sgggggsddgggl/sgggggsddgggl/.sggglsddgggl/.sggglsddgggl/.sggglsddgggl/.sggglsddgggl/.sggglsddgggl/.sggglsdkgggl/.sggglkkkgggl/.sggglk.kgggll/.sggggll.klllll/.sggggggl/..lllllll')
  if(pose==='paw'){
   for(let j=30;j<=38;j++)grid[j].fill('.',25,j>=37?34:32)
   stamp(24,29,'gggggggg/sggggggs/..sssss')
   stamp(17,22,'..kkkk/.khhhhk/khhhhhhk/khlhhlhk/kggggggk/.kggggggk/..kkgggggk/....kkggggk/......kkgggk/........kkk')
  }
  face(21,pose==='settle'?6:2+breath)
  if(gesture==='scratch'){
   // Raised hind foot brushes behind the left ear.
   const height=[17,13,16,20][beat]
   shape('k',14,31,14,height+3,18,height,21,height+2,19,30,17,33)
   shape('g',15,31,15,height+3,18,height+1,20,height+3,18,30,17,32)
   stamp(15,height,'..kkk/.klllk/kllllk/kggglk/kgggk')
  }

 }else if(pose==='stand'){
  plume(dot,17,18,7,phase)
  // Far paws sit two pixels above the near pair.
  stamp(19,23,'..sssss/..sssss/...ssss/...ssss/...ssss/..ssss/..ssss/..sss/.sss/.sss/.sss/.sss/..sssl/..lllll')
  stamp(33,23,'sssss/sssss/sssss/ssss/ssss/.sss/.sss/.sss/.sss/.sss/..sss/..sss/..ssssl/...lllll')
  shape('s',13,21,16,17,23,17,28,12,35,14,36,23,32,27,22,25,14,26)
  shape('g',14,22,17,18,24,18,28,13,35,15,36,24,32,28,22,25,14,26)
  stamp(10,20,'.....sggggg/....sggggggg/...sggggggggg/...sggggggggg/...sgggggggggg/...sgggggggggg/....sggggggggg/....sgggggggg/....sgggggg/....sggggg/....ggggg/....gggg/...gggg/...gggg/...gggg/...gggg/....gggl/....ggggl/....lllll')
  stamp(24,14,'..ggggggggg/.ggggggggggg/ggggggggggggg/ggllllllllllll/ggllhhhhhhhlll/ggllhhhhhhhlll/gggllhhhhhllll/ggggllhhhllll/gggggllhlllll/ggggggllllll/.gggggglllll/..gggggglll/..ggggggll/...gggggl/...ggggg/...gggg/..gggg/...gggg/...gggg/...gggg/...gggl/...gggl/....gggl/....ggggl/....llllll')
  // The nape slopes into the withers and the ruff follows the front of the chest.
  shape('g',22,18,28,10,36,12,37,20,33,24,27,20)
  shape('l',27,16,36,13,37,21,33,25,30,21)
  shape('h',30,16,37,15,36,21,34,23,31,20)
  profile(3+breath,false)
  stamp(27,15+breath,'gggggggggl/gggggggglll/gggggggllhh/gggggllhhhh/gggllhhhhh/ggllhhhhh')
 }else if(rest){
  plume(dot,14,32,4,pose==='sleep'?0:phase)
  shape('s',8,31,10,26,14,23,18,22,23,22,32,25,36,36,14,37,9,35)
  shape('g',9,31,13,26,18,24,26,24,34,29,34,36,13,36,10,34)
  stamp(12,31,'..gggggs/.gggggggs/ggggggggs/ggggggggd/sgggggggggg/.sgggggggggg/..ssssssssss')
  stamp(22,35,'gggglllllldgggglllll/gggllllllldggglllllll/ggllllhhhhdlllhhhhhh/.llllllllldlllllllll')
  face(24,(pose==='sleep'?21:pose==='wake'||gesture==='lounge'?15:18)+breath,0,pose==='sleep')
 }else if(pose==='bow'||pose==='sniff'||pose==='kneel'){
  const bow=pose==='bow', down=pose==='kneel'
  const dip=bow?5:down?3:0
  plume(dot,16,down?25:18,bow?9:5,phase)
  stamp(18,25,'ssss/ssss/ssss/ssss/sss/sss/sss/sss/sss/sss/ssssl/lllll')
  shape('s',29,23,34,25,37,33,41,35,41,37,35,37)
  shape('s',11,21,15,16,22,17,32,18+dip,36,24+dip,32,29+dip,19,26,12,29)
  shape('g',12,22,16,17,22,18,32,19+dip,36,24+dip,32,29+dip,18,26,13,29)
  if(down)stamp(10,26,'..gggggg/.gggggggg/gggggggggg/gggggggggg/gggggggggg/gggggggggs/ggggggggs/gggggggg/gggggggg/sgggggggg/.sgggggggg/..sssssssss')
  else stamp(11,22,'..sggggg/.sggggggg/sgggggggg/sgggggggg/.sggggggg/..gggggg/..ggggg/..gggg/.gggg/gggg/gggg/gggg/gggg/.gggg/.gggl/.ggggl/..lllll')
  shape('l',25,22+dip,32,20+dip,35,27+dip,31,30+dip,27,29+dip)
  const reach=gesture==='dig'?[40,36,32,36][beat]:bow?40:down?36:30
  shape('g',26,24+dip,32,25+dip,reach+2,37,reach-2,38,27,31+dip)
  stamp(reach-2,36,'ggggl/gggggl/llllll')
  if(gesture==='dig'){
   const tip=[32,36,40,36][beat]
   shape('s',34,29,36,29,tip+2,36,tip-2,37,32,33)
   stamp(tip-2,35,'ssssl/llllll')
  }
  if(down){
   shape('g',22,22,27,16,35,18,36,26,31,27)
   shape('l',27,23,36,21,36,28,32,30)
   profile(11+breath,false)
   stamp(28,23+breath,'ggggggggl/ggggggglll/ggggglllhh/ggglllhh')
  }
  else profile(bow?14+breath:21+breath,false)

 }else if(track){
  plume(dot,14,19-bob,run?4:7,cycle)
  limb('rear',true,()=>{
   if(run){shape('s',16,22,21,24,19,30,19,33,21,34,21,35,16,35,15,31)}
   else{shape('s',16,23,21,25,19,30,19,33,21,34,21,35,17,35,15,31)}
  })
  limb('front',true,()=>{
   if(run){shape('s',27,23,33,25,30,30,32,33,32,34,27,34,25,30)}
   else{shape('s',30,24,34,25,32,30,28,34,30,35,30,36,25,36,25,34)}
  })
  vertical=-bob
  shape('s',11,22,14,18,23,18,29,12,35,13,37,24,34,29,29,30,23,28,13,30)
  shape('g',11,24,15,19,25,19,29,13,35,14,37,24,34,29,28,30,22,28,13,30)
  shape('l',25,21,30,15,36,17,37,25,34,30,30,29)
  shape('h',28,19,32,20,36,17,36,23,33,27,30,24)
  vertical=0
  limb('rear',false,()=>{
   if(run){shape('g',11,22,19,23,17,28,11,32,6,36,2,36,2,34,9,28);stamp(2,34,'.gggl/lllg/lll')}
   else{shape('g',11,23,18,23,17,28,12,33,11,36,13,37,13,38,7,38,7,34,11,29);stamp(7,36,'ggggl/gggggll/lllllll')}
  })
  limb('front',false,()=>{
   if(run){shape('g',28,24,34,25,38,30,44,33,45,35,41,35,36,33,31,30);stamp(40,33,'gglll/ggllll/llllll')}
   else{shape('g',28,24,33,23,34,29,38,35,41,36,41,38,36,38,30,31);stamp(36,36,'gggll/ggggll/llllll')}
  })
  profile((run?8:5)-bob,run)
 }else throw Error('Unknown pose '+pose)
 const out=grid.map(r=>r.slice())
 grid.forEach((row,y)=>row.forEach((c,x)=>{
  if(c!=='.')for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(grid[y+b][x+a]==='.')out[y+b][x+a]='k'
 }))
 return out
}
if(typeof module!=='undefined')module.exports={colors,retriever}



