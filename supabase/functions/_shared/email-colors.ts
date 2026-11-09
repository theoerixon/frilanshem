// Explicit fills help email clients retain the brand palette in either viewing mode.
// Gmail iOS inverts light text even on dark surfaces; the screen/difference blend
// pair (scoped to Gmail via `u + .body`) flips that inversion back to white text.
export const EMAIL_DARK_CSS = `
:root { color-scheme: light dark; supported-color-schemes: light dark; }
html, body { margin: 0 !important; }
.email-dark { background-color: #000000 !important; background-image: linear-gradient(#000000, #000000) !important; }
@media (prefers-color-scheme: dark) {
  .email-dark { background-color: #000000 !important; }
}
[data-ogsc] .email-dark, [data-ogsb] .email-dark { background-color: #000000 !important; }
u + .body .gmail-screen { background: #000000; mix-blend-mode: screen; }
u + .body .gmail-difference { background: #000000; mix-blend-mode: difference; }
.email-action { background-color: #000000 !important; background-image: linear-gradient(#000000, #000000) !important; color: #ffffff !important; -webkit-text-fill-color: #ffffff !important; }
[data-ogsc] .email-action, [data-ogsb] .email-action { background-color: #000000 !important; color: #ffffff !important; }
`;

const TEXT_WHITE = "#ffffff";
const TEXT_SOFT = "#e5e5ea";

function rgb(hex: string): [number, number, number] | null {
  let h = hex.replace("#", "");
  if (h.length === 3 || h.length === 4) h = h.slice(0, 3).split("").map((c) => c + c).join("");
  if (h.length !== 6 && h.length !== 8) return null;
  const n = parseInt(h.slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function lightness(hex: string): number {
  const c = rgb(hex);
  if (!c) return 0;
  return (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255;
}

function isNeutral(hex: string): boolean {
  const c = rgb(hex);
  if (!c) return false;
  return Math.max(...c) - Math.min(...c) <= 24;
}

const BG_RE = /(?:^|;)\s*background(?:-color)?\s*:\s*(#[0-9a-f]{3,8})\s*(?:;|$)/i;
const COLOR_RE = /(?:^|;)\s*color\s*:\s*(#[0-9a-f]{3,8})\s*(?:;|$)/i;

/** Text on dark surfaces is forced to white tones; light buttons keep their dark labels. */
function readableTextColor(color: string, background?: string): string {
  if (background && lightness(background) > 0.6) return color;
  if (!isNeutral(color)) return lightness(color) < 0.55 ? TEXT_SOFT : color;
  return lightness(color) >= 0.85 ? TEXT_WHITE : TEXT_SOFT;
}

function hasLightSurface(html: string): boolean {
  for (const m of html.matchAll(/style="([^"]*)"/gi)) {
    const bg = m[1].match(BG_RE)?.[1];
    if (bg && lightness(bg) > 0.6) return true;
  }
  return false;
}

/** Wrap leaf text blocks so Gmail's forced inversion is reversed back to the original colours. */
function protectGmailText(html: string): string {
  const wrap = (inner: string) =>
    `<span class="gmail-screen" style="display:block;background:#000000;mix-blend-mode:screen"><span class="gmail-difference" style="display:block;background:#000000;mix-blend-mode:difference">${inner}</span></span>`;
  const eligible = (attrs: string, inner: string) => {
    const style = attrs.match(/style="([^"]*)"/i)?.[1] ?? "";
    const bg = style.match(BG_RE)?.[1];
    if (bg && lightness(bg) > 0.6) return false;
    if (/<img|gmail-screen/i.test(inner) || hasLightSurface(inner)) return false;
    return inner.trim().length > 0;
  };
  html = html.replace(/<(p|h[1-6]|li)(\s[^>]*)?>([\s\S]*?)<\/\1>/gi, (full, tag: string, attrs = "", inner: string) =>
    eligible(attrs, inner) ? `<${tag}${attrs}>${wrap(inner)}</${tag}>` : full);
  html = html.replace(/<(td|div)(\s[^>]*)?>([^<]*(?:<(?!\/?(?:td|tr|table|div|p|h[1-6]|li|ul|ol)\b)[^<]*)*)<\/\1>/gi,
    (full, tag: string, attrs = "", inner: string) =>
      eligible(attrs, inner) && /[^\s]/.test(inner.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, ""))
        ? `<${tag}${attrs}>${wrap(inner)}</${tag}>` : full);
  return html;
}

/** Freeze dark surfaces and protect action labels from Gmail's forced inversion. */
export function preserveEmailColors(html: string): string {
  // Normalize the whole action, including fills left by an earlier helper pass.
  // A stale white gradient or text-fill overrides background/color in Gmail iOS.
  html = html.replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi, (full, attrs: string, inner: string) => {
    const styleMatch = attrs.match(/\bstyle\s*=\s*(["'])([\s\S]*?)\1/i);
    const styles = styleMatch?.[2] ?? "";
    const bg = styles.match(BG_RE)?.[1];
    if (!bg && !/\bemail-action\b/i.test(attrs)) return full;
    const retained = styles.split(";").filter((declaration) =>
      !/^\s*(?:background(?:-[\w-]+)?|color|-webkit-text-fill-color|border(?:-color)?)\s*:/i.test(declaration)
    ).join(";");
    const next = `${retained};background-color:#000000;background-image:linear-gradient(#000000,#000000);color:#ffffff;-webkit-text-fill-color:#ffffff;border:1.5px solid #ffffff`;
    let nextAttrs = styleMatch ? attrs.replace(styleMatch[0], `style="${next}"`) : `${attrs} style="${next}"`;
    if (!/\bemail-action\b/i.test(nextAttrs)) {
      nextAttrs = /\bclass\s*=\s*(["'])(.*?)\1/i.test(nextAttrs)
        ? nextAttrs.replace(/\bclass\s*=\s*(["'])(.*?)\1/i, (_match: string, quote: string, classes: string) => `class=${quote}${classes} email-action${quote}`)
        : `${nextAttrs} class="email-action"`;
    }
    const label = /gmail-screen/i.test(inner) ? inner :
      `<span class="gmail-screen" style="display:block;background:#000000;mix-blend-mode:screen"><span class="gmail-difference" style="display:block;background:#000000;mix-blend-mode:difference;color:#ffffff;-webkit-text-fill-color:#ffffff">${inner}</span></span>`;
    return `<a${nextAttrs}>${label}</a>`;
  });
  html = html.replace(/style="([^"]*)"/gi, (_attribute, styles: string) => {
    let protectedStyles = styles;
    const background = styles.match(BG_RE)?.[1];
    const color = styles.match(COLOR_RE)?.[1];
    if (color) {
      const readable = readableTextColor(color, background);
      if (readable !== color) {
        protectedStyles = protectedStyles.replace(/((?:^|;)\s*color\s*:\s*)#[0-9a-f]{3,8}/i, `$1${readable}`);
      }
      if (!/-webkit-text-fill-color\s*:/i.test(styles)) protectedStyles += `;-webkit-text-fill-color:${readable}`;
    }
    // Blend layers must invert together with Gmail's text. Freezing their black
    // backgrounds with a gradient defeats the screen/difference correction.
    if (background && !/background-image\s*:|mix-blend-mode\s*:/i.test(styles)) {
      protectedStyles += `;background-image:linear-gradient(${background},${background})`;
    }
    return `style="${protectedStyles}"`;
  });
  return protectGmailText(html);
}
