// Explicit fills help email clients retain the brand palette in either viewing mode.
export const EMAIL_DARK_CSS = `
:root { color-scheme: light dark; supported-color-schemes: light dark; }
html, body { margin: 0 !important; }
.email-dark { background-color: #000000 !important; background-image: linear-gradient(#000000, #000000) !important; }
@media (prefers-color-scheme: dark) {
  .email-dark { background-color: #000000 !important; }
}
[data-ogsc] .email-dark, [data-ogsb] .email-dark { background-color: #000000 !important; }
`;

/** Freeze explicitly styled surfaces and text; retain white action-button accents. */
export function preserveEmailColors(html: string): string {
  return html.replace(/style="([^"]*)"/gi, (_attribute, styles: string) => {
    let protectedStyles = styles;
    const background = styles.match(/(?:^|;)\s*background(?:-color)?\s*:\s*(#[0-9a-f]{3,8})\s*(?:;|$)/i)?.[1];
    if (background && !/background-image\s*:/i.test(styles)) {
      protectedStyles += `;background-image:linear-gradient(${background},${background})`;
    }
    const color = styles.match(/(?:^|;)\s*color\s*:\s*(#[0-9a-f]{3,8})\s*(?:;|$)/i)?.[1];
    if (color && !/-webkit-text-fill-color\s*:/i.test(styles)) {
      protectedStyles += `;-webkit-text-fill-color:${color}`;
    }
    return `style="${protectedStyles}"`;
  });
}