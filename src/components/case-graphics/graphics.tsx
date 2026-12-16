import type { CSSProperties, JSX } from "react";
import { Bar, DayBars, Graphic, fmt, fmtM, type Day } from "./kit";

// One infographic per case study, each built around what was specific to that campaign.
// Dashboard campaigns use daily totals from content_items (views of clips posted that day),
// checked Dec 16, 2026. BRAVE CF, Alex Schor and Rob The Bank use their final campaign numbers.

const DASH = "Source: NovaEyes campaign dashboard, checked December 2026. Each day shows the clips posted that day and the views those clips went on to get.";
const FINAL = "Source: final NovaEyes campaign tracking.";

const days = (rows: [string, number, number][]): Day[] => rows.map(([label, clips, views]) => ({ label, clips, views }));

/* Oktagon MMA: the broadcast window decided the shape of the campaign. */
const OKTAGON = days([
  ["Sep 24", 127, 122_066], ["Sep 25", 143, 333_836], ["Sep 26", 173, 959_363], ["Sep 27", 223, 1_408_765],
  ["Sep 28", 176, 1_040_604], ["Sep 29", 182, 1_554_618], ["Sep 30", 248, 1_300_349], ["Oct 1", 287, 1_806_946],
  ["Oct 2", 354, 431_592], ["Oct 3", 347, 6_489_516], ["Oct 4", 531, 676_724], ["Oct 5", 507, 1_174_190],
  ["Oct 6", 457, 1_148_077], ["Oct 7", 454, 648_973], ["Oct 8", 405, 806_186], ["Oct 9", 273, 501_752],
  ["Oct 10", 202, 240_414], ["Oct 11", 148, 128_743], ["Oct 12", 60, 61_245],
]);

function Oktagon() {
  const after = OKTAGON.slice(9).reduce((s, d) => s + d.views, 0);
  const total = OKTAGON.reduce((s, d) => s + d.views, 0);
  return (
    <Graphic
      id="graphic"
      title="The fight footage window shaped the whole campaign"
      takeaway={
        <p>
          The broadcaster held the biggest fight footage for seven days after Oktagon 94. Once it was free on October 3, clips posted from
          that day on brought {fmtM(after)} views, {Math.round((after / total) * 100)}% of the campaign.
        </p>
      }
      source={DASH}
    >
      <DayBars
        days={OKTAGON}
        label={`Views from clips posted each day, September 24 to October 12, 2026. Peak on October 3 with ${fmtM(6_489_516)} views.`}
        phases={[
          { from: 0, to: 1, label: "Build-up" },
          { from: 2, to: 8, label: "Fight night, footage held by the broadcaster" },
          { from: 9, to: 18, label: "Fight footage free to use", hot: true },
        ]}
        marks={[
          { at: 2, title: "Fight night", detail: "Oktagon 94 at Deutsche Bank Park, Frankfurt. The biggest fight footage stayed with the broadcaster for seven days." },
          { at: 9, title: "Day 7", detail: "Clips posted on the first free day brought 6.49M views. One YouTube Short alone reached 5,788,676." },
        ]}
      />
    </Graphic>
  );
}

/* BRAVE CF: three programs feeding one event. */
const BRAVE = [
  { name: "View rewards program", what: "Archive, president and BRAVE 100 build-up clips, paid per view", views: 43_463_970, clips: 3_815, paid: 6_025, cpm: "$0.14" },
  { name: "Creator collaborations", what: "Trailer and CGI challenges with WernerVFX and Florin Flammer", views: 6_699_359, clips: 553, paid: 2_850, cpm: "$0.43" },
  { name: "The Clip Games", what: "Live clipping on fight night, ranked on points, fixed payouts", views: 1_836_671, clips: 879, paid: 2_200, cpm: "$1.20" },
];

function Brave() {
  const views = 52_131_046;
  const maxClips = Math.max(...BRAVE.map((p) => p.clips));
  const maxPaid = Math.max(...BRAVE.map((p) => p.paid));
  return (
    <Graphic
      id="graphic"
      title="Three programs, one fight night"
      takeaway={
        <p>
          BRAVE 100 on November 7, 2025 was the biggest event in BRAVE&apos;s history. Three programs ran side by side in the six weeks before
          it, each built for a different job: reach, creative quality and speed on the night.
        </p>
      }
      source={`${FINAL} Revenue impact is an estimate across BRAVE 100 and BRAVE 101.`}
    >
      <p className="text-sm text-muted">Share of the {fmtM(views, 1)} views</p>
      <div className="mt-2 flex h-4 overflow-hidden rounded-full" role="img" aria-label="Share of views by program: view rewards 84%, creator collaborations 13%, Clip Games 4%">
        {BRAVE.map((p, i) => (
          <div
            key={p.name}
            style={{ width: `${(p.views / views) * 100}%` }}
            className={i === 0 ? "bg-accent" : i === 1 ? "bg-accent/55" : "bg-accent/25"}
          />
        ))}
      </div>
      <ul className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
        {BRAVE.map((p, i) => (
          <li key={p.name} className="min-w-0 border-t border-line pt-5">
            <span aria-hidden className={`block h-1.5 w-8 rounded-full ${i === 0 ? "bg-accent" : i === 1 ? "bg-accent/55" : "bg-accent/25"}`} />
            <p className="mt-4 font-display text-lg font-semibold">{p.name}</p>
            <p className="mt-1 min-h-[2lh] text-sm leading-relaxed text-muted">{p.what}</p>
            <div className="mt-5 space-y-4">
              <Bar label="Views" value={fmtM(p.views)} share={p.views / BRAVE[0].views} strong={i === 0} />
              <Bar label="Clips" value={fmt(p.clips)} share={p.clips / maxClips} />
              <Bar label="Paid out" value={`$${fmt(p.paid)}`} share={p.paid / maxPaid} />
            </div>
            <p className="mt-5 flex items-baseline justify-between text-sm">
              <span className="text-muted">Per 1,000 views</span>
              <span className="font-display text-2xl font-bold tabular-nums">{p.cpm}</span>
            </p>
          </li>
        ))}
      </ul>
      <div className="mt-10 flex flex-col gap-4 rounded-xl bg-accent/[0.07] px-5 py-5 ring-1 ring-accent/25 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm leading-relaxed text-fg/85">
          Together: {fmt(52_131_046)} views from {fmt(5_247)} clips at $0.21 per 1,000 views, in the six weeks to BRAVE 100.
        </p>
        <p className="shrink-0 text-right">
          <span className="block font-display text-3xl font-bold tabular-nums">$700K</span>
          <span className="text-xs text-muted">estimated revenue impact</span>
        </p>
      </div>
    </Graphic>
  );
}

/* Alex Schor: formats in, listeners out. */
const ALEX_FORMATS = ["Music edits with his songs", "Sports, car and movie edits", "Streamer reactions", "Mentality edits", "Hook reactions", "Hot takes"];

function Alex() {
  const stages = [
    { value: "6", label: "repeatable formats" },
    { value: fmt(2_444), label: "clips across Instagram, TikTok and YouTube" },
    { value: "189.9M", label: "views, every clip tagging Alex and naming the song" },
  ];
  return (
    <Graphic
      id="graphic"
      title="How 2,444 clips turned into Spotify listeners"
      takeaway={
        <p>
          Many clips carried Alex&apos;s own songs and lyrics, with the track named in the caption. So the views did not stop at awareness: his
          Spotify monthly listeners almost quadrupled.
        </p>
      }
      source={FINAL}
    >
      <ol className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {stages.map((s, i) => (
          <li key={s.label} className="relative min-w-0 border-l-2 border-accent/40 pl-4 md:border-t-2 md:border-l-0 md:pt-4 md:pl-0">
            <span className="sr-only">Stage {i + 1}: </span>
            <p className="font-display text-4xl font-bold tracking-tight tabular-nums">{s.value}</p>
            <p className="mt-1 text-sm leading-relaxed text-muted">{s.label}</p>
            {i === 0 && (
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {ALEX_FORMATS.map((f) => (
                  <li key={f} className="rounded-full border border-line px-2.5 py-1 text-xs text-fg/80">
                    {f}
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
      <div className="mt-10 grid grid-cols-1 gap-8 border-t border-line pt-8 md:grid-cols-2">
        <div>
          <p className="font-display font-semibold">Spotify monthly listeners</p>
          <div className="mt-4 space-y-4">
            <Bar label="Before the campaign" value="170K" share={170 / 650} />
            <Bar label="About two months in" value="650K" share={1} strong />
          </div>
          <p className="mt-3 text-sm text-muted">3.8 times as many listeners.</p>
        </div>
        <div>
          <p className="font-display font-semibold">Alex Core fan pages, built from zero</p>
          <div className="mt-4 space-y-4">
            <Bar label="At launch" value="0" share={0} />
            <Bar label="After the campaign" value="670K" share={1} strong />
          </div>
          <p className="mt-3 text-sm text-muted">Followers across Instagram and TikTok.</p>
        </div>
      </div>
    </Graphic>
  );
}

/* Rob The Bank: a funnel that ends in sales, not views. */
function Rob() {
  const steps = [
    { value: "3", label: "content lines: motivation, his story, lifestyle", w: 100 },
    { value: "430", label: "hand-picked clips, each checked against his tone and look", w: 86 },
    { value: "9M+", label: "views on fan pages we built from scratch, led by RTB REELZ (4K+ followers, 2M+ likes)", w: 72 },
    { value: "Every page", label: "bio, caption and pinned comment pointing to his main Instagram and product links", w: 58 },
  ];
  return (
    <Graphic
      id="graphic"
      title="Built for sales, not views"
      takeaway={<p>Rob&apos;s campaign was the opposite of a volume play. Fewer clips, tighter control, and every page built to move people one step closer to buying.</p>}
      source={`${FINAL} Revenue impact from digital product sales, April to July 2025.`}
    >
      <ol className="flex flex-col items-center gap-2">
        {steps.map((s, i) => (
          <li
            key={s.value}
            style={{ "--w": `${s.w}%` } as CSSProperties}
            className="flex w-full min-w-0 flex-col gap-1 rounded-xl border border-line bg-bg px-4 py-4 text-center sm:w-[var(--w)] sm:flex-row sm:items-baseline sm:gap-4 sm:text-left"
          >
            <span className="sr-only">Step {i + 1}: </span>
            <span className="shrink-0 font-display text-2xl font-bold tabular-nums sm:w-32">{s.value}</span>
            <span className="text-sm leading-relaxed text-muted">{s.label}</span>
          </li>
        ))}
        <li className="w-full rounded-xl sm:w-[44%] sm:min-w-[15rem] bg-accent/[0.1] px-4 py-5 text-center ring-1 ring-accent/40 shadow-[0_0_30px_rgb(var(--glow)/0.18)]">
          <span className="block font-display text-3xl font-bold tabular-nums">$186K to $267K</span>
          <span className="text-sm text-fg/80">in revenue impact</span>
        </li>
      </ol>
    </Graphic>
  );
}

/* Ahmed Amwell: a catalog turned into a daily production line. */
const AHMED = days([
  ["Apr 25", 5, 10_235], ["Apr 26", 47, 160_318], ["Apr 27", 63, 168_582], ["Apr 28", 88, 353_382], ["Apr 29", 99, 211_927],
  ["Apr 30", 96, 256_015], ["May 1", 97, 402_382], ["May 2", 91, 781_802], ["May 3", 87, 239_541], ["May 4", 102, 388_350],
  ["May 5", 107, 437_702], ["May 6", 95, 460_868], ["May 7", 105, 610_208], ["May 8", 93, 401_434], ["May 9", 70, 909_109],
  ["May 10", 67, 234_590], ["May 11", 69, 495_977], ["May 12", 43, 425_673], ["May 13", 54, 391_293], ["May 14", 51, 117_943],
  ["May 15", 49, 174_840], ["May 16", 42, 178_949], ["May 17", 35, 97_034], ["May 18", 19, 52_253], ["May 19", 24, 34_791],
  ["May 20", 3, 4_972],
]);

function Ahmed() {
  return (
    <Graphic
      id="graphic"
      title="An existing YouTube catalog, turned into 100 clips a day"
      takeaway={<p>Nothing new was filmed. Clippers worked through Ahmed&apos;s supercar and business videos and reached full speed by day four.</p>}
      source={DASH}
    >
      <DayBars
        days={AHMED}
        metric="clips"
        label="Clips posted each day, April 25 to May 20, 2026. Around 90 to 107 a day from April 28 to May 8."
        phases={[
          { from: 0, to: 2, label: "Ramp-up" },
          { from: 3, to: 13, label: "Full speed, about 100 clips a day", hot: true },
          { from: 14, to: 25, label: "Wind-down" },
        ]}
        marks={[
          { at: 0, title: "Day 1", detail: "5 clips on the first day." },
          { at: 14, title: "Best day", detail: "Clips posted on May 9 brought 909,109 views, including the top Short at 425,565." },
        ]}
      />
      <div className="mt-10 grid grid-cols-1 gap-8 border-t border-line pt-8 md:grid-cols-2">
        <div>
          <p className="font-display font-semibold">Clips</p>
          <div className="mt-4 space-y-4">
            <Bar label="Approved and paid" value="150" share={150 / 1_701} strong />
            <Bar label="Never paid" value={fmt(1_551)} share={1_551 / 1_701} />
          </div>
        </div>
        <div>
          <p className="font-display font-semibold">Views they brought in</p>
          <div className="mt-4 space-y-4">
            <Bar label="From paid clips" value={fmtM(3_804_410)} share={3_804_410 / 4_195_760} strong />
            <Bar label="From clips never paid" value={fmtM(4_195_760)} share={1} />
          </div>
        </div>
      </div>
      <p className="mt-4 text-sm text-muted">More than half of the 8M views came from clips that cost nothing.</p>
    </Graphic>
  );
}

/* Family Ties: five episodes, every clip as a square. 57 x 19 = 1,083. */
const FT_EPISODES = ["EP 8, Big Zuu", "EP 13, JME", "EP 29, Harry Pinero", "EP 30, Max Khadar", "EP 42, Calfreezy"];

function FamilyTies() {
  const COLS = 57;
  const units: ("top" | "tiktok" | "ig")[] = [
    ...Array<"top">(10).fill("top"),
    ...Array<"tiktok">(654 - 8).fill("tiktok"),
    ...Array<"ig">(429 - 2).fill("ig"),
  ];
  const path = (kind: string) =>
    units
      .map((u, i) => (u === kind ? `M${(i % COLS) * 10} ${Math.floor(i / COLS) * 10}h8v8h-8z` : ""))
      .join("");
  const rows = Math.ceil(units.length / COLS);
  return (
    <Graphic
      id="graphic"
      title="Five episodes became 1,083 clips"
      takeaway={
        <p>
          Every square below is one clip. Most stayed small. The ten bright ones, eight of them on TikTok, brought in 53% of all{" "}
          {fmtM(7_235_433, 1)} views.
        </p>
      }
      source="Source: NovaEyes campaign dashboard, checked December 2026."
    >
      <ul className="flex flex-wrap gap-2">
        {FT_EPISODES.map((e) => (
          <li key={e} className="rounded-full border border-line bg-bg px-3 py-1.5 text-xs text-fg/85">
            {e}
          </li>
        ))}
      </ul>
      <svg
        viewBox={`0 0 ${COLS * 10 - 2} ${rows * 10 - 2}`}
        role="img"
        aria-label="1,083 clips: 654 on TikTok and 429 on Instagram Reels. The top 10 clips brought 53% of the views."
        className="mt-6 w-full"
      >
        <path d={path("tiktok")} fill="rgb(59 130 246 / 0.45)" />
        <path d={path("ig")} fill="rgb(59 130 246 / 0.16)" />
        <path d={path("top")} fill="#93c5fd" style={{ filter: "drop-shadow(0 0 3px rgb(59 130 246))" }} />
      </svg>
      <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
        <li className="flex items-center gap-2">
          <span aria-hidden className="h-2.5 w-2.5 rounded-[2px] bg-[#93c5fd]" /> Top 10 clips: 3.86M views
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden className="h-2.5 w-2.5 rounded-[2px] bg-accent/45" /> TikTok: 654 clips, 5.08M views
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden className="h-2.5 w-2.5 rounded-[2px] bg-accent/[0.16]" /> Instagram Reels: 429 clips, 2.16M views
        </li>
      </ul>
    </Graphic>
  );
}

/* Sparkle: a small following, a reach two hundred times bigger. */
const SPARKLE = days([
  ["May 25", 10, 41_414], ["May 26", 32, 277_022], ["May 27", 41, 2_106_624], ["May 28", 33, 2_656_315], ["May 29", 3, 37_542],
]);

function Sparkle() {
  const followers = 27_000;
  const views = 5_118_917;
  const R = 120;
  const r = R * Math.sqrt(followers / views);
  return (
    <Graphic
      id="graphic"
      title="27,000 followers. 5.1 million views."
      takeaway={
        <p>
          When the campaign launched, Sparkle had about 27,000 Instagram followers. Two songs and 119 clips reached an audience about{" "}
          {Math.round(views / followers)} times that size, most of it in two days.
        </p>
      }
      source="Source: NovaEyes campaign dashboard, checked December 2026. Follower count at launch from the original NovaEyes case study."
    >
      <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="flex items-center gap-6">
          <svg viewBox={`0 0 ${R * 2} ${R * 2}`} className="w-40 shrink-0 sm:w-48" role="img" aria-label="Circles sized by audience: 27,000 followers inside 5.1 million views">
            <circle cx={R} cy={R} r={R - 1} fill="rgb(59 130 246 / 0.12)" stroke="rgb(59 130 246 / 0.6)" />
            <circle cx={R} cy={R * 2 - r - 1} r={r} fill="#93c5fd" />
          </svg>
          <dl className="space-y-4">
            <div>
              <dt className="text-sm text-muted">Instagram followers at launch</dt>
              <dd className="font-display text-2xl font-bold tabular-nums">27K</dd>
            </div>
            <div>
              <dt className="text-sm text-muted">Views from the campaign</dt>
              <dd className="font-display text-2xl font-bold tabular-nums">{fmtM(views, 1)}</dd>
            </div>
          </dl>
        </div>
        <DayBars
          days={SPARKLE}
          label="Views from clips posted each day, May 25 to 29, 2026. May 27 and 28 brought 93% of the views."
          phases={[
            { from: 0, to: 1, label: "Early clips" },
            { from: 2, to: 3, label: "93% of the views", hot: true },
          ]}
        />
      </div>
    </Graphic>
  );
}

/* Dardan: a slow start, then the formats clicked. */
const DARDAN = days([
  ["Sep 2", 4, 1_261], ["Sep 3", 12, 4_141], ["Sep 4", 15, 4_278], ["Sep 5", 28, 10_533], ["Sep 6", 43, 21_842], ["Sep 7", 30, 16_664],
  ["Sep 8", 24, 35_743], ["Sep 9", 10, 7_520], ["Sep 10", 26, 56_678], ["Sep 11", 12, 9_501], ["Sep 12", 11, 105_596], ["Sep 13", 10, 87_561],
  ["Sep 14", 19, 110_168], ["Sep 15", 15, 147_223], ["Sep 16", 10, 173_188], ["Sep 17", 19, 125_913], ["Sep 18", 10, 67_524], ["Sep 19", 46, 336_946],
  ["Sep 20", 36, 247_587], ["Sep 21", 32, 255_181], ["Sep 22", 60, 392_231], ["Sep 23", 39, 387_566], ["Sep 24", 36, 485_480], ["Sep 25", 12, 81_827],
]);

function Dardan() {
  return (
    <Graphic
      id="graphic"
      title="Ten slow days, then the song found its formats"
      takeaway={<p>The first ten days brought 168,161 views. Once the love-theme formats that matched the song were clear, the final week brought 2.19 million, 69% of the total.</p>}
      source={DASH}
    >
      <DayBars
        days={DARDAN}
        label="Views from clips posted each day, September 2 to 25, 2026. The final seven days brought 69% of the views."
        phases={[
          { from: 0, to: 9, label: "Finding the formats" },
          { from: 10, to: 16, label: "Formats found" },
          { from: 17, to: 23, label: "Final week: 69% of views", hot: true },
        ]}
      />
    </Graphic>
  );
}

export const caseGraphics: Record<string, () => JSX.Element> = {
  "oktagon-mma": Oktagon,
  "brave-cf": Brave,
  "alex-schor": Alex,
  "rob-the-bank": Rob,
  "ahmed-amwell": Ahmed,
  "family-ties": FamilyTies,
  sparkle: Sparkle,
  dardan: Dardan,
};

