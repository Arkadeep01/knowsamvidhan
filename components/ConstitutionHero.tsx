"use client";

import { useState, useEffect } from "react";
import type { CSSProperties } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import TestimonialsSection from "./TestimonialsSection";

// ─── Detail Modal ─────────────────────────────────────────────────────────────

interface ModalData {
  title: string;
  badge: string;
  badgeColor?: string;
  content: string;
  year?: string;
}

function DetailModal({ data, onClose }: { data: ModalData; onClose: () => void }) {
  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, background: "rgba(20,12,4,0.65)",
        zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center",
        padding: "16px", backdropFilter: "blur(6px)",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#fff", borderRadius: 20, padding: "36px 32px 32px",
          maxWidth: 560, width: "100%", maxHeight: "88vh", overflowY: "auto",
          boxShadow: "0 32px 100px rgba(20,12,4,0.30)", position: "relative",
        }}
      >
        <button
          onClick={onClose}
          style={{
            position: "absolute", top: 14, right: 14, background: "#fef3e2",
            border: "none", borderRadius: "50%", width: 34, height: 34,
            cursor: "pointer", fontSize: 22, color: "#92400e",
            display: "flex", alignItems: "center", justifyContent: "center", lineHeight: 1,
          }}
          aria-label="Close"
        >×</button>

        {data.year && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#f97316" }} />
            <span style={{ fontSize: 12, fontWeight: 700, color: "#78716c", letterSpacing: 1 }}>{data.year}</span>
          </div>
        )}

        <div style={{
          display: "inline-flex", alignItems: "center", gap: 6,
          background: data.badgeColor || "#fef3e2", border: `1px solid ${data.badgeColor ? data.badgeColor : "#fed7aa"}`,
          borderRadius: 20, padding: "4px 14px", fontSize: 11, fontWeight: 700,
          color: "#c2410c", marginBottom: 14, letterSpacing: 0.8, textTransform: "uppercase",
        }}>
          {data.badge}
        </div>

        <div style={{
          fontWeight: 800, fontSize: 22, color: "#1c0f00",
          fontFamily: "var(--font-serif)", lineHeight: 1.2, marginBottom: 16, paddingRight: 28,
        }}>
          {data.title}
        </div>

        <p style={{ fontSize: 14, color: "#44332a", lineHeight: 1.82, margin: 0 }}>
          {data.content}
        </p>
      </div>
    </div>
  );
}

// ─── SVG Icons ────────────────────────────────────────────────────────────────

const IconMap = ({ color }: { color: string }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
    <line x1="9" y1="3" x2="9" y2="18" />
    <line x1="15" y1="6" x2="15" y2="21" />
  </svg>
);
const IconId = ({ color }: { color: string }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="5" width="20" height="14" rx="2" />
    <circle cx="8" cy="12" r="2" />
    <path d="M14 9h4M14 12h4M14 15h2" />
  </svg>
);
const IconScale = ({ color }: { color: string }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3v18M3 9l9-6 9 6M5 12l-2 5h4l-2-5zM19 12l-2 5h4l-2-5z" />
    <line x1="3" y1="21" x2="21" y2="21" />
  </svg>
);
const IconScroll = ({ color }: { color: string }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="9" y1="13" x2="15" y2="13" />
    <line x1="9" y1="17" x2="13" y2="17" />
  </svg>
);
const IconShield = ({ color }: { color: string }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <polyline points="9 12 11 14 15 10" />
  </svg>
);
const IconPillar = ({ color }: { color: string }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="3" rx="1" />
    <rect x="3" y="18" width="18" height="3" rx="1" />
    <rect x="6" y="6" width="2" height="12" />
    <rect x="11" y="6" width="2" height="12" />
    <rect x="16" y="6" width="2" height="12" />
  </svg>
);

function PartIcon({ icon, color }: { icon: string; color: string }) {
  switch (icon) {
    case "map":    return <IconMap color={color} />;
    case "id":     return <IconId color={color} />;
    case "scale":  return <IconScale color={color} />;
    case "scroll": return <IconScroll color={color} />;
    case "shield": return <IconShield color={color} />;
    case "pillar": return <IconPillar color={color} />;
    default:       return <IconScroll color={color} />;
  }
}

// ─── Style maps ───────────────────────────────────────────────────────────────

const partStyles: Record<string, { color: string; bg: string; border: string; icon: string }> = {
  "Part I":     { color: "#c97a6b", bg: "#fbf1ee", border: "#f1d8d1", icon: "map" },
  "Part II":    { color: "#5f9a92", bg: "#eff7f5", border: "#d2e7e2", icon: "id" },
  "Part III":   { color: "#8e7ba8", bg: "#f5f2fa", border: "#ded7ec", icon: "scale" },
  "Part IV":    { color: "#a98245", bg: "#fbf6eb", border: "#eadfc7", icon: "scroll" },
  "Part IV-A":  { color: "#b57c82", bg: "#faf1f2", border: "#ebd6d9", icon: "shield" },
  "Part IVA":   { color: "#b57c82", bg: "#faf1f2", border: "#ebd6d9", icon: "shield" },
  "Part V":     { color: "#c68a64", bg: "#fbf3ec", border: "#f0dac9", icon: "pillar" },
  "Part VI":    { color: "#c97a6b", bg: "#fbf1ee", border: "#f1d8d1", icon: "pillar" },
  "Part VII":   { color: "#5f9a92", bg: "#eff7f5", border: "#d2e7e2", icon: "map" },
  "Part VIII":  { color: "#8e7ba8", bg: "#f5f2fa", border: "#ded7ec", icon: "id" },
  "Part IX":    { color: "#a98245", bg: "#fbf6eb", border: "#eadfc7", icon: "scale" },
  "Part IX-A":  { color: "#b57c82", bg: "#faf1f2", border: "#ebd6d9", icon: "scroll" },
  "Part IXA":   { color: "#b57c82", bg: "#faf1f2", border: "#ebd6d9", icon: "scroll" },
  "Part IX-B":  { color: "#c68a64", bg: "#fbf3ec", border: "#f0dac9", icon: "shield" },
  "Part X":     { color: "#c97a6b", bg: "#fbf1ee", border: "#f1d8d1", icon: "pillar" },
  "Part XI":    { color: "#5f9a92", bg: "#eff7f5", border: "#d2e7e2", icon: "scale" },
  "Part XII":   { color: "#8e7ba8", bg: "#f5f2fa", border: "#ded7ec", icon: "scroll" },
  "Part XIII":  { color: "#a98245", bg: "#fbf6eb", border: "#eadfc7", icon: "map" },
  "Part XIV":   { color: "#b57c82", bg: "#faf1f2", border: "#ebd6d9", icon: "id" },
  "Part XV":    { color: "#c68a64", bg: "#fbf3ec", border: "#f0dac9", icon: "pillar" },
  "Part XVI":   { color: "#c97a6b", bg: "#fbf1ee", border: "#f1d8d1", icon: "scale" },
  "Part XVII":  { color: "#5f9a92", bg: "#eff7f5", border: "#d2e7e2", icon: "scroll" },
  "Part XVIII": { color: "#8e7ba8", bg: "#f5f2fa", border: "#ded7ec", icon: "shield" },
  "Part XIV-A": { color: "#c68a64", bg: "#fbf3ec", border: "#f0dac9", icon: "scale" },
  "Part XIVA":  { color: "#c68a64", bg: "#fbf3ec", border: "#f0dac9", icon: "scale" },
  "Part XIX":   { color: "#b57c82", bg: "#faf1f2", border: "#ebd6d9", icon: "pillar" },
  "Part XX":    { color: "#a98245", bg: "#fbf6eb", border: "#eadfc7", icon: "map" },
  "Part XXI":   { color: "#c97a6b", bg: "#fbf1ee", border: "#f1d8d1", icon: "scale" },
  "Part XXII":  { color: "#5f9a92", bg: "#eff7f5", border: "#d2e7e2", icon: "scroll" },
};

const fallbackStyle = { color: "#a98245", bg: "#fbf6eb", border: "#eadfc7", icon: "scroll" };

const articleCardPalette = [
  { color: "#7c3aed", text: "#4c1d95", bg: "#f1eefe", border: "#ddd6fe", shadow: "rgba(124,58,237,0.18)" },
  { color: "#0891b2", text: "#155e75", bg: "#ddfcfe", border: "#a5f3fc", shadow: "rgba(8,145,178,0.18)" },
  { color: "#059669", text: "#065f46", bg: "#defbed", border: "#a7f3d0", shadow: "rgba(5,150,105,0.18)" },
  { color: "#f97316", text: "#9a3412", bg: "#fff2e1", border: "#fed7aa", shadow: "rgba(249,115,22,0.20)" },
  { color: "#e11d48", text: "#9f1239", bg: "#ffeaec", border: "#fecdd3", shadow: "rgba(225,29,72,0.18)" },
  { color: "#b45309", text: "#92400e", bg: "#fef7d9", border: "#fde68a", shadow: "rgba(180,83,9,0.18)" },
];

const amendmentPalette = [
  { color: "#16a34a", bg: "#f0fdf4", border: "#bbf7d0" },
  { color: "#2563eb", bg: "#eff6ff", border: "#bfdbfe" },
  { color: "#7c3aed", bg: "#f5f3ff", border: "#ddd6fe" },
  { color: "#f97316", bg: "#fff7ed", border: "#fed7aa" },
  { color: "#0891b2", bg: "#ecfeff", border: "#a5f3fc" },
  { color: "#dc2626", bg: "#fef2f2", border: "#fecaca" },
  { color: "#b45309", bg: "#fffbeb", border: "#fde68a" },
  { color: "#059669", bg: "#ecfdf5", border: "#a7f3d0" },
];

function getPaletteForId(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return amendmentPalette[hash % amendmentPalette.length];
}

const quickAccessData: Record<string, string> = {
  Preamble: `The Preamble to the Constitution of India is a brief introductory statement that sets out the guiding purpose, principles and philosophy of the Indian Constitution. It was adopted on 26 November 1949 and came into effect on 26 January 1950.`,
  "Fundamental Rights": "Fundamental Rights (Articles 12–35) are justiciable — enforceable in courts. The six Fundamental Rights are: Right to Equality (14–18), Right to Freedom (19–22), Right against Exploitation (23–24), Right to Freedom of Religion (25–28), Cultural and Educational Rights (29–30), and Right to Constitutional Remedies (32).",
  "Directive Principles": "Part IV (Articles 36 to 51) contains the Directive Principles of State Policy (DPSP). Though non-justiciable, they are fundamental in governance. Divided into Socialist, Gandhian, and Liberal-Intellectual principles.",
  Schedules: "The Constitution has 12 Schedules. Schedule 7: Union, State, Concurrent Lists. Schedule 8: 22 recognised languages. Schedule 9: Laws protected from judicial review. Schedule 10: Anti-defection law. Schedule 11: 29 Panchayat subjects. Schedule 12: 18 Municipal subjects.",
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getRandomItems<T>(arr: T[], count: number): T[] {
  return [...arr].sort(() => 0.5 - Math.random()).slice(0, count);
}

function pickDistinctColoredParts(parts: any[], count: number): any[] {
  const groups = new Map<string, any[]>();
  parts.forEach((part) => {
    const color = (partStyles[part.partNumber] ?? fallbackStyle).color;
    const group = groups.get(color) ?? [];
    group.push(part);
    groups.set(color, group);
  });
  return getRandomItems([...groups.keys()], count)
    .map((color) => getRandomItems(groups.get(color) ?? [], 1)[0])
    .filter(Boolean);
}

const partDescriptions: Record<string, string> = {
  "Part I": "Sets out the Union's name and territory and the process for admitting or reorganising States.",
  "Part II": "Covers citizenship at the Constitution's commencement, migration-related claims and the continuation of citizenship rights.",
  "Part III": "Guarantees equality before law, civil freedoms and safeguards against discrimination, with judicial remedies.",
  "Part IV": "Sets out guiding principles for the State on welfare, social order, legal aid and local self-government.",
  "Part IV-A": "Lists the duties expected of every citizen in the exercise of constitutional rights.",
  "Part IVA": "Lists the duties expected of every citizen in the exercise of constitutional rights.",
  "Part V": "Establishes the President and Vice-President, their election, powers and the Union's council of ministers.",
  "Part VI": "Establishes the framework for State governments, their governors, executives and legislatures.",
  "Part VIII": "Provides for the administration of Union territories and the President's power to frame regulations for them.",
  "Part IX": "Creates the Panchayati raj system, defining gram sabhas, elected bodies, reservations and their powers.",
  "Part IX-A": "Provides for urban local bodies, their composition, reservations, tenure and powers.",
  "Part IXA": "Provides for urban local bodies, their composition, reservations, tenure and powers.",
  "Part IX-B": "Provides for co-operative societies as a form of local self-government.",
  "Part X": "Sets out special administration for scheduled and tribal areas, including autonomous councils.",
  "Part XI": "Defines the legislative powers of Parliament and State legislatures and their respective subjects.",
  "Part XII": "Governs public finance, taxation, funds and the sharing of revenue between the Union and the States.",
  "Part XIII": "Ensures freedom of trade and commerce across States, subject to reasonable restrictions.",
  "Part XIV": "Covers public services, recruitment, tenure and the working of public service commissions.",
  "Part XIV-A": "Provides for tribunals to adjudicate service matters and other specified disputes.",
  "Part XIVA": "Provides for tribunals to adjudicate service matters and other specified disputes.",
  "Part XV": "Establishes the Election Commission and the framework for free and fair elections.",
  "Part XVI": "Provides reserved representation for Scheduled Castes, Scheduled Tribes and other communities in legislatures.",
  "Part XVII": "Deals with official languages, inter-State communication and safeguards for linguistic minorities.",
  "Part XVIII": "Sets out emergency provisions and their effect on rights and governance.",
  "Part XIX": "Covers immunities of constitutional officeholders, privileges and miscellaneous protections.",
  "Part XX": "Sets out the procedure for amending the Constitution.",
  "Part XXI": "Contains temporary and special provisions for particular States and transitional arrangements.",
  "Part XXII": "Contains the short title, commencement, authoritative Hindi text and repeal provisions.",
};

function getPartDescription(part: any): string {
  return partDescriptions[part.partNumber] ?? "";
}

function articleNumberToSlug(articleNumber: string): string {
  return articleNumber.toLowerCase().replace(/\s+/g, "-");
}

function amendmentNumberToSlug(number: string): string {
  return number.toLowerCase().replace(/\s+/g, "-");
}

// ─── Skeleton loader ──────────────────────────────────────────────────────────

function CardSkeleton() {
  return (
    <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#e7e1d5] animate-pulse">
      <div className="flex items-start justify-between mb-4">
        <div className="w-10 h-10 rounded-xl bg-stone-100" />
        <div className="w-16 h-6 rounded-full bg-stone-100" />
      </div>
      <div className="h-4 bg-stone-100 rounded mb-2 w-3/4" />
      <div className="h-3 bg-stone-100 rounded mb-3 w-1/2" />
      <div className="h-px bg-stone-100 mb-3" />
      <div className="h-3 bg-stone-100 rounded mb-1 w-full" />
      <div className="h-3 bg-stone-100 rounded w-2/3" />
    </div>
  );
}

function PartCardSkeleton({ index }: { index: number }) {
  const tones = ["#fbf1ee", "#eff7f5", "#f5f2fa", "#fbf6eb", "#faf1f2", "#fbf3ec"];
  const borders = ["#f1d8d1", "#d2e7e2", "#ded7ec", "#eadfc7", "#ebd6d9", "#f0dac9"];
  const accents = ["#c97a6b", "#5f9a92", "#8e7ba8", "#a98245", "#b57c82", "#c68a64"];
  const tone = tones[index % tones.length];
  const accent = accents[index % accents.length];
  return (
    <div className="animate-pulse" style={{ position: "relative", overflow: "hidden", background: "#fffdfa", border: `1px solid ${borders[index % borders.length]}`, borderRadius: 16, padding: "13px 15px 13px 20px", height: 184 }}>
      <div aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 5, background: accent, borderTopLeftRadius: 16, borderBottomLeftRadius: 16 }} />
      <div className="flex items-center justify-between mb-2">
        <div className="w-[30px] h-[30px] rounded-lg" style={{ background: tone }} />
        <div className="w-16 h-5 rounded-full" style={{ background: tone }} />
      </div>
      <div className="h-3 rounded mb-2 w-3/4" style={{ background: tone }} />
      <div className="h-3 rounded mb-2 w-1/2" style={{ background: tone }} />
      <div className="h-px mb-2" style={{ background: tone }} />
      <div className="h-2 rounded mb-1 w-full" style={{ background: tone }} />
      <div className="h-2 rounded w-2/3" style={{ background: tone }} />
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function Hero() {
  const router = useRouter();
  const rotatingWords = ["the Smart Way", "Simply", "Smartly", "Effectively"];
  const [wordIndex, setWordIndex] = useState(0);
  const [animating, setAnimating] = useState(false);
  const [modal, setModal] = useState<ModalData | null>(null);

  const [preambleData, setPreambleData] = useState<any>(null);
  const [loadingPreamble, setLoadingPreamble] = useState(true);

  const [parts, setParts] = useState<any[]>([]);
  const [loadingParts, setLoadingParts] = useState(true);
  const [displayParts, setDisplayParts] = useState<any[]>([]);

  const [featuredArticles, setFeaturedArticles] = useState<any[]>([]);
  const [loadingArticles, setLoadingArticles] = useState(true);

  const [amendments, setAmendments] = useState<any[]>([]);
  const [loadingAmendments, setLoadingAmendments] = useState(true);
  const [displayAmendments, setDisplayAmendments] = useState<any[]>([]);

  // ── Rotating word ───────────────────────────────────────────────────────────
  useEffect(() => {
    const interval = setInterval(() => {
      setAnimating(true);
      setTimeout(() => {
        setWordIndex((prev) => (prev + 1) % rotatingWords.length);
        setAnimating(false);
      }, 250);
    }, 3000);
    return () => clearInterval(interval);
  }, [rotatingWords.length]);

  // ── Fetch preamble ──────────────────────────────────────────────────────────
  useEffect(() => {
    fetch("/api/preamble")
      .then((r) => {
        if (!r.ok) {
          throw new Error(`HTTP error! status: ${r.status}`);
        }
        return r.json();
      })
      .then(data => {
        // Ensure we have valid data
        setPreambleData(data || {});
      })
      .catch((e) => {
        console.error("preamble fetch error:", e);
        setPreambleData({}); // Set empty object on error
      })
      .finally(() => setLoadingPreamble(false));
  }, []);

  // ── Fetch parts ─────────────────────────────────────────────────────────────
  useEffect(() => {
    fetch("/api/parts")
      .then((r) => {
        if (!r.ok) {
          throw new Error(`HTTP error! status: ${r.status}`);
        }
        return r.json();
      })
      .then(data => {
        // Ensure we always have an array
        setParts(Array.isArray(data) ? data : []);
      })
      .catch((e) => {
        console.error("parts fetch error:", e);
        setParts([]); // Set empty array on error
      })
      .finally(() => setLoadingParts(false));
  }, []);

  useEffect(() => {
    if (parts.length === 0) return;
    setDisplayParts(pickDistinctColoredParts(parts, 6));
    const id = setInterval(() => setDisplayParts(pickDistinctColoredParts(parts, 6)), 5 * 60 * 1000);
    return () => clearInterval(id);
  }, [parts]);

  // ── Fetch featured articles ─────────────────────────────────────────────────
  useEffect(() => {
    fetch("/api/featured_articles")
      .then((r) => {
        if (!r.ok) {
          throw new Error(`HTTP error! status: ${r.status}`);
        }
        return r.json();
      })
      .then(data => {
        // Ensure we always have an array
        setFeaturedArticles(Array.isArray(data) ? data : []);
      })
      .catch((e) => {
        console.error("featured articles fetch error:", e);
        setFeaturedArticles([]); // Set empty array on error
      })
      .finally(() => setLoadingArticles(false));
  }, []);

  // ── Fetch amendments ────────────────────────────────────────────────────────
  useEffect(() => {
    fetch("/api/random_amendments")
      .then((r) => {
        if (!r.ok) {
          throw new Error(`HTTP error! status: ${r.status}`);
        }
        return r.json();
      })
      .then(data => {
        // Ensure we always have an array
        setAmendments(Array.isArray(data) ? data : []);
      })
      .catch((e) => {
        console.error("amendments fetch error:", e);
        setAmendments([]); // Set empty array on error
      })
      .finally(() => setLoadingAmendments(false));
  }, []);

  useEffect(() => {
    if (amendments.length === 0) return;
    setDisplayAmendments(getRandomItems(amendments, 4));
    const id = setInterval(() => setDisplayAmendments(getRandomItems(amendments, 4)), 5 * 60 * 1000);
    return () => clearInterval(id);
  }, [amendments]);

  const openModal = (data: ModalData) => setModal(data);
  const closeModal = () => setModal(null);

  return (
    <>
      {/* ── GLOBAL STYLES ── */}
      <style>{`
        @keyframes chakraCW  { from{transform:rotate(0deg)}  to{transform:rotate(360deg)}  }
        @keyframes chakraCCW { from{transform:rotate(0deg)}  to{transform:rotate(-360deg)} }
        @keyframes livePulse { 0%,100%{opacity:1} 50%{opacity:0.3} }
        @keyframes floatUp   { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
        .live-dot  { animation: livePulse 1.8s ease-in-out infinite; }
        .float-card{ animation: floatUp 5s ease-in-out infinite; }
        .chakra-cw { animation: chakraCW  100s linear infinite; display:block; }
        .chakra-ccw{ animation: chakraCCW  70s linear infinite; display:block; }
        .chakra-sm { animation: chakraCW   50s linear infinite; display:block; }
        * { box-sizing: border-box; }

        /* Part cards */
        .part-card { transition: all 0.22s cubic-bezier(.4,0,.2,1); cursor:pointer; }
        .part-card:hover { transform: translateY(-4px); box-shadow: 0 16px 32px rgba(120,72,20,0.18); border-color: var(--card-accent, #b45309) !important; }
        .part-card:hover .part-arrow { transform: translateX(4px); }
        .part-arrow { transition: transform 0.2s ease; }

        /* Article cards */
        .article-card { transition: all 0.22s cubic-bezier(.4,0,.2,1); cursor:pointer; position:relative; overflow:hidden; }
        .article-card:hover { transform: translateY(-4px); box-shadow: 0 16px 44px var(--card-shadow, rgba(0,0,0,0.10)); border-color: var(--card-accent, #c48232) !important; }
        .article-card:hover .article-arrow { transform: translateX(4px); opacity:1; }
        .article-arrow { transition: transform 0.2s ease, opacity 0.2s ease; opacity:0.4; }

        /* Amendment cards */
        .amend-card { transition: all 0.22s cubic-bezier(.4,0,.2,1); cursor:pointer; }
        .amend-card:hover { transform: translateY(-2px); box-shadow: 0 16px 44px rgba(0,0,0,0.10); border-color: #c48232 !important; }
        .amend-card:hover .amend-arrow { transform: translateX(4px); }
        .amend-arrow { transition: transform 0.2s ease; }

        /* Section label */
        .section-label { letter-spacing: 0.14em; text-transform: uppercase; font-size: 11px; font-weight: 700; }
        .hero-watermark { font-size: 3rem; }

        /* Preamble banner */
        .preamble-banner { transition: all 0.25s ease; cursor:pointer; }
        .preamble-banner:hover { transform: translateY(-3px); box-shadow: 0 20px 60px rgba(180,100,0,0.16); }
        .preamble-banner:hover .preamble-cta { background: #ea580c !important; }
        .preamble-cta { transition: background 0.18s ease; }
        .preamble-group-label { font-size:0.62rem; font-weight:700; letter-spacing:0.18em; text-transform:uppercase; color:#d8a24a; }
        .preamble-image { flex-shrink:0; }
        .preamble-manuscript {
          transform:rotate(6deg);
          box-shadow: 0 18px 50px rgba(28,15,0,0.30), 0 0 28px rgba(251,191,36,0.18), inset 0 0 18px rgba(253,224,130,0.10);
        }
        .preamble-glow-outer, .preamble-glow, .preamble-glow-inner,
        .preamble-glow-corners, .preamble-sparks {
          position:absolute; z-index:0; pointer-events:none; border-radius:9999px;
        }
        .preamble-glow-outer {
          inset:-40px; filter:blur(48px);
          background: radial-gradient(ellipse 50% 50% at 50% 50%, rgba(251,146,60,0.12) 0%, rgba(249,115,22,0.14) 45%, rgba(252,211,77,0.24) 68%, rgba(245,158,11,0.10) 84%, transparent 100%);
        }
        .preamble-glow {
          inset:-28px; filter:blur(40px);
          background: radial-gradient(ellipse 56% 56% at 50% 50%, rgba(253,224,130,0.10) 0%, rgba(251,191,36,0.16) 50%, rgba(254,240,138,0.34) 74%, rgba(251,146,60,0.16) 88%, transparent 100%);
        }
        .preamble-glow-inner {
          inset:-12px; filter:blur(26px);
          background: radial-gradient(ellipse 58% 58% at 50% 50%, transparent 54%, rgba(254,240,138,0.26) 76%, rgba(251,191,36,0.20) 86%, transparent 100%);
        }
        .preamble-glow-corners {
          inset:-24px; filter:blur(26px);
          background:
            radial-gradient(circle 90px at 14% 14%, rgba(255,236,170,0.20), transparent 100%),
            radial-gradient(circle 84px at 88% 18%, rgba(253,208,110,0.18), transparent 100%),
            radial-gradient(circle 96px at 12% 86%, rgba(251,191,36,0.16), transparent 100%),
            radial-gradient(circle 88px at 86% 84%, rgba(255,224,140,0.20), transparent 100%);
        }
        .preamble-sparks {
          inset:-28px; filter:blur(1px);
          background:
            radial-gradient(circle 2px at 9% 20%, rgba(255,236,170,0.85), transparent 100%),
            radial-gradient(circle 3px at 18% 9%, rgba(255,214,130,0.70), transparent 100%),
            radial-gradient(circle 2px at 91% 28%, rgba(255,230,150,0.80), transparent 100%),
            radial-gradient(circle 2px at 80% 7%, rgba(255,220,140,0.60), transparent 100%),
            radial-gradient(circle 3px at 7% 60%, rgba(253,208,110,0.70), transparent 100%),
            radial-gradient(circle 2px at 94% 70%, rgba(255,236,170,0.75), transparent 100%),
            radial-gradient(circle 2px at 20% 93%, rgba(255,220,140,0.60), transparent 100%),
            radial-gradient(circle 3px at 72% 95%, rgba(253,224,130,0.65), transparent 100%);
        }
        @media (max-width:640px) {
          .preamble-manuscript { transform:rotate(3deg); }
          .preamble-glow-outer { filter:blur(48px); opacity:0.85; }
          .preamble-glow { filter:blur(40px); opacity:0.9; }
          .preamble-glow-inner { filter:blur(26px); opacity:0.85; }
          .preamble-glow-corners { filter:blur(24px); opacity:0.8; }
        }

        /* See all link */
        .see-all { transition: all 0.18s ease; }
        .see-all:hover { color: #ea580c !important; }

        /* Quick tag buttons */
        .quick-tags::-webkit-scrollbar { display:none; }
        .tag-btn:hover { background: #1c1412 !important; color: #fff !important; border-color: #1c1412 !important; }

        /* ── LAYOUT ── */
        .hero-grid { display:flex; flex-direction:row; align-items:center; gap:64px; }
        .hero-book { width:440px; }
        .hero-container { padding:80px 40px; }
        .hero-h1   { font-size:72px; }
        .parts-grid        { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); grid-auto-rows:174px; }
        .articles-grid     { display:grid; grid-template-columns:repeat(3,1fr); }
        .amendments-grid   { display:grid; grid-template-columns:repeat(4,1fr); }
        .preamble-inner    { flex-direction:row; }

        /* ── RESPONSIVE ── */
        @media (max-width:1280px) {
          .hero-h1 { font-size:60px !important; }
          .hero-book { width:380px !important; }
          .hero-grid { gap:48px; }
        }
        @media (max-width:1024px) {
          .hero-h1 { font-size:52px !important; }
          .hero-book { width:320px !important; }
          .hero-grid { gap:36px; }
          .amendments-grid { grid-template-columns:repeat(2,1fr) !important; }
        }
        @media (max-width:900px) {
          .hero-grid { flex-direction:column !important; gap:32px; }
          .hero-h1 { font-size:46px !important; }
          .hero-book { width:280px !important; }
          .parts-grid { grid-template-columns:repeat(2,minmax(0,1fr)) !important; }
          .articles-grid { grid-template-columns:repeat(2,1fr) !important; }
          .amendments-grid { grid-template-columns:repeat(2,1fr) !important; }
          .preamble-inner { flex-direction:column !important; gap:24px !important; }
          .preamble-image { align-self:center !important; }
        }
        @media (max-width:768px) {
          .hero-h1 { font-size:40px !important; }
          .hero-container { padding:64px 24px !important; }
          .hero-watermark { font-size:2rem; }
          .preamble-inner { padding:24px !important; }
          .section-wrap { padding-left:16px !important; padding-right:16px !important; }
        }
        @media (max-width:640px) {
          .hero-h1 { font-size:34px !important; }
          .hero-container { padding:56px 16px !important; }
          .hidden-mobile { display:none !important; }
          .hero-watermark { font-size:1.5rem; }
          .preamble-inner { padding:20px 16px !important; }
          .parts-grid { grid-template-columns:minmax(0,1fr) !important; }
          .articles-grid { grid-template-columns:1fr !important; }
          .amendments-grid { grid-template-columns:1fr !important; }
          .hero-stats { flex-direction:column !important; gap:12px !important; }
        }
        @media (max-width:430px) {
          .hero-h1 { font-size:28px !important; }
          .hero-book { width:220px !important; }
          .quick-tags { gap:6px !important; }
        }
        @media (max-width:375px) {
          .hero-h1 { font-size:25px !important; }
        }
        .preamble-section { overflow-x:clip; padding-right:72px !important; }
        @media (max-width:1023px) { .preamble-section { padding-right:56px !important; } }
        @media (max-width:767px) { .preamble-section { padding-right:40px !important; } }
      `}</style>

      {modal && <DetailModal data={modal} onClose={closeModal} />}

      {/* ══════════════════════════════════════════
           HERO SECTION
      ══════════════════════════════════════════ */}
      <section style={{ position: "relative", minHeight: "100vh", background: "#f4ead8", display: "flex", alignItems: "center", overflow: "hidden" }}>
        {/* Ashoka wheel decorations */}
        <div style={{ position: "absolute", right: -320, pointerEvents: "none", zIndex: 0, opacity: 0.08 }}>
          <img src="image/ashoka.png" alt="" aria-hidden="true" className="chakra-cw" width={900} height={900} />
        </div>
        <div style={{ position: "absolute", bottom: -208, left: -208, pointerEvents: "none", zIndex: 0, opacity: 0.06 }}>
          <img src="image/ashoka.png" alt="" aria-hidden="true" className="chakra-ccw" width={700} height={500} />
        </div>
        <div style={{ position: "absolute", top: "50%", transform: "translateY(-50%)", left: -160, pointerEvents: "none", zIndex: 0, opacity: 0.04 }}>
          <img src="image/ashoka.png" alt="" aria-hidden="true" className="chakra-sm" width={480} height={280} />
        </div>

        {/* Background text watermark */}
        <div style={{ position: "absolute", inset: 0, zIndex: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 40, pointerEvents: "none", overflow: "hidden", userSelect: "none" }}>
          {["सत्यमेव जयते · राष्ट्र · संविधान · न्याय · स्वतंत्रता · समानता · भारत · गणतंत्र",
            "कानूनी · पंथ · राजनीति · मूल अधिकार · नागरिक · धर्मनिरपेक्ष · संसद · लोकतंत्र"].map((line, i) => (
            <span key={i} className="hero-watermark" style={{ fontWeight: 700, whiteSpace: "nowrap", letterSpacing: "0.1em", lineHeight: 1, color: "rgba(90,58,8,0.04)" }}>{line}</span>
          ))}
        </div>

        <div className="hero-container" style={{ position: "relative", zIndex: 10, width: "100%", maxWidth: 1280, margin: "0 auto", padding: "80px 40px" }}>
          <div className="hero-grid">
            {/* Left: text content */}
            <div style={{ flex: 1, width: "100%" }}>
              <h1 className="hero-h1" style={{ fontFamily: "var(--font-display)", fontWeight: 700, lineHeight: 1.1, color: "#111827", letterSpacing: "-0.02em", marginBottom: 0 }}>
                Learn the <br />Constitution of India,
                <br />
                <span style={{ display: "inline-block", marginTop: 8 }}>
                  <button
                    onClick={() => openModal({ title: "Learn the Constitution", badge: "About KnowSamvidhan", content: "KnowSamvidhan is India's premier platform to learn the Constitution of India in a smart, simple and effective way." })}
                    style={{
                      padding: "4px 8px", borderRadius: 12, color: "#fb923c",
                      opacity: animating ? 0 : 1, transform: animating ? "translateY(10px)" : "translateY(0)",
                      transition: "opacity 0.25s, transform 0.25s",
                      border: "none", background: "transparent", cursor: "pointer",
                      fontFamily: "var(--font-display)", fontSize: "inherit", fontWeight: "inherit",
                    }}
                  >
                    {rotatingWords[wordIndex]}
                  </button>
                </span>
              </h1>

              <p style={{ fontSize: "1rem", color: "#737373", lineHeight: 1.78, marginBottom: 32, maxWidth: 560, marginTop: 16 }}>
                Search articles, ask AI doubts, practice quizzes, and master amendments with{" "}
                <button
                  onClick={() => openModal({ title: "About KnowSamvidhan", badge: "Platform", content: "KnowSamvidhan is built for students, citizens, and aspirants who want to learn the Constitution of India in a structured, modern, and AI-assisted way." })}
                  style={{ fontWeight: 700, color: "#1c1412", background: "none", border: "none", cursor: "pointer", textDecoration: "underline", textDecorationColor: "#f97316", textUnderlineOffset: 3 }}
                >
                  KnowSamvidhan
                </button>{" "}
                — built for students, citizens, and aspirants.
              </p>

              {/* Search bar */}
              <div style={{ display: "flex", alignItems: "center", background: "rgba(255,255,255,0.9)", backdropFilter: "blur(8px)", border: "1px solid #ddd0b0", borderRadius: 16, padding: "14px 16px", gap: 12, marginBottom: 20, boxShadow: "0 4px 24px rgba(0,0,0,0.07)", cursor: "text" }}>
                <svg style={{ color: "#a3a3a3", flexShrink: 0 }} width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
                </svg>
                <input
                  type="text"
                  placeholder="Search any Article, Amendment, or ask AI..."
                  style={{ flex: 1, background: "transparent", outline: "none", border: "none", fontSize: "0.94rem", color: "#404040", minWidth: 0 }}
                />
                <kbd style={{ display: "inline-block", fontSize: "0.67rem", color: "#a3a3a3", background: "#ede5d0", border: "1px solid #ddd0b0", borderRadius: 8, padding: "4px 10px", fontFamily: "monospace", letterSpacing: "0.05em" }}>
                  ⌘ K
                </kbd>
              </div>

              {/* Quick access tags */}
              <div className="quick-tags" style={{ display: "flex", flexWrap: "nowrap", alignItems: "center", gap: 6, marginBottom: 36, minWidth: 0, overflowX: "auto", scrollbarWidth: "none" }}>
                <span style={{ flexShrink: 0, fontSize: "0.67rem", fontWeight: 700, color: "#a3a3a3", letterSpacing: "0.14em", textTransform: "uppercase", whiteSpace: "nowrap" }}>Quick Access:</span>
                {["Preamble", "Fundamental Rights", "Directive Principles", "Schedules"].map((tag) => (
                  <button
                    key={tag}
                    className="tag-btn"
                    style={{ flexShrink: 0, whiteSpace: "nowrap", background: "rgba(255,255,255,0.75)", border: "1px solid #ddd0b0", borderRadius: 999, padding: "6px 12px", fontSize: "0.78rem", color: "#525252", cursor: "pointer", transition: "all 0.2s" }}
                    onClick={() => openModal({ title: tag, badge: "Quick Reference", content: quickAccessData[tag] || "" })}
                  >
                    {tag}
                  </button>
                ))}
              </div>

              {/* Stats row */}
              <div className="hero-stats" style={{ display: "flex", flexWrap: "wrap", gap: 32 }}>
                {[
                  { icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>, bold: "100%", text: "Source-cited answers", detail: "Every answer cites the specific Article, Schedule, or Amendment." },
                  { icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>, bold: "42,000+", text: "Learners onboard", detail: "Students, aspirants, lawyers, and citizens across India." },
                  { icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>, bold: "395", text: "Articles · 12 Schedules", detail: "The world's longest written national constitution." },
                ].map((s) => (
                  <button
                    key={s.bold}
                    onClick={() => openModal({ title: s.bold + " " + s.text, badge: "Platform Stats", content: s.detail })}
                    style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.82rem", color: "#737373", background: "none", border: "none", cursor: "pointer", padding: 0, transition: "color 0.2s" }}
                  >
                    <span style={{ color: "#d97706" }}>{s.icon}</span>
                    <strong style={{ color: "#111827", fontWeight: 600 }}>{s.bold}</strong>
                    <span>{s.text}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Right: Book image */}
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", flexShrink: 0 }}>
              <div
                style={{ position: "relative", cursor: "pointer" }}
                onClick={() => openModal({ title: "The Constitution of India", badge: "About the Document", content: `The Constitution of India is the supreme law of the land. Adopted on 26 November 1949, it is the world's longest written national constitution with 395 Articles, 12 Schedules, 22 Parts, and ${amendments.length > 0 ? amendments.length : 106} Amendments.` })}
              >
                <div style={{ position: "absolute", inset: -32, zIndex: -1, filter: "blur(48px)", borderRadius: "50%", background: "radial-gradient(ellipse at 60% 50%, rgba(251,191,36,0.22) 0%, rgba(244,186,100,0.12) 40%, transparent 70%)" }} />
                <div style={{ position: "absolute", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "75%", height: 32, filter: "blur(24px)", borderRadius: "50%", zIndex: -1, background: "rgba(120,80,10,0.18)" }} />
                <img
                  src="image/book.png"
                  alt="Constitution of India"
                  className="float-card hero-book"
                  style={{ position: "relative", zIndex: 10, objectFit: "contain", filter: "drop-shadow(0 32px 48px rgba(0,0,0,0.28))", borderRadius: 20 }}
                />
                <div style={{ position: "absolute", bottom: -20, left: "50%", transform: "translateX(-50%)", whiteSpace: "nowrap" }}>
                  <span style={{ fontSize: "0.75rem", color: "#a3a3a3", letterSpacing: "0.18em", textTransform: "uppercase" }}>सत्यमेव जयते</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
           PREAMBLE SECTION
      ══════════════════════════════════════════ */}
      <section className="section-wrap preamble-section" style={{ maxWidth: 1280, margin: "0 auto", padding: "64px 32px 16px" }}>
        <div
          className="preamble-banner"
          onClick={() => router.push("/user_preamble")}
          style={{ position: "relative", borderRadius: 24, overflow: "visible", background: "linear-gradient(135deg, #1c0f00 0%, #3d1f00 50%, #1c0f00 100%)", border: "1px solid #5a3a10" }}
        >
          <div style={{ position: "absolute", inset: 0, borderRadius: 24, opacity: 0.1, pointerEvents: "none", backgroundImage: "radial-gradient(circle at 20% 50%, #f97316 0%, transparent 50%), radial-gradient(circle at 80% 20%, #fbbf24 0%, transparent 40%)" }} />
          <div style={{ position: "absolute", right: 32, top: "50%", transform: "translateY(-50%)", opacity: 0.06, pointerEvents: "none", userSelect: "none" }} className="hidden-mobile">
            <img src="image/ashoka.png" alt="" width={220} height={220} />
          </div>

          <div className="preamble-inner" style={{ position: "relative", zIndex: 10, display: "flex", alignItems: "center", gap: 48, padding: "48px" }}>
            {/* Left: content */}
            <div style={{ display: "flex", alignItems: "center", gap: 24, flex: 1, minWidth: 0 }}>
              {/* Accent column */}
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, flexShrink: 0 }} className="preamble-accent">
                <div style={{ width: 3, height: 60, background: "linear-gradient(to bottom, transparent, #f97316, transparent)", borderRadius: 99 }} />
                <div style={{ width: 48, height: 48, borderRadius: "50%", border: "1.5px solid rgba(249,115,22,0.4)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <span style={{ fontSize: 22, color: "#f97316" }}>॥</span>
                </div>
                <div style={{ width: 3, height: 60, background: "linear-gradient(to bottom, transparent, #f97316, transparent)", borderRadius: 99 }} />
              </div>

              {/* Content */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                  <div className="live-dot" style={{ width: 6, height: 6, borderRadius: "50%", background: "#f97316" }} />
                  <span className="section-label" style={{ color: "#f97316" }}>Foundational Document</span>
                </div>
                <h2 style={{ fontSize: "clamp(22px,3vw,36px)", fontWeight: 700, color: "#fff", marginBottom: 12, lineHeight: 1.2, fontFamily: "var(--font-serif)" }}>
                  Begin with the Preamble
                </h2>
                <p style={{ fontSize: "0.95rem", color: "#a8a29e", lineHeight: 1.7, marginBottom: 16, maxWidth: 520 }}>
                  {loadingPreamble
                    ? "Loading Preamble..."
                    : (preambleData?.simpleExplanation || "A single sentence that defines who we are as a nation. Justice, Liberty, Equality, Fraternity — the four pillars every citizen must know.")}
                </p>
                <div style={{ marginBottom: 14, maxWidth: 560 }}>
                  <p className="preamble-group-label" style={{ marginBottom: 8 }}>Keywords</p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {["Sovereign", "Socialist", "Secular", "Democratic", "Republic"].map((keyword) => (
                      <span key={keyword} className="inline-flex items-center rounded-full border border-amber-400/25 bg-amber-950/60 px-3.5 py-1.5 text-xs font-semibold text-amber-50 transition hover:border-amber-400/50 hover:bg-amber-900/50">{keyword}</span>
                    ))}
                  </div>
                </div>
                <div style={{ marginBottom: 20, maxWidth: 560 }}>
                  <p className="preamble-group-label" style={{ marginBottom: 8 }}>Four Ideals</p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {["Justice", "Liberty", "Equality", "Fraternity"].map((ideal) => (
                      <span key={ideal} className="inline-flex items-center rounded-full border border-amber-400/25 bg-amber-950/60 px-3.5 py-1.5 text-xs font-semibold text-amber-50 transition hover:border-amber-400/50 hover:bg-amber-900/50">{ideal}</span>
                    ))}
                  </div>
                </div>
                <div
                  className="preamble-cta"
                  style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "12px 24px", borderRadius: 12, fontSize: "0.875rem", fontWeight: 600, background: "#f97316", color: "#fff" }}
                >
                  Explore the Preamble
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M2 7h10M8 3l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Right: manuscript */}
            <div className="preamble-image w-[200px] max-w-full sm:w-[230px] lg:w-[265px]" style={{ position: "relative", flexShrink: 0, alignSelf: "center" }}>
              <div className="preamble-glow-outer" aria-hidden="true" />
              <div className="preamble-glow" aria-hidden="true" />
              <div className="preamble-glow-inner" aria-hidden="true" />
              <div className="preamble-glow-corners" aria-hidden="true" />
              <div className="preamble-sparks" aria-hidden="true" />
              <div className="preamble-manuscript relative z-10 aspect-[595/745] overflow-hidden rounded-[3px]">
                <Image
                  src="/image/Preamble.png"
                  alt="Illuminated page from the Constitution of India showing the Preamble"
                  width={595}
                  height={745}
                  unoptimized
                  priority
                  className="h-full w-full object-cover"
                  style={{ transform: "scale(1.06)", mixBlendMode: "normal" }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
           BROWSE BY PARTS
      ══════════════════════════════════════════ */}
      <section className="section-wrap" style={{ maxWidth: "100%", padding: "7px 20px 16px" }}>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 18, gap: 12, flexWrap: "wrap" }}>
          <div>
            <p className="section-label" style={{ color: "#b45309", fontSize: 8, marginBottom: 4 }}>CHAPTERS</p>
            <h2 style={{ fontSize: "clamp(20px,2vw,22px)", fontWeight: 700, color: "#1c1917", lineHeight: 1.15, fontFamily: "var(--font-serif)", margin: 0 }}>
              Browse by Parts
            </h2>
            <p style={{ fontSize: "0.625rem", color: "#8a7355", lineHeight: 1.4, marginTop: 4 }}>
              The Constitution is organised into 25 Parts. Pick a chapter.
            </p>
          </div>
          <button
            onClick={() => router.push("/user_parts")}
            className="see-all"
            style={{ display: "flex", alignItems: "center", gap: 5, fontSize: "0.625rem", fontWeight: 700, color: "#76552d", whiteSpace: "nowrap", background: "#f5eee3", border: "1px solid #eee3d1", borderRadius: 999, cursor: "pointer", transition: "color 0.18s", padding: "5px 9px" }}
          >
            View all Parts
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M3 7h8M7 3l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        <div className="parts-grid" style={{ gap: 14 }}>
          {loadingParts
            ? Array.from({ length: 6 }).map((_, i) => <PartCardSkeleton key={i} index={i} />)
            : displayParts.map((p) => {
                const style = partStyles[p.partNumber] ?? fallbackStyle;
                const description = getPartDescription(p);
                return (
                  <div
                    key={p.id}
                    className="part-card"
                    style={{
                      position: "relative",
                      overflow: "hidden",
                      background: "#fffdfa",
                      borderRadius: 16,
                      padding: "13px 15px 13px 20px",
                      border: `1px solid ${style.border}`,
                      height: 184,
                      display: "flex",
                      flexDirection: "column",
                      boxShadow: "0 1px 2px rgba(28,15,0,0.025)",
                      "--card-accent": style.color,
                    } as CSSProperties}
                    onClick={() => router.push(`/user_parts/${p.id}`)}
                  >
                    <div aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 5, background: style.color, borderTopLeftRadius: 16, borderBottomLeftRadius: 16 }} />
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                      <div style={{ width: 30, height: 30, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", background: style.bg, border: `1px solid ${style.border}` }}>
                        <PartIcon icon={style.icon} color={style.color} />
                      </div>
                      <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: "0.04em", padding: "3px 8px", borderRadius: 999, color: style.color, background: style.bg, border: `1px solid ${style.border}` }}>
                        {p.partNumber}
                      </span>
                    </div>
                    <h3 style={{ fontSize: "0.6875rem", fontWeight: 700, color: "#1c1917", margin: "0 0 2px", lineHeight: 1.28, minHeight: 28, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", textTransform: "uppercase" }}>{p.title}</h3>
                    <span title={p.range} style={{ alignSelf: "flex-start", flexShrink: 0, maxWidth: "100%", fontSize: "0.625rem", fontFamily: "var(--font-serif)", fontWeight: 600, color: style.color, background: style.bg, border: `1px solid ${style.border}`, borderRadius: 6, padding: "2px 7px", marginBottom: 7, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {p.range}
                    </span>
                    <div style={{ height: 1, flexShrink: 0, background: style.color, marginBottom: 7, opacity: 0.4 }} />
                    {description && (
                      <p style={{ fontSize: "0.625rem", color: "#6f5c45", lineHeight: 1.4, margin: "0 0 8px", minHeight: 28, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                        {description}
                      </p>
                    )}
                    <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: "0.625rem", fontWeight: 700, color: style.color, marginTop: "auto" }}>
                      Explore
                      <svg className="part-arrow" width="13" height="13" viewBox="0 0 14 14" fill="none">
                        <path d="M3 7h8M7 3l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                  </div>
                );
              })}
        </div>
      </section>

      {/* ══════════════════════════════════════════
           FEATURED ARTICLES
      ══════════════════════════════════════════ */}
      <section className="section-wrap" style={{ maxWidth: "100%", padding: "64px 32px 16px" }}>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 32, gap: 16, flexWrap: "wrap" }}>
          <div>
            <p className="section-label" style={{ color: "#f97316", marginBottom: 8 }}>Featured</p>
            <h2 style={{ fontSize: "clamp(22px,3vw,30px)", fontWeight: 700, color: "#1c1917", lineHeight: 1.2, fontFamily: "var(--font-serif)", margin: 0 }}>
              Articles to start with
            </h2>
            <p style={{ fontSize: "0.875rem", color: "#a8a29e", marginTop: 6 }}>Landmark articles every citizen should know.</p>
          </div>
          <button
            onClick={() => router.push("/user_articles")}
            className="see-all"
            style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.875rem", fontWeight: 600, color: "#78716c", whiteSpace: "nowrap", background: "none", border: "none", cursor: "pointer", transition: "color 0.18s" }}
          >
            View all Articles
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M3 7h8M7 3l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        <div className="articles-grid" style={{ gap: 20 }}>
          {loadingArticles
            ? Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)
            : featuredArticles.length === 0
            ? (
              <p style={{ fontSize: "0.875rem", color: "#a8a29e", gridColumn: "1/-1" }}>
                No featured articles yet. Mark some as featured from the admin panel.
              </p>
            )
            : featuredArticles
                .slice()
                .sort((a, b) => a.articleNumber.localeCompare(b.articleNumber))
                .map((a, idx) => {
                const theme  = articleCardPalette[idx % articleCardPalette.length];
                const color  = theme.color;
                const bg     = theme.bg;
                const border = theme.border;
                const slug   = articleNumberToSlug(a.articleNumber);

                return (
                  <div
                    key={a.id}
                    className="article-card"
                    style={{ borderRadius: 16, padding: "24px 28px", background: bg, border: `1px solid ${border}`, "--card-accent": color, "--card-shadow": theme.shadow } as CSSProperties}
                    onClick={() => router.push(`/user_articles/${slug}`)}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
                      <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.12em", padding: "6px 12px", borderRadius: 999, background: bg, color, border: `1px solid ${border}` }}>
                        {a.part?.title ?? "Constitution"}
                      </span>
                      <span style={{ fontSize: "1.875rem", fontWeight: 700, lineHeight: 1, fontFamily: "var(--font-display)", color, opacity: 0.15 }}>
                        {idx + 1}
                      </span>
                    </div>
                    <div style={{ marginBottom: 4 }}>
                      <span style={{ fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.08em", color }}>{a.articleNumber}</span>
                    </div>
                    <h3 style={{ fontSize: "clamp(16px,2vw,20px)", fontWeight: 700, color: theme.text, marginBottom: 12, lineHeight: 1.25, fontFamily: "var(--font-serif)" }}>{a.title}</h3>
                    <p style={{ fontSize: "0.875rem", color: "#57534e", lineHeight: 1.6, marginBottom: 24, display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                      {a.shortSummary ?? a.simpleExplanation ?? ""}
                    </p>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.75rem", fontWeight: 600, color }}>
                      Read article
                      <svg className="article-arrow" width="13" height="13" viewBox="0 0 14 14" fill="none">
                        <path d="M3 7h8M7 3l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                  </div>
                );
              })}
        </div>
      </section>

      {/* ══════════════════════════════════════════
           IMPORTANT AMENDMENTS
      ══════════════════════════════════════════ */}
      <section className="section-wrap" style={{ maxWidth: "100%", padding: "64px 32px 16px" }}>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 32, gap: 16, flexWrap: "wrap" }}>
          <div>
            <p className="section-label" style={{ color: "#f97316", marginBottom: 8 }}>Timeline</p>
            <h2 style={{ fontSize: "clamp(22px,3vw,30px)", fontWeight: 700, color: "#1c1917", lineHeight: 1.2, fontFamily: "var(--font-serif)", margin: 0 }}>
              Important Amendments
            </h2>
            <p style={{ fontSize: "0.875rem", color: "#a8a29e", marginTop: 6 }}>Key moments that shaped the Constitution.</p>
          </div>
          <button
            onClick={() => router.push("/user_amendments")}
            className="see-all"
            style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.875rem", fontWeight: 600, color: "#78716c", whiteSpace: "nowrap", background: "none", border: "none", cursor: "pointer", transition: "color 0.18s" }}
          >
            See full timeline
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M3 7h8M7 3l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        <div className="amendments-grid" style={{ gap: 16 }}>
          {loadingAmendments
            ? Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)
            : displayAmendments.map((a) => {
                const palette = getPaletteForId(a.id);
                const slug    = amendmentNumberToSlug(a.number);
                return (
                  <div
                    key={a.id}
                    className="amend-card"
                    style={{ background: "#fff", borderRadius: 16, padding: "20px 24px", display: "flex", flexDirection: "column", gap: 16, border: "1px solid #f1cf9e" }}
                    onClick={() => router.push(`/user_amendments/${slug}`)}
                  >
                    {/* Year chip + number watermark */}
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <span style={{ fontSize: "0.75rem", fontWeight: 700, padding: "6px 12px", borderRadius: 999, background: palette.bg, color: palette.color, border: `1px solid ${palette.border}` }}>
                        {a.year}
                      </span>
                      <span style={{ fontSize: "2.5rem", fontWeight: 700, lineHeight: 1, fontFamily: "var(--font-display)", color: palette.color, opacity: 0.1 }}>
                        {a.number}
                      </span>
                    </div>

                    {/* Left accent bar */}
                    <div style={{ paddingLeft: 12, borderLeft: `3px solid ${palette.color}` }}>
                      <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 4, color: palette.color }}>
                        {a.number} Amendment
                      </p>
                      <h3 style={{ fontSize: "0.9375rem", fontWeight: 700, color: "#1c1917", lineHeight: 1.3, margin: 0 }}>{a.title}</h3>
                    </div>

                    {/* Summary */}
                    <p style={{ fontSize: "0.75rem", color: "#78716c", lineHeight: 1.6, flex: 1 }}>{a.summary}</p>

                    {/* CTA */}
                    <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: "0.75rem", fontWeight: 600, color: palette.color, marginTop: "auto" }}>
                      Learn more
                      <svg className="amend-arrow" width="13" height="13" viewBox="0 0 14 14" fill="none">
                        <path d="M3 7h8M7 3l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                  </div>
                );
              })}
        </div>
      </section>

      {/* ══════════════════════════════════════════
           TESTIMONIALS
      ══════════════════════════════════════════ */}
      <TestimonialsSection />

      <div style={{ paddingBottom: 64 }} />
    </>
  );
}