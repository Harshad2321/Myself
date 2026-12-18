import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { skillGroups, skillProofs, type SkillGroup } from "../content";
import { Reveal, Section } from "./primitives";
import { useLive } from "../lib/live";
import { hapticTap } from "../lib/haptics";

// Analytics & BI first under Core / Primary Skills, followed by
// Technical / Engineering Skills.
const GROUP_ORDER = [
  "Data Analysis and Visualization",
  "Databases and Messaging",
  "Professional Skills",
  "Machine Learning and AI",
  "Generative AI and Agents",
  "Languages",
  "Backend and APIs",
  "Cloud and DevOps",
  "Data Structures and Algorithms",
  "Operating Systems and Networks",
  "System Design",
  "Web",
  "Testing and Practices",
];

const orderedGroups: SkillGroup[] = [...skillGroups].sort((a, b) => {
  const ia = GROUP_ORDER.indexOf(a.group);
  const ib = GROUP_ORDER.indexOf(b.group);
  return (ia === -1 ? GROUP_ORDER.length : ia) - (ib === -1 ? GROUP_ORDER.length : ib);
});

const TIERS: { key: SkillGroup["tier"]; title: string }[] = [
  { key: "core", title: "Core / Primary Skills" },
  { key: "technical", title: "Technical / Engineering Skills" },
];

const HEADLINE_TECHNICAL_GROUPS = new Set([
  "Machine Learning and AI",
  "Generative AI and Agents",
  "Languages",
]);

const slug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");

// Live GitHub byte-share for matching chips — a real usage indicator, not a
// self-rated level. Only shown when live/cached data has actually loaded.
function useLangPct(): Record<string, number> {
  const { github } = useLive();
  return useMemo(() => {
    const map: Record<string, number> = {};
    if (!github) return map;
    for (const lang of github.data.topLanguages) map[lang.name] = lang.pct;
    return map;
  }, [github]);
}

function SkillChip({ item }: { item: string }) {
  const proof = skillProofs[item];
  const langPct = useLangPct();
  // Combined TypeScript+JavaScript share for the "familiar" chip.
  const pct =
    item === "TypeScript/JavaScript (familiar)"
      ? (langPct["TypeScript"] ?? 0) + (langPct["JavaScript"] ?? 0) || undefined
      : langPct[item];
  const usage = pct && pct >= 1 ? pct : undefined;
  const usageLabel = usage ? (
    <span
      className="ml-1 font-mono text-[10px] font-bold text-accentcard"
      title={`${usage}% of public GitHub repo bytes (live)`}
    >
      ·{usage}%
    </span>
  ) : null;

  if (proof) {
    return (
      <a
        href={proof.href}
        title={`Proof: ${proof.note}`}
        aria-label={`${item} — evidence: ${proof.note}`}
        className="chip chip-proof px-2.5 py-1 text-xs"
      >
        {item}
        {usageLabel}
      </a>
    );
  }
  return (
    <span className="chip px-2.5 py-1 text-xs font-semibold">
      {item}
      {usageLabel}
    </span>
  );
}

// Each category renders as a terminal file block: ~/skills/<group>.txt with
// a comment header and the tools as chips. Orange-underlined chips carry a
// proof link to the project/experience/cert that uses them.
function SkillFile({ group }: { group: SkillGroup }) {
  return (
    <div className="term lift break-inside-avoid">
      <div className="term-head">
        <span className="term-dot" aria-hidden="true" />
        <span className="term-dot" aria-hidden="true" />
        <span className="term-dot" aria-hidden="true" />
        <span className="ml-2">~/skills/{slug(group.group)}.txt</span>
        <span className="ml-auto tok">×{group.items.length}</span>
      </div>
      <div className="term-body">
        <p className="tok"># {group.group}</p>
        <motion.ul
          className="mt-2 flex flex-wrap gap-2"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-40px" }}
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.02 } } }}
        >
          {group.items.map((item) => (
            <motion.li
              key={item}
              variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } }}
              transition={{ duration: 0.25 }}
            >
              <SkillChip item={item} />
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </div>
  );
}

export function Skills() {
  const [showAllTech, setShowAllTech] = useState(false);

  return (
    <Section id="skills" index="02" cmd="cat requirements.txt" title="Skills" alternate>
      <p className="mb-8 max-w-3xl text-sm font-semibold text-muted sm:text-base">
        Organized into core analytics &amp; business skills first, followed by supporting engineering
        and AI depth. Chips with an{" "}
        <span className="font-bold text-accent">orange underline</span> link to the project,
        experience bullet, or certification that proves them — hover for details.
      </p>
      <div className="space-y-12">
        {TIERS.map((tier) => {
          const tierGroups = orderedGroups.filter((g) => g.tier === tier.key);
          const primaryGroups =
            tier.key === "technical"
              ? tierGroups.filter((g) => HEADLINE_TECHNICAL_GROUPS.has(g.group))
              : tierGroups;
          const extraGroups =
            tier.key === "technical"
              ? tierGroups.filter((g) => !HEADLINE_TECHNICAL_GROUPS.has(g.group))
              : [];

          return (
            <div key={tier.key}>
              <Reveal>
                <h3 className="mb-5 font-display text-xl uppercase text-ink sm:text-2xl">
                  {tier.title}
                </h3>
              </Reveal>
              <div className="columns-1 gap-5 md:columns-2 lg:columns-3">
                {primaryGroups.map((group, gi) => (
                  <Reveal key={group.group} delay={(gi % 3) * 0.06} className="mb-5">
                    <SkillFile group={group} />
                  </Reveal>
                ))}
              </div>

              {extraGroups.length > 0 && (
                <div className="mt-2">
                  <AnimatePresence initial={false}>
                    {showAllTech && (
                      <motion.div
                        key="extra-tech-skills"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3, ease: "easeOut" }}
                        className="overflow-hidden"
                      >
                        <div className="columns-1 gap-5 pt-2 md:columns-2 lg:columns-3">
                          {extraGroups.map((group, gi) => (
                            <div key={group.group} className="mb-5">
                              <Reveal delay={(gi % 3) * 0.05}>
                                <SkillFile group={group} />
                              </Reveal>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <button
                    type="button"
                    aria-expanded={showAllTech}
                    onClick={() => {
                      hapticTap();
                      setShowAllTech((v) => !v);
                    }}
                    className="chip mt-2 px-4 py-2 text-sm font-bold"
                  >
                    {showAllTech
                      ? "Hide full technical skill list"
                      : `Show full technical skill list (${extraGroups.length} more categories)`}
                    <ChevronDown
                      className={`size-4 transition-transform duration-200 ${
                        showAllTech ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Section>
  );
}
