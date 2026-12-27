import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";

// @ts-expect-error Bun test runtime; Bun test type declarations are not installed.
import { mock } from "bun:test";

// Kontak merender InquiryForm yang mengimpor server action; SSR test tidak
// memanggil action sehingga cukup stub "server-only" (pola InquiryForm.test).
mock.module("server-only", () => ({}));

import en from "@/i18n/messages/en.json";

const { Hero } = await import("./Hero");
const { FeaturedSection } = await import("./FeaturedSection");
const { WorkflowSection } = await import("./WorkflowSection");
const { TrustedBySection } = await import("./TrustedBySection");
const { ContactSection } = await import("./ContactSection");
const { Footer } = await import("../Footer");

type ExpectedDecoration = {
  classes: string[];
  style: Record<string, string>;
  width: number;
  height: number;
};

function decorationBlock(html: string, asset: string): string {
  // Gunakan lastIndexOf karena Next.js juga menyisipkan <link rel="preload">
  // di awal HTML yang mencakup nama aset yang sama. Occurrence terakhir adalah
  // elemen <img> di dalam wrapper <span data-decoration>.
  const assetIndex = html.lastIndexOf(asset);
  assert.ok(assetIndex >= 0, `missing decoration asset: ${asset}`);
  const open = html.lastIndexOf("<span", assetIndex);
  assert.ok(open >= 0, `decoration wrapper not found for ${asset}`);
  const openEnd = html.indexOf(">", open);
  const close = html.indexOf("</span>", openEnd);
  assert.ok(close > openEnd, `decoration wrapper not closed for ${asset}`);
  return html.slice(open, close + "</span>".length);
}

function expectDecoration(
  html: string,
  asset: string,
  expected: ExpectedDecoration,
) {
  const block = decorationBlock(html, asset);
  const openEnd = block.indexOf(">") + 1;
  const openTag = block.slice(0, openEnd);
  const classAttr = openTag.match(/class="([^"]*)"/)?.[1] ?? "";
  const classes = classAttr.split(/\s+/);
  const styleAttr = openTag.match(/style="([^"]*)"/)?.[1] ?? "";

  assert.match(openTag, /data-decoration/);
  assert.match(openTag, /aria-hidden="true"/);

  for (const cls of [
    "pointer-events-none",
    "absolute",
    "hidden",
    "select-none",
    "lg:block",
    ...expected.classes,
  ]) {
    assert.ok(
      classes.includes(cls),
      `${asset} wrapper should have class "${cls}" (got "${classAttr}")`,
    );
  }

  for (const [property, value] of Object.entries(expected.style)) {
    assert.ok(
      styleAttr.includes(`${property}:${value}`),
      `${asset} wrapper should style ${property}:${value} (got "${styleAttr}")`,
    );
  }

  const imgStart = block.indexOf("<img");
  assert.ok(imgStart >= 0, `${asset} should render an img`);
  const imgEnd = block.indexOf(">", imgStart);
  const imgTag = block.slice(imgStart, imgEnd + 1);

  assert.match(imgTag, /alt=""/);
  assert.match(imgTag, /aria-hidden="true"/);
  assert.match(imgTag, new RegExp(`width="${expected.width}"`));
  assert.match(imgTag, new RegExp(`height="${expected.height}"`));
  assert.match(imgTag, /class="[^"]*object-fill/);
}

function expectRelativeSection(html: string, id: string) {
  const sectionTag = html.match(
    new RegExp(`<section[^>]*id="${id}"[^>]*>`),
  )?.[0];
  assert.ok(sectionTag, `section #${id} not found`);
  const classAttr = sectionTag.match(/class="([^"]*)"/)?.[1] ?? "";
  assert.ok(
    classAttr.split(/\s+/).includes("relative"),
    `section #${id} should be relative (got "${classAttr}")`,
  );
}

test("Hero renders canva behind hero content and yellow javascript above portrait", () => {
  const html = renderToStaticMarkup(<Hero labels={en.home.hero} />);

  expectDecoration(html, "canva.webp", {
    classes: ["-z-10"],
    style: {
      left: "26.41vw",
      top: "3.71vw",
      width: "20.96vw",
      height: "14.12vw",
    },
    width: 996,
    height: 729,
  });
  expectDecoration(html, "javascript.webp", {
    classes: ["z-20"],
    style: {
      left: "21%",
      top: "72.11%",
      width: "38.15%",
      height: "51.28%",
    },
    width: 837,
    height: 851,
  });

  assert.ok(
    html.indexOf("canva.webp") < html.indexOf("<h1"),
    "canva decoration should render before the hero title",
  );
  assert.ok(
    html.indexOf("javascript.webp") > html.indexOf("hero-portrait.webp"),
    "yellow javascript decoration should render with the portrait",
  );
});

test("FeaturedSection renders inkscape decoration anchored to section top", () => {
  const html = renderToStaticMarkup(
    <FeaturedSection
      locale="en"
      projects={[]}
      labels={{
        label: en.home.featured.label,
        heading: en.home.featured.heading,
        cta: en.home.featured.cta,
        featuredLabel: en.home.featuredWorks.featuredLabel,
        closeLabel: en.works.modal.close,
      }}
    />,
  );

  expectRelativeSection(html, "works");
  expectDecoration(html, "inkscape.webp", {
    classes: ["-z-10"],
    style: {
      left: "-11.25vw",
      top: "-8.13vw",
      width: "34.18vw",
      height: "24.65vw",
    },
    width: 1018,
    height: 734,
  });
});

test("WorkflowSection renders figma decoration anchored to section top", () => {
  const html = renderToStaticMarkup(
    <WorkflowSection labels={en.home.workflow} />,
  );

  expectRelativeSection(html, "workflow");
  expectDecoration(html, "figma.webp", {
    classes: ["-z-10"],
    style: {
      left: "71.24vw",
      top: "-40.56vw",
      width: "62.09vw",
      height: "72.80vw",
    },
    width: 1838,
    height: 2168,
  });
});

test("TrustedBySection renders html decoration anchored to section top", () => {
  const html = renderToStaticMarkup(
    <TrustedBySection labels={en.home.trusted} />,
  );

  expectRelativeSection(html, "experience");
  expectDecoration(html, "html.webp", {
    classes: ["-z-10"],
    style: {
      left: "-30.85vw",
      top: "-34.02vw",
      width: "54.92vw",
      height: "55.04vw",
    },
    width: 1678,
    height: 1678,
  });
});

test("ContactSection renders css decoration behind the contact card", () => {
  const html = renderToStaticMarkup(
    <ContactSection locale="en" labels={en.home.contact} />,
  );

  expectRelativeSection(html, "contact");
  expectDecoration(html, "css.webp", {
    classes: ["-z-10"],
    style: {
      left: "40.01vw",
      top: "-24.19vw",
      width: "63.06vw",
      height: "52.07vw",
    },
    width: 1874,
    height: 1585,
  });
  assert.match(html, /id="contact-title"/);
  assert.ok(html.includes("border-zinc-200 bg-white"));
});

test("Footer renders yellow javascript and canva decorations behind footer content", () => {
  const html = renderToStaticMarkup(<Footer locale="en" />);

  expectDecoration(html, "javascript.webp", {
    classes: ["-z-10"],
    style: {
      left: "-7.97vw",
      top: "57.42vw",
      width: "19.35vw",
      height: "17.75vw",
    },
    width: 837,
    height: 851,
  });
  expectDecoration(html, "canva.webp", {
    classes: ["z-[60]"],
    style: {
      left: "81.05vw",
      bottom: "-10.31vw",
      width: "32.68vw",
      height: "24.61vw",
    },
    width: 996,
    height: 729,
  });
});
