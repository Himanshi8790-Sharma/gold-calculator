import type { Metadata } from "next";
import JsonLd from "@/components/common/JsonLd";
import AboutPageView from "@/components/pages/AboutPageView";
import {
  breadcrumbSchema,
  buildPageMetadata,
  jsonLdGraph,
  webPageSchema,
} from "@/lib/seo";

const title = "About Us";
const description =
  "Learn about GoldCalculator.us.com — a free, transparent, no-sign-up tool for estimating gold jewelry and bullion value using live market rates.";

export const metadata: Metadata = buildPageMetadata({
  title,
  description,
  path: "/about/",
});

const structuredData = jsonLdGraph([
  webPageSchema({
    type: "AboutPage",
    name: title,
    description,
    path: "/about/",
  }),
  breadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "About Us", path: "/about/" },
  ]),
]);

export default function AboutPage() {
  return (
    <>
      <AboutPageView />
      <JsonLd data={structuredData} />
    </>
  );
}
