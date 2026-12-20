@echo off
cd /d "%~dp0"
start "SkillSwap API" cmd /k "cd server && npm start"
start "SkillSwap app" cmd /k "npm run dev -- --open"
