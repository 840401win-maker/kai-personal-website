// Dynamic sitemap.xml Edge Function
// Merges the 5 built-in static articles with public Firestore posts (deduplicating overridden IDs).

const SITE_ORIGIN = 'https://kai-personal-website.netlify.app';
const STATIC_POSTS = [
  { id: 'post-30years', lastmod: '2026-04-01' },
  { id: 'ig-post-DSzZGbLknAR', lastmod: '2026-08-08' },
  { id: 'post-9years', lastmod: '2026-08-01' },
  { id: 'post-salary100', lastmod: '2026-02-15' },
  { id: 'post-modely', lastmod: '2026-06-10' }
];

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function normalizeDate(value) {
  const m = String(value || '').match(/^\d{4}-\d{2}-\d{2}/);
  return m ? m[0] : '';
}

async function fetchPublicPosts() {
  try {
    const endpoint = 'https://firestore.googleapis.com/v1/projects/kainursinglife/databases/(default)/documents/posts?pageSize=100';
    const init = typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function'
      ? { signal: AbortSignal.timeout(1800) }
      : undefined;
    const res = await fetch(endpoint, init);
    if (!res.ok) return [];
    const data = await res.json();
    const docs = Array.isArray(data && data.documents) ? data.documents : [];
    return docs.map((doc) => {
      const nameParts = String(doc.name || '').split('/');
      const id = nameParts[nameParts.length - 1] || '';
      const fields = doc.fields || {};
      const dateStr = normalizeDate((fields.date && fields.date.stringValue) || doc.updateTime || '');
      const replacesStaticId = (fields.replacesStaticId && fields.replacesStaticId.stringValue) || '';
      return { id, lastmod: dateStr, replacesStaticId };
    }).filter((item) => /^[A-Za-z0-9_-]{1,128}$/.test(item.id));
  } catch (error) {
    return [];
  }
}

export default async () => {
  const cloudPosts = await fetchPublicPosts();
  const overriddenIds = new Set();
  for (const p of cloudPosts) {
    overriddenIds.add(p.id);
    if (p.replacesStaticId) overriddenIds.add(p.replacesStaticId);
  }

  const entries = [
    ...cloudPosts.map((p) => ({
      loc: `${SITE_ORIGIN}/post/${encodeURIComponent(p.id)}`,
      lastmod: p.lastmod
    })),
    ...STATIC_POSTS
      .filter((p) => !overriddenIds.has(p.id))
      .map((p) => ({
        loc: `${SITE_ORIGIN}/post/${encodeURIComponent(p.id)}`,
        lastmod: p.lastmod
      }))
  ];

  const urlsXml = [
    `  <url>\n    <loc>${escapeXml(`${SITE_ORIGIN}/`)}</loc>\n  </url>`,
    ...entries.map((e) => {
      const lastmodXml = e.lastmod ? `\n    <lastmod>${escapeXml(e.lastmod)}</lastmod>` : '';
      return `  <url>\n    <loc>${escapeXml(e.loc)}</loc>${lastmodXml}\n  </url>`;
    })
  ].join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlsXml}\n</urlset>\n`;

  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400'
    }
  });
};
