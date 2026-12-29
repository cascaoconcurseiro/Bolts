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
 fs.writeFileSync(file,"import { mkdirSync } from 'node:fs';\nimport { dialog } from 'electron';\nimport { Activity } from './boltsActivity';\n"+s)
}
fs.copyFileSync('boltsActivity.ts',path.join(dir,'boltsActivity.ts'))
