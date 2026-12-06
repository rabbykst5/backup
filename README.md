# Backup Tracker

This Google Apps Script web app records daily backup check-ins in a Google
spreadsheet. It tracks Source Code, Database, Telegram, and GitHub separately;
it does not download files, send Telegram messages, or upload to GitHub itself.

## Install

1. Open the Google spreadsheet that should store the tracker.
2. Select **Extensions → Apps Script**.
3. Replace the script contents with `Code.gs`, then add an HTML file named
   `Index` and paste in `Index.html`.
4. If this is a standalone Apps Script project, set `SPREADSHEET_ID` near the
   top of `Code.gs` to the spreadsheet ID. For a container-bound script, leave
   it blank.
5. Save, select `initializeBackupTracker` in the Apps Script editor, and run it
   once. Review and grant the requested Google Sheets permission.
6. Select **Deploy → New deployment → Web app**. Choose **Execute as: Me** and
   restrict access to yourself or the trusted Google accounts that should use
   the tracker. Deploy, authorize if prompted, and open the web app URL.

The script creates a formatted `Daily Backup Tracker` tab and a hidden
`Website Registry` tab. Add your website names in the web app; daily check-ins
are saved to the spreadsheet immediately. Use **Backup Tracker → Initialize /
format tracker** in the spreadsheet to restore the layout without clearing
saved entries.
