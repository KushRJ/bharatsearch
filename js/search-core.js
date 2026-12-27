// BharatSearch core — pure search logic, no DOM, no network.
//
// Honest technique labelling: this is transliteration normalisation +
// hand-built dictionaries (Hinglish synonyms, stopwords, domain expansion)
// + edit-distance fuzzy matching + rule-based intent parsing. It is NOT an
// LLM, NOT embeddings, and NOT learned ranking. See README for the
// production upgrade path (multilingual embeddings, IndicTrans-style
// transliteration models, learned-to-rank).

// ---------------------------------------------------------------------------
// 1. Devanagari → Latin transliteration
// ---------------------------------------------------------------------------

// Word-level map for common catalogue / shopping terms. Word-level mapping
// is deliberate: it normalises spelling variants (लाल → "lal", not "laal")
// straight to the Hinglish form the synonym dictionary understands.
export const DEVANAGARI_WORDS = {
  "लाल": "lal", "काला": "kala", "काली": "kali", "सफेद": "safed", "नीला": "neela",
  "नीली": "neeli", "हरा": "hara", "हरी": "hari", "पीला": "peela", "पीली": "peeli",
  "गुलाबी": "gulabi", "भूरा": "bhura", "नारंगी": "narangi", "बैंगनी": "baingani",
  "जूते": "jute", "जूता": "juta", "जूती": "juti", "चप्पल": "chappal", "सैंडल": "sandal",
  "कपड़े": "kapde", "कपड़ा": "kapda", "कुर्ता": "kurta", "शर्ट": "shirt", "पैंट": "pant",
  "साड़ी": "sari", "जैकेट": "jacket", "फोन": "phone", "मोबाइल": "mobile",
  "घड़ी": "ghadi", "बैग": "bag", "कुर्सी": "kursi", "मेज": "mez", "मेज़": "mez",
  "बिस्तर": "bistar", "रसोई": "rasoi", "बर्तन": "bartan", "कुकर": "cooker",
  "कंबल": "kambal", "तकिया": "takiya", "पंखा": "pankha", "दीया": "diya",
  "चाहिए": "chahiye", "सस्ता": "sasta", "सस्ती": "sasti", "महंगा": "mehenga",
  "महंगी": "mehngi", "नीचे": "neeche", "ऊपर": "upar", "के": "ke", "की": "ki",
  "का": "ka", "में": "mein", "से": "se", "और": "aur", "क्या": "kya", "है": "hai",
  "मुझे": "mujhe", "दिखाओ": "dikhao", "बताओ": "batao", "कब": "kab", "होगी": "hogi",
  "वापसी": "wapsi", "रिटर्न": "return", "पॉलिसी": "policy", "डिलीवरी": "delivery",
  "वारंटी": "warranty", "कैश": "cash", "भुगतान": "bhugtan", "मुफ़्त": "muft",
  "मुफ्त": "muft", "ऑफर": "offer", "छूट": "chhoot", "टीवी": "tv",
  "हेडफोन": "headphone", "चार्जर": "charger", "लैपटॉप": "laptop",
  "महिला": "mahila", "पुरुष": "purush", "बच्चा": "baccha", "बच्चे": "bacche",
  "दौड़": "daud", "खेल": "khel", "घर": "ghar", "सर्दी": "sardi", "बारिश": "baarish",
  "शादी": "shaadi", "पता": "pata", "खराब": "kharab", "कीमत": "keemat",
  "रुपये": "rupaye", "रुपए": "rupaye", "तक": "tak", "अच्छा": "accha",
  "नया": "naya", "बड़ा": "bada", "छोटा": "chhota", "डब्बा": "dabba",
};

// Character-level fallback for Devanagari words not in the dictionary.
// Approximate (inherent-vowel handling is simplified) — good enough to
// feed the fuzzy matcher, and honestly labelled as such.
const DEVANAGARI_CHARS = {
  "अ": "a", "आ": "aa", "इ": "i", "ई": "ee", "उ": "u", "ऊ": "oo", "ए": "e", "ऐ": "ai",
  "ओ": "o", "औ": "au", "क": "k", "ख": "kh", "ग": "g", "घ": "gh", "ङ": "ng",
  "च": "ch", "छ": "chh", "ज": "j", "झ": "jh", "ञ": "ny", "ट": "t", "ठ": "th",
  "ड": "d", "ढ": "dh", "ण": "n", "त": "t", "थ": "th", "द": "d", "ध": "dh",
  "न": "n", "प": "p", "फ": "ph", "ब": "b", "भ": "bh", "म": "m", "य": "y",
  "र": "r", "ल": "l", "व": "v", "श": "sh", "ष": "sh", "स": "s", "ह": "h",
  "ा": "a", "ि": "i", "ी": "ee", "ु": "u", "ू": "oo", "े": "e", "ै": "ai",
  "ो": "o", "ौ": "au", "ं": "n", "ँ": "n", "ः": "h", "्": "", "़": "",
  "०": "0", "१": "1", "२": "2", "३": "3", "४": "4", "५": "5", "६": "6",
  "७": "7", "८": "8", "९": "9",
};

const DEVANAGARI_RE = /[\u0900-\u097F]/;

export function hasDevanagari(text) {
  return DEVANAGARI_RE.test(String(text ?? ""));
}

/** Transliterate Devanagari words in `text` to Latin (Hinglish) form. */
export function transliterate(text) {
  return String(text ?? "")
    .split(/(\s+)/)
    .map((part) => {
      if (!hasDevanagari(part)) return part;
      const stripped = part.replace(/[।,.!?;:()"']/g, "");
      if (DEVANAGARI_WORDS[stripped]) return DEVANAGARI_WORDS[stripped];
      return [...stripped].map((ch) => DEVANAGARI_CHARS[ch] ?? "").join("");
    })
    .join("");
}

// ---------------------------------------------------------------------------
// 2. Dictionaries: synonyms, stopwords, expansion, typo aliases
// ---------------------------------------------------------------------------

// canonical concept → surface forms (English + Hinglish + variants)
const SYNONYM_GROUPS = {
  red: ["red", "lal", "laal"],
  black: ["black", "kala", "kaala", "kali"],
  white: ["white", "safed"],
  blue: ["blue", "neela", "neeli", "nila"],
  green: ["green", "hara", "hari"],
  yellow: ["yellow", "peela", "peeli", "pila"],
  pink: ["pink", "gulabi"],
  brown: ["brown", "bhura"],
  orange: ["orange", "narangi"],
  purple: ["purple", "violet", "baingani"],
  grey: ["grey", "gray"],
  maroon: ["maroon"],
  shoes: ["shoes", "shoe", "jute", "juta", "joote", "juti"],
  sneakers: ["sneakers", "sneaker"],
  sandal: ["sandal", "sandals"],
  chappal: ["chappal"],
  slipper: ["slipper", "slippers"],
  footwear: ["footwear"],
  clothing: ["clothing", "clothes", "kapde", "kapda"],
  kurta: ["kurta"],
  shirt: ["shirt"],
  sari: ["sari", "saree"],
  jeans: ["jeans", "jean"],
  tshirt: ["tshirt", "t-shirt", "tee"],
  dress: ["dress"],
  jacket: ["jacket"],
  pant: ["pant", "pants", "trouser", "trousers"],
  phone: ["phone", "mobile", "smartphone"],
  tv: ["tv", "television"],
  headphone: ["headphone", "headphones"],
  earbuds: ["earbuds", "earbud"],
  laptop: ["laptop", "computer"],
  charger: ["charger"],
  watch: ["watch", "smartwatch", "ghadi"],
  speaker: ["speaker"],
  electronics: ["electronics", "electronic", "gadget", "gadgets"],
  chair: ["chair", "kursi"],
  table: ["table", "mez", "desk"],
  bed: ["bed", "bistar"],
  lamp: ["lamp", "diya", "light"],
  blanket: ["blanket", "kambal"],
  pillow: ["pillow", "takiya"],
  kitchen: ["kitchen", "rasoi"],
  cooker: ["cooker"],
  fan: ["fan", "pankha"],
  storage: ["storage", "dabba"],
  home: ["home", "ghar", "household"],
  women: ["women", "woman", "ladies", "female", "mahila"],
  men: ["men", "man", "gents", "male", "purush"],
  kids: ["kids", "kid", "children", "baccha", "bacche"],
  running: ["running", "daud", "jogging"],
  sports: ["sports", "sport", "khel"],
  winter: ["winter", "sardi"],
  wedding: ["wedding", "shaadi", "festive"],
  return: ["return", "returns", "wapsi"],
  refund: ["refund"],
  delivery: ["delivery", "shipping"],
  cod: ["cod"],
  cash: ["cash"],
  warranty: ["warranty", "guarantee"],
  exchange: ["exchange", "badli", "replace", "replacement"],
  tracking: ["tracking", "track"],
  payment: ["payment", "bhugtan", "pay"],
  damaged: ["damaged", "broken", "kharab", "defective"],
  address: ["address", "pata"],
  offer: ["offer", "offers", "coupon", "discount", "chhoot", "sale"],
  policy: ["policy"],
  order: ["order"],
  size: ["size"],
  upi: ["upi"],
  card: ["card"],
  cheap: ["cheap", "sasta", "sasti", "budget", "affordable"],
  expensive: ["expensive", "mehenga", "mehngi", "premium"],
};

export const SYNONYMS = {};
for (const [canonical, forms] of Object.entries(SYNONYM_GROUPS)) {
  for (const form of forms) SYNONYMS[form] = canonical;
}

export const COLOURS = new Set([
  "red", "black", "white", "blue", "green", "yellow", "pink", "brown",
  "orange", "purple", "grey", "maroon",
]);

// Domain expansion: related concepts matched at lower weight.
export const EXPANSIONS = {
  sneakers: ["shoes", "footwear"],
  shoes: ["sneakers", "footwear"],
  sandal: ["chappal", "footwear"],
  chappal: ["sandal", "slipper", "footwear"],
  slipper: ["chappal", "footwear"],
  footwear: ["shoes", "sneakers", "sandal", "chappal"],
  phone: ["electronics"],
  clothing: ["kurta", "shirt", "sari", "jeans", "tshirt", "dress", "jacket"],
  kitchen: ["cooker"],
  bed: ["pillow"],
  return: ["refund", "exchange"],
  delivery: ["tracking"],
  cash: ["cod"],
  cod: ["cash", "payment"],
  payment: ["upi", "card", "cod"],
};

// Concept → catalogue category intent.
export const CATEGORY_INTENT = {
  shoes: "footwear", sneakers: "footwear", sandal: "footwear",
  chappal: "footwear", slipper: "footwear", footwear: "footwear",
  clothing: "clothing", kurta: "clothing", shirt: "clothing",
  sari: "clothing", jeans: "clothing", tshirt: "clothing",
  dress: "clothing", jacket: "clothing", pant: "clothing",
  phone: "electronics", tv: "electronics", headphone: "electronics",
  earbuds: "electronics", laptop: "electronics", charger: "electronics",
  watch: "electronics", speaker: "electronics", electronics: "electronics",
  chair: "home", table: "home", bed: "home", lamp: "home",
  blanket: "home", pillow: "home", kitchen: "home", cooker: "home",
  fan: "home", storage: "home", home: "home",
};

// Help intent: these concepts mean the user probably wants an FAQ card.
export const HELP_CONCEPTS = new Set([
  "return", "refund", "delivery", "cod", "warranty", "exchange",
  "tracking", "payment", "damaged", "address", "offer", "policy",
]);

export const STOPWORDS = new Set([
  // English
  "the", "a", "an", "for", "me", "show", "find", "buy", "want", "need",
  "please", "i", "my", "with", "in", "on", "of", "to", "and", "or", "is",
  "are", "what", "how", "can", "do", "does", "available", "get", "give",
  "looking", "search", "best", "good", "new", "top", "under", "below",
  "above", "over", "than", "less", "more", "upto", "between", "price",
  "rs", "inr", "rupees", "rupee", "only", "any", "some", "this", "that",
  // Hinglish
  "chahiye", "chahie", "hai", "hain", "kya", "mujhe", "dikhao", "dikha",
  "batao", "bata", "ke", "ki", "ka", "mein", "se", "aur", "bhi", "wala",
  "wali", "wale", "lena", "kharidna", "milega", "hoga", "hogi", "karo",
  "kar", "kab", "accha", "naya", "rupaye", "tak", "neeche", "upar",
  "keemat", "paise", "do", "chahte", "bhai", "yaar",
]);

// Common misspellings whose edit distance to the intended word is > 2
// (phonetic spellings like "mobail"). Checked before fuzzy matching and
// reported as fuzzy corrections in the explanation chips.
export const TYPO_ALIASES = {
  mobail: "mobile", sneekers: "sneakers", shose: "shoes", shooes: "shoes",
  phon: "phone", kurtaa: "kurta", kapdey: "kapde", saste: "sasta",
  chappal2: "chappal", hedphone: "headphone", labtop: "laptop",
  warrenty: "warranty", delivary: "delivery", retun: "return",
};

// Hinglish markers for language detection (Latin-script Hindi words).
const HINGLISH_MARKERS = new Set([
  "lal", "laal", "kala", "kali", "safed", "neela", "neeli", "hara", "hari",
  "peela", "peeli", "gulabi", "bhura", "jute", "juta", "joote", "chappal",
  "kapde", "kapda", "chahiye", "chahie", "sasta", "sasti", "mehenga",
  "mehngi", "neeche", "upar", "kya", "hai", "mujhe", "dikhao", "batao",
  "ghadi", "kursi", "mez", "bistar", "rasoi", "bartan", "kambal", "takiya",
  "pankha", "diya", "wapsi", "bhugtan", "chhoot", "kab", "hogi", "milega",
  "wala", "wali", "ke", "ki", "ka", "mein", "aur", "bhi", "sardi",
  "baarish", "shaadi", "pata", "kharab", "dabba", "mahila", "purush",
  "baccha", "daud", "khel", "ghar", "accha",
]);

// ---------------------------------------------------------------------------
// 3. Language detection
// ---------------------------------------------------------------------------

/**
 * Detect query language.
 * - Devanagari + Latin content  → mixed
 * - Devanagari only             → Hindi
 * - Latin with Hinglish markers → Hinglish (English loanwords included —
 *   that code-switching is exactly what Hinglish is)
 * - otherwise                   → English
 */
export function detectLanguage(query) {
  const text = String(query ?? "");
  const devanagari = hasDevanagari(text);
  const latinWords = text.toLowerCase().match(/[a-z]+/g) ?? [];
  const hinglish = latinWords.some((w) => HINGLISH_MARKERS.has(w));
  if (devanagari && latinWords.length > 0) {
    return { code: "mixed", label: "Mixed (Devanagari + Latin)" };
  }
  if (devanagari) return { code: "hi", label: "Hindi (Devanagari)" };
  if (hinglish) return { code: "hinglish", label: "Hinglish" };
  return { code: "en", label: "English" };
}

// ---------------------------------------------------------------------------
// 4. Edit distance + fuzzy correction
// ---------------------------------------------------------------------------

/** Levenshtein edit distance. */
export function editDistance(a, b) {
  const s = String(a), t = String(b);
  if (s === t) return 0;
  if (!s.length) return t.length;
  if (!t.length) return s.length;
  let prev = Array.from({ length: t.length + 1 }, (_, j) => j);
  for (let i = 1; i <= s.length; i++) {
    const cur = [i];
    for (let j = 1; j <= t.length; j++) {
      cur[j] = Math.min(
        prev[j] + 1,
        cur[j - 1] + 1,
        prev[j - 1] + (s[i - 1] === t[j - 1] ? 0 : 1),
      );
    }
    prev = cur;
  }
  return prev[t.length];
}

function fuzzyThreshold(token) {
  if (token.length <= 4) return 1;
  if (token.length <= 7) return 2;
  return 2;
}

/** Best fuzzy correction for `token` within `vocabulary`, or null. */
export function fuzzyCorrect(token, vocabulary) {
  if (TYPO_ALIASES[token]) return TYPO_ALIASES[token];
  const maxDist = fuzzyThreshold(token);
  let best = null, bestDist = Infinity;
  for (const word of vocabulary) {
    if (Math.abs(word.length - token.length) > maxDist) continue;
    const d = editDistance(token, word);
    if (d < bestDist || (d === bestDist && best && word < best)) {
      best = word; bestDist = d;
    }
  }
  return bestDist <= maxDist && bestDist > 0 ? best : null;
}

// ---------------------------------------------------------------------------
// 5. Intent parsing (price, colour, category, cheap/expensive)
// ---------------------------------------------------------------------------

function parseAmount(raw) {
  // Handles ₹1,500 / 1,50,000 (Indian grouping) / 1500 / 1.5k
  let s = String(raw).replace(/[₹,\s]/g, "").toLowerCase();
  let mult = 1;
  if (s.endsWith("k")) { mult = 1000; s = s.slice(0, -1); }
  const n = Number.parseFloat(s);
  return Number.isFinite(n) ? Math.round(n * mult) : null;
}

const AMOUNT = String.raw`(?:₹|rs\.?|inr)?\s*([\d][\d,]*(?:\.\d+)?\s*k?)`;

/** Extract price ceiling/floor from transliterated, lowercased text. */
export function parsePriceIntent(text) {
  const t = ` ${String(text ?? "").toLowerCase()} `;
  let maxPrice = null, minPrice = null;
  const between = t.match(new RegExp(String.raw`between\s+${AMOUNT}\s+(?:and|to|-)\s+${AMOUNT}`));
  if (between) {
    minPrice = parseAmount(between[1]);
    maxPrice = parseAmount(between[2]);
    return { minPrice, maxPrice };
  }
  const ceilingPatterns = [
    new RegExp(String.raw`(?:under|below|less than|upto|up to|max(?:imum)?|within)\s+${AMOUNT}`),
    new RegExp(String.raw`${AMOUNT}\s*(?:ke\s+neeche|se\s+kam|tak|ke\s+andar)`),
    new RegExp(String.raw`(?:neeche|kam)\s+${AMOUNT}`),
  ];
  const floorPatterns = [
    new RegExp(String.raw`(?:above|over|more than|at least|min(?:imum)?)\s+${AMOUNT}`),
    new RegExp(String.raw`${AMOUNT}\s*(?:ke\s+upar|se\s+zyada|se\s+upar)`),
  ];
  for (const re of ceilingPatterns) {
    const m = t.match(re);
    if (m) { maxPrice = parseAmount(m[1]); break; }
  }
  for (const re of floorPatterns) {
    const m = t.match(re);
    if (m) { minPrice = parseAmount(m[1]); break; }
  }
  return { minPrice, maxPrice };
}

/**
 * Parse a raw query into structured intent.
 * Returns { raw, transliterated, language, tokens, concepts, colours,
 *           categories, minPrice, maxPrice, cheap, expensive, help,
 *           corrections } where each concept is
 *           { original, surface, canonical, fuzzy }.
 */
export function parseQuery(rawQuery, vocabulary = []) {
  const raw = String(rawQuery ?? "").trim();
  const language = detectLanguage(raw);
  const transliterated = transliterate(raw).toLowerCase();
  const { minPrice, maxPrice } = parsePriceIntent(transliterated);

  // Tokenise word-by-word so each transliterated token stays aligned with
  // its original surface form (for explanation chips like लाल→red),
  // dropping numbers (price amounts) and punctuation.
  const tokenPairs = [];
  for (const original of raw.split(/\s+/).filter(Boolean)) {
    const latin = transliterate(original).toLowerCase().replace(/₹/g, " ");
    for (const tok of latin.split(/[^a-z0-9-]+/).filter(Boolean)) {
      if (/^[\d][\d,]*k?$/.test(tok)) continue;
      tokenPairs.push({ token: tok, original: original.replace(/[।,.!?;:()"']/g, "") });
    }
  }
  const rawTokens = tokenPairs.map((p) => p.token);

  const vocab = new Set([
    ...Object.keys(SYNONYMS),
    ...Object.keys(TYPO_ALIASES),
    ...vocabulary,
  ]);

  const concepts = [];
  const corrections = [];
  let cheap = false, expensive = false;

  tokenPairs.forEach(({ token, original }) => {
    if (STOPWORDS.has(token)) return;
    let surface = token;
    let fuzzy = false;
    if (!SYNONYMS[surface] && !vocab.has(surface)) {
      const corrected = fuzzyCorrect(surface, vocab);
      if (corrected) {
        corrections.push({ from: token, to: corrected });
        surface = corrected;
        fuzzy = true;
      }
    } else if (TYPO_ALIASES[surface]) {
      corrections.push({ from: token, to: TYPO_ALIASES[surface] });
      surface = TYPO_ALIASES[surface];
      fuzzy = true;
    }
    const canonical = SYNONYMS[surface] ?? surface;
    if (canonical === "cheap") { cheap = true; return; }
    if (canonical === "expensive") { expensive = true; return; }
    if (STOPWORDS.has(canonical)) return;
    concepts.push({
      original,
      surface: token,
      corrected: surface,
      canonical,
      fuzzy,
    });
  });

  const colours = [...new Set(concepts.map((c) => c.canonical).filter((c) => COLOURS.has(c)))];
  const categories = [...new Set(
    concepts.map((c) => CATEGORY_INTENT[c.canonical]).filter(Boolean),
  )];
  const help = concepts.some((c) => HELP_CONCEPTS.has(c.canonical));

  return {
    raw, transliterated, language,
    tokens: rawTokens, concepts, colours, categories,
    minPrice, maxPrice, cheap, expensive, help, corrections,
  };
}

// ---------------------------------------------------------------------------
// 6. Search + ranking with explanations
// ---------------------------------------------------------------------------

function itemTerms(item) {
  const terms = new Set();
  const add = (word) => {
    const w = String(word).toLowerCase();
    terms.add(w);
    if (SYNONYMS[w]) terms.add(SYNONYMS[w]);
  };
  for (const w of String(item.name).toLowerCase().split(/[^a-z0-9]+/)) if (w) add(w);
  if (item.brand) add(item.brand);
  if (item.category) add(item.category);
  for (const c of item.colours ?? []) add(c);
  for (const t of item.tags ?? []) add(t);
  return terms;
}

export function formatINR(amount) {
  if (amount == null) return "";
  // Indian digit grouping: last 3 digits, then pairs (1,50,000).
  const s = String(Math.round(amount));
  if (s.length <= 3) return `₹${s}`;
  const last3 = s.slice(-3);
  const rest = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return `₹${rest},${last3}`;
}

/**
 * Search `catalogue` (products + FAQs) for `rawQuery`.
 * Returns { query, language, intent, results, suggestions } where each
 * result is { item, score, reasons[] } ranked best-first.
 */
export function search(rawQuery, catalogue, { limit = 12 } = {}) {
  const vocabulary = new Set();
  const indexed = catalogue.map((item) => {
    const terms = itemTerms(item);
    for (const t of terms) vocabulary.add(t);
    return { item, terms };
  });

  const intent = parseQuery(rawQuery, [...vocabulary]);
  const { concepts, minPrice, maxPrice, cheap, expensive, help } = intent;
  const hasIntentOnly = concepts.length === 0 &&
    (minPrice != null || maxPrice != null || cheap || expensive);

  const results = [];
  for (const { item, terms } of indexed) {
    // Hard price filters (FAQs have no price; a price intent means the
    // user is shopping, so FAQs are excluded then).
    if (maxPrice != null || minPrice != null) {
      if (item.price == null) continue;
      if (maxPrice != null && item.price > maxPrice) continue;
      if (minPrice != null && item.price < minPrice) continue;
    }

    let score = 0;
    let exactMatches = 0;
    const reasons = [];
    const seenReasons = new Set();
    const addReason = (r) => {
      if (!seenReasons.has(r)) { seenReasons.add(r); reasons.push(r); }
    };

    for (const concept of concepts) {
      const { canonical, surface, corrected, original, fuzzy } = concept;
      const isColour = COLOURS.has(canonical);
      let conceptMatched = false;
      if (terms.has(canonical)) {
        conceptMatched = true;
        exactMatches += 1;
        score += isColour ? 6 : 5;
        // Primary-tag bonus: the first tag is the item's main topic
        // (e.g. the delivery FAQ vs a COD FAQ that merely mentions it).
        const primary = item.tags?.[0];
        if (primary && (SYNONYMS[primary] ?? primary) === canonical) score += 2;
        if (fuzzy) addReason(`fuzzy: ${surface}≈${corrected}`);
        else if (original.toLowerCase() !== canonical) addReason(`${original}→${canonical}`);
        else if (isColour) addReason(`colour: ${canonical}`);
        else addReason(`matches “${canonical}”`);
      } else {
        // Domain expansion at lower weight.
        const related = (EXPANSIONS[canonical] ?? []).find((r) => terms.has(r));
        if (related) {
          conceptMatched = true;
          score += 2.5;
          addReason(`related: ${canonical}↔${related}`);
        }
      }
      // Category bonus only reinforces an actual concept match — it must
      // not pull in every item in the category on its own.
      const cat = CATEGORY_INTENT[canonical];
      if (conceptMatched && cat && item.category === cat) {
        score += 3;
        addReason(`category: ${cat}`);
      }
    }

    if (help && item.kind === "faq" && score > 0) {
      score += 3;
      addReason("help article");
    }
    if (maxPrice != null && item.price != null) addReason(`price ≤ ${formatINR(maxPrice)}`);
    if (minPrice != null && item.price != null) addReason(`price ≥ ${formatINR(minPrice)}`);
    if (cheap && item.price != null) addReason("cheap-first sorting");
    if (expensive && item.price != null) addReason("premium-first sorting");

    if (score > 0 || (hasIntentOnly && item.kind === "product")) {
      // Small tie-breakers: rating, then price direction if asked.
      let adjusted = score + (item.rating ? item.rating / 20 : 0);
      if (cheap && item.price != null) adjusted += Math.max(0, 3 - item.price / 5000);
      if (expensive && item.price != null) adjusted += Math.min(3, item.price / 10000);
      results.push({ item, score: Math.round(adjusted * 10) / 10, reasons, exactMatches });
    }
  }

  // Conjunctive retrieval with graceful fallback: if some item matches
  // every concept exactly, show only those full matches; expansion-only
  // matches are recall fallback, dropped when exact matches exist. If no
  // item matches everything, partial matches are kept (best first).
  let filtered = results;
  if (concepts.length > 0 && results.length > 0) {
    const maxExact = Math.max(...results.map((r) => r.exactMatches));
    if (maxExact === concepts.length) {
      filtered = results.filter((r) => r.exactMatches === concepts.length);
    } else if (maxExact > 0) {
      filtered = results.filter((r) => r.exactMatches > 0);
    }
  }

  filtered.sort((a, b) =>
    b.score - a.score ||
    (a.item.price ?? Infinity) - (b.item.price ?? Infinity) ||
    a.item.name.localeCompare(b.item.name));

  const suggestions = [];
  if (filtered.length === 0) {
    for (const c of intent.corrections) suggestions.push(c.to);
    if (maxPrice != null) suggestions.push("try a higher price limit");
    suggestions.push("lal jute chahiye", "sasta phone", "kurta under 1000");
  } else if (intent.corrections.length > 0) {
    suggestions.push(
      intent.concepts.map((c) => c.canonical).join(" "),
    );
  }

  return {
    query: intent.raw,
    language: intent.language,
    intent,
    results: filtered.slice(0, limit),
    totalMatches: filtered.length,
    suggestions: [...new Set(suggestions)].slice(0, 4),
  };
}

// ---------------------------------------------------------------------------
// 7. Evaluation (hit-rate@3, precision@3)
// ---------------------------------------------------------------------------

/** Does `item` satisfy a declarative relevance spec from the eval set? */
export function isRelevant(item, expect) {
  if (!item || !expect) return false;
  if (expect.id && item.id !== expect.id) return false;
  if (expect.kind && item.kind !== expect.kind) return false;
  if (expect.category && item.category !== expect.category) return false;
  if (expect.colour && !(item.colours ?? []).includes(expect.colour)) return false;
  if (expect.tag && !(item.tags ?? []).includes(expect.tag)) return false;
  if (expect.maxPrice != null && (item.price == null || item.price > expect.maxPrice)) return false;
  if (expect.minPrice != null && (item.price == null || item.price < expect.minPrice)) return false;
  return true;
}

/**
 * Run a labelled eval set. Hit@3 = share of queries with ≥1 relevant
 * result in the top 3. Precision@3 = mean over queries of
 * (relevant in top 3 ÷ results shown in top 3).
 */
export function evaluateQueries(evalSet, catalogue, searchFn = search) {
  const rows = evalSet.map((entry) => {
    const { results } = searchFn(entry.query, catalogue, { limit: 3 });
    const top = results.slice(0, 3);
    const relevantCount = top.filter((r) => isRelevant(r.item, entry.expect)).length;
    return {
      query: entry.query,
      label: entry.label ?? "",
      pass: relevantCount > 0,
      precision: top.length ? relevantCount / top.length : 0,
      topIds: top.map((r) => r.item.id),
      topNames: top.map((r) => r.item.name),
    };
  });
  const total = rows.length;
  const hitAt3 = total ? rows.filter((r) => r.pass).length / total : 0;
  const precisionAt3 = total
    ? rows.reduce((sum, r) => sum + r.precision, 0) / total
    : 0;
  return { total, hitAt3, precisionAt3, rows };
}

// ---------------------------------------------------------------------------
// 8. Query-log language distribution
// ---------------------------------------------------------------------------

/** Count languages in a session query log: [{query, language:{code,label}}] */
export function languageDistribution(log) {
  const counts = new Map();
  for (const entry of log) {
    const label = entry.language?.label ?? detectLanguage(entry.query).label;
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}
