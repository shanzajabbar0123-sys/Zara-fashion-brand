import Fuse from "fuse.js";

// Semantic concept clusters for fashion intent matching (Vector-like embeddings simulation)
const FASHION_VECTORS = {
  formal: ["suit", "blazer", "tailored", "office", "trousers", "silk", "shirt", "elegant", "structured", "evening"],
  winter: ["wool", "coat", "trench", "knit", "sweater", "cashmere", "jacket", "velvet", "warm", "layer"],
  summer: ["linen", "cotton", "breezy", "floral", "dress", "light", "resort", "pastel", "midi", "sleeveless"],
  party: ["sequin", "satin", "gown", "velvet", "metallic", "heels", "evening", "cocktail", "glamour", "black"],
  casual: ["denim", "jeans", "t-shirt", "relaxed", "oversized", "basic", "cotton", "everyday", "sneakers"],
};

const computeSemanticScore = (query, product) => {
  if (!query) return 0;
  const qWords = query.toLowerCase().split(/\s+/);
  const text = `${product.name} ${product.category} ${product.description} ${(product.tags || []).join(" ")}`.toLowerCase();

  let score = 0;
  for (const [concept, keywords] of Object.entries(FASHION_VECTORS)) {
    const queryMatchesConcept = qWords.some((w) => concept.includes(w) || keywords.some((k) => k.includes(w)));
    if (queryMatchesConcept) {
      const productMatches = keywords.filter((k) => text.includes(k)).length;
      score += productMatches * 0.15;
    }
  }
  return Math.min(score, 1);
};

export const runHybridSearch = (products, { query = "", category = "ALL", maxPrice = 100000, sortBy = "newest" }) => {
  let filtered = products.filter((p) => {
    const matchCategory = category === "ALL" || p.category?.toUpperCase() === category;
    const matchPrice = Number(p.price) <= Number(maxPrice);
    return matchCategory && matchPrice;
  });

  if (query.trim() !== "") {
    const q = query.trim().toLowerCase();

    // 1. Fuzzy Search via Fuse.js
    const fuse = new Fuse(filtered, {
      keys: ["name", "category", "description", "tags"],
      threshold: 0.4,
      includeScore: true,
    });
    const fuseResults = fuse.search(q);
    const fuseMap = new Map(fuseResults.map((r) => [r.item.id, 1 - (r.score || 0)]));

    // 2. Combine Keyword + Fuzzy + Semantic Vector Score
    filtered = filtered
      .map((product) => {
        const keywordScore =
          product.name.toLowerCase().includes(q) || product.description?.toLowerCase().includes(q) ? 0.5 : 0;
        const fuzzyScore = (fuseMap.get(product.id) || 0) * 0.35;
        const semanticScore = computeSemanticScore(q, product) * 0.45;
        const totalRelevance = keywordScore + fuzzyScore + semanticScore;
        return { ...product, _relevance: totalRelevance };
      })
      .filter((p) => p._relevance > 0.12)
      .sort((a, b) => b._relevance - a._relevance);
  } else {
    // 3. Sorting when no search query
    if (sortBy === "price-asc") filtered.sort((a, b) => Number(a.price) - Number(b.price));
    if (sortBy === "price-desc") filtered.sort((a, b) => Number(b.price) - Number(a.price));
  }

  return filtered;
};