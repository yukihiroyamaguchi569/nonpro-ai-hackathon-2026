# ご近所分身会議

**あなたが寝ている間に、街が助け合っていた。**

住民が眠っている間に、それぞれの AI の分身が相談し、朝に助け合いのプランを届けるアプリのモックです。

**[アプリを試す（v1.3、ログイン不要）](https://script.google.com/macros/s/AKfycbw-lfn_ia8OCjAPRD3BybwY5kWXEGOMJQWL-BgaqW8YeHG7901pFRAh3clw0DNaW0UP/exec)**

![深夜の街の上で、3 人の住民の分身が相談している画面](assets/readme/night.jpg)

ノンプロ研×AIハッカソン（2026-12-27、オンライン）の出展作品です。お題は「2030 年にあったらいいなを実現するアプリ」で、**オーディエンス賞 第 1 位**をいただきました。

当日の様子: [ノンプロ研×AIハッカソン（2026年12月27日）ポストまとめ](https://posfie.com/@ID_HelpDesk/p/RjLQfmk)

## どんなアプリか

「人に頼むのは、どうも悪くてねえ」

78 歳の田中さんには、牛乳 1 本が重い。近所の大学生、颯太さんは来週、英語の面接があります。ふたりが眠っている間に、分身どうしが相談できたらどうなるでしょうか。

翌朝、颯太さんが牛乳を届け、元英語教師の田中さんが英会話のレッスンをする、という提案が届きます。分身がするのは提案までです。参加するか見送るかは、本人が決めます。

### モックです

- 分身の会話とプランは、あらかじめ書いた台本を再生しています。AI は実際には動いていません
- 台本は、スプレッドシートの 1 本と、コードに入っている 6 本です
- 登場する住民は、すべて架空の人物です

## 使い方

1. **台本を選ぶ**: 画面の下の「台本」で選びます。最初はスプレッドシートの台本です。ほかに「2030年の買い物」「通院の日」「台風の前の日」「手続きの日」「おすそわけの晩ごはん」「桜まつりの準備」があります
2. **夕方**: 3 人の困りごとと、できることを見て、「街を眠らせる」を押します
3. **深夜**: 分身たちの相談が自動で進みます
4. **朝**: 届いたプランを見て、住民ごとに「参加する」か「見送る」を選びます
5. **お届け**: 渡す人と受け取る人の両方が参加した助け合いだけが成立し、街の中で順に届きます
6. **結果**: 全員が参加すると「3 人の明日が、こう変わります」と出て、それぞれの「もらう」ことや「わたす」ことが並びます

見送る人がいると、成立する件数が減り、結果に出る人数も減ることがあります。1 件も成立しなければ、お届けと結果には進みません。

| 夕方 | 朝 | 結果 |
|---|---|---|
| ![夕方の街と、3 人の困りごと・できること](assets/readme/evening.jpg) | ![朝に届いたプランと、参加する・見送るのボタン](assets/readme/morning.jpg) | ![助け合いが成立し、3 人の明日の変化が並んだ画面](assets/readme/result.jpg) |

深夜と朝の画像は、1 つ前の v1.2 の画面です。

## 技術

Google Apps Script の HtmlService で画面を出し、clasp でコードを管理しています。

| ファイル | 役割 |
|---|---|
| [src/Code.js](src/Code.js) | Web アプリの入口。選ばれた台本を画面に渡す。シートを読めないときは見本の台本に切り替える |
| [src/Scenario.js](src/Scenario.js) | シートの行を台本の形に整える。参加者から、成立する助け合いと明日の変化を求める |
| [src/Presets.js](src/Presets.js) | 画面で選べる 6 本の台本 |
| [src/index.html](src/index.html) | 画面の骨組みと、夕方から結果までの進行 |
| [src/town.html](src/town.html) | canvas に描く街。人の動き、明かり、届ける場面 |
| [src/style.html](src/style.html) | 手書き風の見た目（CSS） |
| [src/assets.html](src/assets.html) | 街、人、顔、分身の絵（コードに埋め込んだ画像） |
| [src/appsscript.json](src/appsscript.json) | Apps Script の設定 |

- 台本を整える処理や、成立する助け合いを求める処理など、画面から切り離した部分に自動テストが 20 件あります。`node --test test/` で実行できます
- シートの文字は、テキストとして画面に入れるか、canvas の `fillText` で描きます。HTML としては読み込みません

## 作った流れ

3 人と AI で作りました。

1. [Issue #7](https://github.com/yukihiroyamaguchi569/nonpro-ai-hackathon-2026/issues/7) でブレストし、テーマを決めました
2. [Issue #12](https://github.com/yukihiroyamaguchi569/nonpro-ai-hackathon-2026/issues/12) に UI 案の画像を集めました
3. 版ごとに別の URL にデプロイし、見比べながら 1 つにまとめました
4. AI に審査員役で v1.1 を採点させました。[採点結果](docs/judge/2026-12-27-codex-astra.md)は [PR #21](https://github.com/yukihiroyamaguchi569/nonpro-ai-hackathon-2026/pull/21) で追加し、指摘の一部を [PR #29](https://github.com/yukihiroyamaguchi569/nonpro-ai-hackathon-2026/pull/29) で v1.3 に反映しました
5. [Issue #22](https://github.com/yukihiroyamaguchi569/nonpro-ai-hackathon-2026/issues/22) で発表の分担を決めました。[発表資料（PDF）](assets/pitch_slides.pdf)も置いています

<details>
<summary>これまでの版</summary>

- [3D 版（旧）](https://script.google.com/macros/s/AKfycbx1c2TX6wVl1_MR98KfTvMeqq_0iV8Gm-2grl_VMxDVJYHNkgxLSkQoVNbQ2aS8UzbgNQ/exec)
- [ver1.0](https://script.google.com/macros/s/AKfycbwsplqa1HCk7S_563m7AnM8oysE0CGF9ZJVRGD5K5lvg_miNXgwGQGdg16rLmGquyexig/exec)
- [v1.1: 顔アイコン](https://script.google.com/macros/s/AKfycbwlcxoAZHL6117F10zBxNLGEQsR-QqYTSw6GkziqXQs3NGrcri_XLhN4u5CzGx8IiX9gQ/exec)
- [v1.2: 台本 6 本](https://script.google.com/macros/s/AKfycby6dSKJbmSyDZdUGneOJmMhDCDIX_B4OqjCcKcaNugstTukhQCKbu6S4E-MrO9sjt42/exec)
- [v1.3: 採点を受けた直し。出展と発表に使った版](https://script.google.com/macros/s/AKfycbw-lfn_ia8OCjAPRD3BybwY5kWXEGOMJQWL-BgaqW8YeHG7901pFRAh3clw0DNaW0UP/exec)

</details>

## チーム

- **kiri**: 課題とコンセプト、発表資料
- **watakkie**: 箱庭の試作、絵と画面
- **yamaguchi**: GitHub の準備、Claude Code での実装

## 開発メンバー向け

次の 2 つは非公開で、メンバーだけが開けます。

- [スプレッドシート](https://docs.google.com/spreadsheets/d/1NiiB9uHfwoUudlgcDhlN_sIVmwwAbGWQPXWfzPQ3ZAs/edit)
- [Apps Script](https://script.google.com/d/1od9it3Lu9AJK6Et9LUWv1iDW3oFudbMkAyHd-Nnf61EYat_KkNqHpgcj/edit)

決まり:

- API キーなどの秘密は、GAS のスクリプト プロパティに置く。コードに書かない
- 実在の人の個人情報は使わない。見本のデータで作る
