export const BASE_TYPOGRAPHY_AND_LAYOUT_CSS = `
/* Typography Hierarchy & Spacing */
.ppt-slide-inner h1,
.ppt-slide-inner h2,
.ppt-slide-inner h3,
.ppt-slide-inner h4 {
  font-family: var(--ppt-font-display);
  color: var(--ppt-text-primary);
  margin: 0;
  letter-spacing: -0.02em;
}

.ppt-slide-inner h1 {
  font-size: 56px;
  font-weight: 700;
  line-height: 1.15;
}

.ppt-slide-inner h2 {
  font-size: 34px;
  font-weight: 650;
  line-height: 1.25;
  margin-bottom: 28px;
}

.ppt-slide-inner h3 {
  font-size: 21px;
  font-weight: 600;
  line-height: 1.35;
  margin-bottom: 12px;
}

.ppt-slide-inner p {
  font-size: 20px;
  line-height: 1.65;
  color: var(--ppt-text-secondary);
  margin: 0 0 18px 0;
}

.ppt-slide-inner p:last-child {
  margin-bottom: 0;
}

.ppt-slide-inner strong {
  color: var(--ppt-text-primary);
  font-weight: 600;
}

.ppt-slide-inner a {
  color: var(--ppt-accent);
  text-decoration: none;
  border-bottom: 1px solid var(--ppt-accent-soft);
}

.ppt-slide-inner ul,
.ppt-slide-inner ol {
  margin: 0 0 20px 0;
  padding-left: 26px;
  color: var(--ppt-text-secondary);
  font-size: 20px;
  line-height: 1.7;
}

.ppt-slide-inner li {
  margin-bottom: 10px;
}

.ppt-slide-inner li:last-child {
  margin-bottom: 0;
}

.ppt-slide-inner li > ul,
.ppt-slide-inner li > ol {
  margin-top: 8px;
  margin-bottom: 4px;
  font-size: 18px;
}

.ppt-slide-inner li.task-list-item {
  list-style: none;
  margin-left: -22px;
  display: flex;
  align-items: baseline;
  gap: 10px;
}

.ppt-slide-inner li.task-list-item input[type="checkbox"] {
  accent-color: var(--ppt-accent);
  transform: scale(1.15);
}

.ppt-slide-inner blockquote {
  margin: 0 0 24px 0;
  padding: 16px 24px;
  border-left: 3px solid var(--ppt-accent);
  background: var(--ppt-accent-soft);
  border-radius: 0 var(--ppt-radius-sm) var(--ppt-radius-sm) 0;
}

.ppt-slide-inner blockquote p {
  color: var(--ppt-text-primary);
  font-size: 20px;
  line-height: 1.6;
}

.ppt-slide-inner code {
  font-family: var(--ppt-font-mono);
  font-size: 0.85em;
  padding: 2px 7px;
  border-radius: 5px;
  background: var(--ppt-bg-surface);
  color: var(--ppt-text-primary);
  border: 1px solid var(--ppt-border);
}

.ppt-slide-inner pre.shiki {
  margin: 0 0 20px 0;
  padding: 20px 24px;
  border-radius: var(--ppt-radius-md);
  border: 1px solid var(--ppt-border);
  overflow: hidden;
  font-size: 15px;
  line-height: 1.55;
}

.ppt-slide-inner pre.shiki code {
  background: transparent;
  border: none;
  padding: 0;
  font-size: inherit;
  color: inherit;
}

.ppt-slide-inner table {
  width: 100%;
  border-collapse: collapse;
  margin: 8px 0 20px;
  font-size: 17px;
}

.ppt-slide-inner th {
  font-weight: 600;
  color: var(--ppt-text-primary);
  background: var(--ppt-bg-surface);
  padding: 14px 18px;
  border-bottom: 2px solid var(--ppt-border);
}

.ppt-slide-inner td {
  color: var(--ppt-text-secondary);
  padding: 14px 18px;
  border-bottom: 1px solid var(--ppt-border);
}

.ppt-slide-inner img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: var(--ppt-radius-md);
}

.ppt-mermaid-box {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ppt-mermaid-box .mermaid {
  margin: 0;
  background: transparent;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ppt-mermaid-box svg {
  max-width: 100% !important;
  max-height: 400px !important;
  width: auto !important;
  height: auto !important;
}

/* Layout: cover */
.ppt-layout-cover .ppt-slide-inner {
  justify-content: center;
  align-items: flex-start;
  padding: 0 24px;
}

.ppt-cover-wrap {
  max-width: 920px;
}

.ppt-cover-accent-bar {
  width: 48px;
  height: 4px;
  border-radius: 999px;
  background: var(--ppt-accent);
  margin-bottom: 32px;
}

.ppt-layout-cover h1 {
  font-size: 62px;
  margin-bottom: 22px;
}

.ppt-layout-cover h2 {
  font-size: 24px;
  font-weight: 400;
  color: var(--ppt-text-secondary);
  line-height: 1.5;
  margin-bottom: 36px;
}

.ppt-layout-cover p {
  font-size: 16px;
  color: var(--ppt-text-muted);
  letter-spacing: 0.04em;
}

/* Layout: section */
.ppt-layout-section .ppt-slide-inner {
  justify-content: center;
  align-items: flex-start;
  padding: 0 24px;
}

.ppt-section-wrap {
  max-width: 860px;
}

.ppt-section-wrap h2 {
  font-size: 50px;
  font-weight: 700;
  margin-bottom: 20px;
}

.ppt-section-wrap p {
  font-size: 22px;
  color: var(--ppt-text-secondary);
}

/* Layout: default */
.ppt-default-wrap {
  display: flex;
  flex-direction: column;
  height: 100%;
}

/* Layout: two-cols */
.ppt-two-cols-wrap {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.ppt-two-cols-grid {
  flex: 1 1 auto;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 44px;
  align-items: start;
  margin-top: 8px;
}

.ppt-col-box {
  background: var(--ppt-bg-surface);
  border: 1px solid var(--ppt-border);
  border-radius: var(--ppt-radius-md);
  padding: 30px 34px;
  height: 100%;
}

.ppt-col-box h3 {
  color: var(--ppt-text-primary);
  padding-bottom: 14px;
  margin-bottom: 18px;
  border-bottom: 1px solid var(--ppt-border);
}

/* Layout: grid */
.ppt-grid-wrap {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.ppt-cards-grid {
  flex: 1 1 auto;
  display: grid;
  gap: 24px;
  align-items: stretch;
  margin-top: 8px;
}

.ppt-cards-grid[data-count='1'] { grid-template-columns: 1fr; }
.ppt-cards-grid[data-count='2'] { grid-template-columns: repeat(2, 1fr); }
.ppt-cards-grid[data-count='3'] { grid-template-columns: repeat(3, 1fr); }
.ppt-cards-grid[data-count='4'] { grid-template-columns: repeat(2, 1fr); }
.ppt-cards-grid[data-count='5'],
.ppt-cards-grid[data-count='6'] { grid-template-columns: repeat(2, 1fr); }

/* Layout: toc */
.ppt-layout-toc .ppt-slide-inner {
  justify-content: center;
}

.ppt-toc-grid {
  display: grid;
  grid-template-columns: 384px 1fr;
  align-items: center;
  width: 100%;
}

.ppt-toc-title h1,
.ppt-toc-title h2 {
  font-size: 64px;
  font-weight: 700;
  margin: 0;
  color: var(--ppt-accent);
}

.ppt-toc-list ol,
.ppt-toc-list ul {
  list-style: none;
  margin: 0;
  padding: 0;
  counter-reset: toc-idx;
  border-top: 1px solid var(--ppt-border);
}

.ppt-toc-list li {
  counter-increment: toc-idx;
  display: flex;
  align-items: center;
  gap: 28px;
  padding: 18px 0;
  margin: 0;
  border-bottom: 1px solid var(--ppt-border);
  font-size: 30px;
  line-height: 1.3;
  color: var(--ppt-text-primary);
}

.ppt-toc-list li::before {
  content: counter(toc-idx, decimal-leading-zero);
  font-family: var(--ppt-font-mono);
  font-size: 24px;
  color: var(--ppt-accent);
  flex: 0 0 auto;
}

/* Layout: steps */
.ppt-steps-wrap {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.ppt-steps-row {
  display: flex;
  align-items: flex-start;
  gap: 20px;
  margin-top: 28px;
}

.ppt-step-item {
  flex: 1 1 0;
  padding-top: 22px;
  border-top: 1px solid var(--ppt-border);
}

.ppt-step-item:last-child {
  border-top-color: var(--ppt-accent);
}

.ppt-step-arrow {
  flex: 0 0 auto;
  padding-top: 24px;
  font-family: var(--ppt-font-mono);
  font-size: 22px;
  color: var(--ppt-accent);
  user-select: none;
}

.ppt-steps-callout {
  margin-top: auto;
  padding-top: 20px;
}

.ppt-card {
  background: var(--ppt-bg-surface);
  border: 1px solid var(--ppt-border);
  border-radius: var(--ppt-radius-md);
  padding: 28px 30px;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
}

.ppt-card h3 {
  font-size: 20px;
  margin-bottom: 12px;
  color: var(--ppt-text-primary);
}

.ppt-card p {
  font-size: 17px;
  line-height: 1.6;
}

/* Layout: quote */
.ppt-layout-quote .ppt-slide-inner {
  justify-content: center;
  align-items: center;
}

.ppt-quote-wrap {
  max-width: 880px;
  text-align: center;
}

.ppt-quote-mark {
  font-family: Georgia, serif;
  font-size: 64px;
  line-height: 0.8;
  color: var(--ppt-accent);
  opacity: 0.45;
  margin-bottom: 16px;
}

.ppt-quote-wrap h2 {
  font-size: 16px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.14em;
  color: var(--ppt-accent);
  margin-bottom: 24px;
}

.ppt-quote-wrap blockquote {
  background: transparent;
  border: none;
  padding: 0;
  margin: 0 0 28px 0;
}

.ppt-quote-wrap blockquote p {
  font-family: var(--ppt-font-display);
  font-size: 36px;
  font-weight: 600;
  line-height: 1.45;
  color: var(--ppt-text-primary);
}

.ppt-quote-wrap > p {
  font-size: 17px;
  color: var(--ppt-text-muted);
}

/* Layout: image-side */
.ppt-image-side-wrap {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.ppt-image-side-grid {
  flex: 1 1 auto;
  min-height: 0;
  display: grid;
  grid-template-columns: 0.85fr 1.15fr;
  gap: 44px;
  align-items: center;
}

.ppt-image-side-text h3 {
  font-size: 22px;
  margin-bottom: 16px;
}

.ppt-image-side-media {
  height: 100%;
  max-height: 440px;
  background: var(--ppt-bg-surface);
  border: 1px solid var(--ppt-border);
  border-radius: var(--ppt-radius-md);
  padding: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

/* Layout: end */
.ppt-layout-end .ppt-slide-inner {
  justify-content: center;
  align-items: center;
  text-align: center;
}

.ppt-end-wrap {
  max-width: 760px;
}

.ppt-end-wrap h1 {
  font-size: 52px;
  margin-bottom: 20px;
}

.ppt-end-wrap p {
  font-size: 20px;
  margin-bottom: 24px;
}
`;
