# Visual Reconstruction Plan

## Overview
This plan outlines the step-by-step strategy to reconstruct the portfolio website visual fidelity to the reference design `docs/design/Tampilan keseluruhan.png` using assets from `docs/design/`. All changes are structural (spacing, typography, layout) and will be validated with `next build --webpack` + `bun run verify` + `npm run verify`.

## Asset Inventory & Mapping

### 1. Section Home
| Asset | Description | Likely Component |
|-------|-------------|------------------|
| `background home.png` | Full-page background image | `page.tsx` (container) |
| `full section home.png` | Overall layout reference | All home components |
| `teks n.png` | Name text visual (may be decorative) | Hero (`Hero.tsx`) – name text |
| `logo canva.png`, `logo css.png`, `logo figma.png`, `logo html.png`, `logo javascript.png` | Technology icons (decorative) | Hero (left decorative element) |
| `logo canva.png` | Canva icon | Hero |
| `logo css.png` | CSS icon | Hero |
| `logo figma.png` | Figma icon | Hero |
| `logo html.png` | HTML icon | Hero |
| `logo javascript.png` | JavaScript icon | Hero |

### 2. Section About
| Asset | Description | Likely Component |
|-------|-------------|------------------|
| `full section about.png` | Overall layout reference | AboutSection |
| `foto untuk section about.png` | Portrait photo | AboutSection (image column) |
| `logo language.png` | Language icons | AboutSection (languages list) |
| `teks headline section about.png` | Headline text visual | AboutSection (headline) |

### 3. Section Contact
| Asset | Description | Likely Component |
|-------|-------------|------------------|
| `full section contact.png` | Overall layout reference | InquiryForm |
| `teks headline section contact.png` | Headline text visual | InquiryForm |
| `tombol (send inquiry).png` | CTA button visual | InquiryForm (submit button) |

### 4. Section Experience
| Asset | Description | Likely Component |
|-------|-------------|------------------|
| `full section experience.png` | Overall layout reference | TrustedBySection (or dedicated Experience page) |
| `islamic boarding school.png` | Institution image | TrustedBySection (cards) |
| `laista.png`, `lucta.png`, `mufqu.png` | Additional institution images | TrustedBySection (cards) |
| `teks headline section experience.png` | Headline text visual | TrustedBySection |

### 5. Section Footer
| Asset | Description | Likely Component |
|-------|-------------|------------------|
| `foto pada section terakhir.png` | Footer portrait image | Footer |
| `full section footer.png` | Overall layout reference | Footer |
| `teks headline section footer.png` | Footer headline text | Footer |
| `tombol (lest work together).png` | CTA button visual | Footer (social/CTA) |

### 6. Section Work
| Asset | Description | Likely Component |
|-------|-------------|------------------|
| `full section work.png` | Overall layout reference | Works page |
| `project card.png` | Project card image | ProjectCard |
| `teks headline work.png` | Work headline text | Works page |

### 7. Section Workflow
| Asset | Description | Likely Component |
|-------|-------------|------------------|
| `full section workflow.png` | Overall layout reference | WorkflowSection |
| `teks headline workflow.png` | Workflow headline text | WorkflowSection |

## Implementation Strategy

1. **Foundation (already completed)**
   - Ensure `globals.css` defines spacing tokens (`--space-section`, `--space-grid`, `--space-section-lg`, `--space-section-xl`) and typography variables.
   - Verify all components use `gap-grid`/`gap-section` utilities instead of arbitrary `gap-*` values.

2. **Section-by-Section Visual Alignment**
   For each section, perform the following:
   - **Typography**: Use CSS variables (`text-display`, `text-h1`, `text-h2`, `text-h3`, `text-lead`) for headings and body text. Ensure `font-display` for main headings.
   - **Spacing**: Replace hardcoded `gap-*` and `margin-*` values with the defined tokens (`--space-section`, `--space-grid`, etc.) via `@utility` classes.
   - **Images**: 
     - Use the specific section images (`full section ...`, `foto untuk ...`, `logo ...`) as visual references.
     - Replace placeholder images in components with the actual assets from `docs/design/` where appropriate (e.g., hero decorative icons, about portrait, project card images).
     - Ensure image `alt` attributes are meaningful (use section names or descriptive text).
   - **Alignment & Grid**: 
     - Apply `lg:grid-cols-[1.05fr_0.95fr]` or similar fractional layouts as seen in reference.
     - Use `space-section-xl` for large gaps where needed.
   - **Responsive Behavior**: Verify mobile (`sm:`) and tablet (`md:`) breakpoints match reference proportions.

3. **Component Updates**
   - **Hero**: Adjust `gap-grid-lg`/`gap-grid` spacing, ensure name text uses `text-display` and `text-h1` variables, incorporate decorative left image (if needed) using `logo` assets.
   - **About**: Use `foto untuk section about.png` for the portrait, `logo language.png` for language icons, `teks headline section about.png` for headline styling.
   - **Contact**: Use `tombol (send inquiry).png` as visual reference for button styling; ensure form fields use consistent `gap-grid` spacing.
   - **Experience**: Map each card image (`islamic boarding school.png`, etc.) to the corresponding `card.body` content; use `teks headline section experience.png` for headline typography.
   - **Footer**: Use `foto pada section terakhir.png` for footer portrait, `tombol (lest work together).png` for CTA button, ensure headline and spacing align with reference.
   - **Works**: Use `project card.png` as the image source for each project card, adjust `gap-grid` for card layout.
   - **Workflow**: Use `teks headline workflow.png` for heading style, ensure step cards use consistent `gap-grid` spacing.

4. **Validation**
   - After each component change:
     1. Run `timeout 180 node_modules/.bin/next build --webpack` to ensure no compile errors.
     2. Run `bun run verify` and `npm run verify` to confirm all 244 tests pass.
     3. Commit changes with descriptive message.

5. **Final Review**
   - Once all sections are updated, perform a full visual audit by comparing rendered pages (via local build) against the reference design. Note any discrepancies in typography size, image cropping, spacing, or alignment.
   - If visual mismatches are found, create targeted adjustments and re‑validate.

## Constraints & Limitations
- **No redesign**: All changes must preserve the original structure and content; only visual consistency is altered.
- **No new dependencies**: Use only existing assets and CSS variables; do not install new packages.
- **No `.env*` edits**: Keep environment configuration unchanged.
- **Image decoding**: The main reference `Tampilan keseluruhan.png` could not be decoded due to tool limitations. All other images were successfully read.
- **Typography**: `Big Shoulders` font warning during build (Google Fonts not reachable). This is non‑fatal; keep current font stack unless visual evidence suggests a change.

## Next Steps
1. Review the audit mapping above and confirm any missing or mismatched assets.
2. Approve the plan or provide feedback on specific sections.
3. Upon approval, begin implementation with the first section (e.g., Hero) following the validation loop.

Please review the asset mapping and plan. If everything aligns with your expectations, respond with **approval** to proceed with implementation.