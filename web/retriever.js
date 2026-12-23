const colors={k:'#281c19',g:'#f4ca80',s:'#dfa044',h:'#fff0bf',d:'#ba7037',p:'#f08a83',b:'#518965',l:'#d6e78b'}
function retriever(pose,frame=0,wag=0,blink=false){
 const pixels=Array.from({length:40},()=>Array(48).fill('.'))
 function line(x,y,n,c){
  for(let j=0;j<n;j++){
   if(x+j<1||x+j>46||y<1||y>38||!colors[c])throw Error([pose,x+j,y,c])
   pixels[y][x+j]=c
  }
 }
 function stamp(x,y,rows){
  rows.split('/').forEach((row,r)=>[...row].forEach((c,i)=>{if(c!=='.')line(x+i,y+r,1,c)}))
 }
 const nap=pose==='sleep',low=nap||pose==='rest',bow=pose==='bow',moving=['walk','run','carry'].includes(pose)
 const side=moving||bow||pose==='sniff', tilt=pose==='listen'
 const rise=[0,1,1,0][frame%4]
 const swing=[0,1,2,1,0,-1,-2,-1][wag%8]
 for(let j=0;j<14;j++){
  const y=(low?32:side?21:33)-Math.round((low?1:side?5:7)*((13-j)/13)**2+swing*(1-j/14))
  line(2+j,y,1,'s')
  if(j)line(2+j,y+1,1,j<6?'h':'g')
  if(j>1)line(2+j,y+2,1,j<5?'h':'g')
  if(j>5)line(2+j,y+4,1,j<10?'h':'s')
  if(j>3)line(2+j,y+3,1,j<8?'g':'d')
 }
 if(low){
  ;[12,17,20,23,26,26,28,28,29,29,28,25].forEach((w,i)=>line(10+Math.floor((29-w)/2),27+i,w,i<3?'s':'g'))
  stamp(20,36,'khhhhhhhhhkhhhhhh/khhhhhhhhhkhhhhhhh/kkkkkkkkkkkkkkkkkk')
 }else if(side){
  const bob=moving?[0,0,1,1,0,0][frame%6]:rise
  function leg(rear,far){
   const root=(rear?18:31)+(far?3:-2)
   const phase=(frame+(far?6:0)+(rear?(pose==='run'?6:3):0))%12
   const dx=bow?(rear?-2:6):moving?[3,2,1,0,-1,-2,-3,-4,-3,-1,2,4][phase]:far?3:-2
   const end=38-(far?2:0)-(moving?[0,0,0,0,0,0,0,1,3,4,3,1][phase]:0)
   for(let y=23;y<=end;y++){
    const t=(y-25)/(end-25),x=root+Math.round(dx*t+(rear?Math.sin(6*t):0))
    line(x-2,y,y===end?6:4,far?'d':y>end-3?'h':'g')
   }
  }
  leg(true,true);leg(false,true)
  for(let j=0;j<23;j++){
   const y=18-bob+Math.max(0,3-j)+(bow?Math.floor(j/3):0)
   for(let r=y;r<30-bob+(bow?Math.floor(j/4):0);r++)line(13+j,r,1,r===y?'s':j>16||r>=29-bob?'h':'g')
  }
  leg(true,false);leg(false,false)
 }else{
  ;[10,12,14,15,16,17,18,19,20,21,22,23,24,25,25,25,25,24,23,21,19].forEach((w,r)=>{
   const x=38-w-Math.max(0,(r-13)>>2)
   line(x-1,16+r,w+1,'g');line(x-1,16+r,Math.min(w,4),'s')
  })
  stamp(23,18,'hhggggggggghh/hhhhhgggghhhh/.hhhhhhhhhhhh/.hhhhhhhhhhh/..hhhhhhhhhh/...hhhhhhhh/....hhhhhh/.....hhhh/......hh')
  stamp(15,29,'...gggk/..gggghk/.gggghhk/gggghhhk/gggghhkk/gggghkk/ggggggggg/gggggggggg/kkkkkkggggg')
  stamp(26,29,'kghhhkggghhg/kghhhkggghhg/kghhhkggghhg/kghhhkggkhhg/kghhhkgkkhhg/kghhhkk.khhg/kghhhk..khhggg/kghhhgg.kkkkkk/kggggggg')
  if(pose==='paw')stamp(21,24,'.kkkk/khhhhk/khhhhgk/.kgggggk/..kkggggk/....kgggk/.....kkk')
 }
 const x=side?25:low?24:20
 const y=low?21-rise:pose==='sniff'?20:bow?15:side?4-[0,0,1,1,0,0][frame%6]:3-rise
 const shift=side?2:0
 ;[6,10,12,14,16,16,16,16,16,16,16,16,14,14,12,10].forEach((w,r)=>line(x+8-w/2,y+r,w,'g'))
 stamp(x+4,y,'shhhhhg/hhhhhg/hhhhg/.hhg/.hg')
 for(let i=0;i<2;i++){
  const ear=['..ss','.ssg','ssgg','sggg','sggg','sggh','dggg','.dgg','..dd']
  ear.forEach((a,r)=>{
   const z=side&&i?a.slice(1):a
   stamp(x+(i?15:-3),y+3+r+(tilt?i:0),i?[...z].reverse().join(''):z)
  })
  line(x+(i?15:0),y+5+(tilt?i:0),1,'k')
  for(let r=6;r<=10;r++)line(x+(i?15:0),y+r,1,'k')
  const ex=x+shift+(i?(side?10:11):3),ey=y+4+(tilt?2*i-1:0)
  stamp(ex,ey,nap||blink||pose==='pet'?'.../kkk':'kk/kk/kk')
 }
 const m=x+8+shift
 stamp(m-5,y+7,'...hhhh/..hhhhhh/.hhkkkkhh/hhhhkkhhhh/hhhhkkhhhh/khhhhhhhhk/.kkhkkhkk/..kkkkkkk')
 if(nap||pose==='rest'||tilt||pose==='sniff')stamp(m-5,y+12,'hhhhhhhhhh/hhkhhhhkhh/.hhkkkkhh/..gggggg')
 else stamp(m-4,y+13,'kkhkkhkk/kkkkppkk/kkppppkk/.kpppkk/..kkkk')
 if(pose==='carry')stamp(m-4,y+12,'..kkkk/.kbbbbk/kblbbbbk/kbblbbbk/kbbbllbk/.kbbbbk/..kkkk')
 const out=pixels.map(r=>r.slice())
 pixels.forEach((row,j)=>row.forEach((c,i)=>{
  if(c!=='.')for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]])if(pixels[j+dy][i+dx]==='.')out[j+dy][i+dx]='k'
 }))
 return out
}
if(typeof module!=='undefined')module.exports={retriever,colors}



