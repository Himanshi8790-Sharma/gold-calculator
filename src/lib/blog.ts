export interface BlogSection {
  readonly id: string;
  readonly heading: string;
  readonly paragraphs: readonly string[];
  readonly bullets?: readonly string[];
  readonly tip?: string;
}

export interface BlogFaq {
  readonly question: string;
  readonly answer: string;
}

export interface BlogPost {
  readonly slug: string;
  readonly title: string;
  readonly excerpt: string;
  readonly category: BlogCategory;
  readonly publishedAt: string;
  readonly updatedAt: string;
  readonly readTime: string;
  readonly author: string;
  readonly authorRole: string;
  readonly authorBio: string;
  readonly image: string;
  readonly imageAlt: string;
  readonly featured?: boolean;
  readonly tags: readonly string[];
  readonly keyTakeaways: readonly string[];
  readonly sections: readonly BlogSection[];
  readonly faqs: readonly BlogFaq[];
  readonly contentHtml?: string;
}

export const blogCategories = [
  "All",
  "Purity Guide",
  "Market Basics",
  "Buying Guide",
  "Selling Tips",
  "Weight Units",
  "US Gold Coins",
] as const;

export type BlogCategory = string;

/**
 * Static blog dataset preserved commented out below so it can be restored
 * if ever needed. Public blog pages now load published posts dynamically from
 * MySQL via `src/lib/blogDb.ts` (managed through `/admin/blogs/`).
 */
export const blogPosts: readonly BlogPost[] = [];

/*
const _preservedStaticBlogPosts: readonly BlogPost[] = [
  {
    slug: "how-gold-purity-is-measured-12k-to-24k",
    title:
      "How Gold Purity Is Measured: 12K, 14K, 16K, 18K, 22K & 24K Explained",
    excerpt:
      "Learn what karat stamps mean, how much pure gold each alloy holds, and how purity changes both durability and estimated melt value.",
    category: "Purity Guide",
    publishedAt: "2026-12-18",
    updatedAt: "2026-12-22",
    readTime: "5 min read",
    author: "GoldCalculator Editorial",
    authorRole: "Precious Metals Research Team",
    authorBio:
      "We publish clear, math-first guides on gold purity, spot pricing, weight conversions, and buying or selling gold transparently in the United States.",
    image: "/gold-purity-rings.jpg",
    imageAlt:
      "Four gold rings arranged from 14K to 24K showing progressively richer color",
    featured: true,
    tags: [
      "Gold Purity",
      "12K Gold",
      "14K Gold",
      "16K Gold",
      "18K Gold",
      "22K Gold",
      "24K Gold",
      "Karat Guide",
    ],
    keyTakeaways: [
      "Karat measures pure gold out of 24 equal parts (e.g., 18K = 18/24 = 75% gold).",
      "Lower karats mix in durable metals like copper and silver for daily wear strength.",
      "Melt value always depends on pure gold weight multiplied by the 24K spot rate per gram.",
    ],
    sections: [
      {
        id: "what-karat-means",
        heading: "What Karat Means on a Gold Stamp",
        paragraphs: [
          "Gold purity is measured in karats out of 24 equal parts. Pure theoretical gold is 24K, meaning 24 parts gold out of 24 (100% theoretical purity). Any karat below 24K is a gold alloy blended with metals such as copper, silver, or zinc for added strength.",
          "For example, an 18K ring contains 18 parts pure gold and 6 parts alloy metals, which equals 75% pure gold.",
        ],
      },
      {
        id: "common-karat-levels",
        heading: "Common Karat Levels Side by Side",
        paragraphs: [
          "Below are the six standard purity tiers supported across our Gold Calculator and Price Guide:",
        ],
        bullets: [
          "24K (100% theoretical): Pure gold benchmark for investment bars and 24K bullion coins.",
          "22K (91.67% pure): High-karat gold used in heritage jewelry and coins like the American Gold Eagle.",
          "18K (75% pure): Popular for fine designer jewelry balancing rich color and wear resistance.",
          "16K (66.67% pure): Mid-high karat alloy offering warmer color than 14K with extra hardness.",
          "14K (58.33% theoretical): The most common everyday jewelry standard in the United States.",
          "12K (50% pure): Half pure gold, commonly found in vintage and specialty durable pieces.",
        ],
      },
      {
        id: "how-purity-changes-estimate",
        heading: "How Purity Changes Your Estimate",
        paragraphs: [
          "When our calculator estimates melt value, it multiplies your net weight in grams by (Karat ÷ 24) to find the exact pure gold weight, then multiplies that by the 24K spot price per gram.",
        ],
        tip: "Always check the inner band of a ring or clasp of a chain for its stamped karat mark before estimating value.",
      },
    ],
    faqs: [
      {
        question: "Which gold karat is most common for US everyday jewelry?",
        answer:
          "14K gold (58.33% pure) is the most popular choice in the United States because it balances warm yellow color with strong scratch resistance for daily wear.",
      },
      {
        question: "Why is 24K gold rarely used for rings?",
        answer:
          "Pure 24K gold is very soft and bends or scratches easily, so jewelers alloy it with copper, silver, or zinc to create 14K, 16K, 18K, or 22K jewelry.",
      },
    ],
  },
  {
    slug: "gold-spot-price-vs-retail-price-explained",
    title: "Gold Spot Price vs. Retail Price: Why Dealer Quotes Differ",
    excerpt:
      "Spot price measures raw unfabricated gold, while retail prices include craftsmanship, dealer premiums, and applicable sales tax.",
    category: "Market Basics",
    publishedAt: "2026-12-15",
    updatedAt: "2026-12-22",
    readTime: "4 min read",
    author: "GoldCalculator Editorial",
    authorRole: "Precious Metals Research Team",
    authorBio:
      "We publish clear, math-first guides on gold purity, spot pricing, weight conversions, and buying or selling gold transparently in the United States.",
    image: "/gold-bullion.webp",
    imageAlt:
      "Stacked fine gold bullion bars representing wholesale spot pricing",
    tags: [
      "Spot Price",
      "Retail Price",
      "Gold Bullion",
      "Dealer Premiums",
      "Gold Market",
    ],
    keyTakeaways: [
      "Spot price is the live wholesale price for 1 troy oz (31.1035 g) of 24K gold.",
      "Retail quotes add labor, minting premiums, overhead, and applicable sales tax.",
      "Separating melt value from extras reveals the true spread on any quote.",
    ],
    sections: [
      {
        id: "what-is-spot-price",
        heading: "What Is the Gold Spot Price?",
        paragraphs: [
          "The spot price is the live global wholesale price for one troy ounce (31.1034768 grams) of pure 24K gold for immediate settlement. It serves as the starting benchmark for virtually every coin dealer, jeweler, and refiner.",
        ],
      },
      {
        id: "why-retail-is-higher",
        heading: "Why Retail Prices Are Higher Than Spot",
        paragraphs: [
          "Buying finished gold jewelry or small bullion coins almost always costs more than raw melt value because sellers cover several real-world expenses:",
        ],
        bullets: [
          "Making or fabrication charges for designing and casting jewelry.",
          "Minting and distribution premiums on coins and fractional bars.",
          "Dealer overhead, insurance, and assay verification costs.",
          "State or local sales tax where applicable (rules vary by US state and product type).",
        ],
      },
      {
        id: "compare-with-buy-mode",
        heading: "Using Buy Gold Mode to Compare Quotes",
        paragraphs: [
          "In our calculator’s Buy Gold mode, melt value stays cleanly separated from making charges, additional fees, and sales tax — making it easy to spot how much you are paying above raw gold value.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can you buy gold jewelry at exact spot price?",
        answer:
          "Rarely. Spot price covers raw unfabricated gold, whereas retail jewelry includes design labor, store overhead, and profit margins.",
      },
      {
        question: "Do bullion coins also carry a premium over spot?",
        answer:
          "Yes. Fractional coins (like 1/10 oz or 1/4 oz) typically carry higher percentage premiums than 1 oz coins or larger bars.",
      },
    ],
  },
  {
    slug: "how-to-calculate-gold-value-before-selling",
    title: "How to Calculate Your Gold Value Before Selling to a Dealer",
    excerpt:
      "A practical step-by-step checklist for weighing your gold, removing non-gold parts, and estimating a fair payout in Sell Gold mode.",
    category: "Selling Tips",
    publishedAt: "2026-12-12",
    updatedAt: "2026-12-22",
    readTime: "5 min read",
    author: "GoldCalculator Editorial",
    authorRole: "Precious Metals Research Team",
    authorBio:
      "We publish clear, math-first guides on gold purity, spot pricing, weight conversions, and buying or selling gold transparently in the United States.",
    image: "/gold-jewelry-scale.jpg",
    imageAlt: "Gold jewelry and coins weighed on a digital precision scale",
    tags: [
      "Selling Gold",
      "Sell Gold Mode",
      "Dealer Payout",
      "Scrap Gold",
      "Gold Jewelry",
    ],
    keyTakeaways: [
      "Sort jewelry by karat purity before weighing so mixed alloys are valued accurately.",
      "Exclude stones, pearls, and steel clasps from your scale measurement.",
      "Use Sell Gold mode to subtract dealer deductions (% or fixed) and additional fees.",
    ],
    sections: [
      {
        id: "group-by-karat",
        heading: "1. Group Items by Karat Purity",
        paragraphs: [
          "Never toss 14K, 18K, and 22K pieces into one lump estimate. Separate them by stamped purity so you can value each batch accurately.",
        ],
      },
      {
        id: "weigh-only-gold",
        heading: "2. Weigh Only the Gold Alloy",
        paragraphs: [
          "Gemstones, pearls, watch movements, and steel clasp springs add weight without adding gold value. Use a calibrated digital scale and switch our calculator unit to match your scale.",
        ],
      },
      {
        id: "understand-payouts",
        heading: "3. Understand Dealer Deductions & Payouts",
        paragraphs: [
          "Buyers typically offer below raw melt value to cover testing, refining costs, and business margins. Switch to Sell Gold mode in our calculator to subtract either a percentage or fixed dealer deduction plus any additional fees.",
        ],
        tip: "Compare at least two or three written quotes from reputable local coin shops or jewelers before selling.",
      },
    ],
    faqs: [
      {
        question: "Why do pawn shops and scrap buyers pay below melt value?",
        answer:
          "Dealers deduct a margin to cover assay testing, refining charges, market price risk, and operating costs.",
      },
      {
        question: "Is sales tax charged when I sell gold to a dealer?",
        answer:
          "Generally no — sales tax applies to retail purchases where required by state law, not when selling personal gold to a buyer. That is why Sell Gold mode omits sales tax.",
      },
    ],
  },
  {
    slug: "troy-ounce-vs-regular-ounce-for-gold",
    title: "Troy Ounce vs. Regular Ounce: The Weight Mistake to Avoid",
    excerpt:
      "A troy ounce weighs 31.1035 grams, nearly 10% heavier than a regular kitchen ounce. Here is why using the right unit matters.",
    category: "Weight Units",
    publishedAt: "2026-12-09",
    updatedAt: "2026-12-22",
    readTime: "3 min read",
    author: "GoldCalculator Editorial",
    authorRole: "Precious Metals Research Team",
    authorBio:
      "We publish clear, math-first guides on gold purity, spot pricing, weight conversions, and buying or selling gold transparently in the United States.",
    image: "/gold-bullion.webp",
    imageAlt: "Gold bullion bars measured using troy ounce standards",
    tags: [
      "Troy Ounce",
      "Weight Conversion",
      "Pennyweight",
      "DWT",
      "Grams",
      "Kilograms",
    ],
    keyTakeaways: [
      "1 troy ounce (oz t) equals 31.1034768 grams — nearly 10% heavier than 1 regular ounce.",
      "1 regular avoirdupois ounce equals 28.3495 grams.",
      "Always switch kitchen scales to grams before entering weights into a gold calculator.",
    ],
    sections: [
      {
        id: "two-different-ounces",
        heading: "Two Different Ounces",
        paragraphs: [
          "Most household scales in the United States measure avoirdupois (regular) ounces, where 1 oz equals about 28.3495 grams. Global gold markets, however, quote prices strictly in troy ounces (oz t), where 1 oz t equals exactly 31.1034768 grams.",
        ],
      },
      {
        id: "quick-conversions",
        heading: "Quick Conversion Reference",
        paragraphs: ["Keep these standard precious-metals equivalents handy:"],
        bullets: [
          "1 Troy Ounce (oz t) = 31.1034768 grams",
          "1 Troy Ounce (oz t) = 20 Pennyweight (DWT)",
          "1 Pennyweight (DWT) = 1.55517384 grams",
          "1 Kilogram (kg) = 1,000 grams (≈ 32.1507 oz t)",
        ],
        tip: "If your scale only measures regular ounces, switch it to grams before entering the number into the calculator.",
      },
    ],
    faqs: [
      {
        question: "How many grams are in 1 troy ounce of gold?",
        answer: "Exactly 31.1034768 grams (commonly rounded to 31.1035 g).",
      },
      {
        question: "What is a pennyweight (DWT)?",
        answer:
          "A pennyweight equals 1/20 of a troy ounce, or 1.55517384 grams — still widely used by US jewelers and coin shops.",
      },
    ],
  },
  {
    slug: "understanding-making-charges-and-dealer-deductions",
    title: "Understanding Making Charges, Additional Fees & Dealer Deductions",
    excerpt:
      "Know which extra charges raise your purchase price and which deductions lower your payout when selling gold jewelry or coins.",
    category: "Buying Guide",
    publishedAt: "2026-12-05",
    updatedAt: "2026-12-22",
    readTime: "4 min read",
    author: "GoldCalculator Editorial",
    authorRole: "Precious Metals Research Team",
    authorBio:
      "We publish clear, math-first guides on gold purity, spot pricing, weight conversions, and buying or selling gold transparently in the United States.",
    image: "/gold-jewelry-scale.jpg",
    imageAlt:
      "Detailed gold necklace, bangles, and rings representing craftsmanship charges",
    tags: [
      "Making Charges",
      "Additional Fees",
      "Dealer Deduction",
      "Buying Guide",
      "Sales Tax",
    ],
    keyTakeaways: [
      "Making charges can be quoted as fixed dollars, a percentage of melt, or per gram.",
      "In Sell Gold mode, dealer deductions (% or fixed) and fees reduce raw melt value.",
      "Fees and taxes never change the underlying pure gold melt value.",
    ],
    sections: [
      {
        id: "three-making-charge-types",
        heading: "Three Ways Making Charges Are Quoted",
        paragraphs: [
          "When buying jewelry, making or fabrication charges cover design and labor. Jewelers quote them in one of three ways — all supported in our Advanced Options panel:",
        ],
        bullets: [
          "Fixed amount: A flat dollar fee for the finished piece.",
          "Percentage: A share of the raw gold melt value (common for intricate designs).",
          "Per gram: A labor charge multiplied by the item’s alloy weight.",
        ],
      },
      {
        id: "sell-mode-deductions",
        heading: "Deductions When Selling Gold",
        paragraphs: [
          "In Sell Gold mode, making charges and sales tax are replaced by Dealer Deduction (% or fixed currency amount) and optional Additional Fees such as assay or melting fees. Our calculator clamps payouts at zero so results never display a misleading negative total.",
        ],
      },
    ],
    faqs: [
      {
        question: "Do you get making charges back when you sell jewelry?",
        answer:
          "Typically no. Scrap and bullion buyers pay based on the recoverable pure gold content rather than original craftsmanship labor.",
      },
    ],
  },
  {
    slug: "american-gold-eagle-vs-gold-buffalo-purity",
    title: "American Gold Eagle vs. Gold Buffalo: Purity, Weight & Melt Value",
    excerpt:
      "Both 1 oz US Mint coins hold exactly 1 troy ounce of pure gold — even though the 22K Gold Eagle weighs more on a scale.",
    category: "US Gold Coins",
    publishedAt: "2026-12-01",
    updatedAt: "2026-12-22",
    readTime: "4 min read",
    author: "GoldCalculator Editorial",
    authorRole: "Precious Metals Research Team",
    authorBio:
      "We publish clear, math-first guides on gold purity, spot pricing, weight conversions, and buying or selling gold transparently in the United States.",
    image: "/gold-purity-rings.jpg",
    imageAlt: "Comparison of 22K and 24K yellow gold alloys",
    tags: [
      "American Gold Eagle",
      "Gold Buffalo",
      "US Mint Coins",
      "Fine Gold",
      "22K vs 24K",
    ],
    keyTakeaways: [
      "Both 1 oz coins contain a government-guaranteed 1.000 troy oz of pure gold.",
      "The 22K Gold Eagle weighs 33.931 g gross because silver and copper are added for durability.",
      "The 24K Gold Buffalo weighs 31.108 g gross (.9999 fine gold).",
    ],
    sections: [
      {
        id: "why-both-have-1oz",
        heading: "Why Both Coins Contain 1 oz of Pure Gold",
        paragraphs: [
          "The 1 oz American Gold Buffalo is minted from 24K (.9999 fine) gold, giving it a gross weight around 31.108 grams. The 1 oz American Gold Eagle is struck in durable 22K (91.67% gold, 3% silver, 5.33% copper), so the U.S. Mint adds alloy metals on top of a full troy ounce of pure gold — bringing its gross weight to about 33.931 grams.",
        ],
      },
      {
        id: "value-by-fine-gold",
        heading: "Always Value Coins by Fine Gold Content",
        paragraphs: [
          "A common mistake is typing a Gold Eagle’s gross weight into a 22K formula or assuming it contains less than 1 oz of pure gold. Because the U.S. government guarantees its exact fine gold content, a 1 oz Eagle and a 1 oz Buffalo have the exact same raw melt value at spot price.",
        ],
        bullets: [
          "1 oz Gold Eagle: 1.000 oz t fine gold (33.931 g gross)",
          "1/2 oz Gold Eagle: 0.500 oz t fine gold (16.966 g gross)",
          "1/4 oz Gold Eagle: 0.250 oz t fine gold (8.483 g gross)",
          "1/10 oz Gold Eagle: 0.100 oz t fine gold (3.393 g gross)",
          "1 oz Gold Buffalo: 1.000 oz t fine gold (31.108 g gross)",
        ],
      },
    ],
    faqs: [
      {
        question: "Which coin is more durable for handling?",
        answer:
          "The 22K American Gold Eagle is slightly harder and more scratch-resistant than the 24K American Gold Buffalo because of its copper and silver alloy.",
      },
      {
        question: "Do both coins have the same melt value?",
        answer:
          "Yes. Both 1 oz versions contain exactly 1.000 troy oz of pure gold, so their raw melt value equals the live 24K spot price per troy ounce.",
      },
    ],
  },
] as const;
*/

export function getBlogCategorySlug(category: BlogCategory): string {
  return category
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getAllBlogCategories(): readonly BlogCategory[] {
  return blogCategories.filter((category) => category !== "All");
}

export function getBlogCategoryBySlug(
  categorySlug: string,
): BlogCategory | undefined {
  return getAllBlogCategories().find(
    (category) => getBlogCategorySlug(category) === categorySlug,
  );
}

export function getBlogCategoryPath(category: "All" | BlogCategory): string {
  if (category === "All") return "/blog/";
  return `/blog/category/${getBlogCategorySlug(category)}/`;
}

export function getBlogPostPath(
  post: Pick<BlogPost, "category" | "slug">,
): string {
  return `/blog/category/${post.slug}/`;
}

export function getAllBlogPosts(): readonly BlogPost[] {
  return blogPosts;
}

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return blogPosts.find((post) => post.slug === slug);
}

export function getBlogPostByCategoryAndSlug(
  categorySlug: string,
  slug: string,
): BlogPost | undefined {
  return blogPosts.find(
    (post) =>
      getBlogCategorySlug(post.category) === categorySlug && post.slug === slug,
  );
}

export function getRelatedBlogPosts(
  currentSlug: string,
  limit = 3,
): BlogPost[] {
  const current = getBlogPostBySlug(currentSlug);
  const others = blogPosts.filter((post) => post.slug !== currentSlug);
  if (!current) return others.slice(0, limit);
  const sameCategory = others.filter(
    (post) => post.category === current.category,
  );
  const differentCategory = others.filter(
    (post) => post.category !== current.category,
  );
  return [...sameCategory, ...differentCategory].slice(0, limit);
}

export function getAdjacentBlogPosts(currentSlug: string): {
  prev: BlogPost | null;
  next: BlogPost | null;
} {
  const index = blogPosts.findIndex((post) => post.slug === currentSlug);
  if (index === -1) return { prev: null, next: null };
  return {
    prev: index > 0 ? blogPosts[index - 1] : null,
    next: index < blogPosts.length - 1 ? blogPosts[index + 1] : null,
  };
}

export function formatBlogDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (!Number.isFinite(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(parsed);
}
