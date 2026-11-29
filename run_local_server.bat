@echo off
setlocal
cd /d "%~dp0SPOTIFY_PLAYLIST_DOWNLOADER_PYTHON"
if exist ".venv\Scripts\python.exe" (
    ".venv\Scripts\python.exe" api.py
) else (
    python api.py
)
