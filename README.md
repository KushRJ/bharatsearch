# BharatSearch

**Search that understands “lal jute chahiye”.** BharatSearch is a zero-cost static demo of
Indic search: English, Hindi (Devanagari) and Hinglish queries — typos and price limits
included — over a fictional Indian e-commerce catalogue, with ranked results that explain
exactly why they matched.

> **Transliteration + dictionary + fuzzy matching — no LLM, no embeddings, no server.**
> Everything runs client-side in vanilla JavaScript. Your queries never leave the tab.

Part of [Kush Jain's portfolio](https://kushrj.github.io) — Data Scientist working on GenAI,
search/NLP and reporting automation. BharatSearch distils production Indic
transliteration/search work (92% transliteration accuracy, +22% regional search success)
into a page anyone can open, with the technique honestly labelled and a labelled evaluation
set so the quality claim is checkable, not vibes.

## The problem

Most Indian shoppers don't search in textbook English. They code-switch: Hinglish in Latin
script (“sasta phone”, “mobail 10000 ke neeche”), Hindi in Devanagari (“लाल जूते”), English
with Indic product words (“kurta under 1000”), plus phonetic typos (“sneekers”, “shose”).
A search box that only understands clean English silently fails these users — they get
empty or irrelevant results and leave. The fix is a normalisation layer in front of
retrieval: transliterate scripts to a common form, map Hinglish vocabulary to catalogue
concepts, forgive typos, parse price/colour/category intent out of the query, and rank
transparently. That layer is what this demo implements, end to end, in the browser.

## Features

- **Trilingual query understanding** — English, Hindi (Devanagari) and Hinglish, with
  per-query language detection (English / Hindi / Hinglish / mixed script) shown in the UI.
- **Devanagari → Latin transliteration** — a word dictionary for common catalogue terms
  (लाल→lal, जूते→jute, कपड़े→kapde, चाहिए→chahiye…) plus an approximate character-level
  fallback for unseen words.
- **Hinglish synonym dictionary** — colours (lal=red, kala=black, safed=white, neela=blue,
  hara=green, peela=yellow…), product types (jute=shoes, ghadi=watch, kursi=chair,
  kapde=clothing…), help vocabulary (wapsi=return, bhugtan=payment, chhoot=discount…),
  including gendered variants (kali, neeli, peeli, sasti).
- **Stopword removal** — English and Hinglish (chahiye, kya hai, mujhe dikhao, the, show me…).
- **Typo tolerance** — Levenshtein edit-distance fuzzy matching with a length-based
  threshold, plus a small alias table for phonetic spellings whose edit distance is large
  (mobail→mobile). Corrections are shown: `fuzzy: sneekers≈sneakers`.
- **Intent parsing** — price ceiling/floor in English and Hinglish (“under 2000”,
  “2000 ke neeche”, “below ₹1,500” with Indian digit grouping, “above 5000”, “10k”),
  colour intent, category intent, cheap/premium sort intent (sasta/mehenga), help intent.
- **Domain expansion** — sneakers↔shoes↔footwear, mobile↔phone, chappal↔sandal,
  return↔refund, cash↔COD, matched at lower weight than exact terms.
- **Ranked, explained results** — transparent weighted score per result with
  “why this matched” chips (`लाल→red`, `category: footwear`, `price ≤ ₹2,000`).
  Retrieval is conjunctive with graceful fallback: if an item matches every concept
  exactly, only full matches are shown; otherwise partial matches rank best-first.
- **Products + help articles in one index** — 40 fictional products (footwear, clothing,
  electronics, home) and 10 FAQ entries (returns, delivery, COD, warranty…) shown as
  distinct help cards.
- **Query log + language distribution** — every search this session, with counts and a
  bar visualisation per detected language. Page memory only.
- **Labelled evaluation** — 20 queries (English / Hindi / Hinglish / typo / price) with
  expected results; the panel computes hit-rate@3 and precision@3 with a per-query
  pass/fail table. On the bundled set: **hit-rate@3 = 100% (20/20), precision@3 = 0.97**.
- **Production polish** — example query chips, validation and empty states
  (“No results — did you mean…”), responsive layout, keyboard-accessible controls with
  labels, focus styles and `aria-live` regions, semantic HTML.

## Honest technique notes

| Piece | Technique | Limitation |
| --- | --- | --- |
| Transliteration | Devanagari word dictionary → Hinglish normal form; character fallback for unseen words | Covers common catalogue terms, not full Hindi; fallback is approximate (simplified inherent-vowel handling) |
| Vocabulary mapping | Hand-built Hinglish/English synonym dictionary + domain expansion | Finite coverage; new slang/brands need dictionary entries — no semantic generalisation |
| Typo tolerance | Levenshtein edit distance (threshold by token length) + phonetic alias table | Can mis-correct short words; no query-log-learned corrections |
| Intent parsing | Regex rules for price/colour/category/cheap-premium/help | Only the phrasings encoded; no compositional or negated queries (“not red”) |
| Ranking | Transparent weighted score (exact > expansion, colour/category/primary-tag bonuses, rating + price-direction tie-breaks) | Hand-tuned weights, not learned-to-rank; no personalisation or popularity signals |
| Evaluation | 20 labelled queries, hit-rate@3 + precision@3 (relevant ÷ shown in top 3) | Tiny set over a 50-item fictional catalogue — a smoke test, not a production benchmark |

There is **no LLM and no embeddings model** anywhere in this app, by design: it shows how
far classical normalisation + dictionaries + fuzzy matching get you at zero marginal cost,
which is the right first layer even in a production stack.

## Architecture

Pure logic is separated from DOM code so the search core is unit-testable in Node with no
browser and no build step.

```mermaid
flowchart LR
    subgraph Input
        Q[Query<br/>EN / हिन्दी / Hinglish] --> P
        D[js/sample-data.js<br/>40 products + 10 FAQs<br/>+ 20 labelled eval queries] --> S
    end
    subgraph Core["js/search-core.js — pure, tested"]
        P[parseQuery] --> T[transliterate<br/>Devanagari → Latin]
        T --> N[normalise<br/>synonyms · stopwords · fuzzy]
        N --> I[intent<br/>price · colour · category<br/>cheap/premium · help]
        I --> S[search<br/>weighted ranking<br/>+ reason chips]
        S --> E[evaluateQueries<br/>hit-rate@3 · precision@3]
    end
    subgraph UI["Browser UI"]
        APP[js/app.js<br/>DOM wiring, validation] --> DOM[result cards · intent chips<br/>query log · eval table]
    end
    Core --> APP
```

```
bharatsearch/
├── index.html                  # semantic page shell
├── css/styles.css              # dark portfolio theme, saffron/marigold accents
├── js/
│   ├── search-core.js          # pure logic: transliteration, dictionaries,
│   │                           #   fuzzy matching, intent, ranking, evaluation
│   ├── sample-data.js          # fictional catalogue, FAQs, eval set (embedded)
│   └── app.js                  # DOM wiring, query log, rendering
├── tests/
│   └── search-core.test.js     # node --test unit tests
├── package.json                # type: module; test/start scripts; no dependencies
├── LICENSE                     # MIT
└── .gitignore
```

## Run locally

No build step and no dependencies. ES modules just need to be served over HTTP
(the sample data is embedded in JS, so there are no data fetches):

```bash
git clone https://github.com/KushRJ/bharatsearch.git
cd bharatsearch
python3 -m http.server 8000
# then open localhost:8000 in your browser
```

Or `npm start` (same command). `npm test` runs the test suite.

## Tests

```bash
node --test
```

28 tests cover: transliteration of key Devanagari terms and the character fallback,
language detection (English/Hindi/Hinglish/mixed), edit distance and fuzzy correction
(incl. rejection of far words), price-intent parsing variants (under / ke neeche / ke upar /
₹ with Indian comma grouping / `10k`), colour and category intent, cheap-first sorting,
typo tolerance end-to-end (sneekers, shose, mobail), FAQ/help retrieval, synonym
expansion, empty-result suggestions, intent-only browsing, evaluation metrics on a
fixture, the bundled 20-query eval set (hit-rate@3 must be 100%), language-distribution
counting, Indian-format ₹ rendering, and catalogue shape.

## Deploy to GitHub Pages

GitHub Pages serves the repository root directly from the branch — no build step and
**no GitHub Actions workflow needed**:

1. Push this repository to GitHub (default branch `main`).
2. In the repository, go to **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **Deploy from a branch**.
4. Select branch **`main`** and folder **`/(root)`**, then **Save**.
5. The site publishes at `https://kushrj.github.io/bharatsearch/` within a minute or two.

All asset paths are relative, so the app also works from any sub-path or a local server.

## Privacy

Search, transliteration, language detection, the query log and the evaluation all run
locally in your browser. Nothing is sent over the network, stored in cookies/local
storage, or tracked. Refreshing the page forgets your queries. The catalogue, brands,
prices and policies are fictional sample data embedded in `js/sample-data.js`.

## Limitations

- Dictionary coverage is the ceiling: unseen Hindi words, other Indic languages
  (Tamil, Bengali, Marathi…), and new slang fall back to approximate transliteration
  plus fuzzy matching, which will miss some queries.
- No semantic understanding: “shoes for my father's morning walk” works only via the
  words shoes/walk; there is no embeddings-based recall or LLM query rewriting.
- Ranking weights are hand-tuned for this catalogue; they are not learned from clicks
  and there are no popularity, stock, or personalisation signals.
- The evaluation set is 20 queries over 50 fictional items — enough to catch regressions
  in the normalisation layer, not a substitute for production query-log evaluation.
- Price parsing covers common phrasings only; ranges like “1-2 hazaar” are not handled.

## Roadmap / production upgrade path

- **Transliteration model** — replace the word dictionary with an IndicTrans-style
  sequence model for full-coverage, context-aware transliteration across Indic scripts.
- **Multilingual embeddings** — semantic recall across scripts and languages
  (query in Hinglish, catalogue in English) with a hybrid lexical + vector index.
- **Learned ranking** — learn-to-rank trained on click/conversion logs, with the
  transparent rule score as a feature rather than the whole ranker.
- **Query-log spell correction** — corrections mined from real failed queries instead
  of a hand-written alias table.
- **Bigger evaluation** — per-language labelled sets from production logs, tracked
  hit-rate/precision by language segment (the metric that showed +22% regional
  search success in production).

## License

MIT — see [LICENSE](LICENSE).
