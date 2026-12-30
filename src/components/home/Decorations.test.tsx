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

type DecorationVisibility = "desktop" | "mobile";

type ExpectedDecoration = {
  visibility?: DecorationVisibility;
  classes: string[];
  style: Record<string, string>;
  width: number;
  height: number;
};

function decorationBlock(
  html: string,
  asset: string,
  visibility: DecorationVisibility = "desktop",
): string {
  const blocks = [
    ...html.matchAll(/<span[^>]*data-decoration[^>]*>[\s\S]*?<\/span>/g),
  ]
    .map((match) => match[0])
    .filter((block) => block.includes(asset));

  const match = blocks.find((block) => {
    const openTag = block.slice(0, block.indexOf(">") + 1);
    const classAttr = openTag.match(/class="([^"]*)"/)?.[1] ?? "";
    const classes = classAttr.split(/\s+/);
    return visibility === "mobile"
      ? classes.includes("lg:hidden")
      : classes.includes("lg:block");
  });
  assert.ok(match, `missing ${visibility} decoration asset: ${asset}`);
  return match;
}

function expectDecoration(
  html: string,
  asset: string,
  expected: ExpectedDecoration,
) {
  const visibility = expected.visibility ?? "desktop";
  const block = decorationBlock(html, asset, visibility);
  const openEnd = block.indexOf(">") + 1;
  const openTag = block.slice(0, openEnd);
  const classAttr = openTag.match(/class="([^"]*)"/)?.[1] ?? "";
  const classes = classAttr.split(/\s+/);
  const styleAttr = openTag.match(/style="([^"]*)"/)?.[1] ?? "";

  assert.match(openTag, /data-decoration/);
  assert.match(openTag, /aria-hidden="true"/);

  const visibilityClasses =
    visibility === "mobile" ? ["lg:hidden"] : ["hidden", "lg:block"];

  for (const cls of [
    "pointer-events-none",
    "absolute",
    "select-none",
    ...visibilityClasses,
    ...expected.classes,
  ]) {
    assert.ok(
      classes.includes(cls),
      `${asset} wrapper should have class "${cls}" (got "${classAttr}")`,
    );
  }
  if (visibility === "mobile") {
    assert.ok(!classes.includes("hidden"));
  } else {
    assert.ok(!classes.includes("lg:hidden"));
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

  expectDecoration(html, "canva.webp", {
    visibility: "mobile",
    classes: ["-z-10"],
    style: {
      left: "40.27vw",
      top: "8.53vw",
      width: "19.8vw",
      height: "14.8vw",
    },
    width: 996,
    height: 729,
  });
  expectDecoration(html, "javascript.webp", {
    visibility: "mobile",
    classes: ["z-20"],
    style: {
      left: "28.8%",
      top: "75.3%",
      width: "43.5%",
      height: "44%",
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
  expectDecoration(html, "html.webp", {
    visibility: "mobile",
    classes: ["z-10"],
    style: {
      right: "10%",
      bottom: "-5.6vw",
      width: "10.8vw",
      height: "10.8vw",
    },
    width: 1678,
    height: 1678,
  });
  expectDecoration(html, "javascript.webp", {
    visibility: "mobile",
    classes: ["z-10", "-translate-x-1/2", "-translate-y-1/2"],
    style: {
      left: "8.4%",
      top: "49.1%",
      width: "12.5vw",
      height: "12.7vw",
    },
    width: 837,
    height: 851,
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
      left: "-7.15vw",
      top: "63.83vw",
      width: "18.78vw",
      height: "18.43vw",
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
