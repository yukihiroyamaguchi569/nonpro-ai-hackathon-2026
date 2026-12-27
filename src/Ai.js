// Placeholder until issue #4 replaces these with Gemini API calls.
// Keep the function names and the shape of the return values.

function askSuccessor(code) {
  return {
    subject: '【2030年より】引き継いだスクリプトが止まりました',
    body: '前任のあなたへ。2030年の後任です。引き継いだスクリプトが今朝から動きません。3つだけ教えてください。',
    questions: [
      { question: 'このシート ID は、何のシートですか？', reason: 'ID だけでは、どのファイルか分かりません' },
      { question: '通知先のアドレスは、今も使われていますか？', reason: '個人あてになっています' },
      { question: 'この数字（30）は、何の日数ですか？', reason: '理由がどこにも書かれていません' }
    ]
  };
}

function writeHandover(code, answers) {
  const lines = answers.map(function (a) {
    return '■ ' + a.question + '\n' + a.answer;
  });
  return {
    handover: '引き継ぎ書（仮）\n\n' + lines.join('\n\n'),
    subject: '【2030年より】助かりました',
    body: 'おかげで動きました。2030年の後任より。'
  };
}
