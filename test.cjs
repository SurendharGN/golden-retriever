const assert=require('node:assert/strict')
const {retriever,colors}=require('./web/retriever')
let count=0
for(const p of 'sit stand listen paw pet rest sleep bow walk run carry sniff settle kneel wake ready rise lower lift tilt shake scratch pant lick yawn dig stretch lounge trot scent pounce'.split(' ')){
 const stride=({walk:20,trot:28,carry:28,run:36})[p]||4
 for(let i=0;i<stride;i++)for(let w=0;w<8;w++)for(const blink of [true,false]){
  const rows=retriever(p,i,w,blink)
  assert.equal(rows.length,40)
  assert(rows.every(r=>r.length===48&&r.every(c=>c==='.'||colors[c])),p)
  count++
 }
 assert.deepEqual(retriever(p,0),retriever(p,stride),p+' loop')
}
console.log(count+' frames checked')
if(require('fs').existsSync('./studies/plume.cjs')){
 const {key}=require('./studies/plume.cjs')
 for(const p of ['sit','stand','walk','run','sleep']){
  assert.deepEqual(retriever(p),key(p==='sleep'?'rest':p),p)
 }
 console.log('All five approved poses match')
}
