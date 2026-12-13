# TAMIL SCHOOL — Hampton Roads Tamil Sangam

Official landing page for **TAMIL SCHOOL**, an American weekend Tamil heritage academy operating under the stewardship of the **Hampton Roads Tamil Sangam (TSHR)**.

## Design & Architecture

- **Brand Identity**: Preserves the deep crimson academic header (`#9E2226`), warm parchment/ivory surface palette (`#FAF8F5`, `#F3EFE9`), and classical serif + clean geometric sans typography (`Cormorant Garamond`, `Plus Jakarta Sans`, `Noto Sans Tamil`).
- **Modern Web Standards**:
  - Single semantic `<nav>` landmark with native `popover="auto"` responsive drawer and `ResizeObserver`-driven inline layout detection.
  - Native `<dialog>` modals (`closedby="any"`) for student enrollment inquiries and photo gallery inspection.
  - Exclusive `<details name="admissions-faq">` parent FAQ accordions and ARIA-compliant keyboard-navigable curriculum tabs.
  - High-priority LCP hero loading (`fetchpriority="high"`) and explicit image dimensions to eliminate layout shift.

## Local Preview

Serve the project directory with any static file server:

```bash
npx serve .
```

Or using Python:

```bash
python3 -m http.server 8080
```

Then visit `http://localhost:8080`.
