import type { Metadata } from "next";
import JsonLd from "@/components/common/JsonLd";
import ContactPageView from "@/components/pages/ContactPageView";
import {
  breadcrumbSchema,
  buildPageMetadata,
  jsonLdGraph,
  webPageSchema,
} from "@/lib/seo";

const title = "Contact Us";
const description =
  "Contact GoldCalculator.us.com with questions, feedback, or suggestions about our live gold value calculator and pricing guides.";

export const metadata: Metadata = buildPageMetadata({
  title,
  description,
  path: "/contact-us/",
});

const structuredData = jsonLdGraph([
  webPageSchema({
    type: "ContactPage",
    name: title,
    description,
    path: "/contact-us/",
  }),
  breadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Contact Us", path: "/contact-us/" },
  ]),
]);

export default function ContactUsPage() {
  return (
    <>
      <ContactPageView />
      <JsonLd data={structuredData} />
    </>
  );
}
