@echo off
cd /d "%~dp0"
node teste.mjs || goto erro
if not exist base\.git (
 git clone --no-checkout https://github.com/sarthakguptadev/AppuBot.git base || goto erro
 git -C base checkout --detach dd3ca80f1130be5bfe69bddfcf9f5bb33a154b52 || goto erro
)
git -C base rev-parse HEAD | findstr /x dd3ca80f1130be5bfe69bddfcf9f5bb33a154b52 >nul || goto erro
node adaptar.mjs || goto erro
cd base
call pnpm install --frozen-lockfile || goto erro
call pnpm -C packages/mcp-bridge build || goto erro
call pnpm dev:desktop || goto erro
exit /b 0
:erro
echo Falha ao iniciar. Confira o erro acima e o README.
pause
exit /b 1
