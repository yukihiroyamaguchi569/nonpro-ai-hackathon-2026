// Placeholder until issue #5 replaces it with a realistic sample.

function getSampleCode() {
  return [
    'function remind() {',
    "  const sheet = SpreadsheetApp.openById('1AbCdEfGhIjKlMnOpQrStUvWxYz').getSheets()[0];",
    '  const rows = sheet.getDataRange().getValues();',
    '  rows.forEach(function (row) {',
    '    if (row[4] > 30) {',
    "      MailApp.sendEmail('tanaka@example.com', '未提出', row[0]);",
    '    }',
    '  });',
    '}'
  ].join('\n');
}
