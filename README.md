# Bolts • protótipo Windows
Projeto independente em desenvolvimento. Extraia em uma pasta nova. Requer internet, Git para Windows com Bash, Node 24.24 e pnpm 11.25. Execute iniciar.cmd. O script baixa AppuBot em base na revisão fixada, aplica a adaptação, instala dependências e inicia Electron em desenvolvimento. Se a clonagem for interrompida, reextraia o kit em pasta vazia. Configure seu provedor no aplicativo. O uso pode consumir créditos.
Ctrl+Shift+L mostra as últimas 12 ocorrências sem deltas e contadores desde a inicialização. Feche e abra o painel para atualizar. O monitor só guarda horários, sequências e tipos em memória.
O perfil usa %APPDATA%/Bolts e os bots usam ~/Bolts/bots. Não rode junto com AppuBot. Protocolos, serviços, marcas, integrações e outros identificadores originais podem permanecer. Não empacote para distribuição sem rever esses elementos, ativos e avisos da base. Não inclui servidor remoto próprio, sandbox Docker nova ou alterações no ciclo ACP. Teste do monitor com node teste.mjs.
Base https://github.com/sarthakguptadev/AppuBot (Apache 2.0 com exceções no README, mantenha LICENSE e avisos). Alteração local em apps/desktop/src/main/index.ts e adição de boltsActivity.ts. Nenhum binário Grok ou código Ant-Bots incluído.

## Revisão após reiniciar

Ao abrir a janela, o Bolts oferece uma revisão das conversas que estavam em execução, em espera ou com erro antes de o AppuBot redefinir seus estados. Use **Ctrl+Shift+J** para abrir a lista de novo.

- **Ver depois** fecha a lista e mantém os avisos.
- **Próxima** pula a conversa sem remover o aviso.
- **Marcar como revisada** remove apenas o aviso.

Confira o histórico antes de reenviar uma tarefa. O registro não confirma se uma ação externa terminou e não repete comandos nem retoma a execução automaticamente.

O arquivo local `%APPDATA%/Bolts/bolts-recovery.json` guarda ID da conversa, estado e horário de detecção. O título vem do histórico quando o painel abre. Falhas de gravação geram um aviso no log e podem impedir o registro de novas pendências.

Para instalar a atualização, feche o aplicativo e execute `iniciar.cmd` com os novos arquivos. A adaptação funciona na base fixada pelo script, inclusive com a primeira versão do monitor Bolts já aplicada.

### Testes locais com Node 24

```sh
node teste.mjs
node testar-recuperacao.mjs
```
