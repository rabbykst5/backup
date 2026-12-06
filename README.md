# Backup Tracker

The Google spreadsheet is the source of truth for daily backup check-ins. The
GitHub Pages HTML is the user interface, and Apps Script is the backend that
reads and writes the sheet. It tracks Source Code, Database, Telegram, and
GitHub separately; it does not download files, send Telegram messages, or
upload to GitHub itself.

## Install

1. Open the Google spreadsheet that should store the tracker.
2. Select **Extensions → Apps Script**.
3. Replace the script contents with `Code.gs`.
4. If this is a standalone Apps Script project, set `SPREADSHEET_ID` near the
   top of `Code.gs` to the spreadsheet ID. For a container-bound script, leave
   it blank.
5. Save, select `initializeBackupTracker` in the Apps Script editor, and run it
   once. Review and grant the requested Google Sheets permission.
6. Select **Deploy → New deployment → Web app**. Choose **Execute as: Me** and
   restrict access to yourself or the trusted Google accounts that should use
   the tracker. Deploy, authorize if prompted, and copy the web app URL.
7. Put that URL in `APPS_SCRIPT_WEB_APP_URL` in `index.html` and publish the
   file to GitHub Pages. Open the GitHub Pages site to use the tracker. Its
   requests go through the `?bridge=1` Apps Script endpoint to the spreadsheet.
   The plain `/exec` URL only links back to GitHub Pages.

The script creates a formatted `Daily Backup Tracker` tab and a hidden
`Website Registry` tab. Add your website names in the web app; daily check-ins
are saved to the spreadsheet immediately. Use **Backup Tracker → Initialize /
format tracker** in the spreadsheet to restore the layout without clearing
saved entries.

## Data flow

Adding or editing an entry in the GitHub Pages interface calls Apps Script,
which saves it in the Google Sheet. Reloading the interface reads the saved
entries back from that same sheet. Apps Script must include the `bridge=1`
handler, and its deployment URL in `index.html` must match the active deployment.
