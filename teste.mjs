import assert from 'node:assert/strict'
import {Activity} from './boltsActivity.ts'
const a=new Activity()
for(let seq=1;seq<=20;seq++)a.push({seq,event:'message.completed',payload:'privado'})
a.push({seq:21,event:'message.delta'})
assert.match(a.report(),/21 eventos • 20 mensagens/)
assert.doesNotMatch(a.report(),/privado|#8 |delta/)
assert.equal(a.report().split('\n').length,14)
console.log('OK')
