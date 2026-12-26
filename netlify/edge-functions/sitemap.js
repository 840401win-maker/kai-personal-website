// Dynamic sitemap.xml Edge Function
// Merges the 51 built-in static articles with public Firestore posts (deduplicating overridden IDs).

const SITE_ORIGIN = 'https://kai-personal-website.netlify.app';
const STATIC_POSTS = [
  { id: 'ig-2026-12-15', lastmod: '2026-12-15' },
  { id: 'ig-2026-11-23', lastmod: '2026-11-23' },
  { id: 'ig-2026-10-24', lastmod: '2026-10-24' },
  { id: 'ig-2026-10-10', lastmod: '2026-10-10' },
  { id: 'post-9years', lastmod: '2026-09-25' },
  { id: 'ig-2026-09-21', lastmod: '2026-09-21' },
  { id: 'ig-2026-08-17', lastmod: '2026-08-17' },
  { id: 'ig-2026-07-15', lastmod: '2026-07-15' },
  { id: 'post-modely', lastmod: '2026-06-12' },
  { id: 'ig-2026-05-20', lastmod: '2026-05-20' },
  { id: 'ig-2026-05-10', lastmod: '2026-05-10' },
  { id: 'ig-2026-03-25', lastmod: '2026-03-25' },
  { id: 'ig-2026-02-24', lastmod: '2026-02-24' },
  { id: 'post-salary100', lastmod: '2026-02-13' },
  { id: 'ig-2026-02-08', lastmod: '2026-02-08' },
  { id: 'ig-2026-01-21', lastmod: '2026-01-21' },
  { id: 'ig-2026-01-08', lastmod: '2026-01-08' },
  { id: 'ig-2026-01-04', lastmod: '2026-01-04' },
  { id: 'post-30years', lastmod: '2025-12-28' },
  { id: 'ig-2025-12-11', lastmod: '2025-12-11' },
  { id: 'ig-2025-11-15', lastmod: '2025-11-15' },
  { id: 'ig-2025-10-12', lastmod: '2025-10-12' },
  { id: 'ig-2025-09-28', lastmod: '2025-09-28' },
  { id: 'ig-2025-08-30', lastmod: '2025-08-30' },
  { id: 'ig-2025-08-23', lastmod: '2025-08-23' },
  { id: 'ig-2025-08-08', lastmod: '2025-08-08' },
  { id: 'ig-2025-07-21', lastmod: '2025-07-21' },
  { id: 'ig-2025-06-19', lastmod: '2025-06-19' },
  { id: 'ig-2025-05-19', lastmod: '2025-05-19' },
  { id: 'ig-2025-04-29', lastmod: '2025-04-29' },
  { id: 'ig-2025-03-15', lastmod: '2025-03-15' },
  { id: 'ig-2025-02-28', lastmod: '2025-02-28' },
  { id: 'ig-2025-02-23', lastmod: '2025-02-23' },
  { id: 'ig-2025-02-12', lastmod: '2025-02-12' },
  { id: 'ig-2025-01-05', lastmod: '2025-01-05' },
  { id: 'ig-2024-12-31', lastmod: '2024-12-31' },
  { id: 'ig-2024-12-27', lastmod: '2024-12-27' },
  { id: 'ig-2024-12-25', lastmod: '2024-12-25' },
  { id: 'ig-2024-11-13', lastmod: '2024-11-13' },
  { id: 'ig-2024-10-09', lastmod: '2024-10-09' },
  { id: 'ig-2024-08-20', lastmod: '2024-08-20' },
  { id: 'ig-2024-08-13', lastmod: '2024-08-13' },
  { id: 'ig-2024-08-12', lastmod: '2024-08-12' },
  { id: 'ig-2024-08-10', lastmod: '2024-08-10' },
  { id: 'ig-2024-07-30', lastmod: '2024-07-30' },
  { id: 'ig-2024-07-29', lastmod: '2024-07-29' },
  { id: 'ig-2024-07-23', lastmod: '2024-07-23' },
  { id: 'ig-2024-07-20', lastmod: '2024-07-20' },
  { id: 'ig-2024-07-05', lastmod: '2024-07-05' },
  { id: 'ig-2024-04-02', lastmod: '2024-04-02' },
  { id: 'ig-2024-03-20', lastmod: '2024-03-20' }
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
