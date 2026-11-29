@echo off

cd /d "%~dp0"

if not exist "server\.env" (
  echo Creating server\.env ...
  node -e "const fs=require('fs'); const secret=require('crypto').randomBytes(48).toString('hex'); const text=fs.readFileSync('server/.env.example','utf8').replace(/^JWT_SECRET=.*$/m,'JWT_SECRET='+secret); fs.writeFileSync('server/.env',text);"
)

if not exist "server\node_modules" (
  echo Installing server packages, please wait ...
  call npm install --prefix server
)

if not exist "client\node_modules" (
  echo Installing client packages, please wait ...
  call npm install --prefix client
)

start "Game Library - API" cmd /k "cd /d "%~dp0server" && npm run dev"
start "Game Library - Website" cmd /k "cd /d "%~dp0client" && npm run dev"

echo Waiting for the servers to start ...
timeout /t 6 /nobreak >nul
start "" http://localhost:5180

echo.
echo Game Library is running at http://localhost:5180
echo Demo login (after "npm run seed" in the server folder): demo@gamelibrary.dev / Demo1234
echo To stop the app, close the two black windows.
timeout /t 8 >nul
