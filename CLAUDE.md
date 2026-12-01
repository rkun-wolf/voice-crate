# VOICE CRATE 作業メモ
- 公開(push)する前に必ず `python3 tools/bump_version.py` を実行する。版番号が変わると、開いている人の画面に「最新版に更新中…」が出て自動で読み込み直される(update.js)。
- CSS/JS を変えたら index.html の `?v=` も上げる。アイコン画像(t/)を変えたら app.js の `.webp?v=` も上げる。
- 更新するたびに news.js の NEWS 先頭に1件足す(新機能と、新しく入った歌い手のX ID)。足したら index.html の news.js?v= も上げる。
