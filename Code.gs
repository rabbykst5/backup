var TRACKER_SHEET_NAME = 'Daily Backup Tracker';
var WEBSITES_SHEET_NAME = 'Website Registry';
var FIRST_DATA_ROW = 10;
var PREPARED_ROWS = 500;
var SPREADSHEET_ID = '';
var TRACKER_PARENT_ORIGIN = 'https://rabbykst5.github.io';
var TRACKER_HTML_URL = 'https://raw.githubusercontent.com/rabbykst5/backup/main/index.html';

function doGet(e) {
  if (e && e.parameter && e.parameter.bridge === '1') {
    return createBridgeOutput_();
  }
  var response = UrlFetchApp.fetch(TRACKER_HTML_URL, {
    muteHttpExceptions: true
  });
  var status = response.getResponseCode();
  if (status !== 200) {
    throw new Error('Backup Tracker HTML load failed (HTTP ' + status + ').');
  }
  return HtmlService.createHtmlOutput(response.getContentText())
    .setTitle('Backup Tracker');
}

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Backup Tracker')
    .addItem('Initialize / format tracker', 'initializeBackupTracker')
    .addToUi();
}

function initializeBackupTracker() {
  var spreadsheet = getSpreadsheet_();
  var tracker = spreadsheet.getSheetByName(TRACKER_SHEET_NAME) ||
    spreadsheet.insertSheet(TRACKER_SHEET_NAME);
  var websites = spreadsheet.getSheetByName(WEBSITES_SHEET_NAME) ||
    spreadsheet.insertSheet(WEBSITES_SHEET_NAME);

  setupTrackerSheet_(tracker);
  setupWebsitesSheet_(websites);
  return 'Backup Tracker is ready.';
}

function getWebAppData() {
  var spreadsheet = getSpreadsheet_();
  ensureInitialized_();
  return {
    spreadsheetTitle: spreadsheet.getName(),
    today: todayKey_(),
    month: todayKey_().slice(0, 7),
    sites: readWebsites_()
  };
}

function getMonthlyReport(month) {
  validateMonth_(month);
  var rows = readEntries_().filter(function (entry) {
    return entry.date.slice(0, 7) === month;
  });
  var complete = rows.filter(isComplete_).length;
  return {
    rows: rows,
    summary: {
      entries: rows.length,
      complete: complete,
      pending: rows.length - complete
    }
  };
}

function getBackupEntry(date, website) {
  validateDate_(date);
  validateWebsiteName_(website);
  var entry = readEntries_().filter(function (row) {
    return row.date === date && row.website === website;
  })[0];
  return entry || null;
}

function saveBackupEntry(entry) {
  validateEntry_(entry);
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var site = readWebsites_().filter(function (item) {
      return item.name === entry.website;
    })[0];
    if (!site) throw new Error('ওয়েবসাইট তালিকায় সাইটটি পাওয়া যায়নি।');

    var sheet = getSpreadsheet_().getSheetByName(TRACKER_SHEET_NAME);
    var rowNumber = findEntryRow_(sheet, entry.date, entry.website);
    if (!rowNumber) rowNumber = findEmptyEntryRow_(sheet);
    if (!rowNumber) {
      rowNumber = Math.max(sheet.getLastRow() + 1, FIRST_DATA_ROW);
      ensureTrackerRows_(sheet, rowNumber);
    }

    var row = [
      entry.website,
      site.domain,
      entry.date,
      !!entry.sourceCode,
      !!entry.database,
      !!entry.telegram,
      !!entry.githubPush
    ];
    sheet.getRange(rowNumber, 2, 1, 7).setValues([row]);
    sheet.getRange(rowNumber, 12, 1, 2).setValues([[
      entry.recipientRepo || site.recipientRepo || '',
      entry.notes || ''
    ]]);
    return {
      updatedAt: Utilities.formatDate(new Date(), getTimezone_(), 'yyyy-MM-dd HH:mm:ss')
    };
  } finally {
    lock.releaseLock();
  }
}

function addWebsite(name, domain, recipientRepo) {
  name = validateWebsiteName_(name);
  domain = cleanText_(domain, 200, 'Domain');
  recipientRepo = cleanText_(recipientRepo, 200, 'Recipient / Repo');

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sheet = getSpreadsheet_().getSheetByName(WEBSITES_SHEET_NAME);
    var existing = readWebsites_();
    if (existing.some(function (site) {
      return site.name.toLowerCase() === name.toLowerCase();
    })) {
      throw new Error('এই নামের ওয়েবসাইট আগে থেকেই যোগ করা আছে।');
    }
    sheet.appendRow([name, domain, recipientRepo]);
    return { sites: readWebsites_() };
  } finally {
    lock.releaseLock();
  }
}

function deleteWebsite(name) {
  validateWebsiteName_(name);
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var spreadsheet = getSpreadsheet_();
    var websiteSheet = spreadsheet.getSheetByName(WEBSITES_SHEET_NAME);
    var sites = readWebsites_();
    var site = sites.filter(function (item) { return item.name === name; })[0];
    if (!site) throw new Error('ওয়েবসাইটটি পাওয়া যায়নি।');

    for (var row = websiteSheet.getLastRow(); row >= 2; row--) {
      if (websiteSheet.getRange(row, 1).getDisplayValue() === name) {
        websiteSheet.deleteRow(row);
        break;
      }
    }

    var tracker = spreadsheet.getSheetByName(TRACKER_SHEET_NAME);
    var deletedEntries = 0;
    var lastRow = tracker.getLastRow();
    if (lastRow >= FIRST_DATA_ROW) {
      var values = tracker.getRange(
        FIRST_DATA_ROW, 2, lastRow - FIRST_DATA_ROW + 1, 12
      ).getValues();
      values.forEach(function (valuesRow, index) {
        if (valuesRow[0] === name) {
          var rowNumber = FIRST_DATA_ROW + index;
          tracker.getRange(rowNumber, 2, 1, 7).clearContent();
          tracker.getRange(rowNumber, 12, 1, 2).clearContent();
          deletedEntries++;
        }
      });
    }
    return { sites: readWebsites_(), deletedEntries: deletedEntries };
  } finally {
    lock.releaseLock();
  }
}

function setupTrackerSheet_(sheet) {
  sheet.setHiddenGridlines(true);
  sheet.setFrozenRows(9);
  sheet.setColumnWidth(1, 22);
  sheet.setColumnWidth(2, 180);
  sheet.setColumnWidth(3, 160);
  sheet.setColumnWidth(4, 105);
  sheet.setColumnWidths(5, 4, 105);
  sheet.setColumnWidth(9, 150);
  sheet.setColumnWidth(10, 110);
  sheet.setColumnWidth(11, 120);
  sheet.setColumnWidth(12, 190);
  sheet.setColumnWidth(13, 260);
  sheet.setColumnWidth(14, 22);
  sheet.setRowHeight(1, 22);
  sheet.setRowHeights(2, 2, 30);
  sheet.setRowHeights(5, 3, 27);
  sheet.setRowHeight(8, 12);
  sheet.setRowHeight(9, 34);

  sheet.getRange('B2:M2').merge();
  sheet.getRange('B2').setValue('DAILY WEBSITE BACKUP TRACKER');
  sheet.getRange('B3:M3').merge();
  sheet.getRange('B3').setValue('Track source code, database, Telegram delivery and GitHub backups');

  var cards = [
    { range: 'B5:D5', value: 'B6:D6', note: 'B7:D7', label: 'TOTAL WEBSITES', formula: "=COUNTA('Website Registry'!A2:A)", sub: 'Tracked websites' },
    { range: 'E5:G5', value: 'E6:G6', note: 'E7:G7', label: 'COMPLETED TODAY', formula: '=COUNTIFS($D$10:$D,TEXT(TODAY(),"yyyy-mm-dd"),$K$10:$K,"Complete")', sub: 'All four steps done' },
    { range: 'H5:J5', value: 'H6:J6', note: 'H7:J7', label: 'PENDING / IN PROGRESS', formula: '=MAX(0,COUNTA(\'Website Registry\'!A2:A)-COUNTIFS($D$10:$D,TEXT(TODAY(),"yyyy-mm-dd"),$K$10:$K,"Complete"))', sub: 'Websites not fully backed up today' },
    { range: 'K5:M5', value: 'K6:M6', note: 'K7:M7', label: 'TODAY COMPLETION', formula: '=IFERROR(COUNTIFS($D$10:$D,TEXT(TODAY(),"yyyy-mm-dd"),$K$10:$K,"Complete")/COUNTA(\'Website Registry\'!A2:A),0)', sub: 'Completed websites / total' }
  ];
  cards.forEach(function (card) {
    sheet.getRange(card.range).merge().setValue(card.label);
    sheet.getRange(card.value).merge().getCell(1, 1).setFormula(card.formula);
    sheet.getRange(card.note).merge().setValue(card.sub);
  });

  sheet.getRange('B2:M2')
    .setBackground('#0F4C81').setFontColor('#FFFFFF')
    .setFontFamily('Arial').setFontSize(18).setFontWeight('bold');
  sheet.getRange('B3:M3')
    .setBackground('#EAF2F8').setFontColor('#486581')
    .setFontFamily('Arial').setFontSize(10);
  sheet.getRange('B5:M7')
    .setBackground('#F3F7FA').setFontFamily('Arial')
    .setVerticalAlignment('middle');
  sheet.getRangeList(['B5:D5', 'E5:G5', 'H5:J5', 'K5:M5'])
    .setFontColor('#486581').setFontSize(9).setFontWeight('bold');
  sheet.getRangeList(['B6:D6', 'E6:G6', 'H6:J6', 'K6:M6'])
    .setFontColor('#0F4C81').setFontSize(20).setFontWeight('bold');
  sheet.getRange('K6:M6').setNumberFormat('0%');
  sheet.getRangeList(['B7:D7', 'E7:G7', 'H7:J7', 'K7:M7'])
    .setFontColor('#829AB1').setFontSize(9);

  var headers = [[
    'Website Name', 'Domain', 'Date', 'Source Code', 'Database',
    'Telegram', 'GitHub', 'Progress Bar', 'Completion %', 'Status',
    'Recipient / Repo', 'Notes'
  ]];
  sheet.getRange(9, 2, 1, 12).setValues(headers)
    .setBackground('#0F4C81').setFontColor('#FFFFFF')
    .setFontFamily('Arial').setFontWeight('bold')
    .setHorizontalAlignment('center').setVerticalAlignment('middle')
    .setWrap(true);
  ensureTrackerRows_(sheet, FIRST_DATA_ROW + PREPARED_ROWS - 1);
  sheet.getRange(FIRST_DATA_ROW, 2, PREPARED_ROWS, 12)
    .setFontFamily('Arial').setFontSize(10).setVerticalAlignment('middle');
  sheet.getBandings().forEach(function (banding) { banding.remove(); });
  sheet.getRange(FIRST_DATA_ROW, 2, PREPARED_ROWS, 12)
    .applyRowBanding(SpreadsheetApp.BandingTheme.BLUE, false, false);
  sheet.getRange(FIRST_DATA_ROW, 4, PREPARED_ROWS, 1).setNumberFormat('@');
  sheet.getRange(FIRST_DATA_ROW, 5, PREPARED_ROWS, 4)
    .setDataValidation(SpreadsheetApp.newDataValidation().requireCheckbox().build())
    .setHorizontalAlignment('center');
  sheet.getRange(FIRST_DATA_ROW, 10, PREPARED_ROWS, 1).setNumberFormat('0%');
  sheet.getRange(FIRST_DATA_ROW, 2, PREPARED_ROWS, 12).setWrap(true);
  sheet.getRange(FIRST_DATA_ROW, 2, PREPARED_ROWS, 12).setVerticalAlignment('middle');
  sheet.setRowHeights(FIRST_DATA_ROW, PREPARED_ROWS, 35);
  createFilterIfAbsent_(sheet.getRange(
    9, 2, Math.max(sheet.getMaxRows() - 8, 1), 12
  ));
  applyStatusRules_(sheet);
}

function setupWebsitesSheet_(sheet) {
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, 3).setValues([['Website Name', 'Domain', 'Recipient / Repo']]);
  }
  sheet.setFrozenRows(1);
  sheet.setColumnWidths(1, 3, 200);
  sheet.getRange('A1:C1').setBackground('#0F4C81')
    .setFontColor('#FFFFFF').setFontWeight('bold');
  if (!sheet.isSheetHidden()) sheet.hideSheet();
}

function ensureTrackerRows_(sheet, requiredRow) {
  var existingRows = sheet.getMaxRows();
  if (existingRows < requiredRow) {
    sheet.insertRowsAfter(existingRows, requiredRow - existingRows);
  }
  var count = requiredRow - FIRST_DATA_ROW + 1;
  if (count < 1) return;
  var formulas = [];
  for (var offset = 0; offset < count; offset++) {
    var row = FIRST_DATA_ROW + offset;
    formulas.push([
      '=IF(B' + row + '="","",SPARKLINE(COUNTIF(E' + row + ':H' + row + ',TRUE),{"charttype","bar";"max",4;"color1","#0F4C81"}))',
      '=IF(B' + row + '="","",COUNTIF(E' + row + ':H' + row + ',TRUE)/4)',
      '=IF(B' + row + '="","",IF(J' + row + '=1,"Complete",IF(J' + row + '=0,"Pending","In Progress")))'
    ]);
  }
  sheet.getRange(FIRST_DATA_ROW, 9, count, 3).setFormulas(formulas);
}

function applyStatusRules_(sheet) {
  var range = sheet.getRange(FIRST_DATA_ROW, 11, PREPARED_ROWS, 1);
  var rules = [
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Complete')
      .setBackground('#D1FAE5').setFontColor('#047857').setRanges([range]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('In Progress')
      .setBackground('#FEF3C7').setFontColor('#B45309').setRanges([range]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Pending')
      .setBackground('#FEE2E2').setFontColor('#B91C1C').setRanges([range]).build()
  ];
  sheet.setConditionalFormatRules(rules);
}

function readWebsites_() {
  var sheet = getSpreadsheet_().getSheetByName(WEBSITES_SHEET_NAME);
  if (!sheet || sheet.getLastRow() < 2) return [];
  return sheet.getRange(2, 1, sheet.getLastRow() - 1, 3).getDisplayValues()
    .filter(function (row) { return row[0]; })
    .map(function (row) {
      return { name: row[0], domain: row[1], recipientRepo: row[2] };
    });
}

function readEntries_() {
  var sheet = getSpreadsheet_().getSheetByName(TRACKER_SHEET_NAME);
  if (!sheet || sheet.getLastRow() < FIRST_DATA_ROW) return [];
  var values = sheet.getRange(
    FIRST_DATA_ROW, 2, sheet.getLastRow() - FIRST_DATA_ROW + 1, 12
  ).getValues();
  return values.filter(function (row) {
    return row[0] && row[2];
  }).map(function (row) {
    return {
      website: String(row[0]),
      domain: String(row[1] || ''),
      date: normalizeDate_(row[2]),
      sourceCode: row[3] === true,
      database: row[4] === true,
      telegram: row[5] === true,
      githubPush: row[6] === true,
      completion: [row[3], row[4], row[5], row[6]].filter(function (value) {
        return value === true;
      }).length / 4,
      status: statusFor_(row[3], row[4], row[5], row[6]),
      recipientRepo: String(row[10] || ''),
      notes: String(row[11] || ''),
      updatedAt: ''
    };
  });
}

function findEntryRow_(sheet, date, website) {
  var lastRow = Math.max(sheet.getLastRow(), FIRST_DATA_ROW);
  var values = sheet.getRange(FIRST_DATA_ROW, 2, lastRow - FIRST_DATA_ROW + 1, 3)
    .getDisplayValues();
  for (var i = 0; i < values.length; i++) {
    if (values[i][0] === website && values[i][2] === date) {
      return FIRST_DATA_ROW + i;
    }
  }
  return 0;
}

function findEmptyEntryRow_(sheet) {
  var values = sheet.getRange(FIRST_DATA_ROW, 2, PREPARED_ROWS, 3).getDisplayValues();
  for (var i = 0; i < values.length; i++) {
    if (!values[i][0] && !values[i][2]) return FIRST_DATA_ROW + i;
  }
  return 0;
}

function validateEntry_(entry) {
  if (!entry || typeof entry !== 'object') throw new Error('Backup entry is invalid.');
  validateDate_(entry.date);
  validateWebsiteName_(entry.website);
  ['sourceCode', 'database', 'telegram', 'githubPush'].forEach(function (field) {
    if (typeof entry[field] !== 'boolean') throw new Error(field + ' must be true or false.');
  });
  cleanText_(entry.recipientRepo, 200, 'Recipient / Repo');
  cleanText_(entry.notes, 2000, 'Notes');
}

function validateMonth_(month) {
  if (typeof month !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    throw new Error('Invalid month. Use YYYY-MM.');
  }
}

function validateDate_(date) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error('Invalid date. Use YYYY-MM-DD.');
  }
  var parts = date.split('-').map(Number);
  var parsed = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  if (parsed.getUTCFullYear() !== parts[0] ||
      parsed.getUTCMonth() !== parts[1] - 1 ||
      parsed.getUTCDate() !== parts[2]) {
    throw new Error('Invalid calendar date.');
  }
}

function validateWebsiteName_(name) {
  name = cleanText_(name, 100, 'Website name');
  if (!name) throw new Error('ওয়েবসাইটের নাম লিখুন।');
  return name;
}

function cleanText_(value, maxLength, label) {
  if (value == null) return '';
  if (typeof value !== 'string') throw new Error(label + ' must be text.');
  var text = value.trim();
  if (text.length > maxLength) throw new Error(label + ' is too long.');
  return text;
}

function statusFor_(sourceCode, database, telegram, githubPush) {
  var count = [sourceCode, database, telegram, githubPush].filter(function (value) {
    return value === true;
  }).length;
  if (count === 4) return 'Complete';
  return count === 0 ? 'Pending' : 'In Progress';
}

function isComplete_(entry) {
  return entry.sourceCode && entry.database && entry.telegram && entry.githubPush;
}

function normalizeDate_(value) {
  if (Object.prototype.toString.call(value) === '[object Date]' && !isNaN(value.getTime())) {
    return Utilities.formatDate(value, getTimezone_(), 'yyyy-MM-dd');
  }
  return String(value || '').slice(0, 10);
}

function todayKey_() {
  return Utilities.formatDate(new Date(), getTimezone_(), 'yyyy-MM-dd');
}

function getTimezone_() {
  return getSpreadsheet_().getSpreadsheetTimeZone() || Session.getScriptTimeZone();
}

function getSpreadsheet_() {
  if (SPREADSHEET_ID) return SpreadsheetApp.openById(SPREADSHEET_ID);
  var spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheet) {
    throw new Error('Set SPREADSHEET_ID in Code.gs, or bind this script to the target spreadsheet.');
  }
  return spreadsheet;
}

function ensureInitialized_() {
  var spreadsheet = getSpreadsheet_();
  if (!spreadsheet.getSheetByName(TRACKER_SHEET_NAME) ||
      !spreadsheet.getSheetByName(WEBSITES_SHEET_NAME)) {
    initializeBackupTracker();
  }
}

function createFilterIfAbsent_(range) {
  var sheet = range.getSheet();
  if (!sheet.getFilter()) range.createFilter();
}

function createBridgeOutput_() {
  var html = [
    '<!doctype html><html><head><base target="_top"><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<title>Backup Tracker bridge</title></head><body>',
    '<script>',
    'var PARENT_ORIGIN=' + JSON.stringify(TRACKER_PARENT_ORIGIN) + ';',
    'var METHODS={getWebAppData:1,getMonthlyReport:1,getBackupEntry:1,saveBackupEntry:1,addWebsite:1,deleteWebsite:1};',
    'function respond(id,success,value){window.top.postMessage({type:"backup-tracker:response",id:id,success:success,value:value},PARENT_ORIGIN);}',
    'window.addEventListener("message",function(event){',
    'if(event.source!==window.top||event.origin!==PARENT_ORIGIN)return;',
    'var request=event.data||{};',
    'if(request.type!=="backup-tracker:request"||typeof request.id!=="string")return;',
    'if(!METHODS[request.method]||!Array.isArray(request.args)){respond(request.id,false,"Invalid Apps Script request.");return;}',
    'try{var runner=google.script.run.withSuccessHandler(function(value){respond(request.id,true,value);}).withFailureHandler(function(error){respond(request.id,false,error&&error.message?error.message:"Apps Script request failed.");});',
    'runner[request.method].apply(runner,request.args);',
    '}catch(error){respond(request.id,false,error&&error.message?error.message:"Apps Script request failed.");}',
    '});',
    'window.top.postMessage({type:"backup-tracker:ready"},PARENT_ORIGIN);',
    '</script></body></html>'
  ].join('');
  return HtmlService.createHtmlOutput(html)
    .setTitle('Backup Tracker bridge')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
