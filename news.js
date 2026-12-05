/* アップデート情報: 更新のたびに NEWS の先頭に1件足す(id は重ならない文字列) */
const NEWS=[
  {id:'2026-12-05a',date:'2026.12.05',at:'2026-12-05T12:00',title:'歌い手様を11名追加',
   feats:[],
   adds:["x_exe_10", "Yukinodayo____", "mugei_v", "Figaro_qpt", "aiao_es", "FlagBreaker", "sleepingseep328", "Lepu_chi", "vector_KOTA", "Ly1z_chan", "amaneshion_uta"]},
  {id:'2026-12-04a',date:'2026.12.04',at:'2026-12-04T09:11',title:'歌い手様を12名追加',
   feats:[],
   adds:["aki_spn46", "livjnq", "miomiopyo", "NeON_lll", "rinnosukeapple", "o_pen_style", "Goma_song319", "gurai220", "Kitami_Coolguy", "shirakawa0127", "mecha_rori", "coro_nn_nu"]},
  {id:'2026-12-03k',date:'2026.12.03',title:'推しの棚が3つに',
   feats:[['推しの棚を3つに','棚は3つ(各12枚)になりました。推しの棚の画面で横にスワイプするか、上の「棚1・棚2・棚3」で切り替えられます。図鑑のカード詳細では、飾る棚を選べます'],['図鑑のページ移動','ページ送りに「最初へ」「最後へ」と、ページ番号を選んで飛べる操作を追加しました']],
   adds:[]},
  {id:'2026-12-03j',date:'2026.12.03',at:'2026-12-03T20:32',title:'歌い手様を2名追加',
   feats:[],
   adds:["yamaumi0713", "kuo21m73"]},
  {id:'2026-12-03i',date:'2026.12.03',title:'推しの棚に同じ推しを何枚でも',
   feats:[['同じ推しを重ねて飾れるように','持っている枚数まで同じ推しを何枚でも飾れます。推しで棚を埋め尽くすこともできます。外すときは図鑑のカード詳細の「1枚外す」から']],
   adds:[]},
  {id:'2026-12-03g',date:'2026.12.03',at:'2026-12-03T17:00',title:'歌い手様を206名追加',
   feats:[],
   adds:["GOD_PATH_MASTER", "humming27311977", "aise_xx_n", "ornkms", "cyoregiii", "keke__kn", "Maysu1_410", "exe_jpn", "9genri", "nqboq", "siraki_4", "Neores24", "_4467m", "Wool_uta", "Ro_Z0004", "minyuuuma", "3ii___3", "oolong_8888", "Konatsu5_", "miyabi_hoshiba", "Sera_nanairo", "snapclown", "BaraRedwall", "kyopi_cos", "LuA_09_", "satsukingsman", "mnt0_uta", "HareeeeeeeN", "szmy_k", "kassouroad", "BiMosa_", "ari_se_", "iamsgra", "hishixtu", "ASKDOFFICIAL", "6238sk_ktn", "yukimira_uta", "fuji_star", "koto_star_", "mys_vocal", "Asahino_Aqua_V", "Larrie_rurero", "yohei_ikemoto", "sanpuru_0363", "rocket560kai", "sunny_reality_", "asaki_sakuteru", "pompom_chasosan", "unmei_zo", "Fes_of_Matsuri", "rinsu_in_shanpu", "NoR3_Music", "TatumiShiba", "Sketch_singing", "hirovana_xxxx", "utsuro_0226", "moreutit27sc", "utau_k4i", "rasu_0216", "nkmr_zutu", "yufael_yuel", "22apple38", "iro_2_twi", "amane_amatann", "igaguri_IGA1515", "k_kage13", "Pimlico_Vtuber", "toka202108", "sa_neruka", "ApOiSLaII9ZG3sp", "R_nkn18", "adonos_music", "bright_music02", "RosAn_05", "Tetolog30", "yo_u_mitsuki", "hinageshi_0314", "Shiramine_Rikka", "shuri_shuri__", "puyumaru03", "am0_0q", "mishiro_VTuber", "kumati_u", "___FOIFOI___", "dankanicosing", "2niiiiisan3", "ronapechi", "Mt_ryooo", "Shuna_tks", "Rosalind_10_31", "meirosui123", "SuiMeiro456", "riokikiki", "WwHo0o", "Aoto_21g", "yuno_singer", "maromicochan_", "srtk_mgmg", "yosiki_ng", "_byakuya_sing_", "WatagumoAme_V", "hiiro_sai", "glace_iced", "hatori830", "keio_sui", "kyn_haru_sing", "sea_sea423", "So_na_genkida", "nooooooooooteu", "NONONONmusic", "syuuu_cuc123", "rara_Rano", "voiceco_ahirun", "SIGUMA_unknown", "Mikado_622", "sh1anos", "ma9o9ng", "Iam__T_T", "210_chu", "yus__q", "KachikomiJapan", "micro3966", "dylan_kpkp", "_lull4b9", "onikisemaidtm", "aksm_utau1925", "momolropeach", "yosopu_nico", "4kashika4", "asahinaa_sing", "manekibozu", "renrenlovebird", "Fable_momo", "xei_0_k5", "sawamura_kirari", "Sirotuki_nown", "kttknn1213", "Maharu_Hane", "Mugipa_XXX", "lehm_sing_lab", "kozumic55", "AyaAya_tomato", "atene__atene", "Gauta_uta_", "waka_singing", "tj9_xm", "komonon0820", "sawabeyou828", "sax9ya", "NitosannVocal", "kazmusic0608", "mone_omisoshiru", "miaharei", "odanngosuki", "vis0728", "aiuchimiho_new", "kira_nxo", "WatagumoFelt", "toa_kanono", "_amdr_", "nameiskawausoko", "tooka0810", "_Mackyyade", "fuyun0oo", "_mqtii", "serect25", "urumeno_iwashi", "hachimichi821", "467usagi", "kurutogadesuyo", "mumu524song", "0mame0141", "Ayamo_nono", "0_ray99", "negitansio_910", "vallyutaite", "3clover_shu", "kanade_tamae", "kimisan_0_", "yuseiyagi_YY", "orega_miyakan", "c__osmos", "midorihasami", "Shuuuu_ch", "o_bathycaphe_o", "R_____in__", "nokiro_wa", "shakechaa", "Matsuri___apple", "YusenHoso", "namino_nico", "mesubutakakka", "moyorimoyomoyo", "AzukiShu_", "IDmadeMiruna", "comugiko_desu", "junp_gosgn", "Yugawa_290141", "_Meria_Rose_", "jinsei_krmmt", "satsukihina", "naaki_Ch", "tokinsenka", "yumomotaroa", "sayausa222", "hotaru_illust12"]},
  {id:'2026-12-03f',date:'2026.12.03',title:'歌い手様を追加＋EL6専用演出',
   feats:[
    ['EL6専用のコンプ演出',''],
    ['EL6の6人の情報を更新','フォロワー数・プロフィール・アイコンを最新にしました']
   ],
   adds:['skip_A_official','metyaojisan']},
  {id:'2026-12-03e',date:'2026.12.03',title:'ポイントの使い道を追加',
   feats:[
    ['指名パックが1日何回でも','1回目は10,000pt。2回目から値上がりし、日付が変わると戻ります'],
    ['カード加工','図鑑でカードを開くと、カード1枚ごとに全10段階の加工を重ねられます'],
    ['推し応援','推しにポイントを贈って、あなたとの応援の記録と称号を育てます。※推し応援は、このサイトの中だけで楽しむ応援です。歌い手様ご本人とは一切関係なく、ポイントや応援の記録がご本人に届くことはありません。']
   ],
   adds:[]},
  {id:'2026-12-03d',date:'2026.12.03',title:'追加リクエストの仕様変更',
   feats:[
    ['リクエストが10件以上で追加','たくさんの方に遊んでいただき、収録する歌い手様も増えてきたため、リクエストが10件以上集まった歌い手様を追加する形に変更しました'],
    ['同じ歌い手様へのリクエストは1日1回','1日1回ずつ送れるので、お一人でも最短10日で10件までリクエストできます'],
    ['ご本人からの自薦はDMで','歌い手様ご本人からの自薦は、引き続き作者のX（@rkun_wolf）へのDMで受け付けています'],
    ['リクエストがなくても追加する場合があります','リクエストがなくても、掲載条件を満たしている歌い手様は、順次追加する場合があります。あらかじめご了承ください'],
    ['自薦でも追加を見送る場合があります','ご本人からの自薦でも、追加の条件を満たしていない場合は、追加を見送ることがあります']
   ],
   adds:[]},
  {id:'2026-12-03c',date:'2026.12.03',title:'注意書きを追加',
   feats:[['収益が発生する場での使用について','本サイトは非営利のファン企画です。収益化された配信・動画など、収益が発生する場での使用は禁止しています']],
   adds:[]},
  {id:'2026-12-03b',date:'2026.12.03',title:'収録内容の見直し',
   feats:[['収録条件の見直し','収録の条件（歌ってみた・カバー動画を投稿していて、今も活動している方）を改めて確認し、一部の方の収録を終了しました']],
   adds:[]},
  {id:'2026-12-03a',date:'2026.12.03',title:'成人男性三人組参戦＋リクエスト分を追加',
   feats:[
    ['ユニット「成人男性三人組」を収録','ウォルピスカーター・りする・えるの・ニャンヤオチューの4人。4人そろえるとユニットコンプリートになります'],
    ['成人男性三人組専用のコンプ演出',''],
    ['リクエストの推しを追加','指定のあった歌い手様を収録しました']
   ],
   adds:["rai_173", "siuptd", "minagihaku", "Hibachi_Mana", "KNTFR2434", "Rusui__", "u_m_uz", "amaama000utau", "naruto122419", "ReRequn", "chibi_alun1216", "kamijo_mei", "saizitu333", "_Tomas77", "_u_u__xx", "i4_xi", "Kaki_Sueyoshi", "Shikinagi_2434", "suzu_ux_yu_", "AKiGoe69", "dakkn_25", "kuromu_yano", "kurousagi_man", "limodom", "Ness_Sakaki", "nyamura_", "OddNoche", "rereazrs", "SenaKiryuin", "Soncho_Tofu", "Toka_onbu", "ttbrbynmain", "UxxU0Ov1", "zildamon", "020405goe", "4nonome_31", "Coha_uta", "dec18el", "E74S3", "HaRuKa2525_", "horohoro1112", "ikkun_nico", "info_TSUBOchan", "izdollz", "Kaisei_2434", "kanla29", "Liu_oysm", "lixu6890", "me_i_raisui", "miya_yani38", "myx_n7", "nachi_637", "Natsukage_Asahi", "raynyqrx", "Re0ru_0", "Re_s2525", "Rei18119878", "Rei_otgzZ", "sakayori_soma", "Saotome_Berry", "seasons_haku", "SeijinDansei3", "Shi4_uta__", "shigaki_ryu", "sing_unitya", "ThiL__", "tikandame", "x0o0x_", "310_3to", "4ixea", "8gatu_haduki", "_lchl_", "_lolloll_", "_usotsuki_gozi", "AiruV3", "akagi_wen", "akakochan0220", "akane_ta25", "AlT03_a", "aoki_nun0906", "Ayanamixing", "C_qn4l0", "ChihiroKasmi", "ChuusitE4", "daoo_music", "Defo__official", "Euclid25_", "hanayoi_xx", "haneka_uta", "haru04_26", "Hatake_gr0w", "HIDAMU0323", "hitodejk222", "i_love_bath", "iRe_ing", "is_PENNE", "juuuuukun0201", "Kagetsu_2434", "kanna0kyun", "kasuka0_1", "koshiro_usagi", "kou_crimson00", "kum4de", "lxvqx_", "mate_utaite", "mi5ShiiiBa", "MohitotuT", "natsumealpha", "Noct_nocturne", "nuAChee", "nuko_nuko1755", "odennodaikon23", "pandoranow00", "RockRezad", "Saiki_Supadari", "sakuramiko35", "seasons_haruru", "seasons_lin", "seasons_nagi", "Shiden_Raito", "shirakamifubuki", "sio_taste", "soranoumi_uta", "sumeragi_0o", "takumamusic211", "Tanakataro_0423", "tmgim_", "tourou_uta", "tskugokessi", "usamirito_power", "utaite_0204", "waka_nana0413", "X4D0ll", "x_Gouu", "yomado_uta", "yomi__030", "YouNeko2525", "yuhi2525day", "Yuuhi_Riri", "yuusya_uta"]},
  {id:'2026-12-02i',date:'2026.12.02',title:'リクエストの推しを追加',
   feats:[['リクエストの推しを追加','指定のあった歌い手様を収録しました']],
   adds:["nkmr_n_music", "AiSA_vomit", "utau_uta_", "meg4201ikarimam", "shino__vocal", "reqrity", "Tsukimikun_", "yuuuuuki3939", "reee_U_3", "CRea1227", "dauk_CA", "obake_doron", "takanan_uta"]},
  {id:'2026-12-02h',date:'2026.12.02',title:'リクエストの推しを追加',
   feats:[['リクエストの推しを追加','指定のあった歌い手様を収録しました']],
   adds:["purplecloud_hzy","yasuharu_napun","qon_1525"]},
  {id:'2026-12-02g',date:'2026.12.02',title:'ユニット「うたがく‼︎」参戦',
   feats:[
    ['ユニット「うたがく‼︎」を収録','umare・才斗・沖田。・桜兎やゑ・Magnoliaの5人。5人そろえるとユニットコンプリートになります'],
    ['うたがく‼︎専用のコンプ演出','']
   ],
   adds:[]},
  {id:'2026-12-02f',date:'2026.12.02',title:'リクエストの推しを追加',
   feats:[['リクエストの推しを追加','リクエストのあった歌い手様を収録しました']],
   adds:["mokakunxx","mei_harukawa","redbass_movie"]},
  {id:'2026-12-02e',date:'2026.12.02',title:'絆が最高100枚・全16段階に',
   feats:[
    ['絆の上限を100枚に','「神推し」(40枚)の上に、魂の共鳴(50)・運命の推し(60)・永遠の推し(70)・推しの守り星(80)・一心同体(90)・唯一無二(100)を追加。全16段階になりました'],
    ['段階ごとのごほうびと飾り','到達するとポイント(最高の「唯一無二」は10,000pt)。カードには共鳴の波紋・赤い糸・∞・回る守り星・ふたつのハート・虹の「ONE & ONLY」が段階ごとに足されていきます']
   ],
   adds:[]},
  {id:'2026-12-02d',date:'2026.12.02',title:'オタクレベルの上限がLv.1000に',
   feats:[
    ['オタクレベルの上限を引き上げ','最高Lv.99から、最高Lv.1000になりました。Lv.100から先は1レベル300EXPで上がります'],
    ['称号を20個追加','Lv.100「推しと生きる者」から、Lv.1000「歌い手オタクの創世神」まで。新しい称号ごとにポイントと10連チケットがもらえます']
   ],
   adds:[]},
  {id:'2026-12-02c',date:'2026.12.02',title:'はるもにあ参戦＋リクエスト分を追加',
   feats:[
    ['グループ「はるもにあ」を収録','ルウ・ゆに・いと・アオトの4人。4人そろえるとグループコンプリートになります'],
    ['はるもにあ専用のコンプ演出','1人ずつ登場するたびに声がひとつ重なり、最後に4色の声の波がひとつの和音に溶け合います'],
    ['リクエストの推しを追加','リクエストと指定のあった歌い手様を収録しました']
   ],
   adds:["tetoramari", "W5Akm", "__black_39", "Amayo_no_hosi", "Leu_desu", "_michqn", "Lilou_ooo", "saku0706", "4rumaziki", "telo_utautau", "Rou_2434", "toketu_timidoro", "yukoma531", "Yoshizawaniki", "ryopei0_0823", "sayusugawara", "M0zu__", "fuchimame", "hauta1001", "tawasisyamo", "TorayaKyaro", "zettaro_uta", "nns_Xx04", "yuchikamisan", "RUKA_Vocalist", "yagi_dope", "hyda_mio", "_law024", "chels3288", "mikangari4", "a_nemutai_zzz", "ru0811ru", "singularity_10_", "hirarin_rin__", "minus_ageha", "tsumugi_nashiki", "_ka__T_T__ne_", "Zakuro_Shiro", "3tomo_71", "sino_9n", "uni_uni_neko", "ito110_e1", "aoto_dazo"]},
  {id:'2026-12-02b',date:'2026.12.02',title:'収録内容の調整',
   feats:[
    ['収録内容を調整','ご本人からのご連絡により、一部の掲載を取り下げました']
   ],
   adds:[]},
  {id:'2026-12-02',date:'2026.12.02',title:'リクエスト分を追加',
   feats:[
    ['リクエストの推しを追加','追加の条件を満たした歌い手様を収録しました']
   ],
   adds:["nemurin", "natsu_613_", "kamiru82219", "i_eza_papi", "MalimCendari", "zooO__Oooz", "apopo_mk", "SolanFernwick", "NA2SHIsan", "hokage_tomoe", "aisuuu_nc", "hirutaroo", "Show_SylveSTAR", "Slipchang", "1_0_rr", "_amulas_", "laoshi267164", "selene_mikaduki", "pplwht", "seed_uta", "Hoshinouta_Kaz", "nidaimeaka", "kintokiWT", "s_orami", "Kaida_Haru", "_minato_dayo", "tomirimi_0728", "karatea0323", "Lauren_iroas", "powman_0", "_lif_Katoo27", "na9_microphones", "yuritsunchaka", "xx_xera", "1O46V", "purin_4968", "sena_daaayo", "hyle_light", "zkr_qn", "Irocqt", "nitrorizi", "B_touKn", "ikuze_1111", "Sugoi_Abeshi", "Tsuzuri_uta", "haruka_tie_b", "owakenken", "sh1no_zaki", "rei_Toya_rei", "7ru_38", "RaaTo_utaimasu", "camel_6mm", "rui_no_manma", "ritopi_chan2", "jun_uta0826", "__sizuku0801", "namae_nashidesu", "raito_rqite", "Ao_sakura3", "Kanra_nico", "reia_whiteking", "RyzarBlazenfang", "GaleGalleon", "foo_utau", "shigure_nao1217", "Kanon_Hanayura", "LucienLunaris", "china_kun0626", "rvorily", "ne_mu12", "AltusZendoji", "132_bq", "pondesu4649", "KOUREN1022", "rknyon", "Riri_utaa", "m_r_uta", "rei_uuo", "zero2_trpg", "jiyou_tms", "domotomi_1211", "dosiyoukorekara", "ui_shig", "auta_nico", "_sirofuyu", "sakusyaH_eichan", "36_utasushi", "octavio_holo", "dbll_rim", "fllilo7", "u3nc_", "rapits_come", "913kawaw", "fuyuki_nagi", "ohiya_2525", "S_Kuroto", "nozomukun_1216", "urvxu", "Promice__1118", "haruka__uta", "reon_oO", "ryuji_kohinata", "xxxx_2xxx", "yuzurururu34", "xiao__0x", "amuuta_", "Mearly_", "ZanNetherbrand", "Agawa_xxx"]},
  {id:'2026-12-01b',date:'2026.12.01',title:'リクエスト分を追加',
   feats:[
    ['リクエストの推しを追加','追加リクエストで届いた推しのうち、歌ってみた・カバー動画を投稿していて、今も活動している人を収録しました'],
    ['アップデート情報の改良','まだ出会っていない人のアイコンは「?」で隠すようにしました'],
    ['追加の条件を掲載','「ご利用の前に」の「歌い手」の範囲に、追加の条件をまとめました']
   ],
   adds:["hachimaru_bee", "amtk_tns", "SiMcas1127", "laiN_zr9", "hoccasansei", "senponpoko", "boruboxutau_sub", "nekono_utage", "araseitou2525", "Hiura_Kuro", "qyth_mogumogu", "Rinkassu", "lied_lied2525", "iori_shinomiya", "_mugichaoisii", "utautaumira", "x_xnu4_", "yukuefumei404", "shiki_49", "Ka_na_u_dayo", "azxslv", "iani7i", "rukawagod"]},
  {id:'2026-12-01',date:'2026.12.01',title:'大型アップデート',
   feats:[
    ['推しの追加リクエスト','ガチャ画面の下から、まだいない推しをX IDで送れるようになりました'],
    ['絆が全10段階に','「常連」の上に「神推し」まで。段階が上がるたびにptがもらえます'],
    ['推しの指名パック','出会った推しを1枚確定で引けるパック。10,000pt・1日1回'],
    ['グループ専用のコンプリート演出','19グループとAfter the Rainにそれぞれの演出。図鑑のグループ別から何度でも見返せます'],
    ['スマホが軽く','発熱・カクつきを抑えました'],
    ['共有画像の修正','推しカードを共有したときにアイコンが出ないことがあったのを直しました'],
    ['自動で最新版に','更新があると「最新版に更新中…」が出て自動で読み込み直します'],
    ['アップデート情報','このボタンから、追加された機能と新しく入った歌い手を見られます']
   ],
   adds:['_Nemo_Revival_','hirg_sayu66','III_I_7','ranranranmakun','xx_trst_xxx','pLume_xxx_','_koebicha_n','out_inside_','Rune101003','Bismath_sinG','TERA_xxx_666','Lazuli_i_i_i','T4ile_uta','sainana16','bamu_facteur','Shu_Dollaz','Uiaxz','amenuma_uta','kerantimu_syoto','hideya_hamakawa','bonubonu1024','Amagqmi_Nia','tsukinone_ureu','Koyomi__777','1NoRi_no1','lira_liar538','M1uRu_','u_4O4_','naki_musan','Amn_Ry_','Sakuya_UTAU','unefle_yua','11sn_4','fukudaga','myth_hydrangea','_Gom_','rull0ll','BEMA_virtual','Lah__2525','SNSK_rt','_7maru7_']}
];
(()=>{
  const SEEN='vc-news-seen',$=s=>document.querySelector(s);
  const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}},lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
  const latest=NEWS[0];if(!latest)return;
  const btn=$('#news-open'),dlg=$('#news'),body=$('#news-body');if(!btn||!dlg||!body)return;
  const isNew=()=>lsGet(SEEN)!==latest.id;
  const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const find=h=>{try{const l=h.toLowerCase();return artists().find(a=>key(a)===l)}catch(_){return null}};
  function paintBtn(){
    const n=latest.adds.length,f=latest.feats.length;
    btn.querySelector('.news-sub').textContent=`${latest.date} ・ 新機能${f} ・ 追加${n}名`;
    btn.classList.toggle('is-new',isNew());
  }
  function entry(n,open){
    const people=n.adds.map(find).filter(Boolean);
    const own=people.filter(a=>{try{return owns(key(a))}catch(_){return 0}}).length;
    let m;const chips=people.map(a=>{const t=tier(a.followers),k=key(a),o=owns(k);
      return `<button class="nw-p${o?' own':''}" data-k="${e(k)}" style="--t:${t.color}"><span class="nw-av">${o?avatarHtml(a):'<i class="nw-q" aria-label="まだ出会っていない歌い手">?</i>'}</span><b class="rk">${e(t.id)}</b><span class="nw-n">${e(((m=a.name.replace(/[@＠].*$/,'').trim()).length>=2?m:a.name))}</span>${o?'<i class="nw-ok">出会った</i>':''}</button>`}).join('');
    return `<details class="nw-e"${open?' open':''}><summary><span class="nw-d">${e(n.date)}</span><b>${e(n.title)}</b><span class="nw-s">新機能${n.feats.length} ・ 追加${people.length}名</span></summary>
      ${n.feats.length?`<h3 class="nw-h">新しい機能</h3><ol class="nw-f">${n.feats.map(([t,d])=>`<li><b>${e(t)}</b>${d?`<span>${e(d)}</span>`:''}</li>`).join('')}</ol>`:''}
      ${people.length?`<h3 class="nw-h">新しく入った歌い手 <small>${people.length}名(うち出会った ${own}名)</small></h3><div class="nw-g">${chips}</div><p class="nw-note">タップでカードを確認できます</p>`:''}
    </details>`;
  }
  function open(){
    body.innerHTML=NEWS.map((n,i)=>entry(n,i===0)).join('');
    try{hiUp(body)}catch(_){}
    dlg.showModal();lsSet(SEEN,latest.id);paintBtn();
  }
  body.addEventListener('click',ev=>{const p=ev.target.closest('.nw-p');if(!p)return;try{detail(p.dataset.k)}catch(_){}});
  btn.addEventListener('click',open);
  dlg.querySelector('.close').addEventListener('click',()=>dlg.close());
  dlg.addEventListener('click',ev=>{if(ev.target===dlg)dlg.close()});
  paintBtn();
  window.__news={open,NEWS};
})();
