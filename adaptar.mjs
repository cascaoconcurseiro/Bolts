import fs from 'node:fs'
import path from 'node:path'
const dir=path.resolve(process.argv[2]||'base','apps/desktop/src/main')
const file=path.join(dir,'index.ts')
let s=fs.readFileSync(file,'utf8')
if(!s.includes('// Bolts: perfil próprio')){
 for(const [a,b] of [
 ["app.setName('AppuBot');",`// Bolts: perfil próprio
app.setName('Bolts');
process.env.APPUBOT_DATA_DIR = join(app.getPath('appData'), 'Bolts');
process.env.APPUBOT_BOTS_ROOT = join(app.getPath('home'), 'Bolts', 'bots');
mkdirSync(join(process.env.APPUBOT_DATA_DIR,'electron'), {recursive:true});`],
 ["traceMark('core:started');", "traceMark('core:started');\n  const liveBus = core.ctx.bus;\n  const monitor = new Activity();\n  liveBus.on(e => monitor.push(e));"],
 ["const win = createMainWindow(", "const win = createMainWindow("]
 ]){
 if(s.split(a).length!==2)throw Error('Base incompatível: '+a)
 s=s.replace(a,b)
 }
 s=s.replace(/(const win = createMainWindow\(.*?;)/, `$1
  win.webContents.on('before-input-event', (_, key) => {
    if (key.type !== 'keyDown' || !key.control || !key.shift || key.code !== 'KeyL' || key.isAutoRepeat) return;
    void dialog.showMessageBox(win, {title:'Bolts', message:'Atividade da sessão', detail:monitor.report(), buttons:['Fechar']});
  });`)
 if(!s.includes('monitor.report()'))throw Error('Janela incompatível')
}
fs.copyFileSync('boltsActivity.ts',path.join(dir,'boltsActivity.ts'))

// Bolts: preserve pre-reset status from the pinned AppuBot startup routine.
const appFile=path.join(dir,'core/app.ts')
let appSource=fs.readFileSync(appFile,'utf8')
const reset="for (const t of s.threads.list({ limit: 100_000 })) if (t.status !== 'idle')"
const marker="// Bolts: revisão de conversas"
if(!appSource.includes(marker)){
 if(appSource.split(reset).length!==2) throw Error('Rotina de inicialização incompatível')
 appSource="import { Recovery } from '../recovery';\n"+appSource.replace(reset,`${marker}
      const previousThreads = s.threads.list({ limit: 100_000 });
      try { new Recovery(paths.dataDir).capture(previousThreads); }
      catch (error) { log.warn("Bolts: falha ao registrar pendências", errMsg(error)); }
      for (const t of previousThreads) if (t.status !== 'idle')`)
}
if(!s.includes(marker)){
 const anchor="traceMark('main:window-created');"
 if(s.split(anchor).length!==2)throw Error('Janela de revisão incompatível')
 s="import { Recovery } from './recovery';\n"+s.replace(anchor,`${anchor}
  ${marker}
  const journal = new Recovery(paths.dataDir);
  const services = core.ctx.s;
  let reviewing = false;
  async function reviewPending() {
    if (reviewing || win.isDestroyed()) return;
    reviewing = true;
    try {
      const entries = journal.list();
      if (!entries.length) {
        await dialog.showMessageBox(win, { message: 'Sem conversas pendentes de revisão.' });
        return;
      }
      const titles = new Map<string,string>();
      for (const t of services.threads.list({ limit: 100_000 })) titles.set(t.id,t.title);
      for (const entry of entries) {
        if (win.isDestroyed()) break;
        const choice = await dialog.showMessageBox(win, {
          title: 'Bolts', message: 'Revisar conversa da sessão anterior',
          detail: journal.describe(entry,titles.get(entry.id)),
          buttons: ['Ver depois','Marcar como revisada','Próxima'], defaultId:0, cancelId:0
        });
        if (choice.response === 0) break;
        if (choice.response === 1) journal.acknowledge(entry);
      }
    } catch {
      if (!win.isDestroyed()) dialog.showErrorBox('Bolts','Não foi possível acessar o registro de revisão.');
    } finally { reviewing = false; }
  }
  win.webContents.on('before-input-event', (event,key) => {
    if (key.type==='keyDown' && key.control && key.shift && key.code==='KeyJ' && !key.isAutoRepeat) {
      event.preventDefault();
      void reviewPending();
    }
  });
  win.once('show', () => {
    try { if (journal.list().length) void reviewPending(); }
    catch { dialog.showErrorBox('Bolts','Registro de revisão inválido.'); }
  });`)
}
fs.copyFileSync('recovery.ts',path.join(dir,'recovery.ts'))
fs.writeFileSync(appFile,appSource)
fs.writeFileSync(file,s)
