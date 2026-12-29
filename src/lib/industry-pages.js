import pages from '../data/industry-pages.json' with { type: 'json' }

export const INDUSTRY_PAGE_SLUGS = pages.map((page) => page.slug)

const NAV_LABELS = {
  'law-accounting': 'Law firms and accounting firms',
  'real-estate': 'Real estate agents and brokerages',
  'home-services': 'Home services and trades',
  dental: 'Dental practices',
  agency: 'PR and marketing agencies',
  coaches: 'Coaches and independent consultants',
  ecommerce: 'Shopify and WooCommerce stores',
}

export const INDUSTRY_PAGES = pages.map((page) => ({
  ...page,
  path: `/audit/${page.slug}`,
  canonical: `https://rishavmishra.com/audit/${page.slug}`,
  auditHref: `/audit?industry=${encodeURIComponent(page.slug)}`,
  navLabel: NAV_LABELS[page.slug] || page.seo_title,
}))

export function industryPageBySlug(slug) {
  return INDUSTRY_PAGES.find((page) => page.slug === slug) || null
}

export function industryPageFromPath(path) {
  const match = String(path || '').match(/^\/audit\/([^/]+)$/)
  return match ? industryPageBySlug(match[1]) : null
}

export function industryAuditHref(industryId) {
  return `/audit?industry=${encodeURIComponent(industryId)}`
}
