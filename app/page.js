import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/* =====================================================================
   SETTINGS (Cost Optimized, Fast & Hard-Locked Model)
   ===================================================================== */
const MODEL = 'gemini-3.5-flash-lite'; // Hard-locked: sabse fast aur sasta model
const MAX_ROUNDS = 2;                   // 1 single call; fail hone par sirf 1 retry round
const CALL_TIMEOUT_MS = 12000;          // 12 second timeout
const MAX_OUTPUT_TOKENS = 560;          // 1 to 8 lines ke liye proper token cap
const HISTORY_SIZE = 120;               // Server memory: pichhle 120 reviews track honge
const RECENT_WINDOW = 25;               // Lagatar 25-50 reviews me pattern repeat nahi hoga

/* =====================================================================
   BUSINESS PACK  (Client: Neeldavid's Signature Salon, Siliguri)
   Verified Address: Lower Ground Floor, Planet Mall, Sevoke Rd,
                     near Cosmos Mall, Ward 41, Don Bosco Colony,
                     Siliguri, West Bengal 734001
   Place ID: ChIJLeAuyqpB5DkRQyleEYGfJFo | Rating: 5.0★ (15 Reviews)
   Timings: Mon–Sun 11:00 AM – 8:30 PM (Walk-ins & Appointments)
   Website: https://www.neeldavidsignaturesalon.com/ | IG: @neeldavidsiliguri
   Brand: Unisex Luxury Salon under Neeldavid brand (founded by Neeldavid Katwal)
   100% Verified Services & Specialties from Google Profile & Catalog:
   1. Haircuts, Styling & Blowouts:
      - Trendsetting cuts, tailored finishes, blowouts & consultation-led styling
   2. Hair Color (Highlights, Balayage, Global & Root Touch-Ups):
      - Vibrant global hair color, highlights, balayage & root touch-ups
   3. Keratin, Smoothening, Botox & Nanoplastia:
      - Intensive hair treatments: keratin, smoothening, Botox & Nanoplastia-style hair care
   4. Hair Spa & Scalp Nourishment:
      - Relaxing hair spa sessions for shine, softness & healthy scalp
   5. Men's Cuts & Beard Grooming:
      - Relaxed, attentive chair-side men's haircuts & sharp beard styling
   6. Skin Care, Glass-Skin Facials, Clean-Ups & D-Tan:
      - Glass-skin glow facials, rejuvenating facials, clean-ups & face de-tanning (D-tan)
   7. Bridal, Party, Event & Shoot Makeup:
      - Flawless bridal makeup, party makeup, occasion & shoot makeup applications
   8. Nails, Manicures, Pedicures, Waxing & Threading:
      - Manicures, pedicures, nail art & nail extensions, hygienic waxing & threading
   9. Luxury Mall Ambience, Hygiene & Perks:
      - Polished sage-emerald & gold luxury interior inside Planet Mall,
        spotless hygiene, Wi-Fi & smooth card/UPI payments
   ===================================================================== */
const OWNER_NAME = process.env.OWNER_NAME || "Neeldavid's Signature Salon team";
const SHOP_WORD = 'unisex luxury hair, beauty and grooming salon';
const PRODUCT_WORD = "a haircut & blowout, highlights or balayage, keratin/smoothening, Hair Botox or Nanoplastia, hair spa, men's haircut & beard grooming, glass-skin facial & D-tan, bridal/party makeup, nail art & extensions or waxing/threading";

// Complete Salon Service Category groups (MODEL_SERIES):
const MODEL_SERIES = [
  { n: 'haircut|styling|blowout|trim|hair transformation',                     w: 10, variants: [['Trendsetting Haircut & Blowout', 5], ['Consultation-Led Hair Styling', 4]] },
  { n: 'color|colour|highlights|balayage|global color|root touch',             w: 10, variants: [['Highlights & Balayage', 5], ['Global Hair Color & Root Touch-Up', 4]] },
  { n: 'keratin|smoothening|botox|nanoplastia|hair spa|frizz',                 w: 10, variants: [['Keratin & Smoothening Treatment', 5], ['Hair Botox & Nanoplastia Care', 5], ['Rejuvenating Hair Spa', 4]] },
  { n: 'men|mens|beard|grooming|fade|chair-side',                              w: 9,  variants: [["Men's Haircut & Beard Grooming", 5]] },
  { n: 'facial|glass skin|clean-up|d-tan|de-tan|makeup|bridal|party',          w: 9,  variants: [['Glass-Skin Facial & Face D-Tan', 5], ['Bridal, Party & Event Makeup', 5]] },
  { n: 'nail|nails|nail art|extensions|gel polish',                            w: 8,  variants: [['Nail Art & Nail Extensions', 5]] },
  { n: 'manicure|pedicure|waxing|threading',                                   w: 8,  variants: [['Relaxing Manicure & Pedicure', 5], ['Hygienic Waxing & Threading', 3]] },
];

// Dedicated Local SEO Keywords covering Planet Mall, Sevoke Rd, Cosmos Mall, Don Bosco Colony & Siliguri
const SEO_KEYWORDS = [
  'best unisex salon in Planet Mall Siliguri',
  "Neeldavid's Signature Salon Siliguri",
  'best hair salon on Sevoke Road Siliguri',
  'haircut and blowout near Cosmos Mall Siliguri',
  'balayage and highlights salon in Siliguri West Bengal',
  'keratin and smoothening treatment in Siliguri',
  'Hair Botox and Nanoplastia in Planet Mall Siliguri',
  'best mens haircut and beard grooming in Siliguri',
  'glass skin facial and D-tan on Sevoke Road Siliguri',
  'bridal and party makeup salon in Siliguri 734001',
  'nail art and extensions in Planet Mall Siliguri',
  'best manicure and pedicure salon in Siliguri',
  'luxury unisex salon in Don Bosco Colony Siliguri',
  'hair spa and global hair color in Siliguri',
  'hygienic waxing and threading salon on Sevoke Rd',
  'top rated beauty salon in Ward 41 Siliguri',
  'best luxury grooming salon in Siliguri West Bengal',
];

const KEYWORD_PLACEMENTS = [
  'in the first half of the review (never as the very first words)',
  'somewhere naturally in the middle of the review',
  'near the end of the review',
  'wherever it blends most naturally into a sentence',
];

// Topics: id, prompt text, aur check regex — 100% matched to Neeldavid's Signature Salon Siliguri
const TOPICS = {
  location: {
    id: 'location',
    text: 'the convenient mall location: Lower Ground Floor inside Planet Mall on Sevoke Road near Cosmos Mall in Ward 41, Don Bosco Colony, Siliguri 734001',
    must: /siliguri|planet mall|sevoke|cosmos mall|don bosco|ward 41|west bengal|734001|location|mall/i,
  },
  haircuts_blowouts: {
    id: 'haircuts_blowouts',
    text: 'trendsetting haircuts, styling and blowouts: tailored cut suited to face shape with bouncy, polished blowout finish',
    must: /haircut|haircuts|cut|cuts|styling|blowout|bouncy|finish|hair/i,
  },
  color_balayage: {
    id: 'color_balayage',
    text: 'vibrant hair coloring: natural-looking highlights, blended balayage, global hair color and clean root touch-ups without brassiness or dryness',
    must: /color|colour|highlights|balayage|global|root touch|shade|vibrant|hair/i,
  },
  keratin_smoothening: {
    id: 'keratin_smoothening',
    text: 'keratin and smoothening treatments: silky, manageable, frizz-free hair with natural movement and lasting shine',
    must: /keratin|smoothening|smooth|silky|frizz|shine|manageable|treatment/i,
  },
  botox_nanoplastia: {
    id: 'botox_nanoplastia',
    text: 'Hair Botox and Nanoplastia-style intensive care: deep nourishment that revives dry, damaged hair into glossy, soft strands',
    must: /botox|nanoplastia|repair|nourish|glossy|soft|shine|treatment|hair/i,
  },
  hair_spa: {
    id: 'hair_spa',
    text: 'rejuvenating hair spa sessions: soothing scalp massage and deep conditioning that leaves hair refreshed, soft and healthy',
    must: /hair spa|spa|scalp|massage|conditioning|soft|relax|refreshed/i,
  },
  mens_grooming: {
    id: 'mens_grooming',
    text: "men's haircuts and beard grooming: relaxed, attentive chair-side styling with sharp fades, neat beard shaping and zero rush",
    must: /men|mens|men's|beard|grooming|fade|haircut|chair-side|sharp/i,
  },
  facials_dtan: {
    id: 'facials_dtan',
    text: 'rejuvenating skin care and facials: glass-skin glow facials, refreshing clean-ups and effective face de-tanning (D-tan) with gentle products',
    must: /facial|facials|glass-skin|glass skin|glow|clean-up|cleanup|d-tan|de-tan|skin/i,
  },
  bridal_party_makeup: {
    id: 'bridal_party_makeup',
    text: 'bridal, party, event and shoot makeup: polished, skin-like long-lasting makeup tailored to the outfit and occasion',
    must: /makeup|bridal|party|event|shoot|glam|flawless|look|occasion/i,
  },
  nail_art_extensions: {
    id: 'nail_art_extensions',
    text: 'trendy nail art, gel polish and neat nail extensions: clean detailing, stylish designs and long-lasting finish',
    must: /nail|nails|nail art|extension|extensions|gel polish|neat/i,
  },
  manicure_pedicure: {
    id: 'manicure_pedicure',
    text: 'relaxing manicures and soothing pedicures: hygienic hand and foot grooming care that leaves skin soft and refreshed',
    must: /manicure|pedicure|hand|foot|feet|grooming|relax/i,
  },
  waxing_threading: {
// 15 Synced Short Chips (All + 14 specific services/highlights) — 100% synced with page.js
const CHIPS = {
  'All': {
    id: 'chip_all',
    text: "overall unisex luxury salon, hair transformation, coloring, treatments, skin, makeup, nail art, manicure-pedicure and grooming experience at Neeldavid's Signature Salon Siliguri",
    must: /salon|hair|haircut|color|balayage|keratin|botox|nanoplastia|spa|beard|facial|d-tan|makeup|nail|manicure|pedicure|waxing|planet mall|sevoke|siliguri/i,
  },
  consultation_stylists: {
    id: 'consultation_stylists',
    text: 'consultation-led styling and attentive stylists: stylists listen carefully, suggest what genuinely suits your hair/skin and never rush chair-side service',
    must: /consult|consultation|stylist|stylists|staff|team|attentive|polite|listen|suggest|relaxed/i,
  },
  hygiene_luxury_perks: {
    id: 'hygiene_luxury_perks',
    text: 'polished luxury mall ambience, spotless hygiene and modern perks: gleaming clean setup inside Planet Mall with Wi-Fi and smooth card/UPI payments',
    must: /hygien|clean|luxury|ambience|ambiance|wi-fi|wifi|upi|card|payment|mall|polished/i,
  },
  repeat: {
    id: 'repeat',
    text: 'trusted go-to luxury salon in Siliguri: delighted with the signature experience and gladly returning for future hair and beauty visits',
    must: /again|regular|always|often|repeat|recommend|favourite|favorite|signature/i,
  },
};

// 14 Synced Short Chips (All + 13 specific services/highlights) — 100% synced with page.js
const CHIPS = {
  'All': {
    id: 'chip_all',
    text: "overall unisex luxury salon, hair transformation, coloring, treatments, skin, makeup, nails and grooming experience at Neeldavid's Signature Salon Siliguri",
    must: /salon|hair|haircut|color|balayage|keratin|botox|nanoplastia|spa|beard|facial|d-tan|makeup|nail|waxing|planet mall|sevoke|siliguri/i,
  },
  'Haircuts & Blowouts': {
    id: 'chip_haircuts',
    text: 'trendsetting haircuts, tailored finishes, consultation-led styling and bouncy blowouts',
    must: /haircut|haircuts|cut|cuts|styling|blowout|bouncy|finish/i,
    forbid: /waxing|threading|nail art|pedicure|manicure|bridal makeup|facial/i,
    strictRule: 'Focus strictly on Haircuts, Styling and Blowouts. Do NOT mention waxing, threading, nail art, manicures, facials, or bridal makeup.',
    personas: [
      "a stylish client in Siliguri who got a tailored haircut and bouncy blowout at Neeldavid's Signature Salon in Planet Mall, thrilled with the fresh look",
    ],
    buyerLines: ['You got a consultation-led haircut and blowout here.'],
    openers: ["start with getting a haircut and blowout at Neeldavid's Signature Salon in Planet Mall"],
    middleFlows: ['highlight how carefully the stylist understood your hair texture and delivered a flattering cut and bouncy blowout'],
    seoKeywords: ['haircut and blowout near Cosmos Mall Siliguri', 'best hair salon on Sevoke Road Siliguri', "Neeldavid's Signature Salon Siliguri"],
  },
  'Highlights & Balayage': {
    id: 'chip_color',
    text: 'vibrant global hair color, blended highlights, balayage and clean root touch-ups',
    must: /color|colour|highlights|balayage|global|root touch|shade/i,
    forbid: /waxing|threading|nail art|pedicure|beard|facial/i,
    strictRule: 'Focus strictly on Hair Color (Highlights, Balayage, Global Color, Root Touch-Ups). Do NOT mention waxing, threading, nails, beard grooming, or facials.',
    personas: [
      'a woman in Siliguri who got balayage / highlights and global hair color on Sevoke Road and loved the rich, glossy shade with zero dryness',
    ],
    buyerLines: ['You got highlights / balayage or global hair color done here.'],
    openers: ["start with getting highlights, balayage or global hair color at Neeldavid's Signature Salon"],
    middleFlows: ['mention the smooth shade blending, vibrant finish and soft healthy feel of the hair after coloring'],
    seoKeywords: ['balayage and highlights salon in Siliguri West Bengal', 'hair spa and global hair color in Siliguri', "Neeldavid's Signature Salon Siliguri"],
  },
  'Keratin & Smoothening': {
    id: 'chip_keratin',
    text: 'silky, frizz-free keratin and smoothening treatments with lasting shine',
    must: /keratin|smoothening|smooth|silky|frizz|shine/i,
    forbid: /waxing|threading|nail art|pedicure|beard|makeup/i,
    strictRule: 'Focus strictly on Keratin and Smoothening hair treatments. Do NOT mention waxing, threading, nails, beard grooming, or makeup.',
    personas: [
      'a client in Siliguri thrilled with how silky, smooth and frizz-free their hair feels after keratin / smoothening at Planet Mall',
    ],
    buyerLines: ['You got a keratin / smoothening treatment done here.'],
    openers: ["start with getting a keratin or smoothening treatment at Neeldavid's Signature Salon"],
    middleFlows: ['highlight the natural silky fall, frizz control and patient step-by-step care during the treatment'],
    seoKeywords: ['keratin and smoothening treatment in Siliguri', 'best hair salon on Sevoke Road Siliguri', "Neeldavid's Signature Salon Siliguri"],
  },
  'Hair Botox & Nanoplastia': {
    id: 'chip_botox_nano',
    text: 'intensive Hair Botox and Nanoplastia-style hair care for deep repair and mirror-like gloss',
    must: /botox|nanoplastia|repair|glossy|soft|shine|treatment/i,
    forbid: /waxing|threading|nail art|pedicure|beard|makeup/i,
    strictRule: 'Focus strictly on Hair Botox and Nanoplastia-style hair treatments. Do NOT mention waxing, threading, nails, beard grooming, or makeup.',
    personas: [
      'a client in Siliguri who tried Hair Botox / Nanoplastia at Planet Mall and was amazed by how soft, repaired and glossy their hair turned out',
    ],
    buyerLines: ['You booked a Hair Botox / Nanoplastia treatment here.'],
    openers: ["start with getting Hair Botox or Nanoplastia at Neeldavid's Signature Salon Siliguri"],
    middleFlows: ['highlight the deep nourishment, silky bounce and noticeable repair without making hair look flat'],
    seoKeywords: ['Hair Botox and Nanoplastia in Planet Mall Siliguri', 'best hair salon on Sevoke Road Siliguri', "Neeldavid's Signature Salon Siliguri"],
  },
  'Hair Spa & Nourishment': {
    id: 'chip_spa',
    text: 'soothing, rejuvenating hair spa sessions for deep nourishment and soft shine',
    must: /hair spa|spa|scalp|massage|nourish|soft|relax/i,
    forbid: /waxing|threading|nail art|beard|bridal makeup/i,
    strictRule: 'Focus strictly on Hair Spa and Scalp Nourishment. Do NOT mention waxing, threading, nails, beard grooming, or bridal makeup.',
    personas: [
      'a busy professional in Siliguri who relaxed with a deeply nourishing hair spa inside Planet Mall and left with super soft, shiny hair',
    ],
    buyerLines: ['You booked a rejuvenating hair spa session here.'],
    openers: ["start with enjoying a relaxing hair spa at Neeldavid's Signature Salon in Siliguri"],
    middleFlows: ['mention the calming scalp massage, clean wash station and noticeably softer, healthier hair afterward'],
    seoKeywords: ['hair spa and global hair color in Siliguri', 'best unisex salon in Planet Mall Siliguri', "Neeldavid's Signature Salon Siliguri"],
  },
  "Men's Cuts & Beard": {
    id: 'chip_mens_grooming',
    text: "relaxed, attentive chair-side men's haircuts, fades and sharp beard grooming",
    must: /men|mens|men's|beard|grooming|fade|haircut|chair-side/i,
    forbid: /bridal makeup|waxing|nail art|extensions|balayage/i,
    strictRule: "Focus strictly on Men's Haircuts and Beard Grooming (relaxed chair-side styling). Do NOT mention bridal makeup, nail extensions, waxing, or balayage.",
    personas: [
      "a male client in Siliguri who loved the unhurried chair-side approach for his haircut and sharp beard trim at Neeldavid's Signature Salon",
    ],
    buyerLines: ["You visited for a men's haircut and beard grooming session here."],
    openers: ["start with getting a men's haircut and beard trim at Neeldavid's Signature Salon"],
    middleFlows: ['highlight the crisp fade, neat beard lineup and relaxed, attentive chair-side styling'],
    seoKeywords: ['best mens haircut and beard grooming in Siliguri', 'best luxury grooming salon in Siliguri West Bengal', "Neeldavid's Signature Salon Siliguri"],
  },
  'Glass-Skin Facials & D-Tan': {
    id: 'chip_facials',
    text: 'rejuvenating glass-skin glow facials, clean-ups and face de-tanning (D-tan) treatments',
    must: /facial|facials|glass-skin|glass skin|glow|clean-up|cleanup|d-tan|de-tan|skin/i,
    forbid: /keratin|balayage|beard|nail extensions/i,
    strictRule: 'Focus strictly on Skin Care, Glass-Skin Glow Facials, Clean-Ups and Face D-Tan. Do NOT mention keratin, balayage, beard grooming, or nail extensions.',
    personas: [
      'a client in Siliguri who got a glass-skin glow facial and face D-tan at Planet Mall and loved the instant fresh radiance',
    ],
    buyerLines: ['You booked a glass-skin glow facial / clean-up and face D-tan here.'],
    openers: ["start with getting a glass-skin facial or face D-tan at Neeldavid's Signature Salon"],
    middleFlows: ['highlight the hygienic skin room, gentle relaxing massage and bright refreshed glow right after the facial'],
    seoKeywords: ['glass skin facial and D-tan on Sevoke Road Siliguri', 'top rated beauty salon in Ward 41 Siliguri', "Neeldavid's Signature Salon Siliguri"],
  },
  'Bridal & Party Makeup': {
    id: 'chip_makeup',
    text: 'flawless bridal, party, event and shoot makeup applications tailored to skin tone and outfit',
    must: /makeup|bridal|party|event|shoot|glam|flawless|occasion/i,
    forbid: /keratin|botox|beard|waxing|pedicure/i,
    strictRule: 'Focus strictly on Bridal, Party, Event or Shoot Makeup applications. Do NOT mention keratin, hair botox, beard grooming, waxing, or pedicures.',
    personas: [
      "a bride or party guest in Siliguri who got event / bridal makeup done at Neeldavid's Signature Salon and received compliments all evening",
    ],
    buyerLines: ['You got bridal / party makeup done for a special event here.'],
    openers: ["start with getting bridal or party makeup done at Neeldavid's Signature Salon Siliguri"],
    middleFlows: ['mention the smooth skin-like base, neat eye work and long-lasting finish that looked amazing in photos'],
    seoKeywords: ['bridal and party makeup salon in Siliguri 734001', 'top rated beauty salon in Ward 41 Siliguri', "Neeldavid's Signature Salon Siliguri"],
  },
  'Nail Art & Extensions': {
    id: 'chip_nail_art',
    text: 'trendy nail art, gel polish and neat, long-lasting nail extensions with clean detailing',
    must: /nail|nails|nail art|extension|extensions|gel polish/i,
    forbid: /keratin|botox|beard|bridal makeup|waxing|manicure|pedicure/i,
    strictRule: 'Focus strictly on Nail Art, Gel Polish and Nail Extensions. Do NOT mention manicure, pedicure, keratin, hair botox, beard grooming, bridal makeup, or waxing.',
    personas: [
      'a stylish client in Siliguri who got chic nail art and neat nail extensions at Planet Mall and loved the crisp long-lasting finish',
    ],
    buyerLines: ['You got trendy nail art and nail extensions done here.'],
    openers: ["start with getting nail art and nail extensions at Neeldavid's Signature Salon"],
    middleFlows: ['highlight the clean nail detailing, neat shaping and chic long-lasting gel/extension finish'],
    seoKeywords: ['nail art and extensions in Planet Mall Siliguri', 'best unisex salon in Planet Mall Siliguri', "Neeldavid's Signature Salon Siliguri"],
  },
  'Manicure & Pedicure': {
    id: 'chip_mani_pedi',
    text: 'relaxing manicures, soothing pedicures and hygienic hand & foot grooming care',
    must: /manicure|pedicure|hand|foot|feet/i,
    forbid: /keratin|botox|beard|bridal makeup|waxing|nail art|extension/i,
    strictRule: 'Focus strictly on Manicure and Pedicure (relaxing hand & foot care, clean hygiene). Do NOT mention nail art, nail extensions, keratin, hair botox, beard grooming, bridal makeup, or waxing.',
    personas: [
      'a client in Siliguri who unwound with a relaxing manicure and soothing pedicure at Planet Mall and loved the spotless hygiene',
    ],
    buyerLines: ['You booked a relaxing manicure and pedicure session here.'],
    openers: ["start with unwinding with a manicure and pedicure at Neeldavid's Signature Salon"],
    middleFlows: ['highlight the hygienic tools, relaxing hand-and-foot massage and soft refreshed finish'],
    seoKeywords: ['best manicure and pedicure salon in Siliguri', 'best unisex salon in Planet Mall Siliguri', "Neeldavid's Signature Salon Siliguri"],
  },
  'Waxing & Threading': {
    id: 'chip_waxing',
    text: 'gentle, hygienic waxing and clean precision threading with neat salon care',
    must: /waxing|wax|threading|eyebrow|brows|gentle|hygien/i,
    forbid: /keratin|botox|balayage|beard|bridal makeup/i,
    strictRule: 'Focus strictly on Hygienic Waxing and Threading. Do NOT mention keratin, hair botox, balayage, beard grooming, or bridal makeup.',
    personas: [
      'a regular client on Sevoke Road Siliguri who appreciates how gentle, quick and hygienic waxing and eyebrow threading are here',
    ],
    buyerLines: ['You visited for hygienic waxing and eyebrow threading here.'],
    openers: ["start with visiting Neeldavid's Signature Salon for waxing and threading in Siliguri"],
    middleFlows: ['mention the clean private room, gentle hands and neat eyebrow shaping without redness'],
    seoKeywords: ['hygienic waxing and threading salon on Sevoke Rd', 'top rated beauty salon in Ward 41 Siliguri', "Neeldavid's Signature Salon Siliguri"],
  },
  'Consultation & Stylists': {
    id: 'chip_stylists',
    text: 'consultation-led styling, skilled stylists and relaxed attentive chair-side service',
    must: /consult|consultation|stylist|stylists|staff|team|attentive|polite|relaxed/i,
  },
  'Hygiene & Luxury Vibe': {
    id: 'chip_hygiene_vibe',
    text: 'polished luxury mall salon ambience, spotless hygiene, Wi-Fi and smooth card/UPI payments',
    must: /hygien|clean|luxury|ambience|ambiance|wi-fi|wifi|upi|card|payment|mall|polished/i,
  },
  'Planet Mall Sevoke Rd': {
    id: 'chip_location',
    text: 'convenient Lower Ground Floor location inside Planet Mall on Sevoke Road near Cosmos Mall, Siliguri 734001',
    must: /siliguri|planet mall|sevoke|cosmos mall|don bosco|ward 41|location|mall/i,
  },
};

const ALL_TOPICS = [
  'location', 'haircuts_blowouts', 'color_balayage', 'keratin_smoothening',
  'botox_nanoplastia', 'hair_spa', 'mens_grooming', 'facials_dtan',
  'bridal_party_makeup', 'nail_art_extensions', 'manicure_pedicure',
  'waxing_threading', 'consultation_stylists', 'hygiene_luxury_perks', 'repeat',
];

const SUPPORTING_TOPICS = [
  'location', 'consultation_stylists', 'hygiene_luxury_perks', 'repeat',
];

const PERSONAS = [
  { id: 'siliguri_hair_client', cls: 'upper', text: "a style-conscious client in Siliguri who visited Neeldavid's Signature Salon in Planet Mall for a hair transformation, balayage or Botox treatment, thrilled with the luxury vibe" },
  { id: 'sevoke_rd_man', cls: 'middle', text: "a male professional from Sevoke Road Siliguri who loved the relaxed chair-side men's haircut and beard grooming along with Wi-Fi and UPI convenience" },
  { id: 'local_siliguri', cls: 'mass', text: 'a local resident from Don Bosco Colony / Siliguri, speaks plain and natural, short sentences, a little loose grammar is fine' },
  { id: 'glow_bride_client', cls: 'upper', text: 'a woman in Siliguri who booked a glass-skin facial, party makeup or nail art at Planet Mall and appreciated the spotless hygiene and warm stylists' },
  { id: 'blunt', cls: 'mass', text: 'a straightforward no-nonsense client, few words, says only what stood out about the stylist skill and clean luxury setup' },
];

const WRITING_STYLES = [
  'neat spelling and proper grammar',
  'casual WhatsApp-style typing, relaxed',
  'all small letters, casual typing, no capital letters',
  'simple and direct everyday typing',
];

const HINGLISH_LEVELS = [
  'mostly Hindi words, only a few English words like haircut, blowout, balayage, keratin, Botox, facial, D-tan, makeup, nail art, beard grooming, Planet Mall',
  'half Hindi, half English words',
  'Hindi grammar but many common English words mixed in',
];

const OPENERS = [
  "start with the service you got at Neeldavid's Signature Salon (haircut & blowout, highlights/balayage, keratin, Hair Botox/Nanoplastia, men's cut & beard, glass-skin facial, makeup or nail art)",
  'start with visiting the salon on Lower Ground Floor inside Planet Mall on Sevoke Road, Siliguri',
  'start with how polished, hygienic and relaxing the luxury mall salon vibe felt',
  'start with how patiently the stylist consulted you before starting',
  'start in the middle of a thought, casually',
  'start with your plain verdict in your own words',
];

const MIDDLE_FLOWS = [
  'highlight the consultation-led styling, modern haircut/blowout finish or vibrant balayage, highlights and global hair color',
  'mention the silky frizz-free results from keratin, smoothening, Hair Botox/Nanoplastia or a soothing hair spa',
  "describe the relaxed chair-side men's haircut and beard grooming or rejuvenating glass-skin facial, D-tan, bridal/party makeup and nail art",
  'talk about the spotless hygiene, luxury Planet Mall ambience, Wi-Fi and smooth card/UPI payments',
];

const ENDINGS = [
  "end with a small heartfelt thanks to the Neeldavid's Signature Salon team",
  "end by recommending Neeldavid's Signature Salon to anyone on Sevoke Road or in Siliguri",
  'end by saying you will definitely visit Planet Mall again for your next grooming session',
  'just stop naturally after your last point, no wrap-up line',
];

const BUYER_LINES = [
  'You visited for a tailored haircut, blowout and hair spa here.',
  'You got highlights / balayage and keratin care at Planet Mall.',
  "You went for a relaxed men's haircut and sharp beard grooming session.",
  'You booked a glass-skin glow facial, face D-tan and manicure-pedicure here.',
];

const EXAMPLES = {
  ENGLISH: [
    "Loved the tailored haircut and luxury vibe at Neeldavid's Signature Salon in Planet Mall.",
    "Visited Planet Mall on Sevoke Road for balayage and Hair Botox, spotless hygiene, attentive stylists and super glossy results.",
    "Stopped by Neeldavid's Signature Salon on the Lower Ground Floor of Planet Mall near Cosmos Mall, Siliguri for a haircut, blowout and glass-skin facial. The stylist consulted me patiently before starting, the whole place feels polished and hygienic, and perks like Wi-Fi and quick UPI payment made it effortless. Easily a standout unisex salon in Siliguri.",
  ],
  HINGLISH: [
    'planet mall siliguri me haircut aur salon hygiene dono ekdum luxury class mili.',
    "sevoke road par Neeldavid's Signature Salon me keratin aur glass-skin facial karwaya tha, stylist ne achhe se consult kiya aur result shandaar aaya.",
    "cosmos mall ke paas Planet Mall ke lower ground floor par Neeldavid's Signature Salon gaya tha men's haircut aur beard grooming ke liye. Chair-side service bahut relaxed thi, bilkul jaldbazi nahi ki, salon ekdum clean hai aur card/UPI payment bhi smooth raha.",
  ],
};

/* =====================================================================
   ENGINE  (Master Length Rotation + Single-Keyword Selection + Strict Alignment)
   ===================================================================== */
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const chance = (p) => Math.random() < p;
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
const countWords = (t) => t.trim().split(/\s+/).filter(Boolean).length;

function pickWeighted(items) {
  const total = items.reduce((s, i) => s + i.w, 0);
  let r = Math.random() * total;
  for (const i of items) {
    if ((r -= i.w) <= 0) return i;
  }
  return items[0];
}

function pickModel(recentModels) {
  const flat = [];
  for (const sr of MODEL_SERIES) {
    const total = sr.variants.reduce((a, v) => a + v[1], 0);
    for (const [name, vw] of sr.variants) {
      if (recentModels.includes(name)) continue;
      flat.push({ name, series: sr.n, w: sr.w * (vw / total) });
    }
  }
  return pickWeighted(flat.length ? flat : [{ name: MODEL_SERIES[0].variants[0][0], series: MODEL_SERIES[0].n, w: 1 }]);
}

/* ---- Master Dynamic Length System (1 to 8 Lines · Forced Tier Rotation) ---- */
const LENGTHS = [
  { w: 11, lines: 1, bucket: 'short',  min: 9,  max: 15,  rule: 'STRICTLY ONE short line (1 crisp sentence, 10 to 15 words total). Be super brief and direct.' },
  { w: 20, lines: 2, bucket: 'short',  min: 16, max: 24,  rule: 'STRICTLY TWO short lines (1 to 2 crisp sentences, 17 to 23 words total). Keep it short and punchy.' },
  { w: 15, lines: 3, bucket: 'medium', min: 26, max: 35,  rule: 'THREE lines (2 natural sentences, 27 to 34 words total).' },
  { w: 16, lines: 4, bucket: 'medium', min: 37, max: 47,  rule: 'FOUR lines (3 sentences, 38 to 46 words total).' },
  { w: 11, lines: 5, bucket: 'medium', min: 49, max: 60,  rule: 'FIVE lines (3 to 4 sentences, 50 to 59 words total).' },
  { w: 12, lines: 6, bucket: 'long',   min: 62, max: 74,  rule: 'SIX detailed lines (4 sentences, 63 to 73 words total). Share concrete details about the salon service, stylist consultation, hygiene and final look.' },
  { w: 9,  lines: 7, bucket: 'long',   min: 75, max: 88,  rule: 'SEVEN detailed lines (4 to 5 sentences, 76 to 87 words total). Tell the full experience at Planet Mall Sevoke Road Siliguri from consultation and treatment to luxury ambience and payment ease.' },
  { w: 6,  lines: 8, bucket: 'long',   min: 89, max: 105, rule: 'EIGHT rich lines (5 to 6 sentences, 90 to 103 words total). Write a thorough heartfelt review covering visiting Planet Mall Siliguri, exact hair/skin/nail/makeup service done, attentive stylist care, spotless hygiene and why you recommend Neeldavid’s Signature Salon.' },
];

const SERVER_LENGTHS = [];

function chooseLength(recent, minLines = 1) {
  const history = recent.length ? recent : SERVER_LENGTHS;
  const lastEntries = history.filter((r) => r && r.lines).slice(-3);
  const lastLines = lastEntries.map((r) => r.lines);
  const lastBucket = lastEntries.length
    ? lastEntries[lastEntries.length - 1].bucket ||
      (lastEntries[lastEntries.length - 1].lines <= 2
        ? 'short'
        : lastEntries[lastEntries.length - 1].lines <= 5
          ? 'medium'
          : 'long')
    : null;
  const recentBuckets = lastEntries.slice(-2).map(
    (r) => r.bucket || (r.lines <= 2 ? 'short' : r.lines <= 5 ? 'medium' : 'long')
  );

  let pool = LENGTHS.filter((x) => x.lines >= minLines);

  if (lastBucket) {
    const diffBucket = pool.filter((x) => x.bucket !== lastBucket);
    if (diffBucket.length) pool = diffBucket;
  }

  if (recentBuckets.length === 2 && recentBuckets[0] !== recentBuckets[1]) {
    const thirdBucket = pool.filter((x) => !recentBuckets.includes(x.bucket));
    if (thirdBucket.length && chance(0.82)) {
      pool = thirdBucket;
    }
  }

  const freshLines = pool.filter((x) => !lastLines.includes(x.lines));
  if (freshLines.length) pool = freshLines;

  return pickWeighted(pool);
}

function choosePersona(recent) {
  const lastVoices = recent.map((r) => r.voice).filter(Boolean).slice(-12);
  const lastClass = recent.map((r) => r.cls).filter(Boolean).slice(-2);

  let pool = PERSONAS.filter((v) => !lastVoices.includes(v.id));
  if (lastClass.length === 2 && lastClass[0] === lastClass[1]) {
    const diffClass = pool.filter((v) => v.cls !== lastClass[1]);
    if (diffClass.length) pool = diffClass;
  }
  return pick(pool.length ? pool : PERSONAS);
}

function chooseTopic(recent) {
  const last = recent.map((r) => r.topic).filter(Boolean).slice(-12);
  const pool = ALL_TOPICS.filter((t) => !last.includes(t));
  return TOPICS[pick(pool.length ? pool : ALL_TOPICS)];
}

// Single-keyword selection only
function chosenChips(body) {
  const labels = Array.isArray(body.selectedChips) ? body.selectedChips : [];
  const valid = labels.filter((l) => typeof l === 'string' && CHIPS[l]).slice(0, 1);
  return valid.map((l) => ({ label: l, ...CHIPS[l] }));
}

function chooseFrom(list, key, recent, n = 8) {
  const last = recent.map((r) => r[key]).filter((v) => v !== undefined && v !== null).slice(-n);
  const pool = list.filter((x) => !last.includes(x));
  return pick(pool.length ? pool : list);
}

const SERVER_KWS = [];

function chooseKeyword(recent, allowedList = SEO_KEYWORDS) {
  let used = recent.map((r) => r.seo).filter(Boolean).slice(-15);
  if (!used.length) used = SERVER_KWS.slice(-15);
  const pool = allowedList.filter((k) => !used.includes(k));
  return pick(pool.length ? pool : allowedList);
}

const BANNED_OPENINGS = [
  'Great', 'Best', 'Amazing', 'Excellent', 'Highly recommend', 'Bhai', 'Superb', 'Awesome', 'The staff here',
  'Outstanding', 'Fantastic', 'Wonderful', 'Perfect', 'Must visit', 'Trust me',
];

const AI_PHRASES = /seamless|hassle[- ]free|top[- ]notch|look no further|go-to|game[- ]changer|one[- ]stop|unparalleled|exceptional|impeccable|commendable|must[- ]visit|highly recommended|hands down|truly|delighted|kudos|—|–/i;

const DANGLING = new Set([
  'to', 'aur', 'ki', 'ke', 'ka', 'se', 'me', 'mein', 'par', 'pe', 'ko', 'toh',
  'and', 'but', 'the', 'a', 'an', 'of', 'in', 'on', 'for', 'with', 'at', 'that',
  'so', 'if', 'or', 'because', 'jo', 'jab', 'agar', 'lekin', 'ya', 'jaise', 'kyunki',
]);

const HINDI_WORDS = new Set([
  'hai', 'hain', 'nahi', 'nahin', 'bahut', 'bohot', 'bhot', 'mera', 'meri', 'mere', 'mujhe', 'hume',
  'aur', 'ki', 'ke', 'ka', 'ko', 'se', 'par', 'pe', 'tha', 'thi', 'kiya', 'mila', 'mil', 'gaya', 'gayi',
  'liya', 'wala', 'wale', 'jo', 'kaafi', 'accha', 'acha', 'achha', 'sach', 'yahan', 'yaha', 'kar', 'karke', 'raha',
  'rahe', 'rahi', 'laga', 'lagi', 'bilkul', 'ekdum', 'sab', 'kuch', 'koi', 'phir', 'fir', 'bhi', 'toh', 'lekin',
  'isliye', 'abhi', 'dekh', 'dekha', 'diya', 'dikhaya', 'samjhaya', 'sahi', 'baal', 'safai', 'aap', 'aapne',
  'paise', 'kam', 'jyada', 'zyada', 'badhiya', 'mast', 'yaar', 'mein', 'yeh', 'ye', 'woh', 'wo', 'ne', 'hu', 'hun', 'tak', 'wahan', 'sabse',
]);

const KW_STOP_WORDS = new Set([
  'neeldavid', "neeldavid's", 'signature', 'salon', 'siliguri', 'planet', 'mall',
  'sevoke', 'road', 'cosmos', 'don', 'bosco', 'colony', 'west', 'bengal', 'best', 'near', 'in', 'and', 'for',
]);

/* ------------------ Memory & 120-Review Anti-Repetition ------------------ */
const HISTORY = [];
const HITS = new Map();

const openingOf = (text) => text.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean).slice(0, 3).join(' ');
const wordSet = (t) =>
  new Set(
    t
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !KW_STOP_WORDS.has(w))
  );

function tooSimilar(text, recentOpenings) {
  const open = openingOf(text);
  if (recentOpenings.includes(open)) return true;
  const ws = wordSet(text);
  for (const h of HISTORY) {
    if (h.open === open) return true;
    if (ws.size < 7 || h.ws.size < 7) continue;
    let inter = 0;
    for (const w of ws) if (h.ws.has(w)) inter++;
    const union = ws.size + h.ws.size - inter || 1;
    if (inter / union > 0.36) return true;
  }
  return false;
}

function remember(text) {
  HISTORY.push({ open: openingOf(text), ws: wordSet(text) });
  while (HISTORY.length > HISTORY_SIZE) HISTORY.shift();
}

function rateLimited(request) {
  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const arr = (HITS.get(ip) || []).filter((t) => now - t < 5 * 60 * 1000);
  arr.push(now);
  HITS.set(ip, arr);
  if (HITS.size > 2000) {
    for (const [k, v] of HITS) if (!v.some((t) => now - t < 5 * 60 * 1000)) HITS.delete(k);
  }
  return arr.length > 35;
}

/* ------------------ Auto-Repair & Cleaning Pipeline ------------------ */
function scrubRobotic(text) {
  const startedUpper = /^[A-Z]/.test(text);
  let t = text
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/\btruly\s+/gi, '')
    .replace(/\bseamless(ly)?\b/gi, (m, ly) => (ly ? 'smoothly' : 'smooth'))
    .replace(/\bhassle[- ]free\b/gi, 'easy')
    .replace(/\btop[- ]notch\b/gi, 'very good')
    .replace(/\bexceptional(ly)?\b/gi, (m, ly) => (ly ? 'very' : 'very good'))
    .replace(/\bimpeccabl(e|y)\b/gi, (m, e) => (e === 'y' ? 'very well' : 'very good'))
    .replace(/\bcommendable\b/gi, 'good')
    .replace(/\bunparalleled\b/gi, 'very good')
    .replace(/\bgo-to\b/gi, 'favourite')
    .replace(/\bgame[- ]changer\b/gi, 'big plus')
    .replace(/\bone[- ]stop\b/gi, 'complete')
    .replace(/\bmust[- ]visit\b/gi, 'worth visiting')
    .replace(/\bhighly recommended\b/gi, 'recommended')
    .replace(/\bhands down,?\s*/gi, '')
    .replace(/\bdelighted\b/gi, 'happy')
    .replace(/\bkudos( to)?\b/gi, (m, to) => (to ? 'thanks to' : 'thanks'));
  t = t.replace(/\s{2,}/g, ' ').replace(/\s+([.,])/g, '$1').trim();
  if (startedUpper && /^[a-z]/.test(t)) t = t[0].toUpperCase() + t.slice(1);
  return t;
}

function cleanReview(text, useFullStop) {
  let t = text
    .replace(/[*#]/g, '')
    .replace(/^["'`\s]+|["'`\s]+$/g, '')
    .replace(/\s*\n+\s*/g, ' ')
    .replace(/[—–]/g, ', ');

  if (useFullStop) {
    t = t
      .replace(/!+/g, '.')
      .replace(/\.{2,}|…/g, '.')
      .replace(/\s+([.,])/g, '$1')
      .replace(/\.(?=[A-Za-z])/g, '. ')
      .replace(/\.\s*\./g, '.')
      .replace(/,\s*\./g, '.');
  } else {
    t = t
      .replace(/!+/g, ',')
      .replace(/\.{2,}|…/g, ' ')
      .replace(/\.\s+/g, ', ')
      .replace(/\.+$/g, '');
  }

  return t
    .replace(/,\s*,/g, ',')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function fixCutOff(text) {
  let parts = text.trim().replace(/[,\-\s]+$/g, '').split(/\s+/);
  while (parts.length > 5) {
    const last = parts[parts.length - 1].toLowerCase().replace(/[^a-z]/g, '');
    if (!DANGLING.has(last)) break;
    parts.pop();
    parts = parts.join(' ').replace(/[,\-\s]+$/g, '').split(/\s+/);
  }
  return parts.join(' ');
}

function trimToLimit(text, maxWords, stillOk) {
  const m = text.match(/^([\s\S]*?)([\s\uFE0F\u200D\p{Extended_Pictographic}]*)$/u);
  const core = m ? m[1].trim() : text;
  const tail = m ? m[2].trim() : '';
  const sentences = core.split(/(?<=[.,])\s+/).filter(Boolean);

  while (countWords(sentences.join(' ')) > maxWords && sentences.length > 2) {
    let removed = false;
    for (let i = sentences.length - 1; i >= 1; i--) {
      const test = sentences.filter((_, j) => j !== i).join(' ');
      if (!stillOk(test)) continue;
      sentences.splice(i, 1);
      removed = true;
      break;
    }
    if (!removed) break;
  }
  const out = sentences.join(' ');
  return tail ? `${out} ${tail}` : out;
}

function finalizeReview(text, useFullStop) {
  const m = text.match(/^([\s\S]*?)([\s\p{Extended_Pictographic}\uFE0F\u200D]*)$/u);
  let core = (m ? m[1] : text).replace(/[,;:\-\s]+$/g, '').trim();
  const tail = (m ? m[2] : '').replace(/\s+/g, '');

  if (useFullStop) {
    if (!/\.$/.test(core)) core += '.';
  } else {
    core = core.replace(/\.+$/g, '').trim();
  }
  return tail ? `${core} ${tail}` : core;
}

function looksCutOff(text) {
  const last = text.split(/\s+/).pop().toLowerCase().replace(/[^a-z]/g, '');
  return DANGLING.has(last) || /[,\-]$/.test(text.trim());
}

function hindiCount(text) {
  return text.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter((w) => HINDI_WORDS.has(w)).length;
}

function languageOk(text, language, words) {
  const h = hindiCount(text);
  if (language === 'HINGLISH') return h >= Math.max(2, Math.floor(words * 0.18));
  return h <= 2;
}

function startsBanned(text) {
  const t = text.trim().toLowerCase();
  return BANNED_OPENINGS.some((b) => t.startsWith(b.toLowerCase()));
}

/* ------------------ Compressed Prompt Builder (Length-Aware + Strict Alignment) ------------------ */
function buildPrompt(body, recent) {
  const language = body.language === 'HINGLISH' ? 'HINGLISH' : 'ENGLISH';
  const businessName = String(body.businessName || "Neeldavid's Signature Salon, Siliguri").slice(0, 120);
  const category = String(body.category || 'UNISEX LUXURY HAIR, BEAUTY & GROOMING SALON IN PLANET MALL, SILIGURI').slice(0, 200);
  const description = String(
    body.description ||
      "5.0-star unisex luxury beauty and grooming salon on Lower Ground Floor, Planet Mall, Sevoke Rd (near Cosmos Mall), Ward 41, Don Bosco Colony, Siliguri, West Bengal 734001 (open Mon–Sun 11 AM – 8:30 PM), offering trendsetting haircuts & blowouts, highlights, balayage & global hair color, hair spa, keratin, smoothening, Hair Botox & Nanoplastia, men's cuts & beard grooming, glass-skin facials, clean-ups & D-tan, bridal/party/shoot makeup, manicures, pedicures, nail art/extensions, waxing & threading, Wi-Fi and card/UPI payments."
  ).slice(0, 600);
  const city = String(body.city || 'Planet Mall, Sevoke Rd, Siliguri, West Bengal').slice(0, 120);

  const recentModels = recent.map((r) => r.model).filter(Boolean).slice(-6);
  const chips = chosenChips(body);
  const activeChip = chips[0] || null;
  const isStrictChip = Boolean(activeChip && activeChip.strictRule);

  const length = chooseLength(recent, 1);
  const isShort = length.bucket === 'short';
  const isLong = length.bucket === 'long';

  const picked = !isStrictChip && !isShort && chance(0.58) ? pickModel(recentModels) : null;
  const model = picked ? picked.name : null;

  const persona = isStrictChip
    ? { id: `chip_${activeChip.id}`, cls: 'middle', text: pick(activeChip.personas) }
    : choosePersona(recent);

  const primaryTopic = activeChip
    ? { id: activeChip.id, text: activeChip.text, must: activeChip.must, forbid: activeChip.forbid || null }
    : chooseTopic(recent);
  const extraChips = [];

  let bonusTopic = null;
  let secondBonusTopic = null;
  if (length.lines >= 4 && (isLong || chance(0.65))) {
    const bonusPool = isStrictChip ? SUPPORTING_TOPICS : ALL_TOPICS;
    const recentTopics = recent.map((r) => r.topic).filter(Boolean).slice(-12);
    const freshPool = bonusPool.filter((t) => t !== primaryTopic.id && !recentTopics.includes(t));
    const candidateKey = pick(freshPool.length ? freshPool : bonusPool.filter((t) => t !== primaryTopic.id));
    if (candidateKey && TOPICS[candidateKey]) bonusTopic = TOPICS[candidateKey];

    if (isLong) {
      const secondPool = SUPPORTING_TOPICS.filter(
        (t) => t !== primaryTopic.id && (!bonusTopic || t !== bonusTopic.id)
      );
      const secondKey = pick(secondPool);
      if (secondKey && TOPICS[secondKey]) secondBonusTopic = TOPICS[secondKey];
    }
  }

  const opener = isStrictChip
    ? pick(activeChip.openers)
    : chooseFrom(OPENERS, 'opener', recent, 9);
  const middleFlow = isStrictChip
    ? pick(activeChip.middleFlows)
    : chooseFrom(MIDDLE_FLOWS, 'mid', recent, 5);
  const ending = chooseFrom(ENDINGS, 'ending', recent, 5);

  const hasSpellingSlip = chance(0.10);
  const style = hasSpellingSlip
    ? 'casual WhatsApp typing with 1 or 2 natural human spelling slips (like real salon clients typing fast on phone)'
    : pick(WRITING_STYLES);
  const useFullStop = chance(0.80);
  const hinglishLevel = pick(HINGLISH_LEVELS);
  const buyerLine = isShort
    ? ''
    : isStrictChip
      ? pick(activeChip.buyerLines) + ' '
      : length.lines >= 3 && chance(0.5)
        ? pick(BUYER_LINES) + ' '
        : '';

  const mentionName = length.lines >= 3 && chance(0.45);
  const mentionStaff = false;
  const useEmoji = chance(0.08);

  const includeSeo = length.lines >= 2;
  const seo = chooseKeyword(recent, isStrictChip ? activeChip.seoKeywords : SEO_KEYWORDS);
  const kwPlacement = pick(KEYWORD_PLACEMENTS);

  const languageBlock =
    language === 'HINGLISH'
      ? `LANGUAGE: HINGLISH = Hindi sentences typed in Roman/English letters like a Siliguri / North Bengal client on WhatsApp. Level: ${hinglishLevel}. Hindi grammar (hai, tha, kiya, mila, nahi, bahut, aur, ke liye). Salon/hair/makeup/SEO words can stay in English. Never write a full English sentence. No Devanagari or Bengali script.`
      : `LANGUAGE: Simple natural Indian English. Do not use Hindi words.`;

  const examples = shuffle(EXAMPLES[language]).map((e) => `- ${e}`).join('\n');

  const punctuationRule = useFullStop
    ? `- FULL STOPS: End every sentence with a full stop (.) and end the review with a full stop (.). No exclamation marks or dashes.`
    : `- NO FULL STOPS: Do NOT use a full stop (.) anywhere. Use commas, "aur"/"and", or natural flow.`;

  const prompt = `${languageBlock}

You are ${persona.text}. ${buyerLine}You visited this ${SHOP_WORD} for ${isStrictChip ? activeChip.text : PRODUCT_WORD} and are writing a Google Maps review.
Business: ${businessName} (${city}) | ${category}
About: ${description}

Tone samples (feel only, never copy words/structure):
${examples}

THIS REVIEW:
- TARGET LENGTH (CRITICAL — DO NOT IGNORE): ${length.rule} You MUST stay strictly within ${length.min} to ${length.max} words.
- Main topic: ${primaryTopic.text}.
${isStrictChip ? `- STRICT SERVICE BOUNDARY: ${activeChip.strictRule}` : ''}
${bonusTopic ? `- Also weave in a natural mention of ${bonusTopic.text}.` : '- Keep it focused strictly on the main topic.'}
${secondBonusTopic ? `- Since this is a longer review, also naturally touch on ${secondBonusTopic.text}.` : ''}
- Style: ${style}.
- Opening: ${opener}.
${length.lines >= 4 ? `- Middle flow: ${middleFlow}.` : ''}
${length.lines >= 3 ? `- Ending: ${ending}.` : '- Stop immediately after the short point — no extra wrap-up sentence.'}
${includeSeo ? `- SEO KEYWORD (MANDATORY): Naturally include the phrase "${seo}" ${kwPlacement}.` : '- Keep it ultra-brief; no need to force a long keyword phrase.'}
${mentionName ? `- Mention "Neeldavid's Signature Salon" once naturally.` : '- Do not repeat the full salon name.'}
${model ? `- You may mention ${model}.` : ''}
${mentionStaff ? `- Mention "${OWNER_NAME}" once naturally.` : '- Do not invent any individual stylist name.'}
${useEmoji ? '- One emoji at the very end is allowed.' : '- No emojis.'}

RULES:
- ONE single paragraph. No line breaks, bullets, or title.
${punctuationRule}
- Never start with: ${BANNED_OPENINGS.join(', ')}.
- Sound like a real human salon client praising from the heart, not an ad. No hashtags, slogans, keyword stuffing, or heavy marketing words.
- BRANCH ACCURACY: This is specifically Neeldavid's Signature Salon inside Planet Mall on Sevoke Road (near Cosmos Mall), Siliguri. NEVER confuse with City Centre or other outlets. Never invent fake stylist names or exact rupee prices.
- Complete thought only. Output ONLY the review text.`;

  return { prompt, length, persona, topic: primaryTopic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop };
}

async function callGemini(apiKey, payload, signal) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    }
  );
  const data = await res.json();
  return { res, data };
}

/* ------------------ Single-Shot Attempt + Auto-Repair ------------------ */
async function attempt(apiKey, body, recent, signal, strict = true) {
  const built = buildPrompt(body, recent);
  const { prompt, length, persona, topic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop } = built;

  const payload = {
    contents: [{ role: 'user', parts: [{ text: `Write the review for ${body.businessName || "Neeldavid's Signature Salon, Siliguri"} now.` }] }],
    systemInstruction: { parts: [{ text: prompt }] },
    generationConfig: {
      temperature: 1.0,
      topP: 0.95,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
    },
  };

  try {
    const { res, data } = await callGemini(apiKey, payload, signal);
    if (!res.ok) return { ok: false, error: data?.error?.message || 'Gemini API request failed.' };

    const candidate = data.candidates?.[0];
    const parts = candidate?.content?.parts || [];
    const raw = parts.filter((p) => !p.thought).map((p) => p.text || '').join('');
    const usage = data.usageMetadata;

    if (!raw.trim()) return { ok: false, error: 'Empty response from Gemini.' };
    if (candidate?.finishReason === 'MAX_TOKENS') return { ok: false, error: 'Response was cut off.' };

    let review = scrubRobotic(raw);
    review = fixCutOff(cleanReview(review, useFullStop));
    if (looksCutOff(review)) return { ok: false, error: 'Review ended mid-sentence.' };

    const stillOk = (t) => topic.must.test(t) && extraChips.every((c) => c.must.test(t));

    let words = countWords(review);
    if (words > length.max + 4) {
      review = trimToLimit(review, length.max + 2, stillOk);
      words = countWords(review);
    }

    review = finalizeReview(review, useFullStop);
    words = countWords(review);

    const maxPad = length.bucket === 'short' ? (strict ? 3 : 6) : (strict ? 7 : 14);
    const minFactor = length.bucket === 'long' ? (strict ? 0.82 : 0.72) : (strict ? 0.78 : 0.68);
    const maxAllowed = length.max + maxPad;
    const minAllowed = Math.max(7, Math.floor(length.min * minFactor));

    if (words > maxAllowed) return { ok: false, error: 'Review too long for target length.' };
    if (words < minAllowed) return { ok: false, error: 'Review too short for target length.' };
    if (/[\u0900-\u097F\u0980-\u09FF]/.test(review)) return { ok: false, error: 'Non-Latin script used.' };
    if (AI_PHRASES.test(review)) return { ok: false, error: 'Robotic phrase used.' };
    if (startsBanned(review)) return { ok: false, error: 'Banned opening used.' };
    if (!languageOk(review, language, words)) return { ok: false, error: 'Wrong language style.' };
    if (!topic.must.test(review)) return { ok: false, error: 'Review missed the selected topic.' };
    if (topic.forbid && topic.forbid.test(review)) return { ok: false, error: 'Review mentioned an unrelated service.' };
    if (/\b(city centre|city center)\b/i.test(review)) {
      return { ok: false, error: 'Mentioned another Siliguri branch instead of Planet Mall.' };
    }
    if (extraChips.some((c) => !c.must.test(review))) return { ok: false, error: 'Review missed a selected keyword.' };

    const recentOpenings = recent.map((r) => r.open).filter(Boolean);
    if (tooSimilar(review, recentOpenings)) return { ok: false, error: 'Too similar to an earlier review.' };

    return {
      ok: true,
      review,
      usage,
      meta: {
        lines: length.lines,
        bucket: length.bucket,
        voice: persona.id,
        cls: persona.cls,
        topic: topic.id,
        opener,
        mid: middleFlow,
        ending,
        seo,
        model: model || null,
        open: openingOf(review),
      },
    };
  } catch (e) {
    return {
      ok: false,
      error: e?.name === 'AbortError' ? 'Request timed out.' : e?.message || 'Request failed.',
    };
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'API Key not configured.' }, { status: 500 });
    }
    if (rateLimited(request)) {
      return NextResponse.json({ error: 'Too many requests. Please wait a minute.' }, { status: 429 });
    }

    const recent = (Array.isArray(body.recentLengths) ? body.recentLengths : [])
      .filter((r) => r && typeof r === 'object')
      .slice(-RECENT_WINDOW);

    let lastError = 'Failed to generate review draft.';

    for (let round = 0; round < MAX_ROUNDS; round++) {
      const strict = round === 0;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), CALL_TIMEOUT_MS);

      const result = await attempt(apiKey, body, recent, controller.signal, strict);
      clearTimeout(timer);

      if (result.ok) {
        remember(result.review);
        SERVER_KWS.push(result.meta.seo);
        while (SERVER_KWS.length > SEO_KEYWORDS.length) SERVER_KWS.shift();
        SERVER_LENGTHS.push({ lines: result.meta.lines, bucket: result.meta.bucket });
        while (SERVER_LENGTHS.length > RECENT_WINDOW) SERVER_LENGTHS.shift();

        if (result.usage) {
          console.log(
            `[API Cost] ${MODEL} | In: ${result.usage.promptTokenCount} | Out: ${result.usage.candidatesTokenCount} | Total: ${result.usage.totalTokenCount}`
          );
        }
        return NextResponse.json({ review: result.review, meta: result.meta });
      }
      lastError = result.error;
    }

    throw new Error(lastError);
  } catch (error) {
    console.error('API Review Generation Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate review draft.' },
      { status: 500 }
    );
  }
}
