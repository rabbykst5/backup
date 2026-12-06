# Backup Tracker

This Google Apps Script web app records daily backup check-ins in a Google
spreadsheet. It tracks Source Code, Database, Telegram, and GitHub separately;
it does not download files, send Telegram messages, or upload to GitHub itself.

## Install

1. Open the Google spreadsheet that should store the tracker.
2. Select **Extensions → Apps Script**.
3. Replace the script contents with `Code.gs`, then add an HTML file named
   `Index` (capital I) and paste in the contents of `index.html`.
4. If this is a standalone Apps Script project, set `SPREADSHEET_ID` near the
   top of `Code.gs` to the spreadsheet ID. For a container-bound script, leave
   it blank.
5. Save, select `initializeBackupTracker` in the Apps Script editor, and run it
   once. Review and grant the requested Google Sheets permission.
6. Select **Deploy → New deployment → Web app**. Choose **Execute as: Me** and
   restrict access to yourself or the trusted Google accounts that should use
   the tracker. Deploy, authorize if prompted, and copy the web app URL.

The script creates a formatted `Daily Backup Tracker` tab and a hidden
`Website Registry` tab. Add your website names in the web app; daily check-ins
are saved to the spreadsheet immediately. Use **Backup Tracker → Initialize /
format tracker** in the spreadsheet to restore the layout without clearing
saved entries.

## Use the GitHub Pages site

Use `Index` (capital I) as the Apps Script HTML file name. Keep the GitHub Pages
entry page named lowercase `index.html`. Its Apps Script URL in the HTML must match
the current web app deployment. The Apps Script deployment must include the
`bridge=1` handler in `Code.gs`; after changing Apps Script code, deploy a new
version. The site then relays requests to Apps Script, which saves to the
spreadsheet configured above.

If the add-site button keeps loading, make sure both the GitHub Pages file and
the Apps Script deployment are updated, and that the deployment access setting
allows the signed-in user to use the web app.
