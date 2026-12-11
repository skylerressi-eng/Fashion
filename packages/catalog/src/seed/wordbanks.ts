/**
 * Word lists for generating made-up brand and product names.
 * Deliberately avoids real brand names; everything here is fictional.
 */
import type { Category, ColorFamily } from '@fitroom/shared';

// ---------------------------------------------------------------------------
// Brand names
// ---------------------------------------------------------------------------

export const BRAND_ADJECTIVES = [
  'Quiet', 'Lowlight', 'Static', 'Hollow', 'Paper', 'Concrete', 'Velvet', 'Rust', 'Salt', 'Ghost',
  'Lucid', 'Northbound', 'Common', 'Second', 'Slow', 'Golden', 'Analog', 'Feral', 'Blank', 'Faded',
  'Heavy', 'Soft', 'Open', 'Cold', 'Wild', 'Late', 'Lost', 'Iron', 'Glass', 'Silent', 'Stray',
];
export const BRAND_NOUNS = [
  'Signal', 'Harbor', 'Orchard', 'Canyon', 'Ritual', 'Archive', 'Frequency', 'Hour', 'Season', 'Assembly',
  'Coast', 'Ember', 'Circuit', 'Parlor', 'Atlas', 'Motel', 'Garden', 'Theory', 'Union', 'District',
  'Tide', 'Ledger', 'Engine', 'Cinema', 'Basement', 'Rooftop', 'Saint', 'Wolf', 'Dune', 'Comet',
];
export const BRAND_SUFFIXES = [
  'Supply', 'Supply Co.', 'Studio', 'Goods', 'Club', 'Works', 'Department', 'Lab', 'Mfg.', 'Collective',
  'Clothing', 'Society', 'Projects', 'Company', 'House',
];
export const BRAND_SYLLABLES_START = ['Vel', 'Kor', 'Ash', 'Mira', 'Tor', 'Lun', 'Oak', 'Nor', 'Sab', 'Rov', 'Ziv', 'Kael', 'Ondo', 'Pell', 'Bram', 'Cass', 'Dru', 'Emb', 'Fen', 'Halo'];
export const BRAND_SYLLABLES_END = ['ora', 'en', 'ix', 'ard', 'ume', 'ova', 'line', 'eko', 'ast', 'ari', 'wick', 'ton', 'ello', 'oso', 'ane', 'ery'];

export const BRAND_COUNTRIES = ['US', 'US', 'US', 'US', 'JP', 'JP', 'GB', 'GB', 'FR', 'IT', 'KR', 'CA', 'DE', 'SE', 'DK', 'NL', 'AU'];

// ---------------------------------------------------------------------------
// Product names
// ---------------------------------------------------------------------------

/** Two-word graphic names, combined as "{A} {B}". */
export const GRAPHIC_A = [
  'Static', 'Night', 'Burnt', 'Neon', 'Broken', 'Chrome', 'Paper', 'Fallen', 'Electric', 'Midnight',
  'Lucky', 'Sun', 'Ghost', 'Acid', 'Cosmic', 'Dead', 'Gold', 'Wild', 'Haunted', 'Velvet',
];
export const GRAPHIC_B = [
  'Bloom', 'Swim', 'Signal', 'Angel', 'Hearts', 'Motel', 'Dreams', 'Tiger', 'Serpent', 'Racer',
  'Club', 'Garden', 'Flame', 'Orbit', 'Static', 'Skull', 'Rose', 'Logo', 'Map', 'Machine',
];

/** Fabric/finish words for plain (blank) pieces. */
export const PLAIN_ADJECTIVES = [
  'Heavyweight', 'Garment-Dyed', 'Essential', 'Everyday', 'Washed', 'Brushed', 'Vintage-Wash',
  'Loopwheel', 'Organic', 'Classic', 'Standard', 'Faded', 'Ribbed', 'Raw', 'Utility', 'Field',
];

/** Model names for shoes, watches, bags, sunglasses. */
export const MODEL_NAMES = [
  'Orbit', 'Drift', 'Ridge', 'Apex', 'Vela', 'Echo', 'Kilo', 'Nova', 'Atlas', 'Strata', 'Pulse',
  'Halcyon', 'Mesa', 'Comet', 'Rover', 'Tundra', 'Vector', 'Haze', 'Summit', 'Glide', 'Monarch',
  'Cobalt', 'Arcade', 'Shadow', 'Talon', 'Basin', 'Lumen', 'Quarry', 'Sierra', 'Delta',
];
export const MODEL_NUMBERS = ['1', '2', '86', '90', '96', '99', '01', '72', 'II', 'III', 'OG', 'XT', '500', '700'];

/** Display labels for subcategories (used in item names). */
export const SUBCATEGORY_LABELS: Record<string, string> = {
  'crew-tee': 'Tee', 'pocket-tee': 'Pocket Tee', 'longsleeve-tee': 'Longsleeve', 'boxy-tee': 'Boxy Tee', tank: 'Tank',
  'button-up': 'Button-Up', flannel: 'Flannel', overshirt: 'Overshirt', 'camp-collar': 'Camp Shirt', polo: 'Polo', rugby: 'Rugby',
  'pullover-hoodie': 'Hoodie', 'zip-hoodie': 'Zip Hoodie', 'crewneck-sweatshirt': 'Crewneck',
  'crewneck-knit': 'Knit Sweater', cardigan: 'Cardigan', 'quarter-zip': 'Quarter-Zip', turtleneck: 'Turtleneck', 'mohair-knit': 'Mohair Knit',
  'denim-jacket': 'Denim Jacket', bomber: 'Bomber', puffer: 'Puffer', 'shell-jacket': 'Shell Jacket', varsity: 'Varsity Jacket',
  'leather-jacket': 'Leather Jacket', 'chore-coat': 'Chore Coat', overcoat: 'Overcoat', fleece: 'Fleece',
  'straight-jeans': 'Straight Jeans', 'slim-jeans': 'Slim Jeans', 'baggy-jeans': 'Baggy Jeans', 'carpenter-jeans': 'Carpenter Jeans', 'flare-jeans': 'Flare Jeans',
  chinos: 'Chinos', 'cargo-pants': 'Cargo Pants', trousers: 'Trousers', sweatpants: 'Sweatpants', 'track-pants': 'Track Pants', 'work-pants': 'Work Pants',
  jorts: 'Jorts', 'cargo-shorts': 'Cargo Shorts', 'sweat-shorts': 'Sweat Shorts', 'chino-shorts': 'Chino Shorts', 'mesh-shorts': 'Mesh Shorts',
  'baseball-cap': 'Cap', 'fitted-cap': 'Fitted Cap', beanie: 'Beanie', 'bucket-hat': 'Bucket Hat', 'trucker-hat': 'Trucker', 'five-panel': '5-Panel',
  chain: 'Chain', pendant: 'Pendant', ring: 'Ring', bracelet: 'Bracelet', earring: 'Earring',
  'field-watch': 'Field Watch', 'dive-watch': 'Diver', 'digital-watch': 'Digital', 'dress-watch': 'Dress Watch', chronograph: 'Chronograph',
  'leather-belt': 'Leather Belt', 'web-belt': 'Web Belt', 'western-belt': 'Western Belt', 'chain-belt': 'Chain Belt',
  round: 'Round Sunglasses', rectangle: 'Rectangle Sunglasses', shield: 'Shield Sunglasses', aviator: 'Aviators', wayfarer: 'Classic Sunglasses', oval: 'Oval Sunglasses',
  backpack: 'Backpack', tote: 'Tote', crossbody: 'Crossbody Bag', sling: 'Sling Bag', duffel: 'Duffel', messenger: 'Messenger Bag',
};

/** Jewelry style words: "Cuban Chain", "Rope Chain", "Signet Ring". */
export const JEWELRY_STYLES: Record<string, string[]> = {
  chain: ['Cuban', 'Rope', 'Box', 'Figaro', 'Ball', 'Herringbone', 'Tennis', 'Paperclip'],
  pendant: ['Cross', 'Star', 'Heart', 'Coin', 'Skull', 'Initial', 'Dagger', 'Moon'],
  ring: ['Signet', 'Band', 'Chunky', 'Snake', 'Stacked', 'Claw'],
  bracelet: ['Cuban', 'Bead', 'Tennis', 'Cuff', 'Rope', 'ID'],
  earring: ['Hoop', 'Stud', 'Cross', 'Huggie'],
};

// ---------------------------------------------------------------------------
// Colors
// ---------------------------------------------------------------------------

/** Named shades per color family: [name, hex]. */
export const COLOR_SHADES: Record<ColorFamily, [string, string][]> = {
  black: [['Black', '#111111'], ['Washed Black', '#2b2b2b'], ['Jet', '#0a0a0a'], ['Faded Black', '#3a3a3a']],
  white: [['White', '#f6f6f4'], ['Optic White', '#ffffff'], ['Off-White', '#efece4']],
  grey: [['Heather Grey', '#9a9da1'], ['Charcoal', '#46494d'], ['Ash', '#b9bbbd'], ['Slate', '#5d6670']],
  cream: [['Cream', '#eee4cf'], ['Bone', '#e7dfcc'], ['Ecru', '#e4d9bf'], ['Sail', '#f1ead8']],
  tan: [['Khaki', '#c3a47a'], ['Sand', '#d2b98f'], ['Camel', '#b88a52'], ['Desert', '#c9a878']],
  brown: [['Brown', '#6b4a32'], ['Chocolate', '#4a3022'], ['Tobacco', '#7a5230'], ['Mocha', '#7d6150']],
  navy: [['Navy', '#1f2a44'], ['Midnight', '#151d33'], ['Ink', '#232b3d']],
  blue: [['Royal Blue', '#2c5bb8'], ['Sky', '#8fb8e0'], ['Cobalt', '#2147a6'], ['Powder Blue', '#b0c9e3']],
  denim: [['Indigo Rinse', '#2f3f5c'], ['Mid Wash', '#5a7699'], ['Light Wash', '#8fa8c4'], ['Stone Wash', '#7891ad']],
  olive: [['Olive', '#5d6136'], ['Army', '#4b5232'], ['Moss', '#6b6f3a'], ['Sage', '#8f9a75']],
  green: [['Forest', '#24533a'], ['Kelly Green', '#2f8a4a'], ['Pine', '#1f4a36'], ['Mint', '#a8d5ba']],
  red: [['Red', '#b8312f'], ['Varsity Red', '#a3262a'], ['Brick', '#9a3b2c']],
  burgundy: [['Burgundy', '#6d1f2e'], ['Oxblood', '#5a1a22'], ['Wine', '#722f37']],
  orange: [['Orange', '#e0702a'], ['Rust', '#b5532b'], ['Safety Orange', '#f26b1d']],
  yellow: [['Yellow', '#e6c229'], ['Mustard', '#c99a2e'], ['Butter', '#efd98a']],
  pink: [['Pink', '#e39bb4'], ['Dusty Rose', '#c98f96'], ['Hot Pink', '#e0407c']],
  purple: [['Purple', '#6a4c93'], ['Lavender', '#b3a1d4'], ['Plum', '#5b2f56']],
  silver: [['Silver', '#c0c4c8'], ['Sterling', '#d0d3d6'], ['Steel', '#9ea3a8']],
  gold: [['Gold', '#c9a74a'], ['Yellow Gold', '#d4af37'], ['Rose Gold', '#c58e73']],
  multi: [['Multi', '#999999'], ['Patchwork', '#8a7560'], ['Tie-Dye', '#8f6fb0']],
};

/** Families that make sense for specific categories, overriding the brand palette. */
export const CATEGORY_PALETTE_OVERRIDES: Partial<Record<Category, ColorFamily[]>> = {
  jeans: ['denim', 'denim', 'denim', 'black', 'grey', 'cream'],
  jewelry: ['silver', 'silver', 'gold', 'gold'],
  watch: ['silver', 'gold', 'black'],
  belt: ['black', 'brown', 'tan', 'silver'],
  sunglasses: ['black', 'brown', 'silver', 'gold', 'tan'],
};

/** Accent/secondary colors (e.g. shoe soles, prints). */
export const ACCENT_HEXES = ['#f6f6f4', '#111111', '#b5864f', '#e7dfcc', '#c9a74a', '#b8312f', '#2c5bb8'];
/** Gum sole color. */
export const GUM_HEX = '#b5864f';

// ---------------------------------------------------------------------------
// Materials
// ---------------------------------------------------------------------------

export const MATERIALS: Record<Category, string[][]> = {
  tshirt: [['cotton'], ['organic cotton'], ['cotton', 'polyester']],
  shirt: [['cotton'], ['cotton flannel'], ['linen'], ['cotton twill'], ['cotton oxford']],
  hoodie: [['cotton fleece'], ['cotton', 'polyester'], ['french terry']],
  sweater: [['wool'], ['merino wool'], ['cotton'], ['mohair', 'wool'], ['cashmere']],
  outerwear: [['nylon'], ['cotton canvas'], ['denim'], ['leather'], ['wool'], ['recycled polyester'], ['gore-tex']],
  jeans: [['cotton denim'], ['selvedge denim'], ['cotton', 'elastane']],
  pants: [['cotton twill'], ['nylon'], ['wool'], ['cotton fleece'], ['ripstop']],
  shorts: [['cotton twill'], ['denim'], ['cotton fleece'], ['polyester mesh'], ['nylon']],
  shoes: [['leather'], ['suede'], ['canvas'], ['mesh', 'suede'], ['knit'], ['leather', 'suede'], ['nubuck'], ['rubber']],
  hat: [['cotton twill'], ['wool'], ['acrylic'], ['nylon'], ['corduroy']],
  jewelry: [['stainless steel'], ['sterling silver'], ['gold-plated brass'], ['14k gold vermeil']],
  watch: [['stainless steel'], ['resin'], ['titanium'], ['leather strap', 'steel']],
  belt: [['leather'], ['nylon webbing'], ['suede'], ['steel chain']],
  sunglasses: [['acetate'], ['metal'], ['nylon']],
  bag: [['nylon'], ['cordura'], ['canvas'], ['leather'], ['recycled polyester']],
};
