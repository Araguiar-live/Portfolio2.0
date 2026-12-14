/** Playground catalog. Live Shopify IDs are pasted in shopify.config.js. */

import { liveId, printLiveIds, componentLiveIds } from "./shopify.config.js";

export const SIZES = ["A4", "A3", "A2", "A1"];

export const SHEETS = {
  A4: { portrait: "210 × 297 mm", landscape: "297 × 210 mm" },
  A3: { portrait: "297 × 420 mm", landscape: "420 × 297 mm" },
  A2: { portrait: "420 × 594 mm", landscape: "594 × 420 mm" },
  A1: { portrait: "594 × 841 mm", landscape: "841 × 594 mm" },
};

function printVariants(handle, fallbackProductId, skuBase) {
  const live = printLiveIds(handle);
  return Object.fromEntries(
    SIZES.map((iso, i) => {
      const shopifyId = liveId(live[iso]);
      return [
        iso,
        {
          id: shopifyId || fallbackProductId + i + 1,
          sku: `${skuBase}-${iso}`,
          option: iso,
          shopify: shopifyId > 0,
        },
      ];
    }),
  );
}

function printProductId(handle, fallback) {
  return liveId(printLiveIds(handle).productId) || fallback;
}

function withComponentIds(item) {
  const live = componentLiveIds(item.id);
  const variantId = liveId(live.variantId);
  const productId = liveId(live.productId);
  return {
    ...item,
    productId: productId || item.productId,
    variantId: variantId || item.variantId,
    shopify: variantId > 0,
  };
}

function buildPrints() {
  return [
  {
    id: "esquinas-002",
    productId: printProductId("esquinas-002", 810010100),
    title: "ESQUINAS’",
    edition: "002",
    iso: "A3",
    landscape: false,
    price: "£24",
    pricePence: 2400,
    paper: "310gsm archival cotton rag",
    src: "./assets/print-esquinas.jpg?v=2",
    room: "Bedroom",
    note: "Eight corner studies on one sheet. Soft colour fields, printed matte.",
    variants: printVariants("esquinas-002", 810010100, "ESQ-002"),
  },
  {
    id: "mirage-227",
    productId: printProductId("mirage-227", 810010200),
    title: "MIRAGE’",
    edition: "227",
    iso: "A2",
    landscape: false,
    price: "£24",
    pricePence: 2400,
    paper: "310gsm archival cotton rag",
    src: "./assets/print-mirage.jpg",
    room: "Reading nook",
    note: "A soft colour field fading from deep teal to mist. SORA, printed matte.",
    variants: printVariants("mirage-227", 810010200, "MRG-227"),
  },
  {
    id: "sheet-002",
    productId: printProductId("sheet-002", 810010300),
    title: "002",
    edition: "002",
    iso: "A4",
    landscape: true,
    price: "£22",
    pricePence: 2200,
    paper: "310gsm archival cotton rag",
    src: "./assets/print-002.jpg",
    room: "Studio",
    note: "A blue field, a frame, a yellow arc. Landscape sheet, printed matte.",
    variants: printVariants("sheet-002", 810010300, "SHT-002"),
  },
  {
    id: "esc-027",
    productId: printProductId("esc-027", 810010400),
    title: "ESC",
    edition: "027",
    iso: "A4",
    landscape: false,
    price: "£21",
    pricePence: 2100,
    paper: "310gsm archival cotton rag",
    src: "./assets/print-esc.jpg?v=2",
    room: "Hall",
    note: "An orange ring on a pale field. Soft colour moons, printed matte.",
    variants: printVariants("esc-027", 810010400, "ESC-027"),
  },
  {
    id: "miu-063-ii",
    productId: printProductId("miu-063-ii", 810010500),
    title: "MIU’",
    edition: "063",
    iso: "A4",
    landscape: false,
    price: "£23",
    pricePence: 2300,
    paper: "310gsm archival cotton rag",
    src: "./assets/print-miu-063.jpg",
    room: "Kitchen",
    note: "A pale grid with a passing shadow. Printed matte.",
    variants: printVariants("miu-063-ii", 810010500, "MIU-063B"),
  },
  {
    id: "miu-063",
    productId: printProductId("miu-063", 810010600),
    title: "MIU’",
    edition: "063",
    iso: "A4",
    landscape: false,
    price: "£23",
    pricePence: 2300,
    paper: "310gsm archival cotton rag",
    src: "./assets/print-miu.jpg",
    room: "Study",
    note: "A dark grid with three lit cells. Printed matte.",
    variants: printVariants("miu-063", 810010600, "MIU-063"),
  },
  {
    id: "cadence-0236",
    productId: printProductId("cadence-0236", 810010700),
    title: "CADENCE’",
    edition: "0236",
    iso: "A3",
    landscape: true,
    price: "£25",
    pricePence: 2500,
    paper: "310gsm archival cotton rag",
    src: "./assets/print-cadence.jpg?v=2",
    room: "Dining",
    note: "Solene 11. Soft glyphs on a pale field. Landscape sheet, printed matte.",
    variants: printVariants("cadence-0236", 810010700, "CAD-0236"),
  },
  {
    id: "mirage-227-ii",
    productId: printProductId("mirage-227-ii", 810010800),
    title: "MIRAGE’",
    edition: "227",
    iso: "A3",
    landscape: false,
    price: "£24",
    pricePence: 2400,
    paper: "310gsm archival cotton rag",
    src: "./assets/print-mirage-227.jpg",
    room: "Living",
    note: "A teal field fading into dusk. White bar at the margin, printed matte.",
    variants: printVariants("mirage-227-ii", 810010800, "MRG-227B"),
  },
  {
    id: "mirage-228",
    productId: printProductId("mirage-228", 810010900),
    title: "MIRAGE’",
    edition: "228",
    iso: "A3",
    landscape: false,
    price: "£24",
    pricePence: 2400,
    paper: "310gsm archival cotton rag",
    src: "./assets/print-mirage-228.jpg",
    room: "Landing",
    note: "Soft colour fields with a coral shard. Printed matte.",
    variants: printVariants("mirage-228", 810010900, "MRG-228"),
  },
  {
    id: "mirage-229",
    productId: printProductId("mirage-229", 810011000),
    title: "MIRAGE’",
    edition: "229",
    iso: "A3",
    landscape: false,
    price: "£24",
    pricePence: 2400,
    paper: "310gsm archival cotton rag",
    src: "./assets/print-mirage-229.jpg",
    room: "Library",
    note: "A pooling teal mirage. Pale square at the margin, printed matte.",
    variants: printVariants("mirage-229", 810011000, "MRG-229"),
  },
  ];
}

const COMPONENT_SEED = [
  {
    id: "folders",
    productId: 820010100,
    variantId: 820010101,
    sku: "UI-FOLDERS",
    title: "Field Studies",
    badge: "Folders",
    price: "£24",
    pricePence: 2400,
    note: "A folder stack for archives and field notes.",
    teaser: `/* Field Studies — preview */
export function Folders({ items = [] }) {
  return (
    <nav className="folders" data-folders>
      {items.map((item) => (
        <button key={item.id} type="button">{item.label}</button>
      ))}
    </nav>
  );
}
/* Full source is delivered after checkout. */`,
  },
  {
    id: "settings",
    productId: 820010200,
    variantId: 820010201,
    sku: "UI-SETTINGS",
    title: "Settings list",
    badge: "List",
    price: "£21",
    pricePence: 2100,
    note: "Rows, switches, and quiet grouping.",
    teaser: `/* Settings list — preview */
export function SettingsList({ rows }) {
  return (
    <ul className="settings-list">
      {rows.map((row) => (
        <li key={row.id}>{row.label}</li>
      ))}
    </ul>
  );
}
/* Full source is delivered after checkout. */`,
  },
  {
    id: "tabs",
    productId: 820010300,
    variantId: 820010301,
    sku: "UI-TABS",
    title: "Tabs",
    badge: "Tabs",
    price: "£22",
    pricePence: 2200,
    note: "A springy tab bar with a sliding pill.",
    teaser: `/* Tabs — preview */
export function Tabs({ tabs, value, onChange }) {
  return (
    <div className="tabs" data-tabs>
      {tabs.map((tab) => (
        <button key={tab.id} type="button">{tab.label}</button>
      ))}
    </div>
  );
}
/* Full source is delivered after checkout. */`,
  },
  {
    id: "accordion",
    productId: 820010400,
    variantId: 820010401,
    sku: "UI-ACCORDION",
    title: "Accordion",
    badge: "Accordion",
    price: "£21",
    pricePence: 2100,
    note: "One open row, with a still that follows.",
    teaser: `/* Accordion — preview */
export function Accordion({ items, index }) {
  return (
    <div className="accordion" data-accordion>
      {items.map((item, i) => (
        <section key={item.id} data-open={i === index}>{item.title}</section>
      ))}
    </div>
  );
}
/* Full source is delivered after checkout. */`,
  },
  {
    id: "carousel",
    productId: 820010500,
    variantId: 820010501,
    sku: "UI-CAROUSEL",
    title: "Carousel",
    badge: "Carousel",
    price: "£23",
    pricePence: 2300,
    note: "A quiet pager over stills.",
    teaser: `/* Carousel — preview */
export function Carousel({ slides }) {
  return (
    <div className="carousel" data-carousel>
      <div className="carousel-track">{/* slides */}</div>
    </div>
  );
}
/* Full source is delivered after checkout. */`,
  },
  {
    id: "wayfinding",
    productId: 820010600,
    variantId: 820010601,
    sku: "UI-WAYFINDING",
    title: "Wayfinding",
    badge: "Nav",
    price: "£24",
    pricePence: 2400,
    note: "A compact navigation cluster.",
    teaser: `/* Wayfinding — preview */
export function Wayfinding({ points }) {
  return (
    <nav className="wayfinding" data-nav>
      {points.map((point) => (
        <a key={point.id} href={point.href}>{point.label}</a>
      ))}
    </nav>
  );
}
/* Full source is delivered after checkout. */`,
  },
  {
    id: "stack",
    productId: 820010700,
    variantId: 820010701,
    sku: "UI-STACK",
    title: "Card stack",
    badge: "Stack",
    price: "£22",
    pricePence: 2200,
    note: "Three cards, one scatter.",
    teaser: `/* Card stack — preview */
export function CardStack({ cards }) {
  return (
    <div className="stack" data-stack>
      {cards.map((card) => (
        <article key={card.id}>{card.title}</article>
      ))}
    </div>
  );
}
/* Full source is delivered after checkout. */`,
  },
];

export const PRINTS = buildPrints();
export const COMPONENTS = COMPONENT_SEED.map(withComponentIds);

/** Rebuild PRINTS / COMPONENTS after shopify.live.js writes live IDs. */
export function refreshCatalog() {
  PRINTS.splice(0, PRINTS.length, ...buildPrints());
  COMPONENTS.splice(0, COMPONENTS.length, ...COMPONENT_SEED.map(withComponentIds));
  return { prints: PRINTS, components: COMPONENTS };
}

export function getPrint(id) {
  return PRINTS.find((item) => item.id === id) ?? null;
}

export function getComponent(id) {
  return COMPONENTS.find((item) => item.id === id) ?? null;
}

export function printVariant(print, iso) {
  const key = SIZES.includes(iso) ? iso : print.iso;
  return print.variants[key] ?? print.variants[print.iso];
}

export function sheetLabel(print, iso) {
  const pair = SHEETS[iso] || SHEETS.A4;
  return print.landscape ? pair.landscape : pair.portrait;
}

export function formatMoney(pence) {
  const pounds = Math.round(pence) / 100;
  return Number.isInteger(pounds) ? `£${pounds}` : `£${pounds.toFixed(2)}`;
}
