const MAX_CODE_LENGTH = 20000;

function doGet() {
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('2030年の後任からのメール')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// Pure: trims the pasted text and rejects empty or oversized input.
function normalizeCode(code) {
  const text = String(code == null ? '' : code).trim();
  if (!text) throw new Error('コードか手順を貼ってください');
  if (text.length > MAX_CODE_LENGTH) throw new Error('長すぎます。2万字までにしてください');
  return text;
}

function loadSample() {
  return getSampleCode();
}

// Step 1: the successor in 2030 reads the code and mails their questions.
function startHandover(code) {
  const text = normalizeCode(code);
  const result = askSuccessor(text);
  sendSuccessorMail(result.subject, result.body);
  return result;
}

// Step 2: the answers become a handover document, and a thank-you mail arrives.
function finishHandover(code, answers) {
  const result = writeHandover(String(code || ''), answers || []);
  const url = createHandoverDoc('引き継ぎ書（2030年の後任より）', result.handover);
  sendSuccessorMail(result.subject, result.body);
  return { handover: result.handover, url: url, subject: result.subject, body: result.body };
}

if (typeof module !== 'undefined') module.exports = { normalizeCode, MAX_CODE_LENGTH };
