export class Activity {
  private recent:string[]=[]
  private completed=0
  private total=0
  push({event,seq}:{event:string,seq:number}) {
    this.total++
    if(event==='message.completed') this.completed++
    if(event==='message.delta') return
    this.recent.unshift(new Date().toLocaleTimeString('pt-BR')+'   #'+seq+'   '+event)
    this.recent.splice(12)
  }
  report(){
    return [this.total+' eventos • '+this.completed+' mensagens concluídas','',...this.recent].join('\n')
  }
}
