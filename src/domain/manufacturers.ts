/**
 * Featured manufacturer profiles: public company pages at /manufacturers/<slug>, curated by the Himbridge
 * team. They ship with the code, so a profile is live as soon as it is deployed (no database step).
 *
 * Company-provided text (about, product lines) is shown as written, like vendor profiles; only page labels
 * are translated. Direct phone numbers are kept for the Himbridge team and are not shown on the page:
 * buyer enquiries go through Himbridge.
 */
export interface ManufacturerProfile {
  slug: string;
  name: string;
  /** Category slug from src/domain/niches.ts. */
  niche: string;
  tagline: string;
  city: string;
  state: string;
  address: string;
  mapsQuery: string;
  since: number;
  /** For the Himbridge team only (not rendered). */
  contact: { phone: string; whatsapp: string; email: string; website: string };
  registrations: [label: string, value: string][];
  certifications: string[];
  stats: [value: string, label: string][];
  about: string[];
  /** What they can make for international buyers, with style photos (illustrative, not their own designs). */
  ranges: { name: string; items: string; images: string[] }[];
  process: string[];
  privateLabel: string[];
  fabrics: string[];
  brands: { name: string; focus: string }[];
  /** Reference designs from their own domestic brands. */
  ownDesigns: { src: string; caption: string }[];
  supplied: string[];
  markets: string[];
  hero: string;
}

const S = '/images/manufacturers/styles';
const E = '/images/manufacturers/emm-aar';

export const MANUFACTURERS: ManufacturerProfile[] = [
  {
    slug: 'emm-aar-knitwears',
    name: 'Emm Aar Knitwears',
    niche: 'apparel',
    tagline: 'Knitwear & apparel manufacturer since 1999: kidswear, sweatshirts, denim, party wear and custom private label.',
    city: 'Ludhiana',
    state: 'Punjab',
    address: 'Plot No. I-3, Hampton Court Business Park, Chandigarh Road, Focal Point, Ludhiana 141010, Punjab, India',
    mapsQuery: 'Emm Aar Knitwears, Hampton Court Business Park, Chandigarh Road, Ludhiana 141010',
    since: 1999,
    contact: { phone: '+91 78889 15647', whatsapp: '+91 78889 15647', email: 'info@b2bstore.in', website: 'https://www.b2bstore.in' },
    registrations: [
      ['GSTIN', '03AEHPG3068H1ZS'],
      ['Udyam (MSME)', 'UDYAM-PB-12-0022839'],
    ],
    certifications: ['MSME ZED Bronze certified', 'Udyam registered MSME'],
    stats: [
      ['25+', 'years manufacturing'],
      ['1 lakh+', 'pieces a month'],
      ['800+', 'retail partners in India'],
      ['6', 'in-house processes'],
    ],
    about: [
      'Emm Aar Knitwears is a Ludhiana knitwear manufacturer founded in 1999. From its own facility in Focal Point, Ludhiana, the team handles knitting, dyeing, printing, cutting, stitching and finishing, which keeps quality, consistency and pricing under one roof.',
      'The company runs two domestic brands, Young Baby and First Love, and supplies more than 800 retailers and wholesalers across India. Its products have been supplied to organised retail and corporate buyers including businesses associated with Myntra, V-Mart, V2, V-Bazaar, METRO and Style Baazar.',
      'For international buyers, Emm Aar works on a private-label (white-label) basis: your designs, your labels and your packaging, made to your size charts and quality standards.',
    ],
    ranges: [
      {
        name: 'Sweatshirts & hoodies',
        items: 'Crew-neck sweatshirts, pullover and zip hoodies, graphic and embroidered fronts, for kids and adults.',
        images: [`${S}/hoodie.jpg`, `${S}/sweatshirt.jpg`, `${S}/kids-sweatshirt.jpg`],
      },
      {
        name: 'Denim',
        items: 'Jeans, joggers in denim-look fabric, denim jackets and kids denim sets.',
        images: [`${S}/denim-jeans.jpg`, `${S}/denim-jacket.jpg`, `${S}/kids-denim.jpg`],
      },
      {
        name: 'Kidswear & babywear',
        items: 'Infant suits and rompers, toddler co-ord sets, fleece sets and everyday kidswear in sizes 0–14 years.',
        images: [`${S}/babywear.jpg`, `${S}/kids-fleece.jpg`],
      },
      {
        name: 'Party & occasion wear',
        items: "Girls' party dresses and frocks, boys' occasion sets with waistcoats, festive and holiday collections.",
        images: [`${S}/girls-party-dress.jpg`, `${S}/boys-party-wear.jpg`],
      },
      {
        name: 'Winterwear & knitwear',
        items: 'Knitted sweaters and cardigans, fleece jackets, padded and puffer-style jackets for winter programmes.',
        images: [`${S}/knitwear.jpg`, `${S}/puffer.jpg`],
      },
      {
        name: 'Basics, joggers & tracksuits',
        items: 'Cotton tees, joggers and lowers, matching tracksuits and loungewear co-ords.',
        images: [`${S}/tees.jpg`, `${S}/tracksuit.jpg`],
      },
    ],
    process: ['Knitting', 'Dyeing', 'Printing', 'Cutting', 'Stitching', 'Finishing & packing'],
    privateLabel: [
      'Your brand: woven neck labels, care labels, hang tags and barcodes',
      'Your designs and size charts (US, UK, EU sizing) or development from a reference sample',
      'Prints and embroidery: screen print, digital print, appliqué and embroidery',
      'Custom colours, fabrics and GSM to your quality standard',
      'Retail-ready packing: polybags, folding, cartons and carton marks to your spec',
      'Samples and fit approvals before bulk production',
    ],
    fabrics: [
      'Cotton fleece 260–350 GSM',
      'Cotton terry 220–230 GSM, bio-washed',
      'Cotton-rich interlock 230–240 GSM',
      'Single jersey and rib',
      'Denim and denim-look knits',
    ],
    brands: [
      { name: 'Young Baby', focus: 'Infant and toddler wear: winter and pre-winter suits, joggers and everyday sets.' },
      { name: 'First Love', focus: "Girls' and boys' fashion: cord sets, sweatshirts, tops and lowers." },
    ],
    ownDesigns: [
      { src: `${E}/girls-cord-set.jpg`, caption: 'Girls cord set' },
      { src: `${E}/girls-cord-set-denim.jpg`, caption: 'Girls cord set, denim mix' },
      { src: `${E}/infant-winter-suit.jpg`, caption: 'Infant winter suit (Young Baby)' },
      { src: `${E}/infant-cord-set.jpg`, caption: 'Infant cord set, graphic print' },
      { src: `${E}/boys-sweatshirt.jpg`, caption: 'Boys sweatshirt' },
      { src: `${E}/boys-hoodie.jpg`, caption: 'Boys hoodie' },
      { src: `${E}/girls-sweatshirt.jpg`, caption: 'Girls sweatshirt' },
      { src: `${E}/girls-top.jpg`, caption: 'Girls pre-winter top' },
    ],
    supplied: ['Myntra', 'V-Mart', 'V2', 'V-Bazaar', 'METRO', 'Style Baazar'],
    markets: ['UK', 'EU', 'USA', 'UAE & GCC', 'Australia'],
    hero: `${S}/kids-fleece.jpg`,
  },
];

export const manufacturerBySlug = (slug: string) => MANUFACTURERS.find((m) => m.slug === slug);
export const manufacturersIn = (niche: string) => MANUFACTURERS.filter((m) => m.niche === niche);
