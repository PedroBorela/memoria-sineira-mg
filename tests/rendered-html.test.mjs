import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";

const projectRoot = new URL("../", import.meta.url);

/** Server-render the home page through the built Worker, without real bindings. */
async function render() {
  const workerUrl = new URL("dist/server/index.js", projectRoot);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

let cachedHtml;

async function renderedHtml() {
  if (!cachedHtml) {
    const response = await render();
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
    cachedHtml = await response.text();
  }
  return cachedHtml;
}

function countMatches(html, pattern) {
  return html.match(pattern)?.length ?? 0;
}

test("server-renders the home page as pt-BR HTML", async () => {
  const html = await renderedHtml();

  assert.match(html, /^<!DOCTYPE html>/i);
  assert.match(html, /<html lang="pt-BR">/);
  assert.match(html, /<title>Memória Sineira \| Ouro Preto e Mariana<\/title>/);
});

test("exposes the social and icon metadata", async () => {
  const html = await renderedHtml();
  const description =
    "Repositório digital dos sinos, dos toques e das memórias de Ouro Preto e Mariana.";

  assert.ok(html.includes(`<meta name="description" content="${description}"/>`));
  assert.ok(html.includes(`<meta property="og:description" content="${description}"/>`));
  assert.ok(html.includes('<meta property="og:title" content="Memória Sineira"/>'));
  assert.ok(html.includes('<meta property="og:locale" content="pt_BR"/>'));
  assert.ok(html.includes('<meta name="twitter:card" content="summary_large_image"/>'));

  // Open Graph images must be absolute, built from the request host.
  assert.match(html, /<meta property="og:image" content="https?:\/\/[^"]+\/og\.png"\/>/);
  assert.ok(html.includes('<meta property="og:image:width" content="1748"/>'));
  assert.ok(html.includes('<meta property="og:image:height" content="914"/>'));
  assert.match(html, /<link rel="icon" href="https?:\/\/[^"]+\/favicon\.svg"\/>/);
});

test("renders every navigable section of the memorial", async () => {
  const html = await renderedHtml();

  for (const id of ["inicio", "projeto", "acervo", "territorio", "colabore"]) {
    assert.ok(html.includes(`id="${id}"`), `missing section id="${id}"`);
  }

  assert.ok(html.includes('aria-label="Navegação principal"'));
  for (const label of ["Acervo", "Território", "O projeto", "Compartilhe uma memória"]) {
    assert.ok(html.includes(`>${label}</a>`), `missing nav link "${label}"`);
  }

  assert.ok(html.includes("Repositório digital do patrimônio sineiro mineiro"));
  assert.ok(html.includes("<em>muitas vozes.</em>"));
  assert.ok(html.includes('id="field-notebook-title"'));
});

test("renders the pilot collection with its filters", async () => {
  const html = await renderedHtml();

  const recordTitles = [
    "Bronze que atravessa gerações",
    "Quem faz o metal vibrar",
    "Entre a torre e a cidade",
    "Registro e salvaguarda",
  ];
  for (const title of recordTitles) {
    assert.ok(html.includes(`<h3>${title}</h3>`), `missing record "${title}"`);
  }
  assert.equal(countMatches(html, /<button class="record-card"/g), recordTitles.length);

  // "Todos" plus one button per record kind, with "Todos" preselected.
  const filters = ["Todos", "Sino", "Sineiro", "Documento", "Paisagem sonora"];
  for (const filter of filters) {
    assert.ok(html.includes(`>${filter}</button>`), `missing filter "${filter}"`);
  }
  assert.ok(html.includes('<button class="active">Todos</button>'));

  assert.ok(html.includes('aria-label="Filtrar acervo"'));
  assert.ok(html.includes('placeholder="Buscar por igreja, cidade ou tema"'));
  // The record modal is closed on first paint.
  assert.doesNotMatch(html, /class="modal-backdrop"/);
});

test("renders the twelve field-notebook photos with alt text", async () => {
  const html = await renderedHtml();

  assert.equal(countMatches(html, /<figure class="field-photo /g), 12);
  assert.equal(countMatches(html, /<figcaption>/g), 12);

  for (let index = 1; index <= 12; index += 1) {
    const file = `field-${String(index).padStart(2, "0")}.webp`;
    assert.ok(html.includes(`/photos/${file}`), `missing photo ${file}`);
  }

  // Every mosaic image describes what the field survey recorded.
  const mosaicImages =
    html.match(/<img src="\/photos\/[^"]+" alt="([^"]*)" loading="lazy"\/>/g) ?? [];
  assert.equal(mosaicImages.length, 12);
  for (const image of mosaicImages) {
    assert.doesNotMatch(image, /alt=""/, `mosaic image without alt text: ${image}`);
  }
});

test("draws both municipalities from the IBGE mesh API", async () => {
  const html = await renderedHtml();

  // IBGE municipality codes: Ouro Preto and Mariana.
  assert.ok(html.includes("/malhas/municipios/3146107"));
  assert.ok(html.includes("/malhas/municipios/3140001"));
  assert.ok(html.includes('alt="Contorno territorial do município de Ouro Preto"'));
  assert.ok(html.includes('alt="Contorno territorial do município de Mariana"'));
  assert.ok(html.includes("API de Malhas Geográficas do IBGE"));

  // The outlines come from a third party, so a failed load degrades in place
  // rather than leaving a hole. Nothing is degraded on a clean render.
  assert.doesNotMatch(html, /city-map-fallback/);
});

test("wires the record cards and the mobile nav for assistive tech", async () => {
  const html = await renderedHtml();

  // Every card opens the record dialog, so each trigger must announce it.
  assert.equal(countMatches(html, /aria-haspopup="dialog"/g), 4);

  // The hamburger must name the nav it toggles, collapsed on first paint.
  assert.ok(html.includes('aria-controls="main-nav"'));
  assert.ok(html.includes('<nav id="main-nav"'));
  assert.ok(html.includes('aria-expanded="false"'));

  // Dead layout classes must not creep back onto the cards.
  assert.doesNotMatch(html, /class="record-card card-\d/);
});

test("draws its affordances as SVG icons, not symbol glyphs", async () => {
  const html = await renderedHtml();

  // ↘ → ↗ ⌕ × used to be rendered as text. They must not come back.
  for (const glyph of ["↘", "→", "↗", "⌕", "×"]) {
    assert.ok(!html.includes(glyph), `symbol glyph back in output: ${glyph}`);
  }

  // Hero (2), search (1), one per record card (4), territory (1), contribute (1).
  assert.equal(countMatches(html, /<svg class="icon"/g), 9);

  // Decorative throughout: the surrounding link or button carries the name.
  assert.equal(
    countMatches(html, /<svg class="icon"[^>]*aria-hidden="true"/g),
    countMatches(html, /<svg class="icon"/g),
  );

  // Typography stays typography: separators, dashes and the pull quote.
  assert.ok(html.includes("Ouro Preto<!-- --> · <!-- -->Acervo piloto"));
  assert.ok(html.includes("—"));
  assert.ok(html.includes("“"));
  assert.ok(html.includes("© 2026"));
});

test("credits the research in the footer", async () => {
  const html = await renderedHtml();

  assert.ok(
    html.includes("Mestrado Profissional em Patrimônio Cultural, Paisagens e Cidadania"),
  );
  assert.ok(html.includes("Universidade Federal de Viçosa"));
  assert.ok(html.includes("Pedro Henrique Rocha Roque"));
});

test("keeps no starter-template leftovers in the output", async () => {
  const html = await renderedHtml();

  for (const leftover of [
    "vinext-starter",
    "Starter Project",
    "Your site is taking shape",
    "Building your site",
    "codex-preview",
    "react-loading-skeleton",
    "sites-skeleton",
    "Codex",
  ]) {
    assert.ok(!html.includes(leftover), `starter leftover in output: "${leftover}"`);
  }
});

test("references only photos that exist in public/photos", async () => {
  const [page, files] = await Promise.all([
    readFile(new URL("app/page.tsx", projectRoot), "utf8"),
    readdir(new URL("public/photos/", projectRoot)),
  ]);

  const referenced = new Set(
    (page.match(/\/photos\/[A-Za-z0-9._-]+/g) ?? []).map((path) =>
      path.slice("/photos/".length),
    ),
  );
  assert.ok(referenced.size > 0, "page references no photos");

  const available = new Set(files);
  for (const file of referenced) {
    assert.ok(available.has(file), `app/page.tsx references missing photo: ${file}`);
  }
});

test("ships no placeholder contact address", async () => {
  const page = await readFile(new URL("app/page.tsx", projectRoot), "utf8");

  assert.match(page, /href="mailto:[^"]+"/, "the contribute section needs a mailto link");
  for (const placeholder of ["exemplo.org", "example.org", "example.com", "@exemplo."]) {
    assert.ok(!page.includes(placeholder), `placeholder address still in page: "${placeholder}"`);
  }
});
