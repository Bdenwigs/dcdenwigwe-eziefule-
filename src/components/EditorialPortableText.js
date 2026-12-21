import Link from 'next/link';
import { PortableText } from '@portabletext/react';

const INBOUND_HOSTNAMES = new Set(['dcdenwigwe.com', 'www.dcdenwigwe.com']);

const EDITORIAL_LINK_STYLES = `
  .content-readable a.editorial-prose-link,
  a.editorial-prose-link {
    color: #004a99;
    text-decoration: underline;
    text-underline-offset: 3px;
    text-decoration-thickness: 1.5px;
    font-weight: 500;
    transition: color 0.2s ease, text-decoration-thickness 0.2s ease;
  }

  .content-readable a.editorial-prose-link:hover,
  a.editorial-prose-link:hover {
    color: #002d5e;
    text-decoration-thickness: 2px;
  }

  .content-readable a.editorial-prose-link:focus-visible,
  a.editorial-prose-link:focus-visible {
    color: #002d5e;
    outline: 2px solid #004a99;
    outline-offset: 2px;
    border-radius: 2px;
  }
`;

function resolveLinkTarget(rawHref) {
  if (typeof rawHref !== 'string') return { kind: 'invalid' };
  const href = rawHref.trim();
  if (!href) return { kind: 'invalid' };

  if (href.startsWith('/') && !href.startsWith('//')) {
    return { kind: 'inbound', href };
  }

  if (href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) {
    return { kind: 'direct', href };
  }

  if (href.startsWith('http://') || href.startsWith('https://') || href.startsWith('//')) {
    try {
      const normalizedInput = href.startsWith('//') ? `https:${href}` : href;
      const parsed = new URL(normalizedInput);
      const hostname = parsed.hostname.toLowerCase();

      if (INBOUND_HOSTNAMES.has(hostname)) {
        const internalPath = `${parsed.pathname || '/'}${parsed.search}${parsed.hash}`;
        return { kind: 'inbound', href: internalPath || '/' };
      }

      return { kind: 'outbound', href };
    } catch {
      return { kind: 'invalid' };
    }
  }

  return { kind: 'invalid' };
}

const editorialPortableTextComponents = {
  marks: {
    link: ({ children, value }) => {
      const resolved = resolveLinkTarget(value?.href);

      if (resolved.kind === 'inbound') {
        return (
          <Link href={resolved.href} className="editorial-prose-link">
            {children}
          </Link>
        );
      }

      if (resolved.kind === 'outbound') {
        return (
          <a
            href={resolved.href}
            target="_blank"
            rel="noopener noreferrer"
            className="editorial-prose-link"
          >
            {children}
          </a>
        );
      }

      if (resolved.kind === 'direct') {
        return (
          <a href={resolved.href} className="editorial-prose-link">
            {children}
          </a>
        );
      }

      return <span>{children}</span>;
    },
  },
};

/**
 * Dedicated PortableText renderer for Article and Case Study detail pages.
 * Renders inbound links via Next.js Link and outbound links safely in a new tab.
 */
export default function EditorialPortableText({ value }) {
  return (
    <>
      <style href="editorial-prose-link" precedence="default">
        {EDITORIAL_LINK_STYLES}
      </style>
      <PortableText value={value} components={editorialPortableTextComponents} />
    </>
  );
}
