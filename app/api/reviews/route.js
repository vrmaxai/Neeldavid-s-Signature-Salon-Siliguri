import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/* =====================================================================
   SETTINGS (Fast, Thinking-Safe & Strict Anti-Repetition)
   ===================================================================== */
const MODEL = 'gemini-3.5-flash-lite';
const MAX_ROUNDS = 3;
const CALL_TIMEOUT_MS = 12000;
const MAX_OUTPUT_TOKENS = 600;
const HISTORY_SIZE = 120;
const RECENT_WINDOW = 25;

/* =====================================================================
   BUSINESS PACK — Neeldavid's Signature Salon, Siliguri
   Verified Address: Lower Ground Floor, Planet Mall, Sevoke Rd,
                     near Cosmos Mall, Ward 41, Don Bosco Colony,
                     Siliguri, West Bengal 734001
   Place ID: ChIJLeAuyqpB5DkRQyleEYGfJFo | Mon–Sun 11:00 AM – 8:30 PM
   ===================================================================== */
const SHOP_WORD = 'unisex luxury hair, beauty and grooming salon';
const VENUE_ONLY_ABOUT =
  "5.0-star unisex luxury salon on Lower Ground Floor, Planet Mall, Sevoke Rd (near Cosmos Mall), Ward 41, Don Bosco Colony, Siliguri, West Bengal 734001 (open Mon–Sun 11 AM – 8:30 PM), known for spotless hygiene, consultation-led stylists, Wi-Fi and smooth card/UPI payments.";
const FULL_ABOUT =
  "5.0-star unisex luxury beauty and grooming salon on Lower Ground Floor, Planet Mall, Sevoke Rd (near Cosmos Mall), Ward 41, Don Bosco Colony, Siliguri, West Bengal 734001 (open Mon–Sun 11 AM – 8:30 PM), offering trendsetting haircuts & blowouts, highlights, balayage & global hair color, hair spa, keratin, smoothening, Hair Botox & Nanoplastia, men's cuts & beard grooming, glass-skin facials, clean-ups & D-tan, bridal/party/shoot makeup, nail art & extensions, manicures & pedicures, waxing & threading, Wi-Fi and card/UPI payments.";
const PRODUCT_WORD =
  "a haircut & blowout, highlights or balayage, keratin/smoothening, Hair Botox or Nanoplastia, hair spa, men's haircut & beard grooming, glass-skin facial & D-tan, bridal/party makeup, nail art & extensions, manicure & pedicure, or waxing & threading";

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
  'manicure and pedicure salon in Planet Mall Siliguri',
  'hair spa salon in Planet Mall Siliguri',
  'hygienic waxing and threading salon on Sevoke Rd',
  'luxury unisex salon in Don Bosco Colony Siliguri',
  'top rated beauty salon in Ward 41 Siliguri',
];

const KEYWORD_PLACEMENTS = [
  'in the first half of the review (never as the very first words)',
  'somewhere naturally in the middle of the review',
  'near the end of the review',
  'wherever it blends most naturally into a sentence',
];

/* =====================================================================
   TOPICS (Used when user selects "All" — rotates across all 15 topics)
   ===================================================================== */
const TOPICS = {
  location: {
    id: 'location',
    text: 'convenient Lower Ground Floor location inside Planet Mall on Sevoke Road near Cosmos Mall, Siliguri',
    must: /siliguri|planet mall|sevoke|cosmos mall|don bosco|ward 41|location|mall/i,
  },
  haircuts_blowouts: {
    id: 'haircuts_blowouts',
    text: 'trendsetting haircuts, styling and bouncy blowouts tailored to face shape',
    must: /haircut|haircuts|cut|cuts|styling|blowout|blow dry|blow-dry|bouncy|hair/i,
  },
  color_balayage: {
    id: 'color_balayage',
    text: 'vibrant hair coloring: highlights, blended balayage, global hair color and clean root touch-ups',
    must: /color|colour|highlights|balayage|global|root touch|shade/i,
  },
  keratin_smoothening: {
    id: 'keratin_smoothening',
    text: 'keratin and smoothening treatments for silky, frizz-free, manageable hair',
    must: /keratin|smoothening|smooth|silky|frizz/i,
  },
  botox_nanoplastia: {
    id: 'botox_nanoplastia',
    text: 'Hair Botox and Nanoplastia-style intensive care for deep repair and glossy strands',
    must: /botox|nanoplastia/i,
  },
  hair_spa: {
    id: 'hair_spa',
    text: 'rejuvenating hair spa sessions with soothing scalp massage and deep nourishment',
    must: /hair spa|spa|scalp|nourish|conditioning/i,
  },
  mens_grooming: {
    id: 'mens_grooming',
    text: "relaxed, attentive chair-side men's haircuts, sharp fades and neat beard grooming",
    must: /men|mens|men's|beard|grooming|fade/i,
  },
  facials_dtan: {
    id: 'facials_dtan',
    text: 'glass-skin glow facials, refreshing clean-ups and effective face D-tan treatments',
    must: /facial|facials|glass[- ]skin|clean[- ]?up|d[- ]?tan|de[- ]?tan|skin/i,
  },
  bridal_party_makeup: {
    id: 'bridal_party_makeup',
    text: 'flawless bridal, party, event and shoot makeup tailored to skin tone and outfit',
    must: /makeup|bridal|party|glam|shoot/i,
  },
  nail_art_extensions: {
    id: 'nail_art_extensions',
    text: 'trendy nail art, clean gel polish and long-lasting nail extensions',
    must: /nail art|nail extension|extensions|gel polish|gel nail|nails/i,
  },
  manicure_pedicure: {
    id: 'manicure_pedicure',
    text: 'relaxing manicures, soothing pedicures and hygienic hand and foot care',
    must: /manicure|pedicure|mani[- ]?pedi|cuticle|hand|foot/i,
  },
  waxing_threading: {
    id: 'waxing_threading',
    text: 'gentle, hygienic waxing and clean precision eyebrow threading',
    must: /waxing|wax|threading|eyebrow|brows/i,
  },
  consultation_stylists: {
    id: 'consultation_stylists',
    text: 'consultation-led styling where skilled stylists listen patiently and never rush',
    must: /consult|consultation|stylist|stylists|staff|team|attentive|polite|listen/i,
  },
  hygiene_luxury_perks: {
    id: 'hygiene_luxury_perks',
    text: 'polished luxury mall salon ambience, spotless hygiene, Wi-Fi and smooth card/UPI payments',
    must: /hygien|clean|spotless|luxury|ambience|ambiance|wi-fi|wifi|upi|card|vibe/i,
  },
  repeat: {
    id: 'repeat',
    text: 'trusted luxury salon in Planet Mall Siliguri that makes you want to come back again',
    must: /again|regular|always|repeat|recommend|favourite|favorite|signature/i,
  },
};

const ALL_TOPICS = Object.keys(TOPICS);

/* =====================================================================
   STRICT 14 SPECIFIC CHIPS (100% EXACT MATCH WITH page.js)
   NOTE: "All" is intentionally NOT in CHIPS so "All" triggers full
   15-topic rotation via chooseTopic(). Every specific chip below is
   STRICTLY LOCKED with its own must, forbid, personas, openers & SEO.
   ===================================================================== */
const CHIPS = {
  'Haircuts & Blowouts': {
    id: 'chip_haircuts',
    text: 'trendsetting haircuts, tailored finishes, consultation-led styling and bouncy blowouts',
    must: /haircut|haircuts|cut|cuts|styling|blowout|blow dry|blow-dry|trim/i,
    forbid: /balayage|highlights|global color|hair color|hair colour|keratin|smoothening|botox|nanoplastia|hair spa|waxing|threading|nail art|nail extension|manicure|pedicure|bridal makeup|party makeup|facial|d-tan|beard/i,
    strictRule:
      'Write STRICTLY about Haircuts, Hair Styling and Blowouts ONLY. Never mention hair color, balayage, keratin, botox, hair spa, beard, facial, makeup, nails, manicure, pedicure, waxing or threading.',
    personas: [
      "a style-conscious client in Siliguri who got a fresh tailored haircut and bouncy blowout at Neeldavid's Signature Salon in Planet Mall",
      'a regular mall visitor on Sevoke Road who dropped in for a quick haircut and blowout and loved how well it framed their face',
    ],
    buyerLines: [
      'You got a consultation-led haircut and bouncy blowout here.',
      'You visited specifically for a fresh haircut and blow-dry finish.',
    ],
    openers: [
      'open directly with how fresh and flattering your new haircut looks',
      'open by mentioning how carefully the stylist checked your hair texture before cutting',
      'open casually with dropping into Planet Mall on Sevoke Road for a haircut and blowout',
      'open with how bouncy and neat the blowout stayed even hours later',
      'open straight with your honest verdict on the haircut finish',
    ],
    middleFlows: [
      'highlight the tailored cut that suits your face shape, clean layering and bouncy blowout finish',
      'mention how the stylist listened first, suggested the right length and gave a neat blow-dry without rushing',
    ],
    seoKeywords: [
      'haircut and blowout near Cosmos Mall Siliguri',
      'best hair salon on Sevoke Road Siliguri',
      "Neeldavid's Signature Salon Siliguri",
    ],
  },

  'Highlights & Balayage': {
    id: 'chip_color',
    text: 'vibrant global hair color, blended highlights, balayage and clean root touch-ups',
    must: /color|colour|highlights|balayage|global|root touch|shade/i,
    forbid: /keratin|smoothening|botox|nanoplastia|hair spa|waxing|threading|nail art|nail extension|manicure|pedicure|beard|facial|d-tan|bridal makeup|party makeup/i,
    strictRule:
      'Write STRICTLY about Hair Coloring (Highlights, Balayage, Global Hair Color or Root Touch-Ups) ONLY. Never mention keratin, botox, hair spa, beard, facials, makeup, nails, waxing or threading.',
    personas: [
      'a client in Siliguri who got balayage and highlights on Sevoke Road and loved the rich, glossy shade with zero dryness',
      'someone who visited Planet Mall for global hair color and root touch-up and was happy with the natural even tone',
    ],
    buyerLines: [
      'You got highlights / balayage done here.',
      'You visited for global hair color and root touch-up.',
    ],
    openers: [
      'open with how natural and well-blended the balayage or highlights turned out',
      'open by talking about choosing the right hair color shade with the stylist',
      'open casually with getting your hair colored at Planet Mall Siliguri',
      'open with how soft and glossy your hair still felt right after coloring',
      'open directly with the compliments you got on your new hair shade',
    ],
    middleFlows: [
      'mention the smooth shade blending, zero brassiness and healthy glossy feel after coloring',
      'highlight the careful color consultation and neat root-to-tip application',
    ],
    seoKeywords: [
      'balayage and highlights salon in Siliguri West Bengal',
      'best hair salon on Sevoke Road Siliguri',
      "Neeldavid's Signature Salon Siliguri",
    ],
  },

  'Keratin & Smoothening': {
    id: 'chip_keratin',
    text: 'silky, frizz-free keratin and smoothening treatments with lasting shine',
    must: /keratin|smoothening|smooth|silky|frizz/i,
    forbid: /botox|nanoplastia|balayage|highlights|global color|hair spa|waxing|threading|nail art|nail extension|manicure|pedicure|beard|makeup|facial|d-tan/i,
    strictRule:
      'Write STRICTLY about Keratin and Smoothening hair treatments ONLY. Never mention Hair Botox, Nanoplastia, balayage, hair spa, nails, beard, facials, makeup, waxing or threading.',
    personas: [
      'a client in Siliguri relieved to finally have silky, frizz-free hair after keratin / smoothening at Planet Mall',
      'a working woman from Sevoke Road who got smoothening done and loves how easy her hair is to manage daily',
    ],
    buyerLines: [
      'You got a keratin treatment done here.',
      'You visited specifically for hair smoothening to tame frizz.',
    ],
    openers: [
      'open with how silky and frizz-free your hair feels after the keratin treatment',
      'open by mentioning how rough and frizzy your hair used to be before smoothening here',
      'open casually with spending an afternoon at Planet Mall for your smoothening session',
      'open with how patient and thorough the team was through every step of keratin',
      'open directly with how natural the shine and movement look after smoothening',
    ],
    middleFlows: [
      'highlight the natural silky fall, frizz control and patient step-by-step care during the session',
      'mention how manageable and shiny your hair feels without looking overly flat or stiff',
    ],
    seoKeywords: [
      'keratin and smoothening treatment in Siliguri',
      'best hair salon on Sevoke Road Siliguri',
      "Neeldavid's Signature Salon Siliguri",
    ],
  },

  'Hair Botox & Nanoplastia': {
    id: 'chip_botox_nano',
    text: 'intensive Hair Botox and Nanoplastia-style hair care for deep repair and mirror-like gloss',
    must: /botox|nanoplastia/i,
    forbid: /keratin|smoothening|balayage|highlights|global color|hair spa|waxing|threading|nail art|nail extension|manicure|pedicure|beard|makeup|facial|d-tan/i,
    strictRule:
      'Write STRICTLY about Hair Botox and Nanoplastia hair treatments ONLY. Never mention keratin, smoothening, hair color, hair spa, nails, beard, facials, makeup, waxing or threading.',
    personas: [
      'a client in Siliguri whose dry, damaged hair turned noticeably soft and glossy after Hair Botox at Planet Mall',
      'someone who tried Nanoplastia hair care on Sevoke Road and loved the deep repair and natural bounce',
    ],
    buyerLines: [
      'You booked a Hair Botox treatment here.',
      'You visited for Nanoplastia hair repair treatment.',
    ],
    openers: [
      'open with how much healthier and glossier your hair feels after Hair Botox',
      'open by mentioning trying Nanoplastia for dry, damaged strands at Planet Mall',
      'open casually with how the stylist explained Hair Botox vs other care options clearly',
      'open with the mirror-like shine and softness you noticed right after the session',
      'open directly with why Hair Botox or Nanoplastia here felt completely worth it',
    ],
    middleFlows: [
      'highlight the deep nourishment, silky bounce and noticeable repair without weighing hair down',
      'mention the careful application, clean wash area and long-lasting smooth gloss',
    ],
    seoKeywords: [
      'Hair Botox and Nanoplastia in Planet Mall Siliguri',
      'best hair salon on Sevoke Road Siliguri',
      "Neeldavid's Signature Salon Siliguri",
    ],
  },

  'Hair Spa & Nourishment': {
    id: 'chip_spa',
    text: 'soothing, rejuvenating hair spa sessions with relaxing scalp massage and deep nourishment',
    must: /hair spa|spa|scalp|nourish|conditioning/i,
    forbid: /global.*color|hair color|hair colour|balayage|highlights|keratin|smoothening|botox|nanoplastia|waxing|threading|nail art|nail extension|manicure|pedicure|beard|bridal makeup|party makeup|facial|d-tan/i,
    strictRule:
      'Write STRICTLY about Hair Spa, Scalp Massage and Hair Nourishment ONLY. Never mention hair color, balayage, keratin, botox, facials, nails, beard, makeup, waxing or threading.',
    personas: [
      'a busy professional in Siliguri who unwound with a soothing hair spa inside Planet Mall and left with super soft hair',
      'a client from Sevoke Road whose dry scalp and dull hair felt deeply refreshed after a nourishing hair spa session',
    ],
    buyerLines: [
      'You booked a relaxing hair spa and scalp nourishment session here.',
      'You dropped in specifically for a deep-conditioning hair spa.',
    ],
    openers: [
      'open with how relaxing the scalp massage felt during your hair spa session',
      'open casually with needing a break and booking a nourishing hair spa at Planet Mall',
      'open with how soft, hydrated and light your hair felt right after the spa',
      'open by appreciating the calm wash station and unhurried hair spa care',
      'open straight with how refreshed your scalp and hair feel after the session',
    ],
    middleFlows: [
      'mention the calming scalp massage, hygienic wash area and noticeably softer, nourished hair afterward',
      'highlight how gentle the products felt and how thoroughly the team handled the conditioning massage',
    ],
    seoKeywords: [
      'hair spa salon in Planet Mall Siliguri',
      'best hair salon on Sevoke Road Siliguri',
      "Neeldavid's Signature Salon Siliguri",
    ],
  },

  "Men's Cuts & Beard": {
    id: 'chip_mens_grooming',
    text: "relaxed, attentive chair-side men's haircuts, sharp fades and neat beard grooming",
    must: /men|mens|men's|beard|fade|grooming/i,
    forbid: /bridal|party makeup|makeup|waxing|threading|nail art|nail extension|manicure|pedicure|balayage|highlights|keratin|smoothening|botox|nanoplastia|facial|d-tan/i,
    strictRule:
      "Write STRICTLY about Men's Haircuts, Fades and Beard Grooming ONLY. Never mention bridal makeup, waxing, threading, nails, balayage, keratin, botox or facials.",
    personas: [
      "a male professional in Siliguri who loved the unhurried chair-side approach for his haircut and sharp beard trim at Neeldavid's Signature Salon",
      'a college guy from Sevoke Road who got a clean skin fade and neat beard shaping at Planet Mall',
    ],
    buyerLines: [
      "You visited for a men's haircut and beard grooming session here.",
      'You went in specifically for a sharp fade and beard lineup.',
    ],
    openers: [
      'open with how crisp the fade and beard lineup turned out',
      'open casually with finding a solid spot in Planet Mall for a proper men’s haircut',
      'open by highlighting the relaxed, unhurried chair-side grooming experience',
      'open with how well the stylist matched the beard trim to your haircut',
      'open directly with how clean and sharp you looked stepping out of the chair',
    ],
    middleFlows: [
      'highlight the sharp fade blending, neat beard shaping and zero-rush chair-side attention',
      'mention the sanitized clippers, accurate length control and clean grooming finish',
    ],
    seoKeywords: [
      'best mens haircut and beard grooming in Siliguri',
      'best unisex salon in Planet Mall Siliguri',
      "Neeldavid's Signature Salon Siliguri",
    ],
  },

  'Glass-Skin Facials & D-Tan': {
    id: 'chip_facials',
    text: 'rejuvenating glass-skin glow facials, refreshing clean-ups and effective face de-tanning (D-tan) treatments',
    must: /facial|facials|glass[- ]skin|clean[- ]?up|d[- ]?tan|de[- ]?tan|skin/i,
    forbid: /keratin|smoothening|botox|nanoplastia|balayage|highlights|haircut|blowout|hair spa|beard|nail art|nail extension|manicure|pedicure|bridal makeup|party makeup|waxing|threading/i,
    strictRule:
      'Write STRICTLY about Glass-Skin Facials, Clean-Ups and Face D-Tan skin care ONLY. Never mention haircuts, hair treatments, beard, makeup, nails, waxing or threading.',
    personas: [
      'a client in Siliguri who got a glass-skin glow facial and face D-tan at Planet Mall and loved the instant fresh radiance',
      'someone from Sevoke Road whose dull tanned skin looked noticeably brighter and calmer after a gentle clean-up and D-tan',
    ],
    buyerLines: [
      'You booked a glass-skin glow facial and face D-tan here.',
      'You visited specifically for a gentle skin clean-up and D-tan session.',
    ],
    openers: [
      'open with the fresh glass-skin glow you noticed right after the facial',
      'open casually with going to Planet Mall to fix sun tan with their D-tan and clean-up',
      'open by praising the clean, soothing skin room and gentle facial massage',
      'open with how bright and hydrated your skin felt without any irritation',
      'open straight with how effective the glass-skin facial and D-tan turned out',
    ],
    middleFlows: [
      'highlight the hygienic skin room, gentle relaxing massage and bright refreshed glow right after the session',
      'mention how thoughtfully the therapist checked your skin type before starting the D-tan and facial',
    ],
    seoKeywords: [
      'glass skin facial and D-tan on Sevoke Road Siliguri',
      'top rated beauty salon in Ward 41 Siliguri',
      "Neeldavid's Signature Salon Siliguri",
    ],
  },

  'Bridal & Party Makeup': {
    id: 'chip_makeup',
    text: 'flawless bridal, party, event and shoot makeup tailored to skin tone and outfit',
    must: /makeup|bridal|party|glam|shoot/i,
    forbid: /keratin|smoothening|botox|nanoplastia|balayage|highlights|haircut|hair spa|beard|waxing|threading|manicure|pedicure|nail art|nail extension|facial|d-tan/i,
    strictRule:
      'Write STRICTLY about Bridal, Party, Event or Shoot Makeup ONLY. Never mention haircuts, keratin, botox, hair spa, beard, facials, nails, waxing or threading.',
    personas: [
      "a bride or wedding guest in Siliguri who got event makeup done at Neeldavid's Signature Salon and received compliments all evening",
      'a client who booked party makeup at Planet Mall and loved the smooth, skin-like non-cakey finish',
    ],
    buyerLines: [
      'You got bridal / party makeup done for a special occasion here.',
      'You booked event makeup tailored to your outfit and skin tone.',
    ],
    openers: [
      'open with how flawless and natural the party or bridal makeup looked in person and photos',
      'open casually with getting ready at Planet Mall for a family wedding or evening event',
      'open by praising how light, skin-like and non-cakey the makeup base felt all night',
      'open with how well the artist matched the eye look and shade to your outfit',
      'open straight with all the compliments you received on your makeup look',
    ],
    middleFlows: [
      'mention the smooth skin-like base, neat eye work and long-lasting finish that stayed fresh for hours',
      'highlight the calm prep, quality makeup products and neat detailing around the eyes and lips',
    ],
    seoKeywords: [
      'bridal and party makeup salon in Siliguri 734001',
      'top rated beauty salon in Ward 41 Siliguri',
      "Neeldavid's Signature Salon Siliguri",
    ],
  },

  'Nail Art & Extensions': {
    id: 'chip_nail_art',
    text: 'trendy nail art, clean gel polish and neat, long-lasting nail extensions',
    must: /nail art|nail extension|extensions|gel polish|gel nail|acrylic|nails/i,
    forbid: /manicure|pedicure|mani[- ]?pedi|keratin|smoothening|botox|nanoplastia|balayage|highlights|haircut|hair spa|beard|bridal makeup|party makeup|waxing|threading|facial|d-tan/i,
    strictRule:
      'Write STRICTLY about Nail Art, Gel Polish and Nail Extensions ONLY. Do NOT mention manicure, pedicure, hair services, facials, makeup, beard, waxing or threading.',
    personas: [
      'a fashion-loving client in Siliguri who got trendy nail art and gel nail extensions at Planet Mall and loved the crisp detailing',
      'a young woman from Sevoke Road thrilled with how lightweight, neat and chip-free her nail extensions stayed',
    ],
    buyerLines: [
      'You got nail art and nail extensions done here.',
      'You visited specifically for gel nail extensions and custom nail art.',
    ],
    openers: [
      'open with how crisp and trendy your new nail art and extensions look',
      'open casually with getting custom gel nail extensions done at Planet Mall Siliguri',
      'open by admiring the nail technician’s neat detailing and clean shaping',
      'open with how lightweight, natural and long-lasting the nail extensions feel',
      'open straight with how cleanly they recreated your reference nail art design',
    ],
    middleFlows: [
      'highlight the clean nail tools, even shaping, smooth gel finish and neat fine-line nail art detailing',
      'mention how patient the nail artist was with shade selection and durable extension finishing',
    ],
    seoKeywords: [
      'nail art and extensions in Planet Mall Siliguri',
      'best unisex salon in Planet Mall Siliguri',
      "Neeldavid's Signature Salon Siliguri",
    ],
  },

  'Manicure & Pedicure': {
    id: 'chip_mani_pedi',
    text: 'relaxing manicures, soothing pedicures and hygienic hand and foot grooming care',
    must: /manicure|pedicure|mani[- ]?pedi|cuticle|hand|foot/i,
    forbid: /nail art|nail extension|extensions|acrylic|keratin|smoothening|botox|nanoplastia|balayage|highlights|haircut|hair spa|beard|bridal makeup|party makeup|waxing|threading|facial|d-tan/i,
    strictRule:
      'Write STRICTLY about Manicures and Pedicures (relaxing hand and foot care, cuticle grooming, soothing scrub/massage) ONLY. Do NOT mention nail art, nail extensions, hair services, facials, makeup, beard, waxing or threading.',
    personas: [
      'a client in Siliguri who unwound with a super relaxing manicure and pedicure at Planet Mall and loved the hygiene',
      'someone from Sevoke Road whose tired feet and hands felt completely refreshed after a soothing pedicure and manicure session',
    ],
    buyerLines: [
      'You booked a relaxing manicure and pedicure session here.',
      'You visited specifically for hygienic hand and foot manicure-pedicure care.',
    ],
    openers: [
      'open with how soothing and relaxing the manicure and pedicure felt',
      'open casually with treating yourself to a clean pedicure and manicure at Planet Mall',
      'open by noting the sanitized tools, warm soak and spotless pedicure station',
      'open with how soft your hands and feet felt right after the scrub and massage',
      'open straight with how neatly they handled cuticle care during your manicure-pedicure',
    ],
    middleFlows: [
      'highlight the spotless sanitized instruments, gentle cuticle care and relaxing hand and foot massage',
      'mention the comfortable pedicure chair, unhurried scrub and clean fresh grooming finish',
    ],
    seoKeywords: [
      'manicure and pedicure salon in Planet Mall Siliguri',
      'best unisex salon in Planet Mall Siliguri',
      "Neeldavid's Signature Salon Siliguri",
    ],
  },

  'Waxing & Threading': {
    id: 'chip_waxing',
    text: 'gentle, hygienic waxing and clean precision eyebrow threading with neat salon care',
    must: /waxing|wax|threading|eyebrow|brows/i,
    forbid: /keratin|smoothening|botox|nanoplastia|balayage|highlights|haircut|hair spa|beard|bridal makeup|party makeup|nail art|nail extension|manicure|pedicure|facial|d-tan/i,
    strictRule:
      'Write STRICTLY about Hygienic Waxing and Eyebrow Threading ONLY. Never mention haircuts, hair treatments, beard, facials, makeup, nails, manicure or pedicure.',
    personas: [
      'a regular client on Sevoke Road Siliguri who appreciates how gentle, quick and hygienic waxing and eyebrow threading are here',
      'someone who visited Planet Mall for precision eyebrow threading and waxing with zero redness or discomfort',
    ],
    buyerLines: [
      'You visited for hygienic waxing and eyebrow threading here.',
      'You dropped in specifically for clean eyebrow threading and gentle waxing.',
    ],
    openers: [
      'open with how gentle and clean the waxing and threading session felt',
      'open casually with stopping by Planet Mall for quick eyebrow threading and waxing',
      'open by praising the fresh disposable supplies and spotless private waxing room',
      'open with how neatly your eyebrows were shaped without harsh redness',
      'open straight with why this is your reliable spot for hygienic waxing and threading',
    ],
    middleFlows: [
      'mention the clean private room, gentle light hands and neat eyebrow symmetry without irritation',
      'highlight the fresh hygienic supplies, comfortable wax temperature and quick tidy care',
    ],
    seoKeywords: [
      'hygienic waxing and threading salon on Sevoke Rd',
      'top rated beauty salon in Ward 41 Siliguri',
      "Neeldavid's Signature Salon Siliguri",
    ],
  },

  'Consultation & Stylists': {
    id: 'chip_stylists',
    text: 'consultation-led styling, skilled polite stylists and relaxed attentive chair-side service',
    must: /consult|consultation|stylist|stylists|staff|team|attentive|polite|listen|suggest|advice/i,
    forbid: /city centre|city center/i,
    strictRule:
      'Focus strictly on the Stylists, their Consultation-Led Approach, Polite Behaviour and Attentive Service. Do NOT turn the review into a detailed list of random services.',
    personas: [
      "a first-time visitor at Planet Mall Siliguri impressed by how patiently the stylists listened and gave honest consultation at Neeldavid's Signature Salon",
      'a Siliguri client who values polite, skilled stylists who explain every step and never push unnecessary services',
    ],
    buyerLines: [
      'You were especially impressed by the stylist consultation and attentive team here.',
      'You loved how patiently the stylists listened before starting.',
    ],
    openers: [
      'open with how patiently the stylist listened to what you actually wanted',
      'open casually with how refreshing it feels to get honest, no-pressure consultation at a salon',
      'open by praising the warm, polite and attentive team at Planet Mall Siliguri',
      'open with how skilled and unhurried the chair-side service felt throughout your visit',
      'open straight with why the stylists make this salon stand out on Sevoke Road',
    ],
    middleFlows: [
      'highlight how the team takes time to understand your preferences, shares honest suggestions and works with calm skill',
      'mention the respectful, welcoming vibe where every stylist checks in and ensures you are comfortable',
    ],
    seoKeywords: [
      "Neeldavid's Signature Salon Siliguri",
      'best unisex salon in Planet Mall Siliguri',
      'best hair salon on Sevoke Road Siliguri',
    ],
  },

  'Hygiene & Luxury Vibe': {
    id: 'chip_hygiene_vibe',
    text: 'polished luxury mall salon ambience, spotless hygiene, Wi-Fi and smooth card/UPI payments',
    must: /hygien|clean|spotless|luxury|ambience|ambiance|wi-fi|wifi|upi|card|vibe|interior/i,
    forbid: /city centre|city center/i,
    strictRule:
      'Focus strictly on the Spotless Hygiene, Luxury Salon Ambience, Comfort, Wi-Fi and smooth Card/UPI payments. Do NOT make the review about a specific random treatment.',
    personas: [
      'a detail-oriented visitor in Siliguri who immediately noticed the spotless hygiene and calm luxury interior inside Planet Mall',
      'a regular mall-goer on Sevoke Road who loves the gleaming clean stations, relaxing vibe, Wi-Fi and quick UPI billing',
    ],
    buyerLines: [
      'You were especially impressed by the spotless hygiene and luxury salon vibe.',
      'You loved the polished interior, clean stations and smooth Wi-Fi / UPI convenience.',
    ],
    openers: [
      'open with how spotless and upscale the salon looks the moment you step inside',
      'open casually with how calm and hygienic the ambience feels inside Planet Mall',
      'open by praising the clean towels, sanitized tools and polished luxury interiors',
      'open with how comfortable the whole visit felt with Wi-Fi and quick UPI payment',
      'open straight with why the hygiene and luxury vibe set this place apart in Siliguri',
    ],
    middleFlows: [
      'highlight the gleaming clean workstations, sanitized equipment and calm upscale atmosphere',
      'mention modern comforts like free Wi-Fi, neat seating and effortless card or UPI billing',
    ],
    seoKeywords: [
      'luxury unisex salon in Don Bosco Colony Siliguri',
      'best unisex salon in Planet Mall Siliguri',
      "Neeldavid's Signature Salon Siliguri",
    ],
  },

  'Planet Mall Sevoke Rd': {
    id: 'chip_location',
    text: 'convenient Lower Ground Floor location inside Planet Mall on Sevoke Road near Cosmos Mall, Siliguri 734001',
    must: /planet mall|sevoke|cosmos mall|lower ground|siliguri|don bosco|ward 41|location/i,
    forbid: /city centre|city center/i,
    strictRule:
      'Focus strictly on the convenient Lower Ground Floor location inside Planet Mall on Sevoke Road (near Cosmos Mall, Siliguri), easy access, timings (11 AM – 8:30 PM) and pleasant mall salon experience. Never mention City Centre.',
    personas: [
      'a local Siliguri resident who loves how easy it is to reach this salon on the Lower Ground Floor of Planet Mall on Sevoke Road',
      'a shopper near Cosmos Mall who dropped into Planet Mall for a convenient grooming visit',
    ],
    buyerLines: [
      'You loved the super convenient Lower Ground Floor location inside Planet Mall on Sevoke Road.',
      'You dropped in easily while visiting Sevoke Road near Cosmos Mall.',
    ],
    openers: [
      'open with how easy it is to spot the salon on the Lower Ground Floor of Planet Mall',
      'open casually with dropping in while shopping along Sevoke Road near Cosmos Mall',
      'open by mentioning how convenient the Planet Mall Siliguri location is for walk-ins and appointments',
      'open with appreciating a proper luxury unisex salon right inside Planet Mall',
      'open straight with how accessible the Sevoke Road location and daily timings are',
    ],
    middleFlows: [
      'highlight the easy access near Cosmos Mall in Don Bosco Colony, neat mall setting and convenient 11 AM to 8:30 PM hours',
      'mention how smoothly you can combine a Sevoke Road mall visit with a relaxed salon stop',
    ],
    seoKeywords: [
      'best unisex salon in Planet Mall Siliguri',
      'best hair salon on Sevoke Road Siliguri',
      "Neeldavid's Signature Salon Siliguri",
    ],
  },
};

const PERSONAS = [
  { id: 'siliguri_hair_client', cls: 'upper', text: "a style-conscious client in Siliguri who visited Neeldavid's Signature Salon in Planet Mall and loved the refined luxury vibe" },
  { id: 'sevoke_rd_regular', cls: 'middle', text: 'a working professional from Sevoke Road Siliguri who appreciates punctual, clean salon service and easy UPI payment' },
  { id: 'local_siliguri', cls: 'mass', text: 'a local resident from Don Bosco Colony / Siliguri, speaks plain and natural, short sentences, a little loose grammar is fine' },
  { id: 'mall_visitor', cls: 'upper', text: 'a shopper visiting Planet Mall near Cosmos Mall who stopped by and left genuinely impressed by the neat hygiene and warm stylists' },
  { id: 'blunt', cls: 'mass', text: 'a straightforward no-nonsense client, crisp words, says only what genuinely stood out' },
];

const WRITING_STYLES = [
  'neat spelling and proper grammar',
  'casual WhatsApp-style typing, relaxed',
  'all small letters, casual typing, no capital letters',
  'simple and direct everyday typing',
];

const HINGLISH_LEVELS = [
  'mostly Hindi words, only common salon/English words in English',
  'half Hindi, half English words naturally mixed',
  'Hindi grammar with natural everyday English words mixed in',
];

const OPENERS = [
  'start directly with the exact result you noticed right after your session',
  'start with stepping into the Lower Ground Floor inside Planet Mall on Sevoke Road',
  'start with how calm, clean and welcoming the salon felt right away',
  'start with how patiently the stylist listened before beginning',
  'start in the middle of a casual thought like texting a friend',
  'start with your plain honest verdict in everyday words',
  'start with why you decided to try this salon near Cosmos Mall',
  'start with how comfortable and unhurried your visit felt',
];

const ENDINGS = [
  "end with a short warm thanks to the Neeldavid's Signature Salon team",
  'end by recommending the salon to anyone around Sevoke Road or Siliguri',
  'end by saying you will gladly visit Planet Mall again next time',
  'just stop naturally after your last point, no extra wrap-up line',
];

/* =====================================================================
   CRISP LENGTH SYSTEM (Strictly 3 to 6 Lines · 20 to 50 Words)
   ===================================================================== */
const LENGTHS = [
  { w: 28, lines: 3, bucket: 'short',  min: 20, max: 28, rule: 'CRISP 3 lines (1 to 2 tight sentences, strictly 20 to 28 words total).' },
  { w: 34, lines: 4, bucket: 'medium', min: 29, max: 37, rule: 'BALANCED 4 lines (2 natural sentences, strictly 29 to 37 words total).' },
  { w: 24, lines: 5, bucket: 'medium', min: 38, max: 44, rule: 'NATURAL 5 lines (2 to 3 sentences, strictly 38 to 44 words total).' },
  { w: 14, lines: 6, bucket: 'long',   min: 45, max: 50, rule: 'DETAILED 6 lines (3 concise sentences, strictly 45 to 50 words total).' },
];

/* =====================================================================
   ENGINE HELPERS & SERVER MEMORY
   ===================================================================== */
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const chance = (p) => Math.random() < p;
const countWords = (t) => t.trim().split(/\s+/).filter(Boolean).length;

function pickWeighted(items) {
  const total = items.reduce((s, i) => s + i.w, 0);
  let r = Math.random() * total;
  for (const i of items) {
    if ((r -= i.w) <= 0) return i;
  }
  return items[0];
}

const SERVER_LENGTHS = [];
const SERVER_KWS = [];
const SERVER_OPENERS = [];
const HISTORY = [];
const HITS = new Map();

function chooseLength(recent) {
  const history = recent.length ? recent : SERVER_LENGTHS;
  const lastEntries = history.filter((r) => r && r.lines).slice(-3);
  const lastLines = lastEntries.map((r) => r.lines);
  const lastBucket = lastEntries.length ? lastEntries[lastEntries.length - 1].bucket : null;

  let pool = LENGTHS.filter((x) => !lastLines.includes(x.lines));
  if (lastBucket) {
    const diffBucket = pool.filter((x) => x.bucket !== lastBucket);
    if (diffBucket.length) pool = diffBucket;
  }
  return pickWeighted(pool.length ? pool : LENGTHS);
}

function choosePersona(recent) {
  const lastVoices = recent.map((r) => r.voice).filter(Boolean).slice(-8);
  const pool = PERSONAS.filter((v) => !lastVoices.includes(v.id));
  return pick(pool.length ? pool : PERSONAS);
}

function chooseTopic(recent) {
  const last = recent.map((r) => r.topic).filter(Boolean).slice(-12);
  const pool = ALL_TOPICS.filter((t) => !last.includes(t));
  return TOPICS[pick(pool.length ? pool : ALL_TOPICS)];
}

// "All" is ignored here so backend rotates across all 15 TOPICS
function chosenChips(body) {
  const labels = Array.isArray(body.selectedChips) ? body.selectedChips : [];
  const valid = labels
    .filter((l) => typeof l === 'string' && l !== 'All' && Boolean(CHIPS[l]))
    .slice(0, 1);
  return valid.map((l) => ({ label: l, ...CHIPS[l] }));
}

function chooseFrom(list, key, recent, n = 8, serverBackup = []) {
  const last = recent.map((r) => r[key]).filter(Boolean).slice(-n);
  const combined = [...last, ...serverBackup.slice(-n)];
  const pool = list.filter((x) => !combined.includes(x));
  return pick(pool.length ? pool : list);
}

function chooseKeyword(recent, allowedList = SEO_KEYWORDS) {
  let used = recent.map((r) => r.seo).filter(Boolean).slice(-15);
  if (!used.length) used = SERVER_KWS.slice(-15);
  const pool = allowedList.filter((k) => !used.includes(k));
  return pick(pool.length ? pool : allowedList);
}

const BANNED_OPENINGS = [
  'Great', 'Best', 'Amazing', 'Excellent', 'Highly recommend', 'Bhai', 'Superb', 'Awesome',
  'The staff here', 'Outstanding', 'Fantastic', 'Wonderful', 'Perfect', 'Must visit', 'Trust me',
];

const AI_PHRASES =
  /seamless|hassle[- ]free|top[- ]notch|look no further|go-to|game[- ]changer|one[- ]stop|unparalleled|exceptional|impeccable|commendable|must[- ]visit|highly recommended|hands down|truly|delighted|kudos|—|–/i;

const DANGLING = new Set([
  'to', 'aur', 'ki', 'ke', 'ka', 'se', 'me', 'mein', 'par', 'pe', 'ko', 'toh',
  'and', 'but', 'the', 'a', 'an', 'of', 'in', 'on', 'for', 'with', 'at', 'that',
  'so', 'if', 'or', 'because', 'jo', 'jab', 'agar', 'lekin', 'ya', 'jaise', 'kyunki',
]);

const HINDI_WORDS = new Set([
  'hai', 'hain', 'nahi', 'nahin', 'bahut', 'bohot', 'bhot', 'mera', 'meri', 'mere', 'mujhe', 'hume',
  'aur', 'ki', 'ke', 'ka', 'ko', 'se', 'par', 'pe', 'tha', 'thi', 'kiya', 'mila', 'mil', 'gaya', 'gayi',
  'liya', 'wala', 'wale', 'jo', 'kaafi', 'accha', 'acha', 'achha', 'sach', 'yahan', 'yaha', 'kar', 'karke',
  'raha', 'rahe', 'rahi', 'laga', 'lagi', 'bilkul', 'ekdum', 'sab', 'kuch', 'koi', 'phir', 'fir', 'bhi',
  'toh', 'lekin', 'isliye', 'abhi', 'dekh', 'dekha', 'diya', 'samjhaya', 'sahi', 'baal', 'safai', 'aap',
  'badhiya', 'mast', 'yaar', 'mein', 'yeh', 'ye', 'woh', 'wo', 'ne', 'hu', 'hun', 'tak', 'wahan', 'sabse',
  'karwaya', 'karwana', 'kafi', 'badiya', 'shandaar', 'ekdam',
]);

const KW_STOP_WORDS = new Set([
  'neeldavid', 'neeldavids', 'signature', 'salon', 'siliguri', 'planet', 'mall',
  'sevoke', 'road', 'cosmos', 'don', 'bosco', 'colony', 'west', 'bengal', 'best', 'near', 'in', 'and', 'for',
]);

const cleanTokens = (text) =>
  text.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean);
const firstWordOf = (text) => cleanTokens(text)[0] || '';
const opening2Of = (text) => cleanTokens(text).slice(0, 2).join(' ');
const opening3Of = (text) => cleanTokens(text).slice(0, 3).join(' ');

const wordSet = (t) =>
  new Set(
    t
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !KW_STOP_WORDS.has(w))
  );

function tooSimilar(text, recent, strictOpening = true) {
  const w1 = firstWordOf(text);
  const o2 = opening2Of(text);
  const o3 = opening3Of(text);

  const recentO3 = recent.map((r) => r.open).filter(Boolean);
  const recentO2 = recent.map((r) => r.open2).filter(Boolean);
  const recentW1 = recent.map((r) => r.open1).filter(Boolean).slice(-4);

  if (recentO3.includes(o3) || recentO2.includes(o2)) return true;
  if (strictOpening && recentW1.includes(w1)) return true;

  const ws = wordSet(text);
  for (const h of HISTORY.slice(-40)) {
    if (h.o3 === o3 || h.o2 === o2) return true;
    if (ws.size < 6 || h.ws.size < 6) continue;
    let inter = 0;
    for (const w of ws) if (h.ws.has(w)) inter++;
    const union = ws.size + h.ws.size - inter || 1;
    if (inter / union > 0.42) return true;
  }
  return false;
}

function remember(text) {
  HISTORY.push({
    w1: firstWordOf(text),
    o2: opening2Of(text),
    o3: opening3Of(text),
    ws: wordSet(text),
  });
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
  return arr.length > 45;
}

/* ------------------ Cleaning & Auto-Repair Pipeline ------------------ */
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

  while (countWords(sentences.join(' ')) > maxWords && sentences.length > 1) {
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
  if (language === 'HINGLISH') return h >= Math.max(2, Math.floor(words * 0.16));
  return h <= 2;
}

function startsBanned(text) {
  const t = text.trim().toLowerCase();
  return BANNED_OPENINGS.some((b) => t.startsWith(b.toLowerCase()));
}

/* ------------------ Strict Prompt Builder ------------------ */
function buildPrompt(body, recent, retryHint = '') {
  const language = body.language === 'HINGLISH' ? 'HINGLISH' : 'ENGLISH';
  const businessName = String(body.businessName || "Neeldavid's Signature Salon").slice(0, 120);
  const city = String(body.city || 'Planet Mall, Sevoke Rd, Siliguri, West Bengal').slice(0, 120);

  const chips = chosenChips(body);
  const activeChip = chips[0] || null;
  const isStrictChip = Boolean(activeChip);

  const length = chooseLength(recent);
  const persona = isStrictChip
    ? { id: `chip_${activeChip.id}`, cls: 'middle', text: pick(activeChip.personas) }
    : choosePersona(recent);

  const primaryTopic = activeChip
    ? { id: activeChip.id, label: activeChip.label, text: activeChip.text, must: activeChip.must, forbid: activeChip.forbid || null }
    : chooseTopic(recent);

  const opener = isStrictChip
    ? chooseFrom(activeChip.openers, 'opener', recent, 4, SERVER_OPENERS)
    : chooseFrom(OPENERS, 'opener', recent, 6, SERVER_OPENERS);

  const middleFlow = isStrictChip
    ? pick(activeChip.middleFlows)
    : `describe the ${primaryTopic.text} along with the clean luxury ambience and attentive stylists`;

  const ending = chooseFrom(ENDINGS, 'ending', recent, 3);
  const style = chance(0.10)
    ? 'casual WhatsApp typing with 1 natural human spelling slip'
    : pick(WRITING_STYLES);
  const useFullStop = chance(0.82);
  const hinglishLevel = pick(HINGLISH_LEVELS);
  const buyerLine = isStrictChip ? pick(activeChip.buyerLines) + ' ' : '';

  const mentionName = chance(0.55);
  const useEmoji = chance(0.06);
  const seo = chooseKeyword(recent, isStrictChip ? activeChip.seoKeywords : SEO_KEYWORDS);
  const kwPlacement = pick(KEYWORD_PLACEMENTS);

  // Recent openings to actively forbid in prompt
  const recentFirstWords = [...new Set(recent.map((r) => r.open1).filter(Boolean).slice(-5))];
  const recentOpenStarts = [...new Set(recent.map((r) => r.open2).filter(Boolean).slice(-6))];

  const languageBlock =
    language === 'HINGLISH'
      ? `LANGUAGE: HINGLISH = Natural Hindi sentences written in English/Roman letters like a Siliguri customer texting on WhatsApp. Level: ${hinglishLevel}. Use Hindi grammar (hai, tha, kiya, karwaya, mila, nahi, bahut, aur, ke liye). Keep salon/service terms in English. Never write a pure English sentence. Never use Devanagari or Bengali script.`
      : `LANGUAGE: Simple, warm, natural Indian English. Do not use Hindi words.`;

  const punctuationRule = useFullStop
    ? `- FULL STOPS: End every sentence with a full stop (.) and finish with a full stop (.). No exclamation marks or dashes.`
    : `- NO FULL STOPS: Do not use full stops (.). Use commas and natural flow.`;

  // Zero prompt pollution: when a specific chip is clicked, NEVER list the other 14 services
  const aboutBlock = isStrictChip ? VENUE_ONLY_ABOUT : FULL_ABOUT;
  const serviceContext = isStrictChip
    ? `ONLY for "${activeChip.label}" (${activeChip.text})`
    : `for ${primaryTopic.text} (part of ${PRODUCT_WORD})`;

  const prompt = `${languageBlock}

You are ${persona.text}. ${buyerLine}You visited ${businessName} (${city}) ${serviceContext} and are writing a real Google Maps review.
Salon Info: ${aboutBlock}

THIS REVIEW (FOLLOW EVERY CONSTRAINT STRICTLY):
- TARGET LENGTH (CRITICAL): ${length.rule} Stay strictly between ${length.min} and ${length.max} words.
- MAIN SELECTED SERVICE / TOPIC: ${primaryTopic.text}.
${isStrictChip ? `- STRICT TOPIC BOUNDARY (ZERO DEVIATION): ${activeChip.strictRule}` : ''}
- Style: ${style}.
- Opening angle: ${opener}.
- Core detail: ${middleFlow}.
- Ending: ${ending}.
- SEO KEYWORD (MANDATORY): Naturally weave "${seo}" ${kwPlacement}.
${mentionName ? `- Mention "Neeldavid's Signature Salon" once naturally.` : '- Do not repeat the full business name.'}
${useEmoji ? '- One subtle emoji at the very end is okay.' : '- No emojis.'}
${recentOpenStarts.length ? `- FRESH OPENING MANDATORY: Do NOT start with any of these recent starts: ${recentOpenStarts.join(', ')}. Avoid starting with these first words: ${recentFirstWords.join(', ')}.` : ''}
${retryHint ? `- RETRY CORRECTION (CRITICAL): ${retryHint}` : ''}

STRICT RULES:
- ONE single paragraph. No line breaks, bullets, quotes, or headings.
${punctuationRule}
- Never start with: ${BANNED_OPENINGS.join(', ')}.
- Sound like a real human salon client — warm, specific, natural, never like an ad or template.
- BRANCH ACCURACY: This is strictly Neeldavid's Signature Salon on Lower Ground Floor, Planet Mall, Sevoke Road (near Cosmos Mall), Siliguri. NEVER mention City Centre or any other branch.
- No fake stylist names, no exact rupee prices, no hashtags.
- Complete thought only. Output ONLY the final review text.`;

  return { prompt, length, persona, topic: primaryTopic, opener, ending, seo, language, useFullStop };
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

/* ------------------ Single Attempt + Strict Validation ------------------ */
async function attempt(apiKey, body, recent, signal, round, retryHint) {
  const strict = round === 0;
  const built = buildPrompt(body, recent, retryHint);
  const { prompt, length, persona, topic, opener, ending, seo, language, useFullStop } = built;

  const payload = {
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: `Write a fresh Google Maps review strictly focused on "${topic.label || topic.id}" for ${body.businessName || "Neeldavid's Signature Salon"} now.`,
          },
        ],
      },
    ],
    systemInstruction: { parts: [{ text: prompt }] },
    generationConfig: {
      temperature: round === 0 ? 0.95 : 1.05,
      topP: 0.95,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
      thinkingConfig: { thinkingLevel: 'minimal' },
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

    const stillOk = (t) => topic.must.test(t) && (!topic.forbid || !topic.forbid.test(t));

    let words = countWords(review);
    if (words > 52) {
      review = trimToLimit(review, 50, stillOk);
      words = countWords(review);
    }

    review = finalizeReview(review, useFullStop);
    words = countWords(review);

    const maxAllowed = strict ? Math.min(52, length.max + 5) : 56;
    const minAllowed = strict ? Math.max(16, length.min - 4) : 14;

    if (words > maxAllowed) return { ok: false, error: 'Keep the review concise (strictly 20 to 50 words).' };
    if (words < minAllowed) return { ok: false, error: 'Review was too short; write 20 to 45 words.' };
    if (/[\u0900-\u097F\u0980-\u09FF]/.test(review)) return { ok: false, error: 'Use only Latin/English letters, no Devanagari or Bengali.' };
    if (AI_PHRASES.test(review)) return { ok: false, error: 'Avoid robotic or ad-like buzzwords.' };
    if (startsBanned(review)) return { ok: false, error: 'Do not use a banned generic opening.' };
    if (!languageOk(review, language, words)) {
      return {
        ok: false,
        error:
          language === 'HINGLISH'
            ? 'Write natural Roman Hindi (Hinglish) using Hindi grammar words like hai, tha, kiya, bahut, aur.'
            : 'Write pure natural Indian English with no Hindi words.',
      };
    }

    // Strict keyword compliance — ALWAYS enforced on every round
    if (!topic.must.test(review)) {
      return {
        ok: false,
        error: `You MUST clearly talk about "${topic.label || topic.text}". Do not drift away from this selected keyword.`,
      };
    }
    if (topic.forbid && topic.forbid.test(review)) {
      return {
        ok: false,
        error: `You mentioned an unrelated service! Stay 100% strictly on "${topic.label || topic.id}" ONLY.`,
      };
    }
    if (/\b(city centre|city center)\b/i.test(review)) {
      return { ok: false, error: 'Never mention City Centre; this branch is strictly Planet Mall on Sevoke Road.' };
    }

    if (tooSimilar(review, recent, round < 2)) {
      return { ok: false, error: 'Opening or wording was too similar to a recent review; start from a completely new angle and different first words.' };
    }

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
        ending,
        seo,
        open1: firstWordOf(review),
        open2: opening2Of(review),
        open: opening3Of(review),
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
    let retryHint = '';

    for (let round = 0; round < MAX_ROUNDS; round++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), CALL_TIMEOUT_MS);

      const result = await attempt(apiKey, body, recent, controller.signal, round, retryHint);
      clearTimeout(timer);

      if (result.ok) {
        remember(result.review);
        SERVER_KWS.push(result.meta.seo);
        while (SERVER_KWS.length > SEO_KEYWORDS.length) SERVER_KWS.shift();
        SERVER_LENGTHS.push({ lines: result.meta.lines, bucket: result.meta.bucket });
        while (SERVER_LENGTHS.length > RECENT_WINDOW) SERVER_LENGTHS.shift();
        SERVER_OPENERS.push(result.meta.opener);
        while (SERVER_OPENERS.length > RECENT_WINDOW) SERVER_OPENERS.shift();

        if (result.usage) {
          console.log(
            `[API Cost] ${MODEL} | In: ${result.usage.promptTokenCount} | Out: ${result.usage.candidatesTokenCount} | Total: ${result.usage.totalTokenCount}`
          );
        }
        return NextResponse.json({ review: result.review, meta: result.meta });
      }

      lastError = result.error;
      retryHint = result.error;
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
