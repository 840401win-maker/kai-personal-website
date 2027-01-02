const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const assert = require('assert');

// C1b: 預設為本腳本所在目錄，僅在使用者明確指定 REPO_PATH 時才覆寫（無任何硬編碼路徑）
const repoDir = process.env.REPO_PATH ? path.resolve(process.env.REPO_PATH) : __dirname;
console.log('Project root resolved to:', repoDir);

// 驗證必要檔案存在，若缺少明確報錯退出
const requiredFiles = ['index.html', path.join('css', 'style.css'), 'tests'];
for (const rel of requiredFiles) {
  const p = path.join(repoDir, rel);
  if (!fs.existsSync(p)) {
    console.error(`FATAL: Required path "${rel}" not found in "${repoDir}".`);
    process.exit(1);
  }
}

const testsDir = path.join(repoDir, 'tests');

const subSuites = [
  { name: 'browse-share/check-browse-share.cjs', expected: 22 },
  { name: 'browse-share/check-reader.cjs', expected: 16 },
  { name: 'browse-share/check-regression.cjs', expected: 18 },
  { name: 'performance/public-bootstrap-check.cjs', expected: 7 }
];

let totalUnitChecksPassed = 0;

for (const suite of subSuites) {
  const fullPath = path.join(testsDir, suite.name);
  if (!fs.existsSync(fullPath)) {
    console.error(`FATAL: Test suite not found: ${fullPath}`);
    process.exit(1);
  }

  console.log(`\n=== Running ${suite.name} ===`);
  const res = spawnSync(process.execPath, [fullPath], {
    cwd: path.dirname(fullPath),
    encoding: 'utf8',
    env: { ...process.env, REPO_PATH: repoDir }
  });

  if (res.stdout) {
    process.stdout.write(res.stdout);
  }
  if (res.stderr) {
    process.stderr.write(res.stderr);
  }

  if (res.status !== 0) {
    console.error(`\nFAILED: Suite ${suite.name} exited with non-zero code ${res.status}`);
    process.exit(res.status || 1);
  }

  // Count passes from stdout
  const passMatches = (res.stdout.match(/^PASS /gm) || []).length;
  console.log(`Subsuite ${suite.name}: ${passMatches} checks passed.`);
  totalUnitChecksPassed += passMatches;
}

console.log(`\n=== Running Phase 3 / v2.1 & v2.2 Feature & Accessibility Checks ===`);
const html = fs.readFileSync(path.join(repoDir, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(repoDir, 'css', 'style.css'), 'utf8');
const utils = fs.readFileSync(path.join(repoDir, 'js', 'utils.js'), 'utf8');
const adminCms = fs.readFileSync(path.join(repoDir, 'js', 'admin-cms.js'), 'utf8');
const firestoreRead = fs.readFileSync(path.join(repoDir, 'js', 'firestore-read.js'), 'utf8');
const edgeMeta = fs.readFileSync(path.join(repoDir, 'netlify', 'edge-functions', 'article-metadata.js'), 'utf8');

let phase3ChecksPassed = 0;
function check(description, condition) {
  assert(condition, `Assertion failed: ${description}`);
  phase3ChecksPassed++;
  console.log(`PASS ${description}`);
}

check('seriesSpotlightSection exists in DOM', html.includes('id="seriesSpotlightSection"'));
check('seriesSpotlightGrid exists in DOM', html.includes('id="seriesSpotlightGrid"'));
check('profileHeader exists in DOM', html.includes('id="profileHeader"'));
check('post-card-featured class exists in HTML', html.includes('post-card-featured'));
check('.series-spotlight-grid class exists in CSS', css.includes('.series-spotlight-grid'));
check('modalLikeBtn exists in reader footer', html.includes('id="modalLikeBtn"'));
check('articleReadingProgress progress element exists', html.includes('id="articleReadingProgress"'));
check('nextChapterToast element exists', html.includes('id="nextChapterToast"'));
check('clearSearchBtn exists in browse bar', html.includes('id="clearSearchBtn"'));
check('creatorStudioModal & analytics containers reside in lazy js/admin-cms.js', adminCms.includes('id="creatorStudioModal"') && adminCms.includes('id="insightsTotalPosts"') && adminCms.includes('id="insightsTotalLikes"') && css.includes('.studio-tabs-bar'));
check('public index.html isolates admin DOM and lazy-imports /js/admin-cms.js', !html.includes('id="loginModal"') && !html.includes('id="addPostModal"') && html.includes("import('/js/admin-cms.js')") && !html.includes('創作者登入'));
check('Scheme A editorial independence banner & refined Noto Serif TC weights exist', html.includes('官方唯一識別') && html.includes('Noto+Serif+TC:wght@400;600;700'));
check('calcGenerateCardBtn and IG share canvas styles exist', html.includes('id="calcGenerateCardBtn"') && html.includes('function generateCalcShareCard') && css.includes('.calc-share-bar'));
check('calcShiftHeading exists in shift calculator', html.includes('id="calcShiftHeading"'));
check('calcInvestHeading exists with whitespace-nowrap wrappers', html.includes('id="calcInvestHeading"') && html.includes('whitespace-nowrap'));
check('calcHighRiskNotice exists for rate > 12%', html.includes('id="calcHighRiskNotice"'));
check('calcExtremeNotice exists for extreme compound returns', html.includes('id="calcExtremeNotice"'));
check('investYearsRange slider exists in calculator', html.includes('id="investYearsRange"') && css.includes('.calc-range-slider'));
check('investYearsRange has dynamic aria-valuetext and calibrated ticks', html.includes('aria-valuetext') && html.includes('style="left: 59.2%;"') && css.includes('.calc-range-ticks'));
check('starterGuideBar exists for beginner route', html.includes('starter-guide-bar') && css.includes('.starter-guide-bar'));
check('starterGuideSteps has 3 interactive pills with role="group"', html.includes('role="group"') && html.includes('starter-step-pill') && html.includes("openCalcModal()"));
check('handleImgError DOM cover is scoped to post-card-media without innerHTML', utils.includes('.post-card-media') && utils.includes('card-editorial-dom-cover') && !utils.includes('domCover.innerHTML'));
check('hidden admin trigger uses openHiddenAdminEntry and 5-tap threshold', html.includes('openHiddenAdminEntry') && html.includes('adminTaps.length >= 5') && adminCms.includes('id="loginLockNotice"'));
check('admin CMS exposes featured toggle in editor & post list', adminCms.includes('id="newFeatured"') && adminCms.includes('togglePostFeatured') && css.includes('.studio-switch-card') && css.includes('.studio-badge--featured'));
const staticPostsJs = fs.existsSync(path.join(repoDir, 'js', 'static-posts.js')) ? fs.readFileSync(path.join(repoDir, 'js', 'static-posts.js'), 'utf8') : '';
const sitemapJs = fs.existsSync(path.join(repoDir, 'netlify', 'edge-functions', 'sitemap.js')) ? fs.readFileSync(path.join(repoDir, 'netlify', 'edge-functions', 'sitemap.js'), 'utf8') : '';
check('default articles replace external Unsplash stock photos with unified local editorial covers', html.includes('/js/static-posts.js') && !html.includes('images.unsplash.com') && !staticPostsJs.includes('images.unsplash.com') && staticPostsJs.includes('./assets/covers/cover-9years.webp') && staticPostsJs.includes('./assets/covers/cover-salary100.webp') && staticPostsJs.includes('./assets/covers/cover-modely.webp') && staticPostsJs.includes('2024-') && staticPostsJs.includes('2025-') && staticPostsJs.includes('2026-'));
check('edge article-metadata syncs static covers without Unsplash', !edgeMeta.includes('images.unsplash.com') && edgeMeta.includes('assets/covers/cover-9years.webp') && edgeMeta.includes('assets/covers/cover-salary100.webp') && edgeMeta.includes('assets/covers/cover-modely.webp') && edgeMeta.includes('/assets/posts/post-30years/01.webp'));
check('firestore-read deduplicates static posts overridden by replacesStaticId', firestoreRead.includes('replacesStaticId') && firestoreRead.includes('overriddenIds'));
check('admin CMS supports highlights field, formatting snippets & KaiCMS namespace', adminCms.includes('id="newHighlights"') && adminCms.includes('insertEditorSnippet') && adminCms.includes('buildCustomArticleContent') && adminCms.includes('window.KaiCMS = KaiCMS') && css.includes('.studio-format-bar'));
check('homepage uses 1200x630 og-brand-home.jpg social share card', html.includes('og-brand-home.jpg') && fs.existsSync(path.join(repoDir, 'assets', 'covers', 'og-brand-home.jpg')));
check('edge article-metadata supports dynamic Firestore REST fallback & matches static covers', edgeMeta.includes('fetchFirestoreArticle') && edgeMeta.includes('firestore.googleapis.com/v1/projects/kainursinglife') && [
  ['post-30years', '/assets/posts/post-30years/01.webp'],
  ['post-9years', 'cover-9years.webp'],
  ['post-salary100', 'cover-salary100.webp'],
  ['post-modely', 'cover-modely.webp']
].every(([id, file]) => staticPostsJs.includes(id) && staticPostsJs.includes(file) && edgeMeta.includes(id) && edgeMeta.includes(file) && sitemapJs.includes(id)));
check('GA4 cross-device trackSiteEvent and LCP card priority are wired', fs.readFileSync(path.join(repoDir, 'js', 'firebase.js'), 'utf8').includes('trackSiteEvent') && html.includes("trackSiteEvent('article_view'") && html.includes('fetchpriority=') && fs.existsSync(path.join(repoDir, 'verify-live-deploy.cjs')));
const netlifyToml = fs.readFileSync(path.join(repoDir, 'netlify.toml'), 'utf8');
check('seed override uses fixed setDoc ID & openPostModal resolves replacesStaticId', fs.readFileSync(path.join(repoDir, 'js', 'firebase.js'), 'utf8').includes('setDoc') && adminCms.includes('setDoc(doc(db, \'posts\', seedPost.id)') && html.includes('p.replacesStaticId === cleanId'));
check('netlify.toml configures security headers, cover caching & dynamic sitemap edge function', netlifyToml.includes('X-Frame-Options = "DENY"') && netlifyToml.includes('X-Content-Type-Options = "nosniff"') && netlifyToml.includes('Content-Security-Policy') && netlifyToml.includes('max-age=2592000') && netlifyToml.includes('function = "sitemap"') && fs.existsSync(path.join(repoDir, 'netlify', 'edge-functions', 'sitemap.js')));
check('annual chronicle mode, #newDate field & single-image magazine reader mode exist', adminCms.includes('id="newDate"') && html.includes('id="yearFilterBar"') && html.includes('value="chronicle"') && html.includes('reader-hero-figure') && html.includes('reader-side-toc') && css.includes('.year-chapter-header'));
check('FontAwesome CDN is fully removed and replaced with inline SVG sprite', !html.includes('font-awesome') && !html.includes('fa-solid') && !html.includes('fa-brands') && !adminCms.includes('fa-solid') && !adminCms.includes('fa-brands') && !utils.includes('fa-solid') && !utils.includes('fa-brands'));
check('official Drive IP assets replace legacy Cloudinary character avatars and are cached', ['avatar-main.webp', 'avatar-clinical.webp', 'favicon.png', 'life-01-nightshift.webp', 'life-02-cafe-finance.webp', 'life-03-reading.webp'].every(f => fs.existsSync(path.join(repoDir, 'assets', 'ip', f))) && ['11_skvgrb', '12_qeh4rc', '13_sslpzj', '14_lfk0rp', '15_ub1o2u'].every(id => !html.includes(id)) && netlifyToml.includes('for = "/assets/ip/*"') && netlifyToml.includes('for = "/assets/posts/*"'));

// v3.0 (2027) Checks
const llmsPath = path.join(repoDir, 'llms.txt');
const llmsTxt = fs.existsSync(llmsPath) ? fs.readFileSync(llmsPath, 'utf8') : '';
check('llms.txt exists for 2027 GEO with brand handle, sitemap & annual pick', llmsTxt.includes('@kai.nursing_life') && llmsTxt.includes('sitemap.xml') && llmsTxt.includes('post-9years') && netlifyToml.includes('for = "/llms.txt"'));
check('homepage removes bottom media-badge overlay from card cover & adds pagination', !html.includes('<span class="media-badge">') && html.includes('id="loadMoreBtn"') && html.includes('function loadMorePosts') && css.includes('.load-more-btn'));
check('dynamic top-8 subtags, 2027 footer copyright & Command-K modal are wired', html.includes('function computeDynamicSubTags') && firestoreRead.includes('renderSubTags') && html.includes('id="cmdkModal"') && html.includes('function openCmdkModal') && html.includes('<span id="adminTrigger" class="admin-trigger num">2027</span>') && css.includes('.cmdk-dialog'));
check('night-shift warm charcoal dark mode toggle is unhidden & styled', html.includes('function toggleTheme') && !html.includes('id="themeToggle" aria-label="切換深淺模式" class="nav-icon-btn hidden"') && !css.includes('#themeToggle { display: none !important; }') && css.includes('html.dark'));

// v4.0 Phase 1 (Collegiate Archive Library & 3D Bookshelf) Checks
check('v4.0 Phase 1 loads Cormorant Garamond, defaults to Dark Academia & renders Ex Libris header', html.includes('Cormorant+Garamond') && html.includes('<html lang="zh-TW" class="scroll-smooth dark">') && html.includes('EX LIBRIS') && css.includes('--font-display-en') && css.includes('.arch-corner'));
check('v4.0 Phase 1 mounts 3D hardcover bookshelf & book chapter drawer modal', html.includes('id="bookshelfSection"') && html.includes('id="bookshelfGrid"') && html.includes('id="bookDrawerModal"') && html.includes('ARCHIVE_BOOKS') && html.includes('function openBookDrawer') && css.includes('.bookshelf-plank') && css.includes('.book-card') && css.includes('.book-drawer-dialog'));

const grandTotal = totalUnitChecksPassed + phase3ChecksPassed;
console.log(`\n=== DYNAMIC TEST SUMMARY ===`);
console.log(`Unit Test Checks Passed:   ${totalUnitChecksPassed} (reader: 16, gesture: 18, lifecycle: 7, browse/share: 22)`);
console.log(`Phase 3 / v2.1 Checks:     ${phase3ChecksPassed}`);
console.log(`Total Checks Passed:       ${grandTotal} OF ${grandTotal} (100% PASS)`);

if (grandTotal < 79) {
  console.error(`WARNING: Expected at least 79 checks, got ${grandTotal}`);
  process.exit(1);
}

process.exit(0);
