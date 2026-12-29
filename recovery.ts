import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

type Thread = {id:string, status:string}
type Entry = Thread & {detected:string}
const states = new Map([['running','Em execução'],['waiting','Em espera'],['error','Com erro']])

// One pending review per thread. Never store prompts, credentials or conversation titles.
export class Recovery {
  private file:string
  constructor(dir:string) {
    this.file = join(dir,'bolts-recovery.json')
  }
  list():Entry[] {
    if (!existsSync(this.file)) return []
    const rows = JSON.parse(readFileSync(this.file,'utf8'))
    if (!Array.isArray(rows) || !rows.every(r => r && typeof r.id==='string' &&
      states.has(r.status) && typeof r.detected==='string' && Number.isFinite(Date.parse(r.detected)))) {
      throw Error('Registro de revisão inválido')
    }
    return rows
  }
  private save(rows:Entry[]) {
    const tmp = this.file+'.tmp'
    writeFileSync(tmp, JSON.stringify(rows), {mode:0o600, flush:true})
    renameSync(tmp,this.file)
  }
  capture(threads:Thread[]) {
    const pending = threads.filter(t=>states.has(t.status))
    if (!pending.length) return
    const rows = new Map(this.list().map(r=>[r.id,r]))
    const detected = new Date().toISOString()
    for (const {id,status} of pending) rows.set(id,{id,status,detected})
    this.save([...rows.values()])
  }
  acknowledge(entry:Entry) {
    this.save(this.list().filter(r=>r.id!==entry.id || r.detected!==entry.detected))
  }
  describe(entry:Entry, title?:string) {
    return [title || entry.id, 'Estado anterior: '+states.get(entry.status),
      'Detectado em '+new Date(entry.detected).toLocaleString('pt-BR'),
      'Confira o histórico antes de repetir uma ação. Marcar como revisada apenas remove o aviso.'].join('\n')
  }
}
