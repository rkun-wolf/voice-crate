# VOICE CRATE 作業メモ
- 公開(push)する前に必ず `python3 tools/bump_version.py` を実行する。版番号が変わると、開いている人の画面に「最新版に更新中…」が出て自動で読み込み直される(update.js)。
- CSS/JS を変えたら index.html の `?v=` も上げる。アイコン画像(t/)を変えたら app.js の `.webp?v=` も上げる。
- news.js の NEWS 先頭に1件足すのは、歌い手を追加したとき(新しく入った歌い手のX ID)と、新しい仕様を追加したときだけ。見た目の調整・小さな修正などの細かい調整は載せない。足したら index.html の news.js?v= も上げる。
