const DOMAIN_VOCABULARY = [
  "plastic",
  "plastics",
  "pet",
  "hdpe",
  "ldpe",
  "lldpe",
  "polypropylene",
  "pvc",
  "polymer",
  "flakes",
  "bottles",
  "metal",
  "metals",
  "aluminum",
  "aluminium",
  "steel",
  "ferrous",
  "copper",
  "brass",
  "paper",
  "cardboard",
  "corrugated",
  "occ",
  "office",
  "glass",
  "cullet",
  "flint",
  "amber",
  "ewaste",
  "electronics",
  "circuit",
  "batteries",
  "lithium",
  "tyres",
  "tires",
  "rubber",
  "crumb",
  "organic",
  "oil",
  "textiles",
  "cotton",
  "waste",
  "collection",
  "collections",
  "material",
  "materials",
  "grade",
  "grades",
  "listing",
  "listings",
  "marketplace",
  "requirement",
  "requirements",
  "offer",
  "offers",
  "transaction",
  "transactions",
  "traceability",
  "batch",
  "batches",
  "facility",
  "facilities",
  "company",
  "profile",
  "organization",
  "organisation",
  "recycler",
  "collector",
  "manufacturer",
  "lagos",
  "ikeja",
  "abuja",
  "nigeria",
  "published",
  "pending",
  "requested",
  "available",
  "verified",
];

/** Compute Optimal String Alignment (Damerau-Levenshtein) distance between two lowercase strings. */
export function damerauLevenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        val = Math.min(val, dp[i - 2][j - 2] + cost);
      }
      dp[i][j] = val;
    }
  }
  return dp[m][n];
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/i)
    .filter((token) => token.length >= 2);
}

/** Build a deduplicated lowercase word dictionary from workspace text + domain terms. */
export function buildSearchDictionary(texts: string[]): string[] {
  const words = new Set<string>(DOMAIN_VOCABULARY);
  for (const text of texts) {
    for (const token of tokenize(text)) {
      if (token.length >= 3) {
        words.add(token);
      }
    }
  }
  return Array.from(words);
}

export interface SearchCorrectionResult {
  originalQuery: string;
  correctedQuery: string;
  wasCorrected: boolean;
  corrections: Array<{ original: string; corrected: string }>;
}

/** Auto-correct misspelled words in a search query against the workspace dictionary. */
export function correctSearchQuery(query: string, dictionary: string[]): SearchCorrectionResult {
  const trimmed = query.trim();
  if (!trimmed) {
    return { originalQuery: query, correctedQuery: "", wasCorrected: false, corrections: [] };
  }

  const tokens = trimmed.split(/\s+/);
  const corrections: Array<{ original: string; corrected: string }> = [];

  const correctedTokens = tokens.map((rawToken) => {
    const clean = rawToken.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (clean.length < 3) return rawToken;

    // Exact or prefix match exists in dictionary — no correction needed.
    if (dictionary.some((word) => word === clean || word.startsWith(clean))) {
      return rawToken;
    }

    const maxDist = clean.length <= 4 ? 1 : clean.length <= 8 ? 2 : 3;
    let bestWord = "";
    let bestDist = maxDist + 1;

    for (const candidate of dictionary) {
      if (Math.abs(candidate.length - clean.length) > maxDist) continue;
      const dist = damerauLevenshtein(clean, candidate);
      if (dist < bestDist) {
        bestDist = dist;
        bestWord = candidate;
      } else if (dist === bestDist && bestWord) {
        // Tie-breaker: prefer same starting letter
        if (candidate[0] === clean[0] && bestWord[0] !== clean[0]) {
          bestWord = candidate;
        }
      }
    }

    if (bestWord && bestDist <= maxDist) {
      corrections.push({ original: rawToken, corrected: bestWord });
      return bestWord;
    }

    return rawToken;
  });

  const correctedQuery = correctedTokens.join(" ");
  return {
    originalQuery: trimmed,
    correctedQuery,
    wasCorrected: corrections.length > 0 && correctedQuery.toLowerCase() !== trimmed.toLowerCase(),
    corrections,
  };
}

/** Return true if all words in the query match the target text (exact substring or typo-tolerant). */
export function matchesFuzzyText(targetText: string, query: string, correctedQuery?: string): boolean {
  const effective = (correctedQuery || query).trim().toLowerCase();
  if (!effective) return true;

  const haystack = targetText.toLowerCase();
  if (haystack.includes(effective)) return true;

  const queryWords = tokenize(effective);
  if (!queryWords.length) return true;

  const targetWords = tokenize(haystack);

  return queryWords.every((qWord) => {
    if (haystack.includes(qWord)) return true;
    const maxDist = qWord.length <= 4 ? 1 : 2;
    return targetWords.some((tWord) => {
      if (Math.abs(tWord.length - qWord.length) > maxDist) return false;
      return damerauLevenshtein(qWord, tWord) <= maxDist;
    });
  });
}
