function doGet() {
  return HtmlService.createTemplateFromFile('index').evaluate()
    .setTitle('ご近所分身会議')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// Reads the story from the sheets. Falls back to the built-in story so the demo never stops.
function getScenario() {
  try {
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    const rows = {};
    Object.keys(SHEETS).forEach(function (key) {
      rows[key] = readRows(spreadsheet, key);
    });
    return { scenario: rowsToScenario(rows), source: 'sheet' };
  } catch (error) {
    console.error(error);
    return { scenario: rowsToScenario(DEFAULT_ROWS), source: 'default' };
  }
}

// Creates the sheet with the built-in story when it does not exist yet.
function readRows(spreadsheet, key) {
  const definition = SHEETS[key];
  let sheet = spreadsheet.getSheetByName(definition.name);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(definition.name);
    const values = [definition.headers].concat(DEFAULT_ROWS[key]);
    sheet.getRange(1, 1, values.length, definition.headers.length).setValues(values);
    sheet.setFrozenRows(1);
  }
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  return sheet.getRange(2, 1, lastRow - 1, definition.headers.length).getValues();
}
