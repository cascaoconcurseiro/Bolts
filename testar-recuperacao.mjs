import {Recovery} from './recovery.ts'
import {mkdtempSync,rmSync,readFileSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const dir=mkdtempSync(join(tmpdir(),'bolts-'))
try {
 const journal=new Recovery(dir)
 const threads=['running','waiting','error','idle'].map((status,i)=>({status,id:String(i),title:'privado'}))
 journal.capture(threads)
 journal.capture(threads)
 const restart=new Recovery(dir)
 const rows=restart.list()
 assert.deepEqual(rows.map(r=>r.status),['running','waiting','error'])
 assert.equal(threads[0].status,'running')
 assert.match(restart.describe(rows[1]),/Em espera/)
 const file=join(dir,'bolts-recovery.json')
 assert.ok(!readFileSync(file,'utf8').includes('privado'))
 restart.acknowledge({...rows[0],detected:'antigo'})
 assert.equal(journal.list().length,3)
 restart.acknowledge(rows[0])
 assert.equal(journal.list().length,2)
 writeFileSync(file,'{')
 assert.throws(()=>restart.capture(threads))
 assert.equal(readFileSync(file,'utf8'),'{')
 console.log('Revisão de conversas: OK')
} finally { rmSync(dir,{recursive:true,force:true}) }
