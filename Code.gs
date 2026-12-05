/** @OnlyCurrentDoc */

const BACKUP_SHEET_NAME = 'BackupLog';
const BACKUP_PROJECTS_SHEET_NAME = 'Projects';
const BACKUP_HEADERS = [
  'Date',
  'Website',
  'Source Code',
  'Database',
  'GitHub Push',
  'Notes',
  'Updated At',
];
const BACKUP_SITES = [
  'pos.rsbdsoft.com',
  'My-Kushtia-Apps',
  'Swastipur-Islamia-Dakhil-Madrasa',
  'My-Kushtia-Admin-Larave',
  'Electroxen.com',
  'mcnetworkbd.com',
  'TV-Remote',
  'pos.rragrosolutions.com',
];

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Daily Backup Tracker');
}

function setupBackupSheet() {
  const spreadsheet = getSpreadsheet_();
  let sheet = spreadsheet.getSheetByName(BACKUP_SHEET_NAME);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(BACKUP_SHEET_NAME);
  }

  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, BACKUP_HEADERS.length).setValues([BACKUP_HEADERS]);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, BACKUP_HEADERS.length)
      .setFontWeight('bold')
      .setBackground('#e8f0fe');
    sheet.setColumnWidths(1, BACKUP_HEADERS.length, 150);
    sheet.setColumnWidth(6, 280);
  }

  sheet.getRange('A:A').setNumberFormat('@');
  getProjectsSheet_();
  return 'BackupLog and Projects sheets are ready.';
}

function getWebAppData() {
  const sheet = getBackupSheet_();
  const timezone = sheet.getParent().getSpreadsheetTimeZone();
  const today = Utilities.formatDate(new Date(), timezone, 'yyyy-MM-dd');
  return {
    sites: getSites_(),
    today: today,
    month: today.slice(0, 7),
  };
}

function addWebsite(name) {
  if (typeof name !== 'string') {
    throw new Error('Enter a website or project name.');
  }
  const website = name.trim();
  if (!website || website.length > 100 || /[\u0000-\u001f\u007f]/.test(website)) {
    throw new Error('Name must be 1–100 characters and cannot contain control characters.');
  }
  if (/^[=+\-@]/.test(website)) {
    throw new Error('Name cannot start with a spreadsheet formula character.');
  }

  const sheet = getProjectsSheet_();
  const sites = getSites_();
  if (sites.some(function (site) { return site.toLowerCase() === website.toLowerCase(); })) {
    throw new Error('That website or project is already on the list.');
  }

  const targetRow = sheet.getLastRow() + 1;
  sheet.getRange(targetRow, 1).setNumberFormat('@');
  sheet.getRange(targetRow, 1).setValue(website);
  return { success: true, sites: getSites_() };
}

function deleteWebsite(name) {
  if (typeof name !== 'string') {
    throw new Error('Choose a website or project to delete.');
  }
  const website = name.trim();
  const sites = getSites_();
  if (sites.indexOf(website) === -1) {
    throw new Error('That website or project is not on the list.');
  }

  const backupSheet = getBackupSheet_();
  const entries = backupSheet.getDataRange().getValues();
  let deletedEntries = 0;
  for (let i = entries.length - 1; i >= 1; i--) {
    if (entries[i][1] === website) {
      backupSheet.deleteRow(i + 1);
      deletedEntries++;
    }
  }

  const projectsSheet = getProjectsSheet_();
  const projects = projectsSheet.getRange(2, 1, projectsSheet.getLastRow() - 1, 1).getValues();
  for (let i = projects.length - 1; i >= 0; i--) {
    if (String(projects[i][0] || '').trim() === website) {
      projectsSheet.deleteRow(i + 2);
      break;
    }
  }

  return {
    success: true,
    sites: getSites_(),
    deletedEntries: deletedEntries,
  };
}

function getBackupEntry(date, website) {
  validateDate_(date);
  validateWebsite_(website);

  const sheet = getBackupSheet_();
  const values = sheet.getDataRange().getValues();
  for (let i = 1; i < values.length; i++) {
    if (values[i][0] === date && values[i][1] === website) {
      return {
        sourceCode: values[i][2] === true,
        database: values[i][3] === true,
        githubPush: values[i][4] === true,
        notes: String(values[i][5] || ''),
      };
    }
  }
  return null;
}

function saveBackupEntry(entry) {
  if (!entry || typeof entry !== 'object') {
    throw new Error('Invalid backup entry.');
  }
  validateDate_(entry.date);
  validateWebsite_(entry.website);

  const notes = String(entry.notes || '');
  if (notes.length > 2000) {
    throw new Error('Notes must be 2000 characters or fewer.');
  }

  const sheet = getBackupSheet_();
  const values = sheet.getDataRange().getValues();
  let targetRow = 0;
  for (let i = 1; i < values.length; i++) {
    if (values[i][0] === entry.date && values[i][1] === entry.website) {
      targetRow = i + 1;
      break;
    }
  }

  if (!targetRow) {
    targetRow = sheet.getLastRow() + 1;
  }

  const updatedAt = new Date();
  sheet.getRange(targetRow, 1, 1, BACKUP_HEADERS.length).setValues([[
    entry.date,
    entry.website,
    entry.sourceCode === true,
    entry.database === true,
    entry.githubPush === true,
    notes,
    updatedAt,
  ]]);
  sheet.getRange(targetRow, 1).setNumberFormat('@');
  sheet.getRange(targetRow, 7).setNumberFormat('yyyy-mm-dd hh:mm:ss');
  return {
    success: true,
    updatedAt: Utilities.formatDate(
      updatedAt,
      sheet.getParent().getSpreadsheetTimeZone(),
      'yyyy-MM-dd HH:mm'
    ),
  };
}

function getMonthlyReport(month) {
  validateMonth_(month);

  const sheet = getBackupSheet_();
  const timezone = sheet.getParent().getSpreadsheetTimeZone();
  const values = sheet.getDataRange().getValues();
  const rows = [];
  let sourceCodeCount = 0;
  let databaseCount = 0;
  let githubPushCount = 0;
  let completeCount = 0;

  for (let i = 1; i < values.length; i++) {
    const date = String(values[i][0] || '');
    if (date.slice(0, 7) !== month) {
      continue;
    }

    const sourceCode = values[i][2] === true;
    const database = values[i][3] === true;
    const githubPush = values[i][4] === true;
    if (sourceCode) sourceCodeCount++;
    if (database) databaseCount++;
    if (githubPush) githubPushCount++;
    if (sourceCode && database && githubPush) completeCount++;

    rows.push({
      date: date,
      website: String(values[i][1] || ''),
      sourceCode: sourceCode,
      database: database,
      githubPush: githubPush,
      notes: String(values[i][5] || ''),
      updatedAt: values[i][6] instanceof Date
        ? Utilities.formatDate(values[i][6], timezone, 'yyyy-MM-dd HH:mm')
        : '',
    });
  }

  rows.sort(function (a, b) {
    return b.date.localeCompare(a.date) || a.website.localeCompare(b.website);
  });

  return {
    rows: rows,
    summary: {
      entries: rows.length,
      sourceCode: sourceCodeCount,
      database: databaseCount,
      githubPush: githubPushCount,
      complete: completeCount,
    },
  };
}

function getSpreadsheet_() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheet) {
    throw new Error('Open this Apps Script project from the backup Google Sheet.');
  }
  return spreadsheet;
}

function getBackupSheet_() {
  const spreadsheet = getSpreadsheet_();
  let sheet = spreadsheet.getSheetByName(BACKUP_SHEET_NAME);
  if (!sheet) {
    setupBackupSheet();
    sheet = spreadsheet.getSheetByName(BACKUP_SHEET_NAME);
  }
  return sheet;
}

function getProjectsSheet_() {
  const spreadsheet = getSpreadsheet_();
  let sheet = spreadsheet.getSheetByName(BACKUP_PROJECTS_SHEET_NAME);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(BACKUP_PROJECTS_SHEET_NAME);
  }

  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1).setNumberFormat('@');
    sheet.getRange(1, 1, 1, 1).setValues([['Website / Project']]);
    sheet.getRange(2, 1, BACKUP_SITES.length, 1)
      .setNumberFormat('@')
      .setValues(BACKUP_SITES.map(function (site) { return [site]; }));
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1).setFontWeight('bold').setBackground('#e8f0fe');
    sheet.setColumnWidth(1, 280);
  }
  return sheet;
}

function getSites_() {
  const sheet = getProjectsSheet_();
  const lastRow = sheet.getLastRow();
  const sites = lastRow < 2
    ? []
    : sheet.getRange(2, 1, lastRow - 1, 1).getValues()
      .map(function (row) { return String(row[0] || '').trim(); })
      .filter(function (site) { return site; });
  return sites;
}

function validateDate_(date) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error('Enter a valid date.');
  }
  const parts = date.split('-').map(Number);
  const parsed = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  if (
    parsed.getUTCFullYear() !== parts[0] ||
    parsed.getUTCMonth() !== parts[1] - 1 ||
    parsed.getUTCDate() !== parts[2]
  ) {
    throw new Error('Enter a valid date.');
  }
}

function validateMonth_(month) {
  if (typeof month !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    throw new Error('Choose a valid month.');
  }
}

function validateWebsite_(website) {
  if (getSites_().indexOf(website) === -1) {
    throw new Error('Choose a website from the list.');
  }
}
