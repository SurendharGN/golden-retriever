const {retriever}=require('./web/retriever')
for(const p of 'sit listen paw pet rest sleep bow walk run carry sniff'.split(' ')){
 for(let i=0;i<12;i++)for(let w=0;w<8;w++)for(const blink of [true,false])retriever(p,i,w,blink)
}
console.log('2112 frames checked')
