"use client";

import { useState, useEffect, useRef, useCallback } from "react";

/* =====================================================================
   GALLERY (safe mode — ON by default)
   Photos ko /public/ folder me rakho: photo1.webp ... photo16.webp
   - Jo photos milengi wahi gallery me dikhengi
   - Ek bhi photo nahi hui to 5 "Insert your photo here" demo slides dikhengi
   ===================================================================== */
const GALLERY_MAX = 16;
const GALLERY_FOLDER = ""; // Empty means root of public folder
const GALLERY_EXT = "webp";
const PLACEHOLDER_COUNT = 5;

const GALLERY_CANDIDATES = Array.from(
  { length: GALLERY_MAX },
  (_, i) => `${GALLERY_FOLDER}/photo${i + 1}.${GALLERY_EXT}`
);

const RECENT_STORAGE_KEY = "neeldavids_signature_salon_siliguri_recent_v2";

function probeImage(src) {
  return new Promise((resolve) => {
    try {
      const img = new window.Image();
      img.onload = () => resolve(src);
      img.onerror = () => resolve(null);
      img.src = src;
    } catch {
      resolve(null);
    }
  });
}

/* =====================================================================
   CLIENT CONFIG — Neeldavid's Signature Salon, Siliguri
   Address: Lower Ground Floor, Planet Mall, Sevoke Rd, near Cosmos Mall,
            Ward 41, Don Bosco Colony, Siliguri, West Bengal 734001
   Place ID: ChIJLeAuyqpB5DkRQyleEYGfJFo · 5.0★ · Mon–Sun 11 AM – 8:30 PM
   Website: https://www.neeldavidsignaturesalon.com/ · IG: @neeldavidsiliguri
   ===================================================================== */
const CLIENT_CONFIG = {
  clientId: "neeldavids_signature_salon_siliguri_01",
  businessName: "Neeldavid's Signature Salon",
  subHeading: "Unisex Luxury Salon · Hair · Skin · Makeup · Nails",
  tagline: "UNISEX LUXURY HAIR, BEAUTY & GROOMING SALON IN PLANET MALL, SILIGURI",
  description:
    "5.0-star unisex luxury beauty and grooming salon on Lower Ground Floor, Planet Mall, Sevoke Rd (near Cosmos Mall), Ward 41, Don Bosco Colony, Siliguri, West Bengal 734001 (open Mon–Sun 11 AM – 8:30 PM), offering trendsetting haircuts & blowouts, highlights, balayage & global hair color, hair spa, keratin, smoothening, Hair Botox & Nanoplastia, men's cuts & beard grooming, glass-skin facials, clean-ups & D-tan, bridal/party/shoot makeup, nail art & nail extensions, relaxing manicures & pedicures, waxing & threading, Wi-Fi and card/UPI payments.",
  city: "Planet Mall, Sevoke Rd, Siliguri, West Bengal",
  fullAddress:
    "Lower Ground Floor, Planet Mall, Sevoke Rd, near Cosmos Mall, Ward 41, Don Bosco Colony, Siliguri, West Bengal 734001",
  streetAddress:
    "Lower Ground Floor, Planet Mall, Sevoke Rd, near Cosmos Mall, Ward 41, Don Bosco Colony",
  locality: "Siliguri",
  region: "West Bengal",
  postalCode: "734001",
  country: "India",
  phone: "+919547999601",
  cleanPhone: "919547999601",
  email: "neeldavidssignature@gmail.com",
  hours: "Mon–Sun: 11:00 AM – 8:30 PM (Walk-ins & Appointments)",
  instagramHandle: "neeldavidsiliguri",
  logoUrl: "/logo.png", // /public/logo.png (na ho to ND monogram dikhega)
  logoInitials: "ND",
  googleReviewUrl:
    "https://search.google.com/local/writereview?placeid=ChIJLeAuyqpB5DkRQyleEYGfJFo",
  mapsDirectionUrl:
    "https://www.google.com/maps/dir/?api=1&destination=Neeldavid%27s+Signature+Salon+Planet+Mall+Sevoke+Rd+Siliguri&destination_place_id=ChIJLeAuyqpB5DkRQyleEYGfJFo",
  // 8 Quick Actions (4 upar: Call, WhatsApp, Save Contact, Directions | 4 niche: Instagram, Facebook, Website, Google Page)
  instagramUrl: "https://www.instagram.com/neeldavidsiliguri/",
  facebookUrl: "https://www.facebook.com/share/1APTos6hko/",
  websiteUrl: "https://www.neeldavidsignaturesalon.com/",
  googlePageUrl:
    "https://www.google.com/maps/search/?api=1&query=Neeldavid%27s+Signature+Salon+Siliguri&query_place_id=ChIJLeAuyqpB5DkRQyleEYGfJFo",
  agencyName: "VR Max AI",
  agencyWhatsapp: "918700660097",
  agencyPhoneDisplay: "+91 87006 60097",
  customInstruction:
    "You are an authentic salon client in Siliguri writing an unscripted Google Maps review for Neeldavid's Signature Salon on Lower Ground Floor, Planet Mall, Sevoke Rd (near Cosmos Mall), Siliguri (Mon–Sun 11 AM – 8:30 PM). Write like a real human speaking straight from the heart about their haircuts & blowouts, highlights & balayage, keratin & smoothening, Hair Botox & Nanoplastia, hair spa, men's cuts & beard grooming, glass-skin facials & D-tan, bridal & party makeup, nail art & nail extensions, relaxing manicures & pedicures, waxing & threading, consultation-led stylists, spotless hygiene, Wi-Fi and card/UPI convenience. Never invent fake stylist names or exact rupee prices. Never use robotic or repetitive openings.",
  // NOTE: Saare 15 chip labels neeldavids-signature-salon-siliguri/app/api/reviews/route.js ke CHIPS se 100% exact synced hain
  chips: [
    {
      label: "All",
      context:
        "overall unisex luxury salon, hair transformation, coloring, treatments, skin, makeup, nail art, manicure-pedicure and grooming experience at Neeldavid's Signature Salon Siliguri",
    },
    {
      label: "Haircuts & Blowouts",
      context:
        "trendsetting haircuts, tailored finishes, consultation-led styling and bouncy blowouts",
    },
    {
      label: "Highlights & Balayage",
      context:
        "vibrant global hair color, blended highlights, balayage and clean root touch-ups",
    },
    {
      label: "Keratin & Smoothening",
      context:
        "silky, frizz-free keratin and smoothening treatments with lasting shine",
    },
    {
      label: "Hair Botox & Nanoplastia",
      context:
        "intensive Hair Botox and Nanoplastia-style hair care for deep repair and mirror-like gloss",
    },
    {
      label: "Hair Spa & Nourishment",
      context:
        "soothing, rejuvenating hair spa sessions for deep nourishment and soft shine",
    },
    {
      label: "Men's Cuts & Beard",
      context:
        "relaxed, attentive chair-side men's haircuts, fades and sharp beard grooming",
    },
    {
      label: "Glass-Skin Facials & D-Tan",
      context:
        "rejuvenating glass-skin glow facials, clean-ups and face de-tanning (D-tan) treatments",
    },
    {
      label: "Bridal & Party Makeup",
      context:
        "flawless bridal, party, event and shoot makeup applications tailored to skin tone and outfit",
    },
    {
      label: "Nail Art & Extensions",
      context:
        "trendy nail art, gel polish and neat, long-lasting nail extensions with clean detailing",
    },
    {
      label: "Manicure & Pedicure",
      context:
        "relaxing manicures, soothing pedicures and hygienic hand & foot grooming care",
    },
    {
      label: "Waxing & Threading",
      context:
        "gentle, hygienic waxing and clean precision threading with neat salon care",
    },
    {
      label: "Consultation & Stylists",
      context:
        "consultation-led styling, skilled stylists and relaxed attentive chair-side service",
    },
    {
      label: "Hygiene & Luxury Vibe",
      context:
        "polished luxury mall salon ambience, spotless hygiene, Wi-Fi and smooth card/UPI payments",
    },
    {
      label: "Planet Mall Sevoke Rd",
      context:
        "convenient Lower Ground Floor location inside Planet Mall on Sevoke Road near Cosmos Mall, Siliguri 734001",
    },
  ],
};

const MAP_EMBED_URL = `https://maps.google.com/maps?q=${encodeURIComponent(
  "Neeldavid's Signature Salon, Lower Ground Floor, Planet Mall, Sevoke Rd, Siliguri, West Bengal 734001"
)}&t=&z=16&ie=UTF8&iwloc=B&output=embed`;

const AGENCY_WA_LINK = `https://wa.me/${
  CLIENT_CONFIG.agencyWhatsapp
}?text=${encodeURIComponent(
  "Hi VR Max AI, I want to get a QR review system for my business."
)}`;

/* =====================================================================
   TYPEWRITER HOOK
   ===================================================================== */
function useTypewriter(fullText, totalMs = 2300) {
  const [displayText, setDisplayText] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    if (!fullText) {
      setDisplayText("");
      setIsTyping(false);
      return;
    }

    setDisplayText("");
    setIsTyping(true);

    const COMMA_PAUSE = 90;
    const commas = (fullText.match(/,/g) || []).length;
    const base = Math.min(
      26,
      Math.max(10, (totalMs - commas * COMMA_PAUSE) / fullText.length)
    );

    const times = [];
    let t = 0;

    for (let i = 0; i < fullText.length; i++) {
      t += base;
      times.push(t);
      if (fullText[i] === ",") t += COMMA_PAUSE;
    }

    const start = performance.now();
    let raf;

    const tick = (now) => {
      const elapsed = now - start;
      let n = 0;

      while (n < times.length && times[n] <= elapsed) n++;

      setDisplayText(fullText.slice(0, n));

      if (n >= fullText.length) {
        setIsTyping(false);
      } else {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(raf);
  }, [fullText, totalMs]);

  return { displayText, isTyping };
}

/* =====================================================================
   CLIPBOARD HELPER
   ===================================================================== */
async function copyToClipboard(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);

    const ok = document.execCommand("copy");
    ta.remove();

    return ok;
  } catch {
    return false;
  }
}

/* =====================================================================
   SIGNATURE SALON WELCOME CHIME (Web Audio API)
   Refined luxury boutique chime (E5 -> G#5 -> B5 -> E6)
   ===================================================================== */
function playSignatureSalonChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    const ctx = new AudioCtx();
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.4, now);
    master.connect(ctx.destination);

    [493.88, 622.25, 739.99, 987.77].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const startAt = now + idx * 0.08;
      osc.type = idx === 3 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq, startAt);

      gain.gain.setValueAtTime(0.001, startAt);
      gain.gain.linearRampToValueAtTime(0.15, startAt + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, startAt + 0.5);

      osc.connect(gain);
      gain.connect(master);
      osc.start(startAt);
      osc.stop(startAt + 0.54);
    });

    const played = ctx.state === "running";
    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 800);
    return played;
  } catch {
    return false;
  }
}

export default function NeeldavidsSignatureSalonSiliguriPage() {
  const [mounted, setMounted] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const [introStyled, setIntroStyled] = useState(false);
  const [introFading, setIntroFading] = useState(false);
  const soundPlayedRef = useRef(false);

  const [selectedLabels, setSelectedLabels] = useState(["All"]);
  const firstRunRef = useRef(true);
  const [language, setLanguage] = useState("ENGLISH");
  const [reviewDraft, setReviewDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [logoFailed, setLogoFailed] = useState(false);
  const logoBase64Ref = useRef("");

  // Gallery state
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [galleryPhotos, setGalleryPhotos] = useState([]);
  const galleryTouchStartXRef = useRef(0);

  const isDemoGallery = galleryPhotos.length === 0;
  const slideCount = isDemoGallery ? PLACEHOLDER_COUNT : galleryPhotos.length;

  const abortControllerRef = useRef(null);
  const requestIdRef = useRef(0);
  const recentLengthsRef = useRef([]);

  const { displayText, isTyping } = useTypewriter(reviewDraft);

  useEffect(() => {
    setMounted(true);

    // Preload /logo.png as compact base64 JPEG so Save Contact includes the salon logo photo
    try {
      const img = new window.Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        try {
          const size = 240;
          const canvas = document.createElement("canvas");
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext("2d");
          if (!ctx) return;
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, size, size);
          ctx.drawImage(img, 0, 0, size, size);
          const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
          const rawBase64 = dataUrl.split(",")[1] || "";
          if (rawBase64) logoBase64Ref.current = rawBase64;
        } catch {
          // Ignore canvas errors if cross-origin
        }
      };
      img.src = CLIENT_CONFIG.logoUrl;
    } catch {
      // Ignore logo preload errors
    }

    return () => {
      requestIdRef.current++;
      abortControllerRef.current?.abort();
    };
  }, []);

  // Opening-only 2.1-Second Espresso & Champagne Gold Signature Salon Intro
  useEffect(() => {
    if (!mounted) return;

    const triggerSoundOnce = () => {
      if (soundPlayedRef.current) return;
      const ok = playSignatureSalonChime();
      if (ok) soundPlayedRef.current = true;
    };

    const styleTimer = window.setTimeout(() => {
      setIntroStyled(true);
      triggerSoundOnce();
    }, 240);

    const fadeTimer = window.setTimeout(() => {
      setIntroFading(true);
    }, 1780);

    const hideTimer = window.setTimeout(() => {
      setShowIntro(false);
    }, 2180);

    const onFirstTouch = () => {
      if (!soundPlayedRef.current) {
        playSignatureSalonChime();
        soundPlayedRef.current = true;
      }
      window.removeEventListener("pointerdown", onFirstTouch);
    };
    window.addEventListener("pointerdown", onFirstTouch, { passive: true });

    return () => {
      window.clearTimeout(styleTimer);
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
      window.removeEventListener("pointerdown", onFirstTouch);
    };
  }, [mounted]);

  // Check which gallery photos actually exist in /public
  useEffect(() => {
    if (!mounted) return;

    let cancelled = false;

    Promise.all(GALLERY_CANDIDATES.map(probeImage)).then((results) => {
      if (cancelled) return;
      setGalleryPhotos(results.filter(Boolean));
      setGalleryIndex(0);
    });

    return () => {
      cancelled = true;
    };
  }, [mounted]);

  // Gallery automatic sliding - every 3 seconds
  useEffect(() => {
    if (!mounted || slideCount < 2) return;

    const galleryTimer = window.setInterval(() => {
      setGalleryIndex((current) => (current + 1) % slideCount);
    }, 3000);

    return () => window.clearInterval(galleryTimer);
  }, [mounted, slideCount]);

  function handleGalleryTouchStart(event) {
    galleryTouchStartXRef.current = event.changedTouches[0].clientX;
  }

  function handleGalleryTouchEnd(event) {
    const touchEndX = event.changedTouches[0].clientX;
    const difference = galleryTouchStartXRef.current - touchEndX;

    if (Math.abs(difference) < 45) return;

    if (difference > 0) {
      setGalleryIndex((current) => (current + 1) % slideCount);
    } else {
      setGalleryIndex((current) => (current - 1 + slideCount) % slideCount);
    }
  }

  function handleGalleryPrevious() {
    setGalleryIndex((current) => (current - 1 + slideCount) % slideCount);
  }

  function handleGalleryNext() {
    setGalleryIndex((current) => (current + 1) % slideCount);
  }

  const generateAIReview = useCallback(async (labels, lang) => {
    abortControllerRef.current?.abort();

    const controller = new AbortController();
    abortControllerRef.current = controller;

    const requestId = ++requestIdRef.current;

    setLoading(true);
    setCopied(false);
    setError("");
    setNotice("");
    setReviewDraft("");

    try {
      const effectiveFocus = labels.join(" + ");

      const res = await fetch("/api/reviews", {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({
          businessName: CLIENT_CONFIG.businessName,
          category: CLIENT_CONFIG.tagline,
          description: CLIENT_CONFIG.description,
          city: CLIENT_CONFIG.city,
          selectedService: effectiveFocus,
          selectedChips: labels,
          customInstruction: CLIENT_CONFIG.customInstruction,
          language: lang,
          nonce: Math.random().toString(36).substring(2, 12),
          timestamp: Date.now(),
          randomSeed: Math.floor(Math.random() * 100000),
          recentLengths: recentLengthsRef.current,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(
          data.error || `Draft generation failed (${res.status}).`
        );
      }

      if (!data.review?.trim()) {
        throw new Error("The API returned an empty draft.");
      }

      if (requestId !== requestIdRef.current) return;

      if (data.meta) {
        const updatedRecent = [...recentLengthsRef.current, data.meta].slice(
          -15
        );
        recentLengthsRef.current = updatedRecent;
        try {
          window.localStorage.setItem(
            RECENT_STORAGE_KEY,
            JSON.stringify(updatedRecent)
          );
        } catch {
          // Ignore storage write errors
        }
      }

      setReviewDraft(data.review.trim());
    } catch (err) {
      if (err.name === "AbortError") return;

      if (requestId === requestIdRef.current) {
        setError(
          err.message || "Unable to generate a review draft. Please tap Rewrite."
        );
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const delay = firstRunRef.current ? 0 : 350;
    firstRunRef.current = false;

    const t = setTimeout(
      () => generateAIReview(selectedLabels, language),
      delay
    );

    return () => {
      clearTimeout(t);
      abortControllerRef.current?.abort();
    };
  }, [mounted, selectedLabels, language, generateAIReview]);

  // Single-Keyword Selection Only
  function handleChipChange(chipObj) {
    if (selectedLabels.length === 1 && selectedLabels[0] === chipObj.label) {
      generateAIReview([chipObj.label], language);
      return;
    }

    setSelectedLabels([chipObj.label]);
  }

  function handleLanguageChange(lang) {
    if (lang === language) {
      generateAIReview(selectedLabels, lang);
      return;
    }

    setLanguage(lang);
  }

  async function handleCopyAndRedirect() {
    if (!reviewDraft || loading || isTyping) return;

    const ok = await copyToClipboard(reviewDraft);

    if (!ok) {
      setError(
        "Could not copy the draft. Please select and copy it manually."
      );
      return;
    }

    setCopied(true);

    if (!CLIENT_CONFIG.googleReviewUrl) {
      setNotice("Review copied. Google review link is not set yet.");
      setTimeout(() => setCopied(false), 2000);
      return;
    }

    setTimeout(() => {
      window.location.href = CLIENT_CONFIG.googleReviewUrl;
    }, 550);
  }

  function handleSaveContact() {
    if (!CLIENT_CONFIG.phone?.trim()) return;
    try {
      // RFC 2426 vCard 3.0 escaping helper so iPhone & Android parse every field cleanly
      const esc = (val) =>
        String(val || "")
          .replace(/\\/g, "\\\\")
          .replace(/\r?\n/g, "\\n")
          .replace(/;/g, "\\;")
          .replace(/,/g, "\\,");

      const whatsappUrl = CLIENT_CONFIG.cleanPhone?.trim()
        ? `https://wa.me/${CLIENT_CONFIG.cleanPhone.trim()}`
        : "";

      const servicesList =
        "Haircuts & Blowouts, Highlights & Balayage, Keratin & Smoothening, Hair Botox & Nanoplastia, Hair Spa & Nourishment, Men's Cuts & Beard Grooming, Glass-Skin Facials & D-Tan, Bridal & Party Makeup, Nail Art & Extensions, Manicure & Pedicure, Waxing & Threading";

      const noteLines = [
        `${CLIENT_CONFIG.businessName} — ${CLIENT_CONFIG.subHeading}`,
        `Timings: ${CLIENT_CONFIG.hours}`,
        `Address: ${CLIENT_CONFIG.fullAddress}`,
        `Services: ${servicesList}`,
        "Perks: Spotless Hygiene, Consultation-Led Stylists, Free Wi-Fi, Card & UPI Payments",
        whatsappUrl ? `WhatsApp: ${whatsappUrl}` : "",
        CLIENT_CONFIG.instagramUrl
          ? `Instagram: ${CLIENT_CONFIG.instagramUrl}`
          : "",
        CLIENT_CONFIG.facebookUrl
          ? `Facebook: ${CLIENT_CONFIG.facebookUrl}`
          : "",
        CLIENT_CONFIG.websiteUrl ? `Website: ${CLIENT_CONFIG.websiteUrl}` : "",
        CLIENT_CONFIG.googlePageUrl
          ? `Google Maps: ${CLIENT_CONFIG.googlePageUrl}`
          : "",
        CLIENT_CONFIG.mapsDirectionUrl
          ? `Directions: ${CLIENT_CONFIG.mapsDirectionUrl}`
          : "",
        CLIENT_CONFIG.googleReviewUrl
          ? `Review Us: ${CLIENT_CONFIG.googleReviewUrl}`
          : "",
      ]
        .filter(Boolean)
        .join("\n");

      const lines = [
        "BEGIN:VCARD",
        "VERSION:3.0",
        `N:;${esc(CLIENT_CONFIG.businessName)};Siliguri;;`,
        `FN:${esc(CLIENT_CONFIG.businessName)} (Siliguri)`,
        `ORG:${esc(CLIENT_CONFIG.businessName)};${esc("Planet Mall, Sevoke Rd")}`,
        `TITLE:${esc("Unisex Luxury Hair, Skin, Makeup & Nail Salon")}`,
        `TEL;TYPE=CELL,VOICE,PREF:${CLIENT_CONFIG.phone.trim()}`,
        `TEL;TYPE=WORK,VOICE:${CLIENT_CONFIG.phone.trim()}`,
      ];

      if (CLIENT_CONFIG.email?.trim()) {
        lines.push(`EMAIL;TYPE=WORK,INTERNET:${CLIENT_CONFIG.email.trim()}`);
      }

      // Structured postal address (Street; City; State; PIN; Country)
      lines.push(
        `ADR;TYPE=WORK:;;${esc(CLIENT_CONFIG.streetAddress)};${esc(
          CLIENT_CONFIG.locality
        )};${esc(CLIENT_CONFIG.region)};${esc(CLIENT_CONFIG.postalCode)};${esc(
          CLIENT_CONFIG.country
        )}`
      );
      lines.push(`LABEL;TYPE=WORK:${esc(CLIENT_CONFIG.fullAddress)}`);

      // Official Website
      if (CLIENT_CONFIG.websiteUrl?.trim()) {
        lines.push(`URL;TYPE=WORK:${CLIENT_CONFIG.websiteUrl.trim()}`);
      }

      // Labeled clickable URLs (supported nicely by both iPhone Contacts & Google Contacts)
      let itemIdx = 1;
      const pushLabeledUrl = (url, label) => {
        if (!url?.trim()) return;
        lines.push(`item${itemIdx}.URL:${url.trim()}`);
        lines.push(`item${itemIdx}.X-ABLabel:${esc(label)}`);
        itemIdx++;
      };

      pushLabeledUrl(whatsappUrl, "WhatsApp");
      pushLabeledUrl(CLIENT_CONFIG.instagramUrl, "Instagram");
      pushLabeledUrl(CLIENT_CONFIG.facebookUrl, "Facebook");
      pushLabeledUrl(CLIENT_CONFIG.googlePageUrl, "Google Maps");
      pushLabeledUrl(CLIENT_CONFIG.mapsDirectionUrl, "Get Directions");
      pushLabeledUrl(CLIENT_CONFIG.googleReviewUrl, "Write a Google Review");

      // Dedicated Apple/Social Profile metadata
      if (CLIENT_CONFIG.instagramUrl?.trim()) {
        lines.push(
          `X-SOCIALPROFILE;TYPE=instagram;x-user=${CLIENT_CONFIG.instagramHandle}:${CLIENT_CONFIG.instagramUrl.trim()}`
        );
      }
      if (CLIENT_CONFIG.facebookUrl?.trim()) {
        lines.push(
          `X-SOCIALPROFILE;TYPE=facebook:${CLIENT_CONFIG.facebookUrl.trim()}`
        );
      }

      // Embed salon logo image if /public/logo.png loaded cleanly
      if (logoBase64Ref.current) {
        lines.push(`PHOTO;ENCODING=b;TYPE=JPEG:${logoBase64Ref.current}`);
      }

      lines.push(
        "CATEGORIES:Unisex Luxury Salon,Hair Salon,Beauty Salon,Makeup,Nail Art,Manicure & Pedicure,Siliguri"
      );
      lines.push(`NOTE:${esc(noteLines)}`);
      lines.push("END:VCARD");

      const vcard = lines.join("\r\n");

      const blob = new Blob([vcard], {
        type: "text/vcard;charset=utf-8;",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "Neeldavids_Signature_Salon_Siliguri.vcf";

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);
    } catch {
      setError("Could not download contact card.");
    }
  }

  // Matches the deep Espresso-Gold intro backdrop before hydration so there is ZERO white flash
  if (!mounted) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background:
            "radial-gradient(circle at 50% 42%, #3a2315 0%, #24140b 58%, #140a05 100%)",
        }}
      />
    );
  }

  return (
    <main className="soft-luxury-viewport">
      {/* =========================================
          OPENING-ONLY 2.1-SECOND ESPRESSO & ANTIQUE GOLD SALON INTRO
          Matched to Warm Ivory Cream, Deep Espresso Brown & Champagne Gold
          ========================================= */}
      {showIntro && (
        <div
          className={`nd-intro-overlay ${introStyled ? "styled" : ""} ${
            introFading ? "fading" : ""
          }`}
          onClick={() => {
            setIntroStyled(true);
            playSignatureSalonChime();
            soundPlayedRef.current = true;
          }}
          role="presentation"
        >
          <div className="nd-intro-glow" aria-hidden="true"></div>

          <div className="nd-intro-card">
            <div className="nd-3d-stage" aria-hidden="true">
              <span className="nd-halo ring-1"></span>
              <span className="nd-halo ring-2"></span>

              {/* 3D Espresso & Antique Gold Salon Medallion + Silky Hair Wave */}
              <div className="nd-svg-model">
                <svg viewBox="0 0 248 180" width="230" height="168" fill="none">
                  <defs>
                    <linearGradient
                      id="ndGold3d"
                      x1="44"
                      y1="16"
                      x2="204"
                      y2="162"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop offset="0%" stopColor="#fff8e4" />
                      <stop offset="48%" stopColor="#dfb96c" />
                      <stop offset="100%" stopColor="#9e7b36" />
                    </linearGradient>
                    <linearGradient
                      id="ndEspressoDisc3d"
                      x1="60"
                      y1="24"
                      x2="188"
                      y2="152"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop offset="0%" stopColor="#543522" />
                      <stop offset="52%" stopColor="#3b2214" />
                      <stop offset="100%" stopColor="#1f1109" />
                    </linearGradient>
                  </defs>

                  <ellipse
                    cx="124"
                    cy="162"
                    rx="76"
                    ry="8.5"
                    fill="#0d0603"
                    opacity="0.68"
                  />

                  {/* Luxury Espresso & Gold Medallion Ring */}
                  <circle
                    cx="124"
                    cy="86"
                    r="62"
                    fill="url(#ndEspressoDisc3d)"
                    stroke="url(#ndGold3d)"
                    strokeWidth="2.6"
                  />
                  <circle
                    cx="124"
                    cy="86"
                    r="53"
                    stroke="#f3d9a2"
                    strokeWidth="1"
                    strokeDasharray="4 5"
                    opacity="0.65"
                  />

                  {/* Flowing Silky Hair-Wave & Salon Precision Shears Accent */}
                  <path
                    className="hair-wave-draw"
                    d="M80 110C90 78 108 56 130 54C144 53 154 62 148 74C141 88 114 88 106 104C100 116 116 126 154 110"
                    stroke="url(#ndGold3d)"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />
                  <path
                    className="hair-wave-draw"
                    d="M88 120C102 100 128 96 158 100"
                    stroke="#fff3cf"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    opacity="0.82"
                  />

                  {/* Sparkles */}
                  <path
                    className="nd-sparkle"
                    d="M192 40L194 46L200 48L194 50L192 56L190 50L184 48L190 46L192 40Z"
                    fill="#fff3cf"
                  />
                  <path
                    className="nd-sparkle sp-2"
                    d="M54 60L55.6 64.4L60 66L55.6 67.6L54 72L52.4 67.6L48 66L52.4 64.4L54 60Z"
                    fill="#dfb96c"
                  />

                  <rect
                    x="78"
                    y="154"
                    width="92"
                    height="3.5"
                    rx="2"
                    fill="url(#ndGold3d)"
                    opacity="0.88"
                  />
                </svg>
              </div>
            </div>

            <div className="nd-intro-meta">
              <p className="nd-intro-brand">{CLIENT_CONFIG.businessName}</p>
              <div className="nd-intro-pill">
                <span className="nd-pill-dot"></span>
                <span>PLANET MALL • SEVOKE RD • SILIGURI</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================
          GPU-SAFE LUXURY WARM IVORY, ESPRESSO & ANTIQUE GOLD BACKGROUND
          ========================================= */}
      <div className="bg-ambient-layer" aria-hidden="true">
        <span className="bg-silk-sheen"></span>
        <span className="bg-orb bg-orb-gold"></span>
        <span className="bg-orb bg-orb-espresso"></span>
        <span className="bg-orb bg-orb-linen"></span>

        {/* Rotating Salon Rosette Rings */}
        <svg className="bg-rosette bg-rosette-top" viewBox="0 0 200 200" fill="none">
          <circle
            cx="100"
            cy="100"
            r="84"
            stroke="#b08b43"
            strokeWidth="1.15"
            strokeDasharray="8 10"
          />
          <circle cx="100" cy="100" r="58" stroke="#4a2e1d" strokeWidth="0.95" />
          <circle
            cx="100"
            cy="100"
            r="32"
            stroke="#b08b43"
            strokeWidth="1"
            strokeDasharray="4 7"
          />
        </svg>

        <svg className="bg-rosette bg-rosette-bottom" viewBox="0 0 220 220" fill="none">
          <circle
            cx="110"
            cy="110"
            r="92"
            stroke="#4a2e1d"
            strokeWidth="1"
            strokeDasharray="10 12"
          />
          <circle cx="110" cy="110" r="64" stroke="#b08b43" strokeWidth="1.1" />
        </svg>

        {/* Subtle Floating Salon Shears Silhouette */}
        <svg className="bg-salon-float float-shears" viewBox="0 0 64 64" fill="none">
          <circle cx="18" cy="18" r="7" stroke="#b08b43" strokeWidth="1.8" />
          <circle cx="18" cy="46" r="7" stroke="#b08b43" strokeWidth="1.8" />
          <line x1="23" y1="23" x2="52" y2="46" stroke="#4a2e1d" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="23" y1="41" x2="52" y2="18" stroke="#4a2e1d" strokeWidth="1.8" strokeLinecap="round" />
        </svg>

        <span className="bg-mote mote-1"></span>
        <span className="bg-mote mote-2"></span>
        <span className="bg-mote mote-3"></span>
        <span className="bg-mote mote-4"></span>
      </div>

      <div className="main-content-flow">
        {/* Logo */}
        <div className="brand-medallion-badge">
          <div
            className="logo-circle-container"
            role="img"
            aria-label={`${CLIENT_CONFIG.businessName} logo`}
          >
            {!logoFailed ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={CLIENT_CONFIG.logoUrl}
                alt=""
                className="logo-img"
                onError={() => setLogoFailed(true)}
                draggable={false}
              />
            ) : (
              <span className="logo-monogram">
                {CLIENT_CONFIG.logoInitials}
              </span>
            )}
          </div>

          <h1 className="brand-main-title">{CLIENT_CONFIG.businessName}</h1>
        </div>

        <p className="brand-serif-subtitle">{CLIENT_CONFIG.subHeading}</p>

        {/* Precision Salon Shears Crest Divider */}
        <div className="royal-shahi-divider">
          <span className="divider-line"></span>
          <span className="divider-crest" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              width="17"
              height="17"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="6" cy="6" r="3" />
              <circle cx="6" cy="18" r="3" />
              <line x1="20" y1="4" x2="8.12" y2="15.88" />
              <line x1="14.47" y1="14.48" x2="20" y2="20" />
              <line x1="8.12" y1="8.12" x2="12" y2="12" />
            </svg>
          </span>
          <span className="divider-line"></span>
        </div>

        <div className="stars-cluster" aria-hidden="true">
          <span>★</span>
          <span>★</span>
          <span>★</span>
          <span>★</span>
          <span>★</span>
        </div>

        {/* Compact Well-Spaced Keyword Pills (All 15 Synced Keywords — Nails & Mani-Pedi Separate) */}
        <div className="floating-pills-cloud">
          {CLIENT_CONFIG.chips.map((chip) => {
            const active = selectedLabels.includes(chip.label);

            return (
              <button
                key={chip.label}
                type="button"
                onClick={() => handleChipChange(chip)}
                aria-pressed={active}
                className={`embossed-pill ${active ? "active" : ""}`}
              >
                {active && (
                  <span className="pill-check" aria-hidden="true">
                    ✓
                  </span>
                )}
                <span>{chip.label}</span>
              </button>
            );
          })}
        </div>

        {/* Language Selector */}
        <div className="capsule-lang-dock">
          {["ENGLISH", "HINGLISH"].map((lang) => {
            const active = language === lang;

            return (
              <button
                key={lang}
                type="button"
                onClick={() => handleLanguageChange(lang)}
                aria-pressed={active}
                className={`capsule-lang-btn ${active ? "active" : ""}`}
              >
                {lang}
              </button>
            );
          })}
        </div>

        {/* Review Box with Animated Waiting Loader */}
        <div className="signature-review-box">
          <div className="box-top-ribbon">
            <div className="label-badge">
              <span className="dot-ping"></span>
              YOUR REVIEW
            </div>

            <button
              type="button"
              disabled={loading || isTyping}
              onClick={() => generateAIReview(selectedLabels, language)}
              className="top-rewrite-btn"
            >
              <span>Rewrite</span>
            </button>
          </div>

          <div className="review-display-zone">
            {loading ? (
              <div className="ai-loader-stage" role="status" aria-live="polite">
                <div className="ai-loader-lines" aria-hidden="true">
                  <span className="ai-skel-line line-1"></span>
                  <span className="ai-skel-line line-2"></span>
                  <span className="ai-skel-line line-3"></span>
                  <span className="ai-writing-nib">
                    <svg
                      viewBox="0 0 24 24"
                      width="17"
                      height="17"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 19l7-7 3 3-7 7-3-3z" />
                      <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
                      <path d="M2 2l7.586 7.586" />
                      <circle
                        cx="11"
                        cy="11"
                        r="1.5"
                        fill="currentColor"
                        stroke="none"
                      />
                    </svg>
                  </span>
                </div>
                <div className="ai-loader-status">
                  <span className="ai-spark-pulse" aria-hidden="true">
                    <svg
                      viewBox="0 0 24 24"
                      width="13"
                      height="13"
                      fill="currentColor"
                    >
                      <path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z" />
                    </svg>
                  </span>
                  <span className="ai-status-text">Writing your review</span>
                  <span className="ai-typing-dots" aria-hidden="true">
                    <span></span>
                    <span></span>
                    <span></span>
                  </span>
                </div>
              </div>
            ) : error ? (
              <p className="review-error">{error}</p>
            ) : reviewDraft ? (
              <p className="review-body-text">
                {displayText}
                {isTyping && <span className="typewriter-cursor"></span>}
              </p>
            ) : (
              <p className="review-placeholder">
                Your review draft will appear here.
              </p>
            )}
          </div>

          <div className="card-ornament-center">
            <span>◆</span>
          </div>

          <button
            type="button"
            disabled={loading || isTyping || !reviewDraft}
            onClick={handleCopyAndRedirect}
            className={`full-luxury-copy-btn ${copied ? "copied" : ""}`}
          >
            <span>
              {copied
                ? CLIENT_CONFIG.googleReviewUrl
                  ? "Copied! Opening Google..."
                  : "Copied!"
                : "Copy & Paste on Google"}
            </span>
          </button>

          <p className="card-disclaimer-note">
            {notice || "Please review the wording before posting."}
          </p>
        </div>

        {/* =========================================
            QUICK ACTIONS (4 DEFAULT TOP + 4 SOCIAL/WEB BOTTOM)
            ========================================= */}
        <div className="quick-actions-card">
          <div className="soft-action-grid">
            <div className="action-row-upper">
              {CLIENT_CONFIG.phone?.trim() && (
                <a
                  href={`tel:${CLIENT_CONFIG.phone.trim()}`}
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M21.2 16.6v2.7a1.9 1.9 0 0 1-2.1 1.9 18.6 18.6 0 0 1-8.1-2.9 18.3 18.3 0 0 1-5.6-5.6 18.6 18.6 0 0 1-2.9-8.1A1.9 1.9 0 0 1 4.4 2.5h2.7a1.9 1.9 0 0 1 1.9 1.6c.1.9.3 1.8.7 2.6a1.9 1.9 0 0 1-.4 2l-1.1 1.1a15 15 0 0 0 5.6 5.6l1.1-1.1a1.9 1.9 0 0 1 2-.4c.8.3 1.7.6 2.6.7a1.9 1.9 0 0 1 1.7 2z" />
                    </svg>
                  </div>
                  <span className="icon-tag">Call</span>
                </a>
              )}

              {CLIENT_CONFIG.cleanPhone?.trim() && (
                <a
                  href={`https://wa.me/${CLIENT_CONFIG.cleanPhone.trim()}`}
                  target="_blank"
                  rel="noreferrer"
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21z" />
                      <g transform="translate(12 11.7) scale(0.46) translate(-12 -12)">
                        <path
                          fill="currentColor"
                          style={{ stroke: "none" }}
                          d="M21.2 16.6v2.7a1.9 1.9 0 0 1-2.1 1.9 18.6 18.6 0 0 1-8.1-2.9 18.3 18.3 0 0 1-5.6-5.6 18.6 18.6 0 0 1-2.9-8.1A1.9 1.9 0 0 1 4.4 2.5h2.7a1.9 1.9 0 0 1 1.9 1.6c.1.9.3 1.8.7 2.6a1.9 1.9 0 0 1-.4 2l-1.1 1.1a15 15 0 0 0 5.6 5.6l1.1-1.1a1.9 1.9 0 0 1 2-.4c.8.3 1.7.6 2.6.7a1.9 1.9 0 0 1 1.7 2z"
                        />
                      </g>
                    </svg>
                  </div>
                  <span className="icon-tag">WhatsApp</span>
                </a>
              )}

              {CLIENT_CONFIG.phone?.trim() && (
                <button
                  type="button"
                  onClick={handleSaveContact}
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="9.5" cy="7.5" r="3.8" />
                      <path d="M2.8 20.2v-1.4a4.8 4.8 0 0 1 4.8-4.8h3.8a4.8 4.8 0 0 1 4.8 4.8v1.4" />
                      <path d="M19.5 7.5v5.4M16.8 10.2h5.4" />
                    </svg>
                  </div>
                  <span className="icon-tag">Save Contact</span>
                </button>
              )}

              {CLIENT_CONFIG.mapsDirectionUrl?.trim() && (
                <a
                  href={CLIENT_CONFIG.mapsDirectionUrl.trim()}
                  target="_blank"
                  rel="noreferrer"
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 21s-6.8-5.6-6.8-11.2a6.8 6.8 0 1 1 13.6 0C18.8 15.4 12 21 12 21z" />
                      <circle cx="12" cy="9.8" r="2.6" />
                    </svg>
                  </div>
                  <span className="icon-tag">Directions</span>
                </a>
              )}
            </div>

            <div className="action-row-lower">
              {CLIENT_CONFIG.instagramUrl?.trim() && (
                <a
                  href={CLIENT_CONFIG.instagramUrl.trim()}
                  target="_blank"
                  rel="noreferrer"
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="2.5" y="2.5" width="19" height="19" rx="5.2" />
                      <circle cx="12" cy="12" r="4.2" />
                      <circle
                        cx="17.4"
                        cy="6.6"
                        r="1"
                        fill="currentColor"
                        stroke="none"
                      />
                    </svg>
                  </div>
                  <span className="icon-tag">Instagram</span>
                </a>
              )}

              {CLIENT_CONFIG.facebookUrl?.trim() && (
                <a
                  href={CLIENT_CONFIG.facebookUrl.trim()}
                  target="_blank"
                  rel="noreferrer"
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M17.5 3h-2.8a4.7 4.7 0 0 0-4.7 4.7v2.8H7v3.6h3V21h3.7v-6.9h3l.8-3.6h-3.8V7.8c0-.7.5-1.2 1.2-1.2h2.6V3z" />
                    </svg>
                  </div>
                  <span className="icon-tag">Facebook</span>
                </a>
              )}

              {CLIENT_CONFIG.websiteUrl?.trim() && (
                <a
                  href={CLIENT_CONFIG.websiteUrl.trim()}
                  target="_blank"
                  rel="noreferrer"
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.85"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="12" cy="12" r="9.5" />
                      <path d="M2.5 12h19" />
                      <path d="M12 2.5a14.5 14.5 0 0 1 3.8 9.5A14.5 14.5 0 0 1 12 21.5 14.5 14.5 0 0 1 8.2 12 14.5 14.5 0 0 1 12 2.5z" />
                    </svg>
                  </div>
                  <span className="icon-tag">Website</span>
                </a>
              )}

              {CLIENT_CONFIG.googlePageUrl?.trim() && (
                <a
                  href={CLIENT_CONFIG.googlePageUrl.trim()}
                  target="_blank"
                  rel="noreferrer"
                  className="soft-circle-action"
                >
                  <div className="icon-disc">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M20.945 11a9 9 0 1 1-3.284-5.997l-2.655 2.392A5.5 5.5 0 1 0 17.125 14H13v-3h7.945z" />
                    </svg>
                  </div>
                  <span className="icon-tag">Google Page</span>
                </a>
              )}
            </div>
          </div>
        </div>

        {/* =========================================
            PHOTO GALLERY
            ========================================= */}
        <section
          className="cafe-gallery-section"
          aria-label="Neeldavid's Signature Salon transformations and interiors gallery"
        >
          <div className="gallery-heading">
            <span className="gallery-eyebrow">
              NEELDAVID&apos;S SIGNATURE • PLANET MALL
            </span>

            <h2 className="gallery-title">Explore Transformations &amp; Vibe</h2>

            <p className="gallery-subtitle">
              Haircuts, balayage, keratin, Botox, facials, makeup, nails &amp; mani-pedi
            </p>
          </div>

          <div
            className="gallery-slider"
            onTouchStart={handleGalleryTouchStart}
            onTouchEnd={handleGalleryTouchEnd}
            onTouchCancel={() => {
              galleryTouchStartXRef.current = 0;
            }}
          >
            <div
              className="gallery-track"
              style={{
                transform: `translate3d(-${galleryIndex * 100}%, 0, 0)`,
              }}
            >
              {isDemoGallery
                ? Array.from({ length: PLACEHOLDER_COUNT }).map((_, index) => (
                    <div
                      className="gallery-slide"
                      key={`gallery-placeholder-${index + 1}`}
                    >
                      <div className="gallery-image-frame gallery-placeholder-frame">
                        <div className="gallery-placeholder-inner">
                          <div className="gallery-placeholder-icon">
                            <svg
                              viewBox="0 0 24 24"
                              width="26"
                              height="26"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.7"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                              <circle cx="12" cy="13" r="4" />
                            </svg>
                          </div>
                          <p className="gallery-placeholder-title">
                            Insert your photo here
                          </p>
                          <p className="gallery-placeholder-hint">
                            Photo {index + 1} • add photo{index + 1}.
                            {GALLERY_EXT} in public folder
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                : galleryPhotos.map((src, index) => (
                    <div
                      className="gallery-slide"
                      key={`gallery-photo-${index + 1}`}
                    >
                      <div className="gallery-image-frame">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={src}
                          alt={`${CLIENT_CONFIG.businessName} gallery photo ${index + 1}`}
                          className="gallery-real-img"
                          loading={index === 0 ? "eager" : "lazy"}
                          decoding="async"
                          draggable={false}
                        />
                      </div>
                    </div>
                  ))}
            </div>

            <button
              type="button"
              className="gallery-arrow gallery-arrow-left"
              onClick={handleGalleryPrevious}
              aria-label="Previous gallery photo"
            >
              <svg
                viewBox="0 0 24 24"
                width="19"
                height="19"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>

            <button
              type="button"
              className="gallery-arrow gallery-arrow-right"
              onClick={handleGalleryNext}
              aria-label="Next gallery photo"
            >
              <svg
                viewBox="0 0 24 24"
                width="19"
                height="19"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>

          <div className="gallery-bottom-controls">
            <div className="gallery-dots" aria-label="Gallery slides">
              {Array.from({ length: slideCount }).map((_, index) => (
                <button
                  key={`gallery-dot-${index + 1}`}
                  type="button"
                  className={`gallery-dot ${
                    galleryIndex === index ? "active" : ""
                  }`}
                  onClick={() => setGalleryIndex(index)}
                  aria-label={`Show photo ${index + 1}`}
                  aria-current={galleryIndex === index ? "true" : undefined}
                />
              ))}
            </div>

            <span className="gallery-counter">
              {String(galleryIndex + 1).padStart(2, "0")}
              <span className="gallery-counter-divider"> / </span>
              {String(slideCount).padStart(2, "0")}
            </span>
          </div>
        </section>

        {/* Map Card */}
        <div className="embedded-map-card">
          <a
            href={CLIENT_CONFIG.googlePageUrl || CLIENT_CONFIG.mapsDirectionUrl}
            target="_blank"
            rel="noreferrer"
            className="map-card-header-link"
          >
            <div className="address-highlight-box">
              <p className="agency-clean-address">
                <strong>Address:</strong> {CLIENT_CONFIG.fullAddress}
              </p>
            </div>

            <div className="map-card-header">
              <span>Visit Us • Planet Mall, Sevoke Rd (11 AM – 8:30 PM)</span>
            </div>
          </a>

          <div className="map-iframe-container">
            <iframe
              title={`${CLIENT_CONFIG.businessName} Location`}
              src={MAP_EMBED_URL}
              width="100%"
              height="170"
              style={{ border: 0, display: "block" }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>

          <a
            href={CLIENT_CONFIG.mapsDirectionUrl}
            target="_blank"
            rel="noreferrer"
            className="map-directions-link"
          >
            Get Directions on Google Maps &rarr;
          </a>
        </div>

        {/* Mini Footer */}
        <footer className="mini-footer">
          <span className="mini-footer-pill">
            Powered by <strong>{CLIENT_CONFIG.agencyName}</strong>
            <span className="mini-footer-dot">•</span>
            Get QR:
            <a href={AGENCY_WA_LINK} target="_blank" rel="noreferrer">
              {CLIENT_CONFIG.agencyPhoneDisplay}
            </a>
          </span>
        </footer>
      </div>

      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,500;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap");

        /* =========================================
           NEELDAVID'S SIGNATURE SALON — PLANET MALL, SILIGURI
           WARM IVORY CREAM (#f7f4ee) + DEEP ESPRESSO BROWN (#4a2e1d) + ANTIQUE GOLD (#9e7b36)
           ========================================= */

        :root {
          --brand: #4a2e1d;
          --brand-mid: #5e3b26;
          --brand-dark: #2c1a0e;
          --brand-light: #f6f1e7;
          --gold: #9e7b36;
          --gold-soft: #d9be82;
          --ink: #2c1a0e;
          --muted: #756556;
          --border: rgba(158, 123, 54, 0.24);
          --line: #e6ddd0;
          --surface: #ffffff;
          --shadow: 0 12px 32px rgba(44, 26, 14, 0.08);
        }

        html,
        body {
          margin: 0 !important;
          padding: 0 !important;
          background: #f7f4ee !important;
          min-height: 100% !important;
          overflow-x: hidden !important;
          -webkit-font-smoothing: antialiased;
        }

        /* =========================================
           PREMIUM GPU-SAFE ANIMATED BACKGROUND
           ========================================= */

        .bg-ambient-layer {
          position: fixed;
          inset: 0;
          width: 100%;
          height: 100vh;
          height: 100lvh;
          overflow: hidden;
          pointer-events: none;
          z-index: 0;
        }

        .bg-silk-sheen {
          position: absolute;
          top: -35%;
          left: -45%;
          width: 190%;
          height: 170%;
          background: linear-gradient(
            115deg,
            transparent 35%,
            rgba(255, 253, 248, 0.8) 48%,
            rgba(217, 190, 130, 0.2) 52%,
            transparent 66%
          );
          animation: silkDrift 14s ease-in-out infinite alternate;
        }

        @keyframes silkDrift {
          0% {
            transform: translate3d(-10%, -3%, 0) rotate(-3deg);
          }
          100% {
            transform: translate3d(10%, 3%, 0) rotate(3deg);
          }
        }

        .bg-orb {
          position: absolute;
          border-radius: 50%;
          animation: orbFloat 10s ease-in-out infinite alternate;
        }

        .bg-orb-gold {
          width: 360px;
          height: 360px;
          top: -135px;
          left: -110px;
          background: radial-gradient(
            circle,
            rgba(217, 190, 130, 0.36) 0%,
            rgba(217, 190, 130, 0.12) 48%,
            transparent 72%
          );
        }

        .bg-orb-espresso {
          width: 350px;
          height: 350px;
          top: 32%;
          right: -150px;
          background: radial-gradient(
            circle,
            rgba(74, 46, 29, 0.1) 0%,
            rgba(74, 46, 29, 0.035) 50%,
            transparent 72%
          );
          animation-duration: 12s;
          animation-delay: -4s;
        }

        .bg-orb-linen {
          width: 380px;
          height: 380px;
          bottom: -110px;
          left: -130px;
          background: radial-gradient(
            circle,
            rgba(222, 205, 174, 0.38) 0%,
            rgba(222, 205, 174, 0.12) 50%,
            transparent 72%
          );
          animation-duration: 13s;
          animation-delay: -7s;
        }

        @keyframes orbFloat {
          0% {
            transform: translate3d(0, 0, 0) scale(1);
          }
          100% {
            transform: translate3d(20px, 24px, 0) scale(1.08);
          }
        }

        .bg-rosette {
          position: absolute;
          opacity: 0.2;
        }

        .bg-rosette-top {
          width: 190px;
          height: 190px;
          top: 44px;
          left: -74px;
          animation: rosetteSpin 36s linear infinite;
        }

        .bg-rosette-bottom {
          width: 220px;
          height: 220px;
          bottom: 58px;
          right: -84px;
          animation: rosetteSpinReverse 42s linear infinite;
        }

        @keyframes rosetteSpin {
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes rosetteSpinReverse {
          to {
            transform: rotate(-360deg);
          }
        }

        .bg-salon-float {
          position: absolute;
          opacity: 0.13;
        }

        .float-shears {
          width: 58px;
          height: 58px;
          top: 12%;
          right: 5%;
          animation: shearsLevitate 9.5s ease-in-out infinite alternate;
        }

        @keyframes shearsLevitate {
          0% {
            transform: translate3d(0, 0, 0) rotate(-8deg);
          }
          100% {
            transform: translate3d(-6px, -16px, 0) rotate(8deg);
          }
        }

        .bg-mote {
          position: absolute;
          border-radius: 50%;
          background: radial-gradient(
            circle,
            #d9be82 0%,
            rgba(158, 123, 54, 0) 70%
          );
          animation: moteFloat 8s ease-in-out infinite alternate;
        }

        .mote-1 {
          width: 8px;
          height: 8px;
          top: 16%;
          right: 14%;
        }

        .mote-2 {
          width: 6px;
          height: 6px;
          top: 42%;
          left: 10%;
          animation-duration: 9.5s;
          animation-delay: -2s;
        }

        .mote-3 {
          width: 7px;
          height: 7px;
          bottom: 28%;
          right: 11%;
          animation-duration: 10.5s;
          animation-delay: -4s;
        }

        .mote-4 {
          width: 6px;
          height: 6px;
          bottom: 14%;
          left: 18%;
          animation-duration: 8.5s;
          animation-delay: -6s;
        }

        @keyframes moteFloat {
          0% {
            transform: translate3d(0, 0, 0) scale(0.8);
            opacity: 0.3;
          }
          100% {
            transform: translate3d(8px, -18px, 0) scale(1.25);
            opacity: 0.85;
          }
        }

        @keyframes cardAppear {
          from {
            opacity: 0;
            transform: translateY(14px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* =========================================
           2.1-SECOND DEEP ESPRESSO & ANTIQUE GOLD INTRO
           ========================================= */

        .nd-intro-overlay {
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          background: radial-gradient(
            circle at 50% 42%,
            #3a2315 0%,
            #24140b 58%,
            #140a05 100%
          );
          opacity: 1;
          transition: opacity 0.4s ease, transform 0.4s ease;
        }

        .nd-intro-overlay::before {
          content: "";
          position: absolute;
          inset: 0;
          background-image: radial-gradient(
            rgba(223, 185, 108, 0.13) 1px,
            transparent 1px
          );
          background-size: 28px 28px;
          pointer-events: none;
        }

        .nd-intro-overlay.fading {
          opacity: 0;
          transform: scale(1.04);
          pointer-events: none;
        }

        .nd-intro-glow {
          position: absolute;
          width: 350px;
          height: 350px;
          border-radius: 50%;
          background: radial-gradient(
            circle,
            rgba(223, 185, 108, 0.32) 0%,
            rgba(94, 59, 38, 0.24) 52%,
            transparent 74%
          );
          transform: scale(0.88);
          transition: transform 0.72s ease;
        }

        .nd-intro-overlay.styled .nd-intro-glow {
          transform: scale(1.38);
        }

        .nd-intro-card {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 20px 16px;
        }

        .nd-3d-stage {
          position: relative;
          width: 244px;
          height: 180px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 14px;
        }

        .nd-halo {
          position: absolute;
          left: 50%;
          top: 52%;
          border-radius: 50%;
          transform: translate(-50%, -50%) scale(0.4);
          opacity: 0;
          pointer-events: none;
        }

        .ring-1 {
          width: 88px;
          height: 88px;
          border: 2px solid rgba(223, 185, 108, 0.84);
        }

        .ring-2 {
          width: 68px;
          height: 68px;
          border: 1.5px solid rgba(255, 243, 220, 0.72);
        }

        .nd-intro-overlay.styled .ring-1 {
          animation: ndHaloPulse 1.05s ease-out forwards;
        }

        .nd-intro-overlay.styled .ring-2 {
          animation: ndHaloPulse 0.9s ease-out 0.14s forwards;
        }

        @keyframes ndHaloPulse {
          0% {
            opacity: 0.9;
            transform: translate(-50%, -50%) scale(0.5);
          }
          100% {
            opacity: 0;
            transform: translate(-50%, -50%) scale(2.85);
          }
        }

        .nd-svg-model {
          position: relative;
          z-index: 2;
          transform: translateY(18px) scale(0.88);
          opacity: 0;
          filter: drop-shadow(0 16px 26px rgba(0, 0, 0, 0.56));
          transition:
            transform 0.6s cubic-bezier(0.22, 1.24, 0.36, 1),
            opacity 0.45s ease;
        }

        .nd-intro-overlay.styled .nd-svg-model {
          transform: translateY(0) scale(1);
          opacity: 1;
        }

        .hair-wave-draw {
          stroke-dasharray: 260;
          stroke-dashoffset: 260;
        }

        .nd-intro-overlay.styled .hair-wave-draw {
          animation: hairWaveDraw 1.05s ease-out forwards;
        }

        @keyframes hairWaveDraw {
          to {
            stroke-dashoffset: 0;
          }
        }

        .nd-sparkle {
          transform-box: fill-box;
          transform-origin: center;
          opacity: 0;
        }

        .nd-intro-overlay.styled .nd-sparkle {
          animation: ndTwinkle 1.15s ease-in-out infinite alternate;
        }

        .nd-intro-overlay.styled .sp-2 {
          animation-delay: 0.25s;
        }

        @keyframes ndTwinkle {
          0% {
            opacity: 0.25;
            transform: scale(0.72) rotate(0deg);
          }
          100% {
            opacity: 1;
            transform: scale(1.18) rotate(22deg);
          }
        }

        .nd-intro-meta {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
        }

        .nd-intro-brand {
          font-family: "Playfair Display", Georgia, serif;
          font-size: 23px;
          font-weight: 800;
          color: #fffdf8;
          margin: 0;
          letter-spacing: 0.2px;
          text-shadow: 0 4px 16px rgba(0, 0, 0, 0.52);
        }

        .nd-intro-pill {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 6px 14px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(223, 185, 108, 0.46);
          font-size: 9.5px;
          font-weight: 700;
          letter-spacing: 1.4px;
          color: #f8e7be;
        }

        .nd-pill-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #dfb96c;
          box-shadow: 0 0 10px #dfb96c;
        }

        /* =========================================
           MAIN LAYOUT + WARM IVORY-LINEN BACKGROUND
           ========================================= */

        .soft-luxury-viewport {
          position: relative;
          min-height: 100vh;
          min-height: 100dvh;
          background:
            radial-gradient(ellipse at 12% 6%, #f4eee2 0%, transparent 48%),
            radial-gradient(ellipse at 90% 30%, #f1e9db 0%, transparent 46%),
            radial-gradient(rgba(74, 46, 29, 0.04) 1px, transparent 1px),
            linear-gradient(170deg, #faf8f4 0%, #f7f4ee 52%, #f2ece1 100%);
          background-size: 100% 100%, 100% 100%, 26px 26px, 100% 100%;
          padding: 10px 16px 24px;
          box-sizing: border-box;
          font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont,
            "Segoe UI", Roboto, sans-serif;
          color: var(--ink);
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .main-content-flow {
          position: relative;
          z-index: 2;
          width: 100%;
          max-width: 410px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }

        .brand-medallion-badge {
          margin-top: 2px;
          margin-bottom: 2px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .logo-circle-container {
          position: relative;
          width: 94px;
          height: 94px;
          border-radius: 50%;
          background: linear-gradient(145deg, #5e3b26, #4a2e1d 55%, #2c1a0e);
          overflow: hidden;
          display: grid;
          place-items: center;
          margin: 8px 0 16px;
          animation: floatLogo 3.5s ease-in-out infinite;
          border: 1.5px solid #dfb96c;
          box-shadow:
            0 0 0 5px #ffffff,
            0 0 0 6.5px #c49e52,
            0 12px 26px rgba(44, 26, 14, 0.2),
            inset 0 2px 4px rgba(255, 250, 236, 0.32);
          transition: transform 0.2s ease;
        }

        .logo-circle-container:active {
          transform: scale(0.96);
        }

        .logo-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          border-radius: 50%;
          display: block;
          user-select: none;
          -webkit-user-drag: none;
        }

        .logo-monogram {
          font-family: "Playfair Display", Georgia, serif;
          font-size: 32px;
          font-weight: 800;
          letter-spacing: 1px;
          color: #fff5db;
        }

        @keyframes floatLogo {
          0%,
          100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-6px);
          }
        }

        .brand-main-title {
          font-family: "Playfair Display", Georgia, serif;
          font-size: 23px;
          line-height: 1.18;
          font-weight: 800;
          color: var(--brand-dark);
          margin: 0 0 3px;
          letter-spacing: 0.1px;
        }

        .brand-serif-subtitle {
          font-family: "Playfair Display", Georgia, serif;
          font-style: italic;
          font-size: 12px;
          font-weight: 600;
          color: var(--gold);
          margin: 0 0 3px;
        }

        .royal-shahi-divider {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 76%;
          margin: 2px auto 3px;
          gap: 10px;
        }

        .divider-line {
          flex: 1;
          height: 1px;
          background: linear-gradient(90deg, transparent, #cfb06e, transparent);
        }

        .divider-crest {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: var(--brand);
          animation: crestPulse 3s ease-in-out infinite;
        }

        @keyframes crestPulse {
          0%,
          100% {
            transform: scale(1);
            opacity: 0.85;
          }
          50% {
            transform: scale(1.1);
            opacity: 1;
          }
        }

        .stars-cluster {
          display: flex;
          gap: 4px;
          color: #b08b43;
          font-size: 13.5px;
          line-height: 1;
          margin: 0 0 8px;
          filter: drop-shadow(0 2px 3px rgba(158, 123, 54, 0.25));
        }

        /* =========================================
           COMPACT WELL-SPACED KEYWORD PILLS (Crisp White + Deep Espresso Active)
           ========================================= */

        .floating-pills-cloud {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          align-items: center;
          row-gap: 5px;
          column-gap: 7.5px;
          margin: 0 auto 8px;
          padding: 0 4px;
          box-sizing: border-box;
          width: 100%;
        }

        .embossed-pill {
          appearance: none;
          -webkit-appearance: none;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 3.5px;
          border-radius: 999px;
          padding: 3.5px 9px;
          font-family: inherit;
          font-size: 9.2px;
          font-weight: 600;
          line-height: 1.2;
          letter-spacing: 0.1px;
          white-space: nowrap;

          background: linear-gradient(
            180deg,
            #ffffff 0%,
            #fdfbf7 52%,
            #f5efe4 100%
          );
          color: #3b2314;
          border: 1px solid #e3d8c6;

          cursor: pointer;

          box-shadow:
            0 2px 0 #ddd0bc,
            0 4px 8px rgba(44, 26, 14, 0.07),
            inset 0 1px 0 rgba(255, 255, 255, 1);

          transition:
            transform 0.14s ease,
            box-shadow 0.14s ease,
            background 0.16s ease,
            color 0.16s ease,
            border-color 0.16s ease;
        }

        .embossed-pill:hover {
          transform: translateY(-1px);
          color: #2c1a0e;
          border-color: #b08b43;
          box-shadow:
            0 3px 0 #d1ba8e,
            0 6px 12px rgba(44, 26, 14, 0.11),
            inset 0 1px 0 rgba(255, 255, 255, 1);
        }

        .embossed-pill:active {
          transform: translateY(1.5px);
          box-shadow:
            0 0.5px 0 #d5c7b2,
            0 1px 3px rgba(44, 26, 14, 0.09);
        }

        .embossed-pill.active {
          background: linear-gradient(
            180deg,
            #5c3a25 0%,
            #462b1a 50%,
            #2f1c10 100%
          );
          color: #ffffff;
          font-weight: 600;
          border: 1px solid #26150b;
          box-shadow:
            0 2px 0 #1f1108,
            0 5px 12px rgba(74, 46, 29, 0.3),
            inset 0 1px 0 rgba(255, 248, 236, 0.22);
        }

        .pill-check {
          color: #e8cb8b;
          font-weight: 700;
          font-size: 9.5px;
          line-height: 1;
        }

        .embossed-pill.active:active {
          transform: translateY(1.5px);
          box-shadow:
            0 0.5px 0 #1f1108,
            0 2px 4px rgba(74, 46, 29, 0.25);
        }

        /* =========================================
           LANGUAGE SELECTOR (Warm White Capsule + Deep Espresso Active)
           ========================================= */

        .capsule-lang-dock {
          display: inline-flex;
          align-items: center;
          background: linear-gradient(180deg, #ffffff 0%, #f3ede2 100%);
          border-radius: 999px;
          padding: 3.5px;
          gap: 3px;
          margin: 0 auto 9px;
          border: 1px solid #e3d8c6;
          box-shadow:
            0 4px 10px rgba(44, 26, 14, 0.07),
            inset 0 1px 1px rgba(255, 255, 255, 0.98);
        }

        .capsule-lang-btn {
          appearance: none;
          -webkit-appearance: none;
          padding: 5.5px 16px;
          border-radius: 999px;
          border: 1px solid transparent;
          background: transparent;
          font-family: inherit;
          font-size: 9.5px;
          font-weight: 700;
          letter-spacing: 0.7px;
          color: var(--muted);
          cursor: pointer;

          transition:
            transform 0.14s ease,
            background 0.18s ease,
            box-shadow 0.18s ease,
            color 0.18s ease;
        }

        .capsule-lang-btn.active {
          background: linear-gradient(
            180deg,
            #5c3a25 0%,
            #462b1a 50%,
            #2f1c10 100%
          );
          color: #ffffff;
          border-color: #26150b;
          box-shadow:
            0 2px 0 #1f1108,
            0 4px 9px rgba(74, 46, 29, 0.3),
            inset 0 1px 0 rgba(255, 255, 255, 0.22);
        }

        .capsule-lang-btn:active {
          transform: translateY(1px);
        }

        /* =========================================
           SECTION BOXES (Crisp Porcelain Cards + 50/50 Espresso|Gold Top Bar)
           ========================================= */

        .signature-review-box,
        .quick-actions-card,
        .cafe-gallery-section,
        .embedded-map-card {
          position: relative;
          background: var(--surface);
          border: 1px solid var(--border);
          box-shadow: var(--shadow), inset 0 1px 0 #ffffff;
          animation: cardAppear 0.6s ease both;
        }

        .signature-review-box::before,
        .quick-actions-card::before,
        .cafe-gallery-section::before,
        .embedded-map-card::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 3.5px;
          background: linear-gradient(
            90deg,
            #4a2e1d 0%,
            #4a2e1d 50%,
            #b08b43 50%,
            #b08b43 100%
          );
        }

        /* =========================================
           REVIEW CARD + WAITING LOADER
           ========================================= */

        .signature-review-box {
          width: 100%;
          border-radius: 23px;
          padding: 16px;
          box-sizing: border-box;
          margin-bottom: 16px;
          text-align: left;
          color: var(--ink);
          overflow: hidden;
        }

        .box-top-ribbon {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 9px;
        }

        .label-badge {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1px;
          color: var(--gold);
          text-transform: uppercase;
        }

        .dot-ping {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--gold);
          box-shadow: 0 0 0 3px #f6efe0;
        }

        .top-rewrite-btn {
          appearance: none;
          -webkit-appearance: none;
          display: inline-flex;
          align-items: center;

          padding: 6px 13px;
          border-radius: 999px;

          background: linear-gradient(
            180deg,
            #ffffff 0%,
            #faf6ee 58%,
            #f1e8d8 100%
          );
          border: 1px solid #c9ae74;
          color: var(--brand);

          font-family: inherit;
          font-size: 10.5px;
          font-weight: 600;

          cursor: pointer;

          box-shadow:
            0 2px 0 #d5c29b,
            0 4px 8px rgba(44, 26, 14, 0.08),
            inset 0 1px 0 rgba(255, 255, 255, 0.98);

          transition:
            transform 0.14s ease,
            box-shadow 0.14s ease;
        }

        .top-rewrite-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow:
            0 3px 0 #c9b282,
            0 6px 11px rgba(44, 26, 14, 0.12),
            inset 0 1px 0 rgba(255, 255, 255, 0.98);
        }

        .top-rewrite-btn:active:not(:disabled) {
          transform: translateY(1.5px);
        }

        .top-rewrite-btn:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        .review-display-zone {
          min-height: 120px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 12px 14px;
          background: #fcfaf6;
          border: 1px solid #eae2d5;
          border-radius: 14px;
        }

        .ai-loader-stage {
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 13px;
          padding: 6px 2px;
        }

        .ai-loader-lines {
          position: relative;
          width: 100%;
          max-width: 290px;
          display: flex;
          flex-direction: column;
          gap: 9px;
        }

        .ai-skel-line {
          display: block;
          height: 8px;
          border-radius: 999px;
          background: linear-gradient(
            90deg,
            rgba(74, 46, 29, 0.08) 0%,
            rgba(176, 139, 67, 0.34) 48%,
            rgba(74, 46, 29, 0.08) 100%
          );
          background-size: 220% 100%;
          animation: aiLineSweep 1.5s ease-in-out infinite;
        }

        .ai-skel-line.line-1 {
          width: 96%;
          animation-delay: 0s;
        }
        .ai-skel-line.line-2 {
          width: 84%;
          animation-delay: 0.18s;
        }
        .ai-skel-line.line-3 {
          width: 62%;
          animation-delay: 0.36s;
        }

        .ai-writing-nib {
          position: absolute;
          top: -6px;
          left: 0;
          color: var(--brand);
          filter: drop-shadow(0 3px 6px rgba(74, 46, 29, 0.24));
          animation: aiNibWrite 2.2s ease-in-out infinite;
          pointer-events: none;
        }

        .ai-loader-status {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 5px 12px;
          border-radius: 999px;
          background: var(--brand-light);
          border: 1px solid var(--line);
        }

        .ai-spark-pulse {
          display: inline-flex;
          color: var(--gold);
          animation: aiSparkSpin 1.8s ease-in-out infinite;
        }

        .ai-status-text {
          font-family: "Plus Jakarta Sans", sans-serif;
          font-size: 11px;
          font-weight: 600;
          color: var(--brand);
          letter-spacing: 0.2px;
        }

        .ai-typing-dots {
          display: inline-flex;
          align-items: center;
          gap: 3px;
          margin-left: 1px;
        }

        .ai-typing-dots span {
          width: 4px;
          height: 4px;
          border-radius: 50%;
          background: var(--gold);
          animation: aiDotBounce 1.1s ease-in-out infinite;
        }

        .ai-typing-dots span:nth-child(2) {
          animation-delay: 0.18s;
        }
        .ai-typing-dots span:nth-child(3) {
          animation-delay: 0.36s;
        }

        @keyframes aiLineSweep {
          0% {
            background-position: 100% 0;
          }
          100% {
            background-position: -120% 0;
          }
        }

        @keyframes aiNibWrite {
          0% {
            transform: translate3d(18px, 0px, 0) rotate(-6deg);
            opacity: 0.85;
          }
          32% {
            transform: translate3d(210px, 2px, 0) rotate(6deg);
            opacity: 1;
          }
          38% {
            transform: translate3d(28px, 16px, 0) rotate(-6deg);
            opacity: 0.9;
          }
          68% {
            transform: translate3d(195px, 18px, 0) rotate(5deg);
            opacity: 1;
          }
          74% {
            transform: translate3d(34px, 32px, 0) rotate(-6deg);
            opacity: 0.9;
          }
          95% {
            transform: translate3d(150px, 33px, 0) rotate(4deg);
            opacity: 1;
          }
          100% {
            transform: translate3d(18px, 0px, 0) rotate(-6deg);
            opacity: 0.85;
          }
        }

        @keyframes aiSparkSpin {
          0%,
          100% {
            transform: scale(0.88) rotate(0deg);
            opacity: 0.7;
          }
          50% {
            transform: scale(1.16) rotate(45deg);
            opacity: 1;
          }
        }

        @keyframes aiDotBounce {
          0%,
          80%,
          100% {
            transform: translateY(0);
            opacity: 0.35;
          }
          40% {
            transform: translateY(-3.5px);
            opacity: 1;
          }
        }

        .review-body-text {
          font-family: Georgia, "Times New Roman", serif;
          font-size: 14.5px;
          font-weight: 400;
          line-height: 1.66;
          color: var(--ink);
          margin: 0;
          width: 100%;
          white-space: pre-wrap;
        }

        .review-placeholder {
          font-family: Georgia, "Times New Roman", serif;
          font-size: 13.5px;
          font-style: italic;
          color: #968778;
          margin: 0;
        }

        .review-error {
          font-size: 12px;
          color: #b42318;
          margin: 0;
        }

        .typewriter-cursor {
          display: inline-block;
          width: 2px;
          height: 13px;
          background: var(--gold);
          margin-left: 3px;
          vertical-align: middle;
          animation: blink 0.7s infinite;
        }

        @keyframes blink {
          0%,
          100% {
            opacity: 1;
          }
          50% {
            opacity: 0;
          }
        }

        .card-ornament-center {
          text-align: center;
          color: var(--gold-soft);
          font-size: 7px;
          margin: 6px 0 9px;
        }

        /* =========================================
           MAIN COPY BUTTON (Deep Espresso Brown Pill)
           ========================================= */

        .full-luxury-copy-btn {
          position: relative;
          overflow: hidden;

          width: 100%;
          min-height: 50px;
          border-radius: 999px;

          background: linear-gradient(
            180deg,
            #5c3a25 0%,
            #462b1a 52%,
            #2f1c10 100%
          );
          border: 1px solid #26150b;
          color: #ffffff;
          text-shadow: 0 1px 2px rgba(24, 12, 6, 0.42);

          font-family: inherit;
          font-size: 13px;
          font-weight: 700;
          letter-spacing: 0.25px;
          cursor: pointer;

          box-shadow:
            0 9px 18px rgba(74, 46, 29, 0.28),
            0 3px 6px rgba(44, 26, 14, 0.16),
            inset 0 1.5px 1.5px rgba(255, 250, 236, 0.3),
            inset 0 -2.5px 4px rgba(20, 10, 4, 0.36);

          transition:
            transform 0.16s ease,
            background 0.2s ease,
            box-shadow 0.16s ease,
            opacity 0.18s ease;
        }

        .full-luxury-copy-btn::before {
          content: "";
          position: absolute;
          top: 1px;
          left: 12px;
          right: 12px;
          height: 45%;
          border-radius: 999px;
          background: linear-gradient(
            180deg,
            rgba(255, 255, 255, 0.22),
            rgba(255, 255, 255, 0)
          );
          pointer-events: none;
        }

        .full-luxury-copy-btn::after {
          content: "";
          position: absolute;
          top: 0;
          bottom: 0;
          left: 0;
          width: 44%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 242, 212, 0.3),
            transparent
          );
          animation: btnShine 3.8s infinite;
        }

        @keyframes btnShine {
          0%,
          55% {
            transform: translate3d(-150%, 0, 0) skewX(-20deg);
          }
          100% {
            transform: translate3d(350%, 0, 0) skewX(-20deg);
          }
        }

        .full-luxury-copy-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow:
            0 12px 22px rgba(74, 46, 29, 0.34),
            0 4px 8px rgba(44, 26, 14, 0.18),
            inset 0 1.5px 1.5px rgba(255, 250, 236, 0.36);
        }

        .full-luxury-copy-btn:active:not(:disabled) {
          transform: translateY(2px) scale(0.99);
          box-shadow:
            0 2px 5px rgba(74, 46, 29, 0.24),
            inset 0 3px 6px rgba(20, 10, 4, 0.34);
        }

        .full-luxury-copy-btn.copied {
          background: linear-gradient(
            180deg,
            #c9a252 0%,
            #a88238 52%,
            #826122 100%
          );
          border-color: #6e511a;
        }

        .full-luxury-copy-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          box-shadow: none;
        }

        .full-luxury-copy-btn:disabled::after {
          display: none;
        }

        .card-disclaimer-note {
          font-size: 9.5px;
          color: var(--muted);
          line-height: 1.5;
          text-align: center;
          margin: 7px 0 0;
        }

        /* =========================================
           QUICK ACTIONS CARD (SCULPTED 3D IVORY & ESPRESSO BUTTONS)
           ========================================= */

        .quick-actions-card {
          width: 100%;
          border-radius: 23px;
          padding: 18px 10px;
          box-sizing: border-box;
          margin-bottom: 16px;
          overflow: hidden;
        }

        .soft-action-grid {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 15px;
          width: 100%;
        }

        .action-row-upper,
        .action-row-lower {
          display: flex;
          flex-wrap: nowrap;
          justify-content: center;
          align-items: flex-start;
          gap: 6px;
          width: 100%;
        }

        .action-row-lower:empty {
          display: none;
        }

        .soft-circle-action {
          flex: 1 1 0;
          max-width: 88px;
          min-width: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-start;
          gap: 7px;

          text-decoration: none !important;
          color: var(--brand);

          background: transparent;
          border: none;
          font-family: inherit;

          cursor: pointer;
          padding: 2px 2px 4px;

          -webkit-tap-highlight-color: transparent;

          transition: transform 0.18s ease, color 0.18s ease;
        }

        .soft-circle-action:hover {
          transform: translateY(-3px);
        }

        .soft-circle-action:active {
          transform: translateY(2px) scale(0.96);
        }

        .soft-circle-action:focus-visible {
          outline: 3px solid #d9be82;
          outline-offset: 3px;
          border-radius: 14px;
        }

        .icon-disc {
          position: relative;
          overflow: hidden;

          width: 52px;
          height: 52px;
          border-radius: 50%;

          background: linear-gradient(
            145deg,
            #ffffff 0%,
            #faf6ee 52%,
            #efe6d6 100%
          );
          color: #4a2e1d;

          display: grid;
          place-items: center;

          border: 1px solid #dfd3bf;

          box-shadow:
            0 8px 15px rgba(44, 26, 14, 0.1),
            0 2.5px 5px rgba(44, 26, 14, 0.06),
            inset 0 2px 3px rgba(255, 255, 255, 0.99),
            inset 0 -3px 4px rgba(158, 123, 54, 0.14);

          transition:
            transform 0.16s ease,
            box-shadow 0.16s ease,
            background 0.2s ease,
            border-color 0.2s ease,
            color 0.2s ease;
        }

        .icon-disc::before {
          content: "";
          position: absolute;
          top: 3px;
          left: 8px;
          right: 8px;
          height: 36%;
          border-radius: 50%;
          background: linear-gradient(
            180deg,
            rgba(255, 255, 255, 0.94),
            rgba(255, 255, 255, 0)
          );
          pointer-events: none;
        }

        .icon-disc svg {
          position: relative;
          z-index: 1;
          width: 22px;
          height: 22px;
          stroke: currentColor;
          stroke-width: 1.85;
          transition: transform 0.18s ease;
        }

        .soft-circle-action:hover .icon-disc {
          transform: translateY(-2px);
          background: linear-gradient(
            145deg,
            #5c3a25 0%,
            #462b1a 55%,
            #2f1c10 100%
          );
          border-color: #26150b;
          color: #fff6e0;
          box-shadow:
            0 11px 20px rgba(74, 46, 29, 0.26),
            0 4px 7px rgba(44, 26, 14, 0.14),
            inset 0 2px 3px rgba(255, 250, 236, 0.3);
        }

        .soft-circle-action:hover .icon-disc::before {
          background: linear-gradient(
            180deg,
            rgba(255, 255, 255, 0.22),
            rgba(255, 255, 255, 0)
          );
        }

        .soft-circle-action:hover .icon-disc svg {
          transform: scale(1.06);
        }

        .soft-circle-action:active .icon-disc {
          transform: translateY(2.5px) scale(0.96);
        }

        .icon-tag {
          font-size: 9.5px;
          font-weight: 600;
          color: var(--ink);
          line-height: 1.3;
          white-space: nowrap;
        }

        /* =========================================
           GALLERY
           ========================================= */

        .cafe-gallery-section {
          width: 100%;
          box-sizing: border-box;
          padding: 18px 14px 14px;
          margin: 0 0 16px;
          border-radius: 23px;
          overflow: hidden;
        }

        .gallery-heading {
          text-align: center;
          margin: 0 0 13px;
        }

        .gallery-eyebrow {
          display: inline-block;
          color: var(--gold);
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 2px;
          text-transform: uppercase;
          margin-bottom: 5px;
        }

        .gallery-title {
          font-family: "Playfair Display", Georgia, serif;
          color: var(--brand-dark);
          font-size: 21px;
          font-weight: 800;
          line-height: 1.2;
          margin: 0 0 5px;
        }

        .gallery-subtitle {
          color: var(--muted);
          font-family: "Playfair Display", Georgia, serif;
          font-style: italic;
          font-size: 11.5px;
          line-height: 1.45;
          margin: 0;
        }

        .gallery-slider {
          position: relative;
          width: 100%;
          overflow: hidden;
          border-radius: 16px;
          background: #f5f0e6;

          touch-action: pan-y;
          user-select: none;
          -webkit-user-select: none;
        }

        .gallery-track {
          display: flex;
          width: 100%;

          transition: transform 650ms cubic-bezier(0.22, 1, 0.36, 1);

          will-change: transform;
        }

        .gallery-slide {
          flex: 0 0 100%;
          width: 100%;
          min-width: 100%;
          box-sizing: border-box;
        }

        .gallery-image-frame {
          position: relative;
          width: 100%;
          aspect-ratio: 4 / 3;
          min-height: 210px;
          max-height: 290px;

          overflow: hidden;
          border-radius: 16px;

          background: linear-gradient(145deg, #faf6ee, #ffffff);

          border: 1px solid var(--border);
        }

        .gallery-real-img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: contain;
          padding: 7px;
          box-sizing: border-box;
          user-select: none;
          -webkit-user-drag: none;
        }

        .gallery-placeholder-frame {
          display: grid;
          place-items: center;
        }

        .gallery-placeholder-inner {
          width: calc(100% - 28px);
          height: calc(100% - 28px);
          box-sizing: border-box;

          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 7px;

          border: 2px dashed #d9be82;
          border-radius: 13px;
          padding: 12px;
          text-align: center;
        }

        .gallery-placeholder-icon {
          width: 52px;
          height: 52px;
          border-radius: 50%;
          display: grid;
          place-items: center;

          color: var(--brand);
          background: #ffffff;
          border: 1px solid #e6ddd0;

          box-shadow: 0 6px 11px rgba(44, 26, 14, 0.08);

          animation: placeholderPulse 2.4s ease-in-out infinite;
        }

        @keyframes placeholderPulse {
          0%,
          100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.08);
          }
        }

        .gallery-placeholder-title {
          font-family: "Playfair Display", Georgia, serif;
          font-size: 15px;
          font-weight: 700;
          color: var(--brand-dark);
          margin: 0;
        }

        .gallery-placeholder-hint {
          font-size: 10px;
          color: #827364;
          margin: 0;
          line-height: 1.45;
        }

        .gallery-arrow {
          position: absolute;
          z-index: 2;
          top: 50%;
          transform: translateY(-50%);

          width: 34px;
          height: 34px;
          border-radius: 50%;

          display: grid;
          place-items: center;

          background: linear-gradient(180deg, #ffffff 0%, #f5efe4 100%);
          color: var(--brand-dark);
          border: 1px solid rgba(255, 255, 255, 0.94);

          box-shadow:
            0 5px 12px rgba(44, 26, 14, 0.14),
            inset 0 1.5px 2px rgba(255, 255, 255, 0.98);

          cursor: pointer;

          transition:
            background 0.18s ease,
            transform 0.18s ease,
            box-shadow 0.18s ease;

          -webkit-tap-highlight-color: transparent;
        }

        .gallery-arrow-left {
          left: 9px;
        }

        .gallery-arrow-right {
          right: 9px;
        }

        .gallery-arrow:hover {
          background: var(--brand);
          color: #fff6e0;
        }

        .gallery-arrow:active {
          transform: translateY(-50%) scale(0.91);
        }

        .gallery-bottom-controls {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin-top: 13px;
          min-height: 12px;
        }

        .gallery-dots {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 5px;
        }

        .gallery-dot {
          appearance: none;
          -webkit-appearance: none;

          width: 7px;
          height: 7px;
          min-width: 7px;

          padding: 0;
          border: 0;
          border-radius: 20px;

          background: #dfd3bf;
          cursor: pointer;

          transition:
            width 350ms ease,
            background 250ms ease;
        }

        .gallery-dot.active {
          width: 22px;
          background: var(--brand);
        }

        .gallery-counter {
          color: var(--muted);
          font-size: 10px;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
        }

        .gallery-counter-divider {
          color: #b08b43;
          padding: 0 2px;
        }

        /* =========================================
           MAP CARD
           ========================================= */

        .embedded-map-card {
          width: 100%;
          border-radius: 23px;
          padding: 16px;
          box-sizing: border-box;
          margin-bottom: 14px;
          text-align: left;
          overflow: hidden;
        }

        .map-card-header-link {
          text-decoration: none;
        }

        .map-card-header {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;

          font-family: "Playfair Display", Georgia, serif;
          font-size: 12px;
          font-weight: 700;
          color: var(--brand-dark);

          margin-bottom: 10px;
        }

        .map-iframe-container {
          width: 100%;
          border-radius: 14px;
          overflow: hidden;
          border: 1px solid var(--border);
          margin-bottom: 10px;
        }

        .map-directions-link {
          position: relative;
          overflow: hidden;
          font-size: 11px;
          font-weight: 700;
          color: var(--brand);
          background: linear-gradient(180deg, #ffffff 0%, #f6f0e4 100%);
          border: 1px solid #c9ae74;
          border-radius: 999px;
          padding: 11px;
          text-decoration: none;
          display: block;
          text-align: center;
          box-shadow:
            0 5px 10px rgba(44, 26, 14, 0.08),
            inset 0 1.5px 1.5px rgba(255, 255, 255, 0.98);
          transition:
            transform 0.16s ease,
            box-shadow 0.16s ease;
        }

        .map-directions-link:hover {
          transform: translateY(-1.5px);
          box-shadow:
            0 7px 14px rgba(44, 26, 14, 0.12),
            inset 0 1.5px 1.5px rgba(255, 255, 255, 0.98);
        }

        .map-directions-link:active {
          transform: translateY(1.5px);
        }

        .address-highlight-box {
          background: #f6f1e7;
          border-radius: 13px;
          padding: 12px;
          margin-bottom: 10px;
          border: 1px solid #e6ddd0;
        }

        .agency-clean-address {
          font-size: 11px;
          color: var(--ink);
          margin: 0;
          line-height: 1.6;
          text-align: center;
        }

        /* =========================================
           MINI FOOTER
           ========================================= */

        .mini-footer {
          width: 100%;
          display: flex;
          justify-content: center;
          margin-top: 2px;
        }

        .mini-footer-pill {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 4px;

          padding: 6px 12px;

          border: 1px solid var(--border);
          border-radius: 999px;
          background: #ffffff;

          font-size: 9px;
          color: var(--muted);
          line-height: 1.4;
        }

        .mini-footer-pill strong {
          color: var(--brand-dark);
          font-weight: 800;
        }

        .mini-footer-dot {
          color: var(--gold);
        }

        .mini-footer-pill a {
          color: var(--brand);
          font-weight: 800;
          text-decoration: none;
        }

        /* =========================================
           RESPONSIVE + ACCESSIBILITY
           ========================================= */

        @media (max-width: 360px) {
          .soft-luxury-viewport {
            padding: 10px 11px 24px;
          }

          .cafe-gallery-section {
            padding: 14px 10px 12px;
          }

          .gallery-title {
            font-size: 19px;
          }

          .gallery-image-frame {
            min-height: 190px;
          }

          .gallery-arrow {
            width: 30px;
            height: 30px;
          }

          .icon-disc {
            width: 44px;
            height: 44px;
          }

          .icon-tag {
            font-size: 9px;
          }

          .action-row-upper,
          .action-row-lower {
            gap: 4px;
          }
        }

        button,
        a {
          -webkit-tap-highlight-color: transparent;
        }

        button:focus-visible,
        a:focus-visible {
          outline: 3px solid #d9be82;
          outline-offset: 3px;
        }

        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            scroll-behavior: auto !important;
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>
    </main>
  );
}
