/**
 * Generated SVG product images for the sample catalog.
 *
 * GET /placeholder/:category/:subcategory/:hex.svg?accent=rrggbb
 *
 * Draws a simple flat silhouette for the category in the item's color, so the
 * catalog has images without hosting any files. Real feeds supply real images.
 */
import type { FastifyInstance } from 'fastify';
import { CATEGORIES, type Category } from '@fitroom/shared';

const HEX = /^[0-9a-fA-F]{6}$/;

/** Silhouette per category, drawn in a 200×200 viewBox. `C` = main color, `A` = accent. */
function shapes(category: Category, sub: string, hasAccent: boolean): string {
  switch (category) {
    case 'tshirt':
    case 'shirt':
    case 'hoodie':
    case 'sweater':
    case 'outerwear': {
      const long = category !== 'tshirt' || sub === 'longsleeve-tee';
      const sleeves = long
        ? '<path d="M58 52 L22 70 L18 150 L40 152 L52 92 Z M142 52 L178 70 L182 150 L160 152 L148 92 Z" fill="C"/>'
        : '<path d="M58 52 L24 72 L36 100 L56 90 Z M142 52 L176 72 L164 100 L144 90 Z" fill="C"/>';
      const hood = category === 'hoodie' && sub !== 'crewneck-sweatshirt'
        ? '<path d="M76 50 Q100 18 124 50 Q100 62 76 50 Z" fill="C" stroke="#00000022" stroke-width="2"/>'
        : '';
      const length = category === 'outerwear' && sub === 'overcoat' ? 185 : 165;
      const placket = category === 'shirt' || category === 'outerwear'
        ? `<line x1="100" y1="56" x2="100" y2="${length}" stroke="#00000030" stroke-width="2"/>`
        : '';
      return `${sleeves}<path d="M58 52 Q100 66 142 52 L146 ${length} L54 ${length} Z" fill="C"/>${hood}${placket}
        <path d="M82 52 Q100 64 118 52" fill="none" stroke="#00000030" stroke-width="3"/>
        ${hasAccent ? '<rect x="80" y="90" width="40" height="34" rx="4" fill="A" opacity="0.85"/>' : ''}`;
    }
    case 'jeans':
    case 'pants':
      return `<path d="M64 24 L136 24 L146 182 L108 182 L100 76 L92 182 L54 182 Z" fill="C"/>
        <rect x="64" y="24" width="72" height="10" fill="#00000025"/>`;
    case 'shorts':
      return `<path d="M60 50 L140 50 L150 140 L106 140 L100 92 L94 140 L50 140 Z" fill="C"/>
        <rect x="60" y="50" width="80" height="10" fill="#00000025"/>`;
    case 'shoes': {
      const high = sub === 'high-top' || sub === 'boot' ? 50 : sub === 'mid-top' || sub === 'basketball' ? 70 : 92;
      const sole = sub === 'chunky' ? 26 : 14;
      return `<path d="M30 ${150 - sole} L30 ${high} Q48 ${high - 6} 70 ${high} L92 104 Q140 108 168 124 Q176 130 172 ${150 - sole} Z" fill="C"/>
        <rect x="26" y="${150 - sole}" width="150" height="${sole}" rx="5" fill="A"/>
        <path d="M70 ${high + 10} L90 110" stroke="#ffffff99" stroke-width="3"/>`;
    }
    case 'hat':
      return sub === 'beanie'
        ? '<path d="M50 140 Q50 50 100 46 Q150 50 150 140 Z" fill="C"/><rect x="46" y="124" width="108" height="24" rx="6" fill="C" stroke="#00000025" stroke-width="3"/>'
        : '<path d="M48 130 Q50 56 100 54 Q150 56 152 130 Z" fill="C"/><path d="M120 126 Q170 122 186 138 L120 140 Z" fill="C" stroke="#00000030" stroke-width="2"/>';
    case 'jewelry':
      return sub === 'ring'
        ? '<circle cx="100" cy="104" r="40" fill="none" stroke="C" stroke-width="16"/>'
        : '<path d="M44 40 Q100 190 156 40" fill="none" stroke="C" stroke-width="9" stroke-dasharray="12 4"/><circle cx="100" cy="146" r="12" fill="C"/>';
    case 'watch':
      return '<rect x="80" y="20" width="40" height="160" rx="8" fill="#00000055"/><circle cx="100" cy="100" r="40" fill="C"/><circle cx="100" cy="100" r="30" fill="#f8f8f4"/><path d="M100 100 L100 78 M100 100 L114 108" stroke="#222" stroke-width="4"/>';
    case 'belt':
      return '<rect x="14" y="88" width="172" height="26" rx="4" fill="C"/><rect x="40" y="82" width="34" height="38" rx="4" fill="none" stroke="#c0c4c8" stroke-width="6"/>';
    case 'sunglasses':
      return '<path d="M30 86 L170 86" stroke="C" stroke-width="8"/><rect x="34" y="82" width="56" height="40" rx="16" fill="#1a1a1a" stroke="C" stroke-width="6"/><rect x="110" y="82" width="56" height="40" rx="16" fill="#1a1a1a" stroke="C" stroke-width="6"/>';
    case 'bag':
      return '<path d="M70 60 Q100 20 130 60" fill="none" stroke="#00000055" stroke-width="8"/><rect x="46" y="56" width="108" height="124" rx="20" fill="C"/><rect x="62" y="110" width="76" height="46" rx="10" fill="#00000022"/>';
  }
}

export async function placeholderRoutes(app: FastifyInstance) {
  app.get<{
    Params: { category: string; sub: string; file: string };
    Querystring: { accent?: string };
  }>('/placeholder/:category/:sub/:file', async (req, reply) => {
    const { category, sub, file } = req.params;
    const hex = file.replace(/\.svg$/, '');
    if (!CATEGORIES.includes(category as Category) || !HEX.test(hex)) {
      return reply.code(404).send({ error: 'not found' });
    }
    // Accent = graphic print / shoe sole color. Plain items have none.
    const hasAccent = !!req.query.accent && HEX.test(req.query.accent);
    const accent = hasAccent ? req.query.accent! : 'f6f6f4';
    const body = shapes(category as Category, sub, hasAccent)
      .replaceAll('"C"', `"#${hex}"`)
      .replaceAll('"A"', `"#${accent}"`);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="400" height="400">
<rect width="200" height="200" fill="#efefec"/>${body}</svg>`;
    return reply
      .header('content-type', 'image/svg+xml')
      .header('cache-control', 'public, max-age=604800, immutable')
      .send(svg);
  });
}
