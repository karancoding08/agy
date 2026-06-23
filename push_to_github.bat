@echo off
echo ==========================================
echo Push BigQuery Explorer to GitHub
echo ==========================================
echo.

:: Check if git command exists
where git >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Git is not installed or not in your system PATH.
    echo Please install Git from: https://git-scm.com/
    echo After installing, restart your terminal/PC and run this script again.
    echo.
    pause
    exit /b 1
)

echo Git detected! Starting upload...
echo.

:: Initialize Git repository if not already initialized
if not exist .git (
    echo Initializing Git repository...
    git init
    if errorlevel 1 goto error
)

:: Link the remote repository
git remote remove origin >nul 2>nul
echo Linking remote repository: https://github.com/karancoding08/agy.git
git remote add origin https://github.com/karancoding08/agy.git
if errorlevel 1 goto error

:: Stage files
echo Staging files...
git add .
if errorlevel 1 goto error

:: Commit
echo Committing files...
git commit -m "Initial commit of BigQuery Release Notes Explorer"
if errorlevel 1 (
    echo [NOTE] Nothing new to commit or commit failed.
)

:: Set branch and push
echo Setting main branch...
git branch -M main

echo Pushing to GitHub...
git push -u origin main
if errorlevel 1 (
    echo.
    echo [ERROR] Push failed. 
    echo Please make sure:
    echo 1. The GitHub repository exists at https://github.com/karancoding08/agy
    echo 2. You have write access to this repository.
    echo 3. You are authenticated (e.g. run "git config --global user.name" and sign in).
    echo.
    pause
    exit /b 1
)

echo.
echo ==========================================
echo Success! Your project is now on GitHub!
echo https://github.com/karancoding08/agy
echo ==========================================
echo.
pause
exit /b 0

:error
echo [ERROR] An error occurred during Git operations.
pause
exit /b 1
