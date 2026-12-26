import type { Metadata } from "next";
import JsonLd from "@/components/common/JsonLd";
import HomePageView from "@/components/pages/HomePageView";
import { homeFaqs } from "@/lib/gold";
import {
  buildPageMetadata,
  faqSchema,
  jsonLdGraph,
  webPageSchema,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

const pageTitle =
  "Gold Calculator – Live Gold Value by Weight & Purity | GoldCalculator.us.com";
const pageDescription =
  "Calculate the value of 12K, 14K, 16K, 18K, 22K, or 24K gold by weight and live US spot price. Switch between Buy Gold and Sell Gold estimates instantly.";

export const metadata: Metadata = buildPageMetadata({
  title: pageTitle,
  description: pageDescription,
  path: "/",
  useAbsoluteTitle: true,
});

const structuredData = jsonLdGraph([
  webPageSchema({
    type: "WebPage",
    name: pageTitle,
    description: pageDescription,
    path: "/",
  }),
  faqSchema(homeFaqs),
]);

export default function HomePage() {
  return (
    <>
      <HomePageView />
      <JsonLd data={structuredData} />
    </>
  );
}
