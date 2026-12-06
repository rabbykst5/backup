# Backup Tracker

This Google Apps Script web app records daily backup check-ins in a Google
spreadsheet. It tracks Source Code, Database, Telegram, and GitHub separately;
it does not download files, send Telegram messages, or upload to GitHub itself.

## Install

1. Open the Google spreadsheet that should store the tracker.
2. Select **Extensions → Apps Script**.
3. Replace the script contents with `Code.gs`.
4. In Apps Script, click **+ → HTML**, name the file exactly `index` (lowercase,
   without `.html`), and paste the contents of this repository's `index.html`.
   The Apps Script HTML filename must match `index` exactly.
5. If this is a standalone Apps Script project, set `SPREADSHEET_ID` near the
   top of `Code.gs` to the spreadsheet ID. For a container-bound script, leave
   it blank.
6. Save, select `initializeBackupTracker` in the Apps Script editor, and run it
   once. Review and grant the requested Google Sheets permission.
7. Select **Deploy → New deployment → Web app**. Choose **Execute as: Me** and
   restrict access to yourself or the trusted Google accounts that should use
   the tracker. Deploy, authorize if prompted, and copy the web app URL.
8. Open the deployed URL ending in `/exec`. It serves the dashboard directly
   from Apps Script, where `google.script.run` connects to the spreadsheet
   without the cross-origin bridge.

The script creates a formatted `Daily Backup Tracker` tab and a hidden
`Website Registry` tab. Add your website names in the web app; daily check-ins
are saved to the spreadsheet immediately. Use **Backup Tracker → Initialize /
format tracker** in the spreadsheet to restore the layout without clearing
saved entries.

## Optional: use the GitHub Pages site

Keep the GitHub Pages entry page named lowercase `index.html`. Set
`APPS_SCRIPT_WEB_APP_URL` in it to the current web app URL. The deployment must
include the `bridge=1` handler in `Code.gs`; after changing Apps Script code,
deploy a new version. The GitHub Pages site uses the cross-origin bridge;
opening the deployed Apps Script `/exec` dashboard uses `google.script.run`
directly and avoids that bridge.
