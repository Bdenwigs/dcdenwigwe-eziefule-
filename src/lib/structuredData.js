export const SITE_URL = 'https://www.dcdenwigwe.com';

export const AREA_SERVED_HUBS = [
  { '@type': 'City', name: 'Owerri' },
  { '@type': 'AdministrativeArea', name: 'Imo State' },
  { '@type': 'City', name: 'Port Harcourt' },
  { '@type': 'AdministrativeArea', name: 'Rivers State' },
  { '@type': 'City', name: 'Abuja' },
  { '@type': 'City', name: 'Lagos' },
  { '@type': 'Country', name: 'Nigeria' },
];

/**
 * Serializes a JSON-LD payload safely for inline <script type="application/ld+json">.
 */
export function serializeJsonLd(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

/**
 * Builds a schema.org BreadcrumbList from [{ name, path }] items.
 */
export function buildBreadcrumbJsonLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.path.startsWith('http') ? item.path : `${SITE_URL}${item.path}`,
    })),
  };
}
