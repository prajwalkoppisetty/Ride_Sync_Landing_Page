# Run RideSync locally

1. Double-click `run_local_server.bat` (or run it from PowerShell).
2. Open [http://127.0.0.1:8000](http://127.0.0.1:8000).
3. In **Share your own audio files**, choose audio files you can distribute and click **Add to ride library**.
4. Click **Download track** beside any item to save that individual file through the browser.

The API documentation is at [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs). The server binds to loopback only. Uploaded library files are staged under the operating system temporary directory, outside the source tree. The page does not turn Spotify links into audio files.

If the virtual environment is missing, install dependencies from PowerShell:

```powershell
cd .\SPOTIFY_PLAYLIST_DOWNLOADER_PYTHON
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```
