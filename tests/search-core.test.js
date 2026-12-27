import { test } from "node:test";
import assert from "node:assert/strict";
import {
  transliterate, detectLanguage, parseQuery, parsePriceIntent,
  editDistance, fuzzyCorrect, search, evaluateQueries, isRelevant,
  languageDistribution, formatINR,
} from "../js/search-core.js";
import { CATALOGUE, PRODUCTS, FAQS, EVAL_SET } from "../js/sample-data.js";

const topIds = (q, n = 3) => search(q, CATALOGUE).results.slice(0, n).map((r) => r.item.id);

// --- Transliteration -------------------------------------------------------

test("transliterates key Devanagari catalogue terms", () => {
  assert.equal(transliterate("लाल"), "lal");
  assert.equal(transliterate("जूते"), "jute");
  assert.equal(transliterate("काला"), "kala");
  assert.equal(transliterate("सफेद"), "safed");
  assert.equal(transliterate("नीला"), "neela");
  assert.equal(transliterate("कपड़े"), "kapde");
  assert.equal(transliterate("चाहिए"), "chahiye");
  assert.equal(transliterate("सस्ता"), "sasta");
});

test("transliterates a full Devanagari query and leaves Latin untouched", () => {
  assert.equal(transliterate("लाल जूते"), "lal jute");
  assert.equal(transliterate("red shoes"), "red shoes");
  assert.equal(transliterate("लाल shoes"), "lal shoes");
});

test("character fallback transliterates unseen Devanagari words", () => {
  const out = transliterate("कमल"); // kamal — not in the word dictionary
  assert.match(out, /^[a-z]+$/);
  assert.ok(out.startsWith("k"));
});

// --- Language detection ----------------------------------------------------

test("detects English, Hindi, Hinglish and mixed queries", () => {
  assert.equal(detectLanguage("red running shoes").code, "en");
  assert.equal(detectLanguage("लाल जूते").code, "hi");
  assert.equal(detectLanguage("lal jute chahiye").code, "hinglish");
  assert.equal(detectLanguage("sasta phone").code, "hinglish");
  assert.equal(detectLanguage("return policy kya hai").code, "hinglish");
  assert.equal(detectLanguage("लाल shoes").code, "mixed");
});

// --- Edit distance / fuzzy -------------------------------------------------

test("editDistance computes Levenshtein distance", () => {
  assert.equal(editDistance("shoes", "shoes"), 0);
  assert.equal(editDistance("sneekers", "sneakers"), 1);
  assert.equal(editDistance("shose", "shoes"), 2);
  assert.equal(editDistance("", "abc"), 3);
  assert.equal(editDistance("kitten", "sitting"), 3);
});

test("fuzzyCorrect fixes typos within threshold and rejects far words", () => {
  const vocab = ["sneakers", "shoes", "mobile", "kurta"];
  assert.equal(fuzzyCorrect("sneekers", vocab), "sneakers");
  assert.equal(fuzzyCorrect("mobail", vocab), "mobile"); // typo alias
  assert.equal(fuzzyCorrect("kurtaa", vocab), "kurta");
  assert.equal(fuzzyCorrect("xyzqq", vocab), null);
});

// --- Price intent parsing --------------------------------------------------

test("parses English price ceilings and floors", () => {
  assert.equal(parsePriceIntent("sneakers under 2000").maxPrice, 2000);
  assert.equal(parsePriceIntent("kurta below 1000").maxPrice, 1000);
  assert.equal(parsePriceIntent("phone above 5000").minPrice, 5000);
  assert.equal(parsePriceIntent("tv over 20000").minPrice, 20000);
});

test("parses Hinglish price intent (ke neeche / ke upar)", () => {
  assert.equal(parsePriceIntent("mobail 10000 ke neeche").maxPrice, 10000);
  assert.equal(parsePriceIntent("2000 ke neeche jute").maxPrice, 2000);
  assert.equal(parsePriceIntent("5000 ke upar phone").minPrice, 5000);
});

test("parses ₹ amounts with Indian comma grouping", () => {
  assert.equal(parsePriceIntent("kurta below ₹1,500").maxPrice, 1500);
  assert.equal(parsePriceIntent("laptop under ₹1,50,000").maxPrice, 150000);
  assert.equal(parsePriceIntent("phone under 10k").maxPrice, 10000);
});

test("no price intent returns nulls", () => {
  assert.deepEqual(parsePriceIntent("lal jute"), { minPrice: null, maxPrice: null });
});

// --- Query parsing ---------------------------------------------------------

test("parseQuery extracts colour, category and stopword removal", () => {
  const intent = parseQuery("lal jute chahiye");
  assert.deepEqual(intent.colours, ["red"]);
  assert.deepEqual(intent.categories, ["footwear"]);
  assert.ok(!intent.concepts.some((c) => c.canonical === "chahiye"));
});

test("parseQuery flags cheap and expensive intent", () => {
  assert.equal(parseQuery("sasta phone").cheap, true);
  assert.equal(parseQuery("mehenga phone").expensive, true);
  assert.equal(parseQuery("cheap shoes").cheap, true);
});

// --- Search behaviour ------------------------------------------------------

test("Hinglish query returns red footwear in top 3", () => {
  const results = search("lal jute chahiye", CATALOGUE).results.slice(0, 3);
  assert.ok(results.length > 0);
  assert.ok(results.every((r) => r.item.category === "footwear"));
  assert.ok(results[0].item.colours.includes("red"));
  assert.ok(results[0].reasons.some((r) => r.includes("lal→red")));
});

test("Devanagari query returns red footwear with transliteration reasons", () => {
  const results = search("लाल जूते", CATALOGUE).results.slice(0, 3);
  assert.ok(results[0].item.category === "footwear");
  assert.ok(results[0].item.colours.includes("red"));
  assert.ok(results[0].reasons.some((r) => r.includes("लाल→red")));
});

test("typo tolerance: sneekers, shose, mobail", () => {
  assert.ok(topIds("sneekers under 2000").length > 0);
  const sneekers = search("sneekers under 2000", CATALOGUE).results;
  assert.ok(sneekers.every((r) => r.item.category === "footwear" && r.item.price <= 2000));
  assert.ok(sneekers[0].reasons.some((r) => r.includes("fuzzy: sneekers≈sneakers")));
  assert.ok(search("shose", CATALOGUE).results[0].item.category === "footwear");
  const mobail = search("mobail", CATALOGUE).results;
  assert.ok(mobail[0].item.tags.includes("phone"));
  assert.ok(mobail[0].reasons.some((r) => r.includes("mobail≈mobile")));
});

test("price ceiling is a hard filter", () => {
  const results = search("kurta under 1000", CATALOGUE).results;
  assert.ok(results.length > 0);
  assert.ok(results.every((r) => r.item.price <= 1000));
  assert.ok(results[0].reasons.some((r) => r.includes("price ≤ ₹1,000")));
});

test("colour intent: kala kapde returns black clothing first", () => {
  const [first] = search("kala kapde", CATALOGUE).results;
  assert.equal(first.item.category, "clothing");
  assert.ok(first.item.colours.includes("black"));
});

test("sasta phone sorts cheapest phone first", () => {
  const results = search("sasta phone", CATALOGUE).results;
  assert.ok(results[0].item.tags.includes("phone"));
  const phonePrices = results.filter((r) => r.item.tags.includes("phone")).map((r) => r.item.price);
  assert.equal(results[0].item.price, Math.min(...phonePrices));
});

test("FAQ query returns the help entry, not products", () => {
  const results = search("return policy kya hai", CATALOGUE).results;
  assert.equal(results[0].item.id, "faq-return");
  assert.equal(results[0].item.kind, "faq");
  assert.equal(search("delivery kab hogi", CATALOGUE).results[0].item.id, "faq-delivery");
  assert.equal(search("COD available hai kya", CATALOGUE).results[0].item.id, "faq-cod");
});

test("synonym expansion: mobile finds phones, sneakers relate to shoes", () => {
  assert.ok(search("mobile", CATALOGUE).results[0].item.tags.includes("phone"));
  const sneakers = search("sneakers", CATALOGUE).results;
  assert.ok(sneakers.length > 0 && sneakers.every((r) => r.item.category === "footwear"));
});

test("no-match query returns empty results with suggestions", () => {
  const result = search("xyzqq", CATALOGUE);
  assert.equal(result.results.length, 0);
  assert.ok(result.suggestions.length > 0);
});

test("intent-only query (price alone) browses within budget", () => {
  const results = search("under 600", CATALOGUE).results;
  assert.ok(results.length > 0);
  assert.ok(results.every((r) => r.item.kind === "product" && r.item.price <= 600));
});

// --- Evaluation ------------------------------------------------------------

test("evaluateQueries computes hit-rate@3 and precision@3 on a fixture", () => {
  const fixture = [
    { query: "hit", expect: { category: "footwear" }, label: "footwear" },
    { query: "miss", expect: { category: "home" }, label: "home" },
  ];
  const fakeSearch = (q) => ({
    results: q === "hit"
      ? [{ item: { id: "a", category: "footwear" } },
         { item: { id: "b", category: "footwear" } },
         { item: { id: "c", category: "clothing" } }]
      : [{ item: { id: "d", category: "clothing" } }],
  });
  const ev = evaluateQueries(fixture, [], fakeSearch);
  assert.equal(ev.total, 2);
  assert.equal(ev.hitAt3, 0.5);
  assert.ok(Math.abs(ev.precisionAt3 - (2 / 3 + 0) / 2) < 1e-9);
  assert.equal(ev.rows[0].pass, true);
  assert.equal(ev.rows[1].pass, false);
});

test("bundled evaluation set: every query hits in top 3", () => {
  const ev = evaluateQueries(EVAL_SET, CATALOGUE);
  assert.equal(ev.total, 20);
  assert.equal(ev.hitAt3, 1);
  assert.ok(ev.precisionAt3 >= 0.9, `precision@3 was ${ev.precisionAt3}`);
});

test("isRelevant checks each spec field", () => {
  const item = PRODUCTS.find((p) => p.id === "f1");
  assert.equal(isRelevant(item, { category: "footwear", colour: "red", maxPrice: 2000 }), true);
  assert.equal(isRelevant(item, { category: "clothing" }), false);
  assert.equal(isRelevant(item, { colour: "blue" }), false);
  assert.equal(isRelevant(item, { maxPrice: 1000 }), false);
  assert.equal(isRelevant(FAQS[0], { kind: "faq", id: "faq-return" }), true);
});

// --- Misc ------------------------------------------------------------------

test("languageDistribution counts a session log", () => {
  const log = [
    { query: "lal jute chahiye", language: detectLanguage("lal jute chahiye") },
    { query: "sasta phone", language: detectLanguage("sasta phone") },
    { query: "red shoes", language: detectLanguage("red shoes") },
    { query: "लाल जूते", language: detectLanguage("लाल जूते") },
  ];
  const dist = languageDistribution(log);
  assert.deepEqual(dist[0], { label: "Hinglish", count: 2 });
  assert.equal(dist.reduce((s, d) => s + d.count, 0), 4);
});

test("formatINR uses Indian digit grouping", () => {
  assert.equal(formatINR(499), "₹499");
  assert.equal(formatINR(1500), "₹1,500");
  assert.equal(formatINR(54999), "₹54,999");
  assert.equal(formatINR(150000), "₹1,50,000");
  assert.equal(formatINR(null), "");
});

test("catalogue shape: ~40 products across 4 categories + 10 FAQs", () => {
  assert.equal(PRODUCTS.length, 40);
  assert.equal(FAQS.length, 10);
  const categories = new Set(PRODUCTS.map((p) => p.category));
  assert.deepEqual([...categories].sort(), ["clothing", "electronics", "footwear", "home"]);
  for (const p of PRODUCTS) {
    assert.ok(p.price > 0 && p.colours.length > 0 && p.tags.length > 0, p.id);
  }
});
