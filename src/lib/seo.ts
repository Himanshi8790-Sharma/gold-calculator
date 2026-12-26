import type { Metadata } from "next";

export const PREFERRED_HOST = "goldscalculator.us.com";
export const SITE_URL = `https://${PREFERRED_HOST}`;
export const SITE_NAME = "GoldCalculator.us.com";
// export const SITE_EMAIL = 'contact@GoldCalculator.us.com'
export const DEFAULT_OG_IMAGE = "/gold-bullion.webp";
export const DEFAULT_OG_IMAGE_ALT =
  "Stacked fine gold bullion bars representing live gold valuation";

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const WEBAPP_ID = `${SITE_URL}/#webapp`;

/**
 * Produces a consistent trailing-slash canonical URL on the preferred domain.
 */
export function absoluteUrl(path: string = "/"): string {
  if (/^https?:\/\//i.test(path)) return path;
  const clean = path.split("#")[0].split("?")[0].trim();
  if (!clean || clean === "/") return `${SITE_URL}/`;
  const withLeading = clean.startsWith("/") ? clean : `/${clean}`;
  const withTrailing = withLeading.endsWith("/")
    ? withLeading
    : `${withLeading}/`;
  return `${SITE_URL}${withTrailing}`;
}

interface PageMetadataInput {
  title: string;
  description: string;
  path: string;
  ogType?: "website" | "article";
  image?: string;
  imageAlt?: string;
  publishedTime?: string;
  modifiedTime?: string;
  noIndex?: boolean;
  useAbsoluteTitle?: boolean;
}

export function buildPageMetadata({
  title,
  description,
  path,
  ogType = "website",
  image = DEFAULT_OG_IMAGE,
  imageAlt = DEFAULT_OG_IMAGE_ALT,
  publishedTime,
  modifiedTime,
  noIndex = false,
  useAbsoluteTitle = false,
}: PageMetadataInput): Metadata {
  const canonical = absoluteUrl(path);
  const fullImage = absoluteUrlImage(image);
  const socialTitle = useAbsoluteTitle ? title : `${title} | ${SITE_NAME}`;

  return {
    title: useAbsoluteTitle ? { absolute: title } : title,
    description,
    alternates: noIndex ? undefined : { canonical },
    robots: noIndex
      ? { index: false, follow: true }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        },
    openGraph: {
      title: socialTitle,
      description,
      url: canonical,
      siteName: SITE_NAME,
      locale: "en_US",
      type: ogType,
      ...(ogType === "article" && publishedTime ? { publishedTime } : {}),
      ...(ogType === "article" && modifiedTime ? { modifiedTime } : {}),
      images: [
        {
          url: fullImage,
          alt: imageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [fullImage],
    },
  };
}

export function absoluteUrlImage(src: string): string {
  if (/^https?:\/\//i.test(src)) return src;
  const withLeading = src.startsWith("/") ? src : `/${src}`;
  return `${SITE_URL}${withLeading}`;
}

export function organizationSchema() {
  return {
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    // email: SITE_EMAIL,
    logo: {
      "@type": "ImageObject",
      url: absoluteUrlImage("/logo.webp"),
    },
  };
}

export function websiteSchema() {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    inLanguage: "en-US",
    publisher: { "@id": ORGANIZATION_ID },
  };
}

export function webApplicationSchema() {
  return {
    "@type": "WebApplication",
    "@id": WEBAPP_ID,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript",
    inLanguage: "en-US",
    description:
      "Estimate gold value by weight, purity, and spot price, with optional making charges, dealer deductions, and tax.",
    publisher: { "@id": ORGANIZATION_ID },
    offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
  };
}

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function breadcrumbSchema(items: readonly BreadcrumbItem[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function webPageSchema({
  type = "WebPage",
  name,
  description,
  path,
}: {
  type?: "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage";
  name: string;
  description: string;
  path: string;
}) {
  const url = absoluteUrl(path);
  return {
    "@type": type,
    "@id": `${url}#webpage`,
    url,
    name,
    description,
    inLanguage: "en-US",
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": ORGANIZATION_ID },
  };
}

export function faqSchema(
  items: ReadonlyArray<{ readonly question: string; readonly answer: string }>,
) {
  return {
    "@type": "FAQPage",
    mainEntity: items.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };
}

export function jsonLdGraph(nodes: readonly Record<string, unknown>[]) {
  return {
    "@context": "https://schema.org",
    "@graph": nodes,
  };
}
