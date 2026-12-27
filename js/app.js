// BharatSearch UI wiring. All search logic lives in search-core.js (pure,
// unit-tested); this file only handles DOM, state and rendering.
import {
  search, evaluateQueries, languageDistribution, formatINR,
} from "./search-core.js";
import { CATALOGUE, EXAMPLE_QUERIES, EVAL_SET } from "./sample-data.js";

const $ = (id) => document.getElementById(id);
const form = $("search-form");
const input = $("query");
const errorBox = $("error-box");
const intentBox = $("intent-summary");
const statusBox = $("results-status");
const resultsBox = $("results");
const emptyBox = $("empty-state");
const logList = $("query-log");
const logEmpty = $("log-empty");
const distBox = $("lang-distribution");

const sessionLog = []; // { query, language } — page memory only, never stored/sent

const COLOUR_HEX = {
  red: "#e5484d", black: "#1c1c22", white: "#f5f5f5", blue: "#3e7bfa",
  green: "#30a46c", yellow: "#f5d90a", pink: "#f76fb1", brown: "#8a5a33",
  orange: "#ff8a3d", purple: "#8e6cc8", grey: "#8b93a7", maroon: "#7a2434",
};

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[ch]));
}

function showError(message) {
  errorBox.textContent = message;
  errorBox.hidden = !message;
}

function renderIntent(result) {
  const { intent, language } = result;
  const chips = [`<span class="intent-chip lang">Language: ${escapeHtml(language.label)}</span>`];
  for (const c of intent.concepts) {
    const label = c.original.toLowerCase() === c.canonical
      ? c.canonical
      : `${c.original} → ${c.canonical}`;
    chips.push(`<span class="intent-chip">${escapeHtml(label)}${c.fuzzy ? " (fuzzy)" : ""}</span>`);
  }
  for (const colour of intent.colours) {
    chips.push(`<span class="intent-chip">colour: ${escapeHtml(colour)}</span>`);
  }
  for (const cat of intent.categories) {
    chips.push(`<span class="intent-chip">category: ${escapeHtml(cat)}</span>`);
  }
  if (intent.maxPrice != null) chips.push(`<span class="intent-chip">price ≤ ${formatINR(intent.maxPrice)}</span>`);
  if (intent.minPrice != null) chips.push(`<span class="intent-chip">price ≥ ${formatINR(intent.minPrice)}</span>`);
  if (intent.cheap) chips.push(`<span class="intent-chip">cheap-first</span>`);
  if (intent.expensive) chips.push(`<span class="intent-chip">premium-first</span>`);
  if (intent.help) chips.push(`<span class="intent-chip">help intent</span>`);
  intentBox.innerHTML = chips.join("");
}

function renderCard({ item, score, reasons }) {
  const isFaq = item.kind === "faq";
  const swatches = (item.colours ?? []).map((c) =>
    `<span class="swatch" style="background:${COLOUR_HEX[c] ?? "#888"}" title="${escapeHtml(c)}"></span>`,
  ).join("");
  const meta = isFaq
    ? `<span class="help-tag">Help article</span>`
    : `${escapeHtml(item.brand)} · ${escapeHtml(item.category)}${item.rating ? ` · ★ ${item.rating}` : ""}`;
  const price = item.price != null ? `<p class="price">${formatINR(item.price)}</p>` : "";
  const colourLine = swatches
    ? `<p class="swatches">${swatches}<span class="meta">${escapeHtml(item.colours.join(", "))}</span></p>`
    : "";
  return `
    <article class="card${isFaq ? " help-card" : ""}">
      <div class="card-top">
        <h3>${escapeHtml(item.name)}</h3>
        <span class="score" title="Relevance score">score ${score}</span>
      </div>
      <p class="meta">${meta}</p>
      ${price}
      ${colourLine}
      <p class="desc">${escapeHtml(item.description)}</p>
      <ul class="reasons" aria-label="Why this matched">
        ${reasons.map((r) => `<li>${escapeHtml(r)}</li>`).join("")}
      </ul>
    </article>`;
}

function renderLog() {
  logEmpty.hidden = sessionLog.length > 0;
  logList.innerHTML = sessionLog.map((entry) =>
    `<li><span class="q">${escapeHtml(entry.query)}</span> — <span class="lang">${escapeHtml(entry.language.label)}</span></li>`,
  ).join("");
  const dist = languageDistribution(sessionLog);
  const max = Math.max(1, ...dist.map((d) => d.count));
  distBox.innerHTML = dist.map((d) => `
    <div class="dist-row">
      <span>${escapeHtml(d.label)}</span>
      <span class="dist-track"><span class="dist-bar" style="display:block;width:${Math.round((d.count / max) * 100)}%"></span></span>
      <span class="dist-count">${d.count}</span>
    </div>`).join("");
}

function runSearch(rawQuery, { log = true } = {}) {
  const query = String(rawQuery ?? "").trim();
  if (!query) {
    showError("Type a search first — in English, हिन्दी or Hinglish. Example: “lal jute chahiye”.");
    input.focus();
    return;
  }
  if (query.length > 120) {
    showError("That query is very long — try a shorter one (under 120 characters).");
    return;
  }
  showError("");
  const result = search(query, CATALOGUE);
  if (log) {
    sessionLog.push({ query, language: result.language });
    renderLog();
  }
  renderIntent(result);

  if (result.results.length === 0) {
    resultsBox.innerHTML = "";
    statusBox.textContent = `No results for “${query}”.`;
    const suggestions = result.suggestions
      .filter((s) => s !== query)
      .map((s) => `<button type="button" class="chip" data-suggestion="${escapeHtml(s)}">${escapeHtml(s)}</button>`)
      .join(" ");
    emptyBox.innerHTML = `
      <p><strong>No results — did you mean…?</strong></p>
      <p>Nothing in the sample catalogue matched. Try a colour + product
      (“kala kapde”), a price limit (“kurta under 1000”), or one of these:</p>
      <p class="chips">${suggestions}</p>`;
    emptyBox.hidden = false;
    return;
  }

  emptyBox.hidden = true;
  statusBox.textContent =
    `${result.totalMatches} result${result.totalMatches === 1 ? "" : "s"} for “${query}” ` +
    `(${result.language.label}), ranked by relevance score.`;
  resultsBox.innerHTML = result.results.map(renderCard).join("");
}

function renderEval() {
  const ev = evaluateQueries(EVAL_SET, CATALOGUE);
  const pct = (x) => `${Math.round(x * 100)}%`;
  $("eval-metrics").innerHTML = `
    <div class="kpi">
      <p class="kpi-label">Hit-rate@3</p>
      <p class="kpi-value">${pct(ev.hitAt3)}</p>
      <p class="kpi-note">${ev.rows.filter((r) => r.pass).length} of ${ev.total} queries</p>
    </div>
    <div class="kpi">
      <p class="kpi-label">Precision@3</p>
      <p class="kpi-value">${ev.precisionAt3.toFixed(2)}</p>
      <p class="kpi-note">relevant share of top 3 shown</p>
    </div>
    <div class="kpi">
      <p class="kpi-label">Labelled queries</p>
      <p class="kpi-value">${ev.total}</p>
      <p class="kpi-note">EN · Hindi · Hinglish · typo · price</p>
    </div>`;
  document.querySelector("#eval-table tbody").innerHTML = ev.rows.map((row) => `
    <tr>
      <td>${escapeHtml(row.query)}</td>
      <td>${escapeHtml(row.label)}</td>
      <td>${escapeHtml(row.topNames.join(" · ") || "—")}</td>
      <td>${row.precision.toFixed(2)}</td>
      <td class="${row.pass ? "pass" : "fail"}">${row.pass ? "PASS" : "FAIL"}</td>
    </tr>`).join("");
}

// Example chips
$("example-chips").innerHTML = EXAMPLE_QUERIES.map((q) =>
  `<button type="button" class="chip" data-example="${escapeHtml(q)}">${escapeHtml(q)}</button>`,
).join("");

document.addEventListener("click", (event) => {
  const chip = event.target.closest("[data-example], [data-suggestion]");
  if (!chip) return;
  const q = chip.dataset.example ?? chip.dataset.suggestion;
  if (q.startsWith("try ")) return; // textual hint, not a query
  input.value = q;
  runSearch(q);
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  runSearch(input.value);
});

$("run-eval").addEventListener("click", renderEval);

// Initial state: run the first example so visitors see ranked, explained
// results immediately (it is logged as the session's first query), and
// show the evaluation metrics up front.
input.value = EXAMPLE_QUERIES[0];
runSearch(EXAMPLE_QUERIES[0]);
renderEval();
