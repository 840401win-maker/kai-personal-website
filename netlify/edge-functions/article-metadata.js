// Phase 2B-6: /post/:id Server-side Article Metadata Injection
//
// 只處理目前 GitHub main 實際存在的 28 篇 staticPostsData 靜態文章。
// 不讀取 Firestore、不使用 Firebase Admin 憑證、不修改 HTML body、不修改既有 Person JSON-LD。
// customPosts（Firestore 自訂文章）完全不在本階段處理範圍內。
//
// ⚠️ 資料同步風險：下面 STATIC_ARTICLES 是手動從 index.html 的 staticPostsData 複製過來的
// 最小必要欄位快照（id/title/summary/date/image）。如果之後有人修改 staticPostsData 裡任何一篇
// 文章的內容，這裡不會自動同步，必須手動更新，否則這裡回傳的 metadata 會跟畫面上實際顯示的
// 文章內容不一致（資料漂移）。這是 Option B 方案本身的已知限制，不是本次實作的錯誤。

const STATIC_ARTICLES = {
  "ig-2026-12-15": {
    "title": "📌從新人到N2 剛進臨床那一年，「公職」對我來說，完全是另一個世界的名詞。",
    "summary": "📌從新人到N2 剛進臨床那一年，「公職」對我來說，完全是另一個世界的名詞。 現在開始撰寫這篇，回想過去的種種，還是能清楚想起當時的疲憊感——白班四點交班後，把漏掉的事追完、終於能坐下來打紀錄時，常常已經五點多。 那時候整個人低血糖、腦袋一片空白，盯著螢幕努力回想「今天哪一床…",
    "date": "2026-12-15",
    "image": "https://kai-personal-website.netlify.app/assets/posts/ig-2026-12-15/01.webp"
  },
  "ig-2026-11-23": {
    "title": "🏥 公職護理師準備全紀錄｜序章",
    "summary": "🏥 公職護理師準備全紀錄｜序章 5 次公職甄選、4 次落選，終於在第 5 次成功錄取！🎉 2026 年 3 月 27 日，正式從院聘護理師轉任公職護理師。 其實剛進入醫院工作的時候，完全沒想過自己有一天會成為公職護理師。 當時光是適應臨床、學習照顧病人，每天努力讓自己能夠準…",
    "date": "2026-11-23",
    "image": "https://kai-personal-website.netlify.app/assets/posts/ig-2026-11-23/01.webp"
  },
  "ig-2026-10-24": {
    "title": "📈 何時賣出？我的投資心得",
    "summary": "📈 何時賣出？我的投資心得 「買進股票不難，難的是決定什麼時候離場。」 從 2020 年開始接觸投資到現在，我慢慢發現，對我來說，最困難的往往不是買進，而是決定什麼時候賣出。 💭 賣，還是不賣？ 不賣，帳面上的獲利似乎只是一串數字。 賣了，又會忍不住想：如果後面繼續漲呢？是…",
    "date": "2026-10-24",
    "image": "https://kai-personal-website.netlify.app/assets/posts/ig-2026-10-24/01.webp"
  },
  "ig-2026-10-10": {
    "title": "【投資紀錄｜0050正2，20個月投資心得】",
    "summary": "【投資紀錄｜0050正2，20個月投資心得】 💰 累積報酬率 +191.68% 💵 帳面獲利 NT$482,675 從2024年11月開始投入00631L，至今已經過了20個月。 看到這樣的績效，當然很開心！🤣 不過，比起賺了多少，我更想記錄的是這段時間的投資歷程。 ━━━…",
    "date": "2026-10-10",
    "image": "https://kai-personal-website.netlify.app/assets/posts/ig-2026-10-10/01.webp"
  },
  "post-9years": {
    "title": "🎓做了9年護理，我認真把自己的薪水攤開來看。",
    "summary": "🎓做了9年護理，我認真把自己的薪水攤開來看。 📌2017年8月進入醫院， 一路從院聘護理師走到現在， 2026年轉任公職護理師。 這9年裡， 我參加過QCC競賽、完成成果發表， 取得N4職級， 也曾榮獲績優護理師與臨床教師的殊榮。 從一個剛畢業、什麼都不懂的新人， 一路成為…",
    "date": "2026-09-25",
    "image": "https://kai-personal-website.netlify.app/assets/covers/cover-9years.webp"
  },
  "ig-2026-09-21": {
    "title": "00923 為什麼值得關注？",
    "summary": "00923 為什麼值得關注？ 最近重新整理台股的市值型 ETF，看到 00923近期亮眼的表現，讓我重新注意到這檔 ETF 今年截至 8 月底 00923 報酬率約 74% 0050 約 65.20% 加權指數約 59.39%。 看到這個數字，第一個想法其實不是 「哪一檔比…",
    "date": "2026-09-21",
    "image": "https://kai-personal-website.netlify.app/assets/posts/ig-2026-09-21/01.webp"
  },
  "ig-2026-08-17": {
    "title": "【謝謝 006208陪我走過初入市場的這幾年】",
    "summary": "【謝謝 006208陪我走過初入市場的這幾年】 2021 年，剛踏入股市的我還只是一個投資小白。那時候對市場懵懵懂懂，跟著理財節目與達人的推薦，買進了人生第一檔指數型 ETF——006208。 回頭看這近 6 年，市場真的經歷了好多風浪： 從 2022 年的疫情與暴力升息…",
    "date": "2026-08-17",
    "image": "https://kai-personal-website.netlify.app/assets/posts/ig-2026-08-17/01.webp"
  },
  "ig-2026-07-15": {
    "title": "【薪資記錄】 📌夜班護理師半年收入紀錄及分析🪙",
    "summary": "【薪資記錄】 📌夜班護理師半年收入紀錄及分析🪙 2026年上半年，目前總收入共 704,536元 (基本薪資+紅利獎金+夜班費及津貼+加班費+年終獎金) 📌結語: 2026上半年ALL E(小夜班)，雖然過程中有職務轉任(院聘→公職)，但收入差距落差並不大，本篇分析南部醫學…",
    "date": "2026-07-15",
    "image": "https://kai-personal-website.netlify.app/assets/posts/ig-2026-07-15/01.webp"
  },
  "post-modely": {
    "title": "【 90天解鎖第4個100萬！我的資產雪球開始「自主前進」了 🚀 】",
    "summary": "【 90天解鎖第4個100萬！我的資產雪球開始「自主前進」了 🚀 】 「好的資產，自會隨時間穩步前行。」 踏入投資的第 6 年，終於深刻領悟到這句話的真諦。從 0 到第一個 100 萬，我花了將近 4 年的時間去摸索與累積；但沒想到從 300 萬到 400 萬，僅僅用了 9…",
    "date": "2026-06-12",
    "image": "https://kai-personal-website.netlify.app/assets/covers/cover-modely.webp"
  },
  "post-salary100": {
    "title": "【護理師年薪百萬是神話？真實數據與高薪背後的代價 🏥⚖️】",
    "summary": "【護理師年薪百萬是神話？真實數據與高薪背後的代價 🏥⚖️】 「護理師月領 4 萬，怎麼可能百萬？」 這是我最常聽到的質疑。但與其在網路上爭執，不如直接看證據。 💰 數據會說話（滑動看報稅資料） 我整理了自己在 113 與 114 年的所得總額，分別達標 106 萬與 121…",
    "date": "2026-02-13",
    "image": "https://kai-personal-website.netlify.app/assets/covers/cover-salary100.webp"
  },
  "ig-2026-01-21": {
    "title": "【解析我的投資組合📊】",
    "summary": "【解析我的投資組合📊】 很多讀者好奇，醫護工作這麼繁忙，到底該如何規劃資產？今天我決定公開我的「投資堡壘」全貌！ 我的核心邏輯很簡單：「守住大盤，佈局成長。」 過去我也曾是領息派，台股配置中高達 70% 都是領息標的。 但在 30 歲這年，我選擇打破舒適圈，進行了一場「斷捨離」。",
    "date": "2026-01-21",
    "image": "https://kai-personal-website.netlify.app/assets/posts/ig-2026-01-21/01.webp"
  },
  "post-30years": {
    "title": "【我30歲了】 📌2025.04.01 我滿30歲了",
    "summary": "【我30歲了】 📌2025.04.01 我滿30歲了 自22歲從臺北護理健康大學畢業後，我回到南部家鄉，進到家人建議的公立醫院，在職場工作至今已滿8年，經歷各種風風雨雨及挫折，曾多次想逃離，但最後還是撐了下來，漸漸找到自信及獲得成就感，不知不覺間，也成為了別人的老師。接下來…",
    "date": "2025-12-28",
    "image": "https://kai-personal-website.netlify.app/assets/posts/post-30years/01.webp"
  },
  "ig-2025-12-11": {
    "title": "【投資紀錄】 📍0050正2投資1年 賺or賠?",
    "summary": "【投資紀錄】 📍0050正2投資1年 賺or賠? ◾投資時間:2024.11.13-2025.11.13 🔺投資周年報酬 ◾投資時長：1年 ◾總投入：181,013 TWD ◾現價值：289,278 TWD ◾淨報酬：108,265 TWD ◾報酬率：約59.89% 🔺我的…",
    "date": "2025-12-11",
    "image": "https://kai-personal-website.netlify.app/assets/posts/ig-2025-12-11/01.webp"
  },
  "ig-2025-10-12": {
    "title": "【投資紀錄】 📍美股投資百萬達成",
    "summary": "【投資紀錄】 📍美股投資百萬達成 at2025.09.07 Total：33,527 USD 以美金匯率30.5元計算，折合台幣約為1,022,573 TWD 🔺資產紀錄 ◾投資時長：4年6個月(54個月) ◾總投入：24,628美元≒ 75.1萬台幣 ◾總價值：33,52…",
    "date": "2025-10-12",
    "image": "https://kai-personal-website.netlify.app/assets/posts/ig-2025-10-12/01.webp"
  },
  "ig-2025-08-30": {
    "title": "【投資】 我和00878告別了",
    "summary": "【投資】 我和00878告別了 我們相識於2021，當時我還是投資小白，你僅出生1年 共同經歷了許多，包含 ◾2022 covid疫情+聯準會升息 ◾2023 高股息爆發年 ◾2024 全球經濟股災 ◾2025 川皇之亂 🔺我們的始末 你自2020 年7月20日誕生，我們於…",
    "date": "2025-08-30",
    "image": "https://kai-personal-website.netlify.app/assets/posts/ig-2025-08-30/01.webp"
  },
  "ig-2025-08-08": {
    "title": "【護理師薪資如何分配?】",
    "summary": "【護理師薪資如何分配?】 2024年持續紀錄我的每月薪資 並在2024達到年薪百萬的里程碑 那這些薪水我都怎麼運用？ 更新2025年版本 以下分享我的薪資規劃 ◆基本資料 年資：8年 職級：N4 員工身分：聘僱人員 平均月薪：70,000~90,000 浮動因素：（1）夜班…",
    "date": "2025-08-08",
    "image": "https://kai-personal-website.netlify.app/assets/posts/ig-2025-08-08/01.webp"
  },
  "ig-2025-07-21": {
    "title": "【投資】 本次分享的美股ETF-VOO",
    "summary": "【投資】 本次分享的美股ETF-VOO 📍What‵s VOO?? 顧名思義就是 涵蓋美國前500大公司股票的ETF 🔺基本資料 ◾成立日期：2010年9月7日 ◾追蹤指數：S&P 500 指數（美國500大市值公司），屬於市值型ETF。 ◾資產規模：約 3900 億美元（…",
    "date": "2025-07-21",
    "image": "https://kai-personal-website.netlify.app/assets/posts/ig-2025-07-21/01.webp"
  },
  "ig-2025-06-19": {
    "title": "【投資】 我要買下全世界",
    "summary": "【投資】 我要買下全世界 本次介紹的美股ETF-VT 正式名稱: Vanguard Total World Stock ETF 顧名思義就是買下全世界股票的ETF 🔺基本資料 ▪️成立日期：2008年6月24日 ▪️追蹤指數：FTSE Global All Cap Inde…",
    "date": "2025-06-19",
    "image": "https://kai-personal-website.netlify.app/assets/posts/ig-2025-06-19/01.webp"
  },
  "ig-2025-03-15": {
    "title": "【投資】 ◆熊市來臨，如何應對?",
    "summary": "【投資】 ◆熊市來臨，如何應對? 什麼是『熊市』，那代表什麼意思? 在國際金融市場上呈現趨勢向下，金融商品的價格持續走低，下跌超過20％，稱為空頭市場也稱為熊市。 另外，有種說法是熊在攻擊的時候會向下撲，因此對照在金融市場的變動，如果趨勢下跌一定幅度，就會被稱做熊市。 ◆市…",
    "date": "2025-03-15",
    "image": "https://kai-personal-website.netlify.app/assets/posts/ig-2025-03-15/01.webp"
  },
  "ig-2025-02-23": {
    "title": "【理財】 緊急預備金重要性",
    "summary": "【理財】 緊急預備金重要性 你一定會有這樣的疑問 我的錢都存銀行，有需要的時候就領出來 為什麼還要特別存一筆 『緊急預備金』 ⊙緊急預備金是什麼?要多少才夠? ◆緊急預備金是什麼? 首先，先來認識緊急預備金 顧名思義 於緊急狀況時，可動用的一筆資金 注意：平時不能隨意使用…",
    "date": "2025-02-23",
    "image": "https://kai-personal-website.netlify.app/assets/posts/ig-2025-02-23/01.webp"
  },
  "ig-2024-12-31": {
    "title": "【年度資產紀錄】 全年共投資800,000",
    "summary": "【年度資產紀錄】 全年共投資800,000 (2024總結算) 截至2024.12 最終股票資產：189W 2023 股票資產：145W 2024 設定目標 180W / 期望目標 200W 目標達成率：105% 年成長率：30% (未達成期望目標) ◆總投入金額 每月平均…",
    "date": "2024-12-31",
    "image": "https://kai-personal-website.netlify.app/assets/posts/ig-2024-12-31/01.webp"
  },
  "ig-2024-12-27": {
    "title": "【薪資紀錄】 南部護理師，年薪有多少?",
    "summary": "【薪資紀錄】 南部護理師，年薪有多少? 2024年我的薪水成長的多少? ◆基本資料 年資：7年 職級：N4 員工身分：聘僱人員 夜班(E+N)月份：8個月 其他影響因素：9-10月病假(半薪) ◆薪資記錄 最高薪資：NT 140,105(1月) 最低薪資：NT 45,675…",
    "date": "2024-12-27",
    "image": "https://kai-personal-website.netlify.app/assets/posts/ig-2024-12-27/01.webp"
  },
  "ig-2024-12-25": {
    "title": "【臨床】接新病人眉角全攻略（新人指導篇）",
    "summary": "【臨床】 本篇內容是以個人經驗並搭配本院系統製作 但核心概念仍是以接病人為主軸 希望能夠對New nurse們帶來些幫助或是參考 ◎前情提要: 最近因為指導新人學妹關於如何接新病人 發現接病人有很多眉眉角角 真的不是說一次就能全部記起來或運用自如 因此，就嘗試製作本篇 ●題…",
    "date": "2024-12-25",
    "image": "https://kai-personal-website.netlify.app/assets/posts/ig-2024-12-25/01.webp"
  },
  "ig-2024-11-13": {
    "title": "【投資紀錄】 -正2投資-",
    "summary": "【投資紀錄】 -正2投資- 自投資以來，漸漸認知自己屬於保守型投資人 對於風險承受度偏中低下，尋求穩健的投資法 因此投資前期選擇低波動的標的，希望以領息當作被動收入 ●報酬總是伴隨風險 目前於股市打滾已過4年，更加認識自我並慢慢悟道 領息花用報酬不及指數投資，重在堅強的內心…",
    "date": "2024-11-13",
    "image": "https://kai-personal-website.netlify.app/assets/posts/ig-2024-11-13/01.webp"
  },
  "ig-2024-10-09": {
    "title": "【投資】 市值型ETF選擇006208的原因",
    "summary": "【投資】 市值型ETF選擇006208的原因 (文長慎入...) ◆市值型ETF (1) 又名「指數型」，現今市場上ETF百家爭鳴，為了搶佔市場，各家證券不斷推層出新。 (2) 從最早期的0050至今，已衍生三代，最新的00922及00923，添加了更多的篩選機制。 所以.…",
    "date": "2024-10-09",
    "image": "https://kai-personal-website.netlify.app/assets/posts/ig-2024-10-09/01.webp"
  },
  "ig-2024-07-30": {
    "title": "【知識篇】 護病比是什麼?",
    "summary": "【知識篇】 護病比是什麼? ◆ What is 護病比? 簡單來說就是一位護理師需照顧的病人數量 (1:幾個病人) 根據研究顯示 全日護病比超過1:6時，每增加一名病人 死亡率就會增加7%!! 由此可知，當護理師超過照顧負荷時，其實對於護理師、病人及院方都不是件好事 反而是…",
    "date": "2024-07-30",
    "image": "https://kai-personal-website.netlify.app/assets/posts/ig-2024-07-30/01.webp"
  },
  "ig-2024-07-05": {
    "title": "【職級介紹】 護理師也有分職級?職級到底代表什麼意思?",
    "summary": "【職級介紹】 護理師也有分職級?職級到底代表什麼意思? ◆ 關於職級 簡單來說，其實就如同一般企業、公司所設定的職位分級 例如於某公司工作年資、展現出的成果，經過主管評核晉升成小組長\\ 但不強迫晉升，還是依照個人意願 ◆ 職級晉升難易度 其實並不是這麼簡單，除了年資達標，完…",
    "date": "2024-07-05",
    "image": "https://kai-personal-website.netlify.app/assets/posts/ig-2024-07-05/01.webp"
  },
  "ig-2024-03-20": {
    "title": "《建立良好的儲蓄習慣，有利於增加投資籌碼及效益》",
    "summary": "《建立良好的儲蓄習慣，有利於增加投資籌碼及效益》 章節一、儲蓄先還是投資先? 在資金基礎低下的時期進行投資，如購買股票，學習基本面、檢視籌碼、跟隨K線，設定目標10%停利或停損等，不管你是購買理財書籍、線上課程或是加入某某知名投資達人的社群，看著那些漂亮的報酬及令人羨慕的金…",
    "date": "2024-03-20",
    "image": "https://kai-personal-website.netlify.app/assets/posts/ig-2024-03-20/01.webp"
  }
};

function isAbsoluteHttpUrl(value) {
  return typeof value === 'string' && /^https?:\/\//i.test(value);
}

function normalizeArticleImageUrl(rawImage) {
  if (typeof rawImage !== 'string') return '';
  const trimmed = rawImage.trim();
  if (!trimmed) return '';
  if (isAbsoluteHttpUrl(trimmed)) return trimmed;
  if (trimmed.startsWith('./')) {
    return `https://kai-personal-website.netlify.app/${trimmed.slice(2)}`;
  }
  if (trimmed.startsWith('/')) {
    return `https://kai-personal-website.netlify.app${trimmed}`;
  }
  return '';
}

function cleanMetaSummary(rawSummary) {
  const cleaned = String(rawSummary || '').replace(/\s+/g, ' ').trim();
  if (cleaned.length <= 180) return cleaned;
  return `${cleaned.slice(0, 177).trimEnd()}...`;
}

async function fetchFirestoreArticle(id) {
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(id)) return null;
  try {
    const endpoint = `https://firestore.googleapis.com/v1/projects/kainursinglife/databases/(default)/documents/posts/${encodeURIComponent(id)}`;
    const init = typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function'
      ? { signal: AbortSignal.timeout(1800) }
      : undefined;
    const res = await fetch(endpoint, init);
    if (!res.ok) return null;

    const doc = await res.json();
    const fields = doc && doc.fields;
    if (!fields) return null;

    const title = fields.title && fields.title.stringValue ? fields.title.stringValue.trim() : '';
    const rawSummary = fields.summary && fields.summary.stringValue ? fields.summary.stringValue : '';
    const summary = cleanMetaSummary(rawSummary);
    if (!title || !summary) return null;

    const date = fields.date && fields.date.stringValue ? fields.date.stringValue : '';
    const firstImgVal = fields.images && fields.images.arrayValue && Array.isArray(fields.images.arrayValue.values) && fields.images.arrayValue.values[0]
      ? fields.images.arrayValue.values[0].stringValue
      : '';
    const rawImage = (fields.image && fields.image.stringValue) ? fields.image.stringValue : firstImgVal;
    const image = normalizeArticleImageUrl(rawImage);

    return { title, summary, date, image };
  } catch (error) {
    return null;
  }
}

// 只用來安全地放進 HTML 屬性 / 文字節點，避免文章資料裡萬一含有 < > " & 破壞 HTML 結構
function escapeForHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export default async (request, context) => {
  const url = new URL(request.url);
  const match = url.pathname.match(/^\/post\/([^/]+)\/?$/);

  // 非 /post/:id 網址：理論上 netlify.toml 的 path 設定已經只會讓這個 Function 在
  // /post/* 觸發，這裡再加一層防呆，確保萬一設定範圍比預期寬，也不會誤動其他頁面。
  if (!match) {
    return context.next();
  }

  let id;
  try {
    id = decodeURIComponent(match[1]);
  } catch (error) {
    return context.next();
  }
  let article = STATIC_ARTICLES[id];
  if (!article) {
    article = await fetchFirestoreArticle(id);
  }

  // 找不到靜態或雲端文章資料 → 交回原本既有的 SPA 行為
  if (!article) {
    return context.next();
  }

  const response = await context.next();
  const contentType = response.headers.get('content-type') || '';

  // 防呆：只處理實際上是 HTML 的回應（避免誤動到非預期的回應類型）
  if (!contentType.includes('text/html')) {
    return response;
  }

  let html = await response.text();

  const articleUrl = `https://kai-personal-website.netlify.app/post/${encodeURIComponent(id)}`;
  const safeTitle = escapeForHtml(article.title);
  const safeSummary = escapeForHtml(article.summary);
  const safePageTitle = escapeForHtml(`${article.title} | Kai 護理生活 & 理財投資筆記`);
  const hasValidImage = isAbsoluteHttpUrl(article.image);
  const safeImage = hasValidImage ? escapeForHtml(article.image) : null;

  // 以下每一處都用「函式當替換內容」而不是字串，避免文章資料裡萬一出現 $ 這類字元
  // 被 String.replace 誤判成特殊 replacement pattern（例如 $1、$&）。

  // 1. <title>
  html = html.replace(/<title>.*?<\/title>/, () => `<title>${safePageTitle}</title>`);

  // 2. meta description
  html = html.replace(
    /<meta name="description" content="[^"]*">/,
    () => `<meta name="description" content="${safeSummary}">`
  );

  // 3. canonical
  html = html.replace(
    /<link rel="canonical" href="[^"]*">/,
    () => `<link rel="canonical" href="${articleUrl}">`
  );

  // 4. Open Graph
  html = html.replace(
    /<meta property="og:title" content="[^"]*">/,
    () => `<meta property="og:title" content="${safeTitle}">`
  );
  html = html.replace(
    /<meta property="og:description" content="[^"]*">/,
    () => `<meta property="og:description" content="${safeSummary}">`
  );
  html = html.replace(
    /<meta property="og:type" content="[^"]*">/,
    () => `<meta property="og:type" content="article">`
  );
  html = html.replace(
    /<meta property="og:url" content="[^"]*">/,
    () => `<meta property="og:url" content="${articleUrl}">`
  );

  // 5. Twitter
  html = html.replace(
    /<meta name="twitter:title" content="[^"]*">/,
    () => `<meta name="twitter:title" content="${safeTitle}">`
  );
  html = html.replace(
    /<meta name="twitter:description" content="[^"]*">/,
    () => `<meta name="twitter:description" content="${safeSummary}">`
  );

  // 6. image（只有確認是完整 http/https URL 時才輸出）
  if (hasValidImage) {
    html = html.replace(
      /<meta property="og:image" content="[^"]*">/,
      () => `<meta property="og:image" content="${safeImage}">`
    );
    html = html.replace(
      /<meta name="twitter:image" content="[^"]*">/,
      () => `<meta name="twitter:image" content="${safeImage}">`
    );
  }

  // 7. BlogPosting JSON-LD —— 新增獨立區塊，插入在既有 Person JSON-LD 的 </script> 之後，
  //    不修改、不刪除 Person schema 本身任何一個字元。
  const blogPosting = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: article.title,
    description: article.summary,
    url: articleUrl,
    datePublished: article.date,
    author: { '@type': 'Person', name: 'Kai' }
  };
  if (hasValidImage) {
    blogPosting.image = article.image;
  }
  const jsonLdBlock = `\n    <script type="application/ld+json">\n    ${JSON.stringify(blogPosting)}\n    </script>`;

  html = html.replace(
    /(<!-- JSON-LD Structured Data for Person & Blog \(P1 Item\) -->[\s\S]*?<\/script>)/,
    (personBlock) => `${personBlock}${jsonLdBlock}`
  );

  const newHeaders = new Headers(response.headers);
  newHeaders.delete('content-length'); // 內容長度已改變，交給平台重新計算，避免長度不符

  return new Response(html, {
    status: response.status,
    headers: newHeaders
  });
};
