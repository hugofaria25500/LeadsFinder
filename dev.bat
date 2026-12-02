@echo off
rem Starts everything for development: backend (port 47821) + frontend (port 47822), then opens the browser.
rem Close the two black windows to stop the servers.
cd /d "%~dp0"

rem Use the JDK from PATH; if there is none, fall back to the usual Temurin 25 folder.
where java >/dev/null 2>&1 || set "JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-25.0.5.10002-hotspot"
if defined JAVA_HOME set "PATH=%JAVA_HOME%\bin;%PATH%"

rem The backend and the frontend must share the same secret token.
set "LEADS_API_TOKEN=dev-token"
if not exist frontend\.env.local copy frontend\.env.example frontend\.env.local >nul
if not exist frontend\node_modules (
  echo Installing frontend packages, first run only...
  pushd frontend
  call npm install
  popd
)

start "LeadsFinder backend" cmd /k "cd /d %~dp0backend && call .\mvnw.cmd spring-boot:run"
start "LeadsFinder frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

echo Waiting for the servers to start...
timeout /t 20 /nobreak >nul
start "" http://localhost:47822
