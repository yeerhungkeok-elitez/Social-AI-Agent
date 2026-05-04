import { useEffect, useRef, useState } from "react";
import "./App.css";

// ─── Constants ────────────────────────────────────────────────────────

const initialForm = {
  company: "",  industry: "",  service: "",  audience: "",
  platform: "LinkedIn",  goal: "Lead Generation",  topic: "",
  examples: "",  performance: "",
};

const initialMarket = {
  competitorLinks: "",  marketExamples: "",  keywords: "",
  country: "",  performanceNotes: "",
};

const initialLibraryForm = {
  source: "",  platform: "LinkedIn",  industry: "",
  contentType: "Educational",  hook: "",  postContent: "",  engagementNotes: "",
};

const CONTENT_TYPES = [
  "Educational", "Hook Post", "Story", "Carousel", "Poll",
  "CTA Post", "Testimonial", "Trend Reaction", "Case Study", "Behind the Scenes",
];

const PLATFORMS = ["LinkedIn", "TikTok", "Instagram", "XHS"];

const PLATFORM_COLORS = {
  LinkedIn:  { bg: "#e8f0fc", color: "#0a66c2" },
  TikTok:    { bg: "#f0f0f0", color: "#1a1a1a" },
  Instagram: { bg: "#fce4ee", color: "#c13584" },
  XHS:       { bg: "#ffe4e8", color: "#d40026" },
};

// V6
const STATUSES = ["Draft", "Review", "Approved", "Posted"];

const STATUS_CONFIG = {
  Draft:    { color: "#667085", bg: "#f1f3f8", border: "#d8dde8" },
  Review:   { color: "#d97706", bg: "#fef3c7", border: "#fde68a" },
  Approved: { color: "#2563eb", bg: "#eff6ff", border: "#bfdbfe" },
  Posted:   { color: "#16a34a", bg: "#f0fdf4", border: "#bbf7d0" },
};

const ASSET_META = {
  linkedInPost:    { contentType: "Long-form post"  },
  carouselOutline: { contentType: "Carousel"        },
  videoScript:     { contentType: "Video Script"    },
  xhsPost:         { contentType: "XHS Post"        },
  emailDM:         { contentType: "DM / Email"      },
  landingPageCTA:  { contentType: "Landing Page"    },
  leadMagnet:      { contentType: "Lead Magnet"     },
};

const CAL_CONTENT_TYPES = [
  "Long-form post", "Carousel", "Video Script", "XHS Post",
  "DM / Email", "Landing Page", "Lead Magnet",
  "Hook Post", "Story", "Poll", "Reel", "Educational",
  "Case Study", "Testimonial", "Thread",
];

const DIALOG_DEFAULT = {
  title: "", platform: "LinkedIn", contentType: "Long-form post",
  publishDate: "", status: "Draft", owner: "", notes: "", linkedReport: "",
};

// V8
const INITIAL_BRAND_PROFILE = {
  brandName: "", industry: "", services: "", targetAudience: "",
  brandTone: "", conversionGoal: "", websiteUrl: "", notes: "",
};

const WORKSPACE_COLORS = [
  "#3b82f6", "#8b5cf6", "#f59e0b", "#22c55e",
  "#ef4444", "#06b6d4", "#f97316", "#ec4899",
];

// V10
const MONITOR_TASK_DEFAULT = {
  name: "", description: "", frequency: "Weekly",
  owner: "", status: "Not Started", dueDate: "", notes: "",
};

const MONITOR_DEFAULT_TASKS = [
  { name: "Review competitor posts",         description: "Scan competitor profiles for new content and note standout posts.",           frequency: "Weekly" },
  { name: "Save top market examples",        description: "Add the best competitor posts and hooks to the Market Intelligence Library.", frequency: "Weekly" },
  { name: "Identify winning hooks",          description: "Note hooks that earned high engagement in your niche this week.",             frequency: "Weekly" },
  { name: "Identify content gaps",           description: "Look for topics competitors skip that your brand can own.",                   frequency: "Weekly" },
  { name: "Update content calendar",         description: "Add next-week posts to the calendar based on market signals.",               frequency: "Weekly" },
  { name: "Review performance results",      description: "Check this week's post metrics and update the Performance Tracker.",         frequency: "Weekly" },
  { name: "Generate next-week brief",        description: "Run the Weekly Review generator to produce a strategy brief for next week.", frequency: "Weekly" },
].map((t, i) => ({ ...MONITOR_TASK_DEFAULT, ...t, id: 0, owner: "", status: "Not Started", dueDate: "", notes: "", _template: true, _idx: i }));

function makeDefaultMonitorTasks(baseId) {
  return MONITOR_DEFAULT_TASKS.map((t, i) => {
    const { _template, _idx, ...rest } = t;
    return { ...rest, id: baseId + i + 1 };
  });
}

function makeWorkspace(name, id, color, overrides = {}) {
  return {
    id, name, color, isDefault: false,
    createdAt: new Date().toLocaleString(),
    brandProfile: { ...INITIAL_BRAND_PROFILE },
    form: { ...initialForm },
    market: { ...initialMarket },
    library: [], reports: [], calendar: [], perfRecords: [],
    monitorTasks: makeDefaultMonitorTasks(id),
    monitorReviews: [],
    campaigns: [],
    research: { ...RESEARCH_DEFAULT },
    ...overrides,
  };
}

function detectHookType(entry) {
  const h = (entry.hook || entry.postContent || "").toLowerCase();
  if (/^\d+[\s%]|statistics?|data shows|research says/i.test(h)) return "Data / Statistic";
  if (/\?/.test(h) && h.indexOf('?') < 80) return "Question Hook";
  if (/unpopular opinion|most people|nobody talks|stop doing|wrong about/i.test(h)) return "Contrarian";
  if (/i used to|last year|my experience|true story|case study|here's what happened/i.test(h)) return "Story / Experience";
  if (/how to|step [0-9]|framework|checklist|guide|template/i.test(h)) return "How-To / Framework";
  return "Thought Leadership";
}

function detectHookPattern(entry) {
  const map = {
    "Data / Statistic": "Leads with credibility — data stops the scroll and earns saves.",
    "Question Hook":    "Creates a curiosity gap that drives comments and click-throughs.",
    "Contrarian":       "Provokes debate and shares from audiences tired of generic advice.",
    "Story / Experience": "Builds trust through personal narrative and emotional connection.",
    "How-To / Framework": "Earns saves and follows — practical content readers return to.",
    "Thought Leadership": "Positions the brand as a credible voice worth following long-term.",
  };
  return map[detectHookType(entry)] || map["Thought Leadership"];
}

// V11 — Research Intelligence
const RESEARCH_DEFAULT = {
  websiteUrl: "",    servicePageUrl: "",  targetCountry: "",  knownCompetitors: "",
  discoveryMode: "Auto",  platforms: ["LinkedIn"],  depth: "Standard",
  websiteAnalysis: null,  competitorSuggestions: [],
  selectedCompetitors: [],  competitorAnalyses: [],
};

// V11 — Campaign Builder (partial — not yet active in UI)
const CAMPAIGN_OBJECTIVES = ["Awareness", "Thought Leadership", "Lead Generation", "Event Promotion", "Recruitment", "Product / Service Launch"];
const CAMPAIGN_STATUSES   = ["Planning", "Active", "Completed", "Paused"];
const CAMPAIGN_PLATFORMS  = ["LinkedIn", "XHS", "TikTok", "Instagram"];

const CAMPAIGN_DEFAULT = {
  name: "", objective: "Lead Generation", targetAudience: "", coreOffer: "",
  keyMessage: "", startDate: "", endDate: "", platforms: [],
  budget: "", owner: "", status: "Planning", notes: "",
  linkedCalIds: [], linkedPerfIds: [],
};

// V7
const PERF_DEFAULT = {
  calItemId: "", calItemTitle: "",
  platform: "LinkedIn", contentType: "Long-form post",
  hookUsed: "", ctaUsed: "", publishedDate: "",
  views: "", likes: "", comments: "", shares: "", saves: "", clicks: "", leads: "",
  notes: "",
};

// ─── Helpers ──────────────────────────────────────────────────────────

function getTone(platform) {
  const tones = {
    LinkedIn: "professional, insight-led and authority-building",
    XHS: "relatable, educational and visually friendly",
    TikTok: "fast, punchy and attention-driven",
    Instagram: "clear, visual and engagement-focused",
  };
  return tones[platform] || tones.LinkedIn;
}

function parseList(str, sep = /[,\n;]+/) {
  return str.split(sep).map(s => s.trim()).filter(Boolean);
}

function formatDate(dateStr) {
  if (!dateStr) return "No date";
  const d = new Date(dateStr + "T12:00:00");
  return d.toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}

function formatDateShort(dateStr) {
  if (!dateStr) return "—";
  const d = new Date(dateStr + "T12:00:00");
  return d.toLocaleDateString("en-US", { day: "numeric", month: "short" });
}

// ─── Performance Helpers ──────────────────────────────────────────────

const pn = v => parseFloat(v) || 0;

function calcEngRate(r) {
  const views = pn(r.views);
  if (!views) return null;
  return ((pn(r.likes) + pn(r.comments) + pn(r.shares) + pn(r.saves)) / views * 100).toFixed(1);
}

function calcCTR(r) {
  return pn(r.views) ? (pn(r.clicks) / pn(r.views) * 100).toFixed(2) : null;
}

function calcLeadRate(r) {
  return pn(r.clicks) ? (pn(r.leads) / pn(r.clicks) * 100).toFixed(1) : null;
}

function generateLearningInsights(records) {
  if (!records.length) return [];
  const withViews = records
    .filter(r => pn(r.views) > 0)
    .map(r => ({
      ...r,
      engRate: (pn(r.likes) + pn(r.comments) + pn(r.shares) + pn(r.saves)) / pn(r.views) * 100,
      ctrVal:  pn(r.clicks) / pn(r.views) * 100,
    }));

  const insights = [];

  const byPlatform = {};
  withViews.forEach(r => { (byPlatform[r.platform] = byPlatform[r.platform] || []).push(r.engRate); });
  const platRanked = Object.entries(byPlatform)
    .map(([p, arr]) => [p, arr.reduce((a, b) => a + b, 0) / arr.length])
    .sort((a, b) => b[1] - a[1]);
  if (platRanked.length >= 2) {
    insights.push(`Post more on ${platRanked[0][0]} — ${platRanked[0][1].toFixed(1)}% avg engagement vs ${platRanked[platRanked.length-1][1].toFixed(1)}% on ${platRanked[platRanked.length-1][0]}.`);
  } else if (platRanked.length === 1) {
    insights.push(`${platRanked[0][0]} is generating ${platRanked[0][1].toFixed(1)}% average engagement — continue investing in this platform.`);
  }

  const byType = {};
  withViews.forEach(r => { (byType[r.contentType] = byType[r.contentType] || []).push(r.engRate); });
  const typeRanked = Object.entries(byType)
    .map(([t, arr]) => [t, arr.reduce((a, b) => a + b, 0) / arr.length])
    .sort((a, b) => b[1] - a[1]);
  if (typeRanked.length > 0) {
    insights.push(`${typeRanked[0][0]} is your highest-engagement format at ${typeRanked[0][1].toFixed(1)}% — use it as your default for high-priority topics.`);
  }

  const sortedEng = [...withViews].sort((a, b) => b.engRate - a.engRate);
  if (sortedEng.length > 0 && sortedEng[0].hookUsed) {
    const h = sortedEng[0].hookUsed;
    insights.push(`Use this hook style more: "${h.length > 80 ? h.slice(0, 80) + "…" : h}" — your top-performing post by engagement.`);
  }

  const withLeadCTA = records.filter(r => pn(r.leads) > 0 && r.ctaUsed).sort((a, b) => pn(b.leads) - pn(a.leads));
  if (withLeadCTA.length > 0) {
    const c = withLeadCTA[0].ctaUsed;
    insights.push(`Best lead-generating CTA: "${c.length > 80 ? c.slice(0, 80) + "…" : c}" — ${pn(withLeadCTA[0].leads)} leads. Replicate this pattern.`);
  }

  const withCTR = withViews.filter(r => r.ctrVal > 0).sort((a, b) => b.ctrVal - a.ctrVal);
  if (withCTR.length > 0) {
    const label = withCTR[0].calItemTitle || withCTR[0].contentType;
    insights.push(`"${label.length > 60 ? label.slice(0, 60) + "…" : label}" achieved ${withCTR[0].ctrVal.toFixed(2)}% CTR — study its link placement and CTA phrasing.`);
  }

  const totalLeads = records.reduce((s, r) => s + pn(r.leads), 0);
  if (records.length >= 3) {
    const avg = (totalLeads / records.length).toFixed(1);
    if (parseFloat(avg) < 1) {
      insights.push(`Averaging ${avg} leads per post across ${records.length} posts — focus on stronger BOFU CTAs and direct offers.`);
    } else {
      insights.push(`Averaging ${avg} leads per post across ${records.length} posts — increase frequency on your best platform to scale results.`);
    }
  }

  return insights;
}

// ─── Rule-Based Engine ────────────────────────────────────────────────

function generateMarketPatterns(form, market) {
  const keywords = parseList(market.keywords);
  const country = market.country || "your target market";
  const industry = form.industry || "your industry";
  const platform = form.platform || "LinkedIn";
  const hasNotes = market.performanceNotes.length > 20;
  const platformInsight = {
    LinkedIn: "On LinkedIn, content that consistently outperforms leads with a counterintuitive statement in line 1, delivers a story or data point in lines 2–4, then closes with a clear practical takeaway. The first two lines determine whether anyone reads further.",
    TikTok: "On TikTok, the educational arc that works is: hook (1–2s) → problem agitation (5–10s) → solution reveal (remainder). Text overlays and on-trend audio increase completion rates significantly.",
    Instagram: "On Instagram, carousels with a high-contrast, curiosity-driven first slide generate 2–3x more saves than single-image posts. Saves are the highest-value engagement signal for algorithmic reach.",
    XHS: "On XHS, peer authenticity dramatically outperforms polished brand content. Specificity — exact prices, exact locations, exact outcomes — drives sharing behaviour more than production quality.",
  }[platform] || "On social platforms in your category, the content that builds trust fastest is the most specific, most human, and most consistent — not the most polished.";
  return [
    keywords.length > 0
      ? `The keywords "${keywords.slice(0, 3).join('", "')}" signal active market demand — your audience is already searching for answers in this space. Content aligned to these terms will reach an audience that is ready to engage.`
      : `In ${industry}, audiences are actively seeking credible, specific guidance. Generic content is rapidly losing ground to expert-led, evidence-backed insight from brands they already trust.`,
    platformInsight,
    `In ${country}, ${industry} decision-makers typically consume professional content during morning windows (7–9am) and late afternoon (5–7pm). Posting consistently at these windows generates stronger early engagement velocity, which signals the algorithm to amplify reach.`,
    `Across ${industry} on ${platform}, content framed around human, relatable problems significantly outperforms product-led content. Emotion builds the audience; specificity and logic convert them.`,
    hasNotes
      ? "Your existing performance data is one of the most underutilised strategy inputs available. Doubling down on what already resonates — even slightly — compounds much faster than constantly testing new formats."
      : `Consistency remains the most underutilised lever in content strategy. Publishing the same content type at the same cadence trains both the algorithm and your audience to expect and look for you.`,
  ];
}

function generateContentGaps(form, market) {
  const links = parseList(market.competitorLinks, /\n/);
  const industry = form.industry || "your industry";
  const topic = form.topic || "this topic";
  return [
    `The majority of competitors in ${industry} publish content that is product-first, not problem-first — leading with features and services rather than the audience's actual pain. This is the single most exploitable gap in your competitive set.`,
    `Quantifying the cost of inaction is almost entirely absent from competitor content. "What does it actually cost your business NOT to address ${topic}?" is a high-converting angle that very few brands use well.`,
    `Competitor content tends to project only polished success — not process or vulnerability. Authentic behind-the-scenes, founder-voice, and candid lessons-learned content represents a significant untapped white space.`,
    `Multi-part educational series — a framework delivered across 4–5 consecutive posts — is largely absent from most competitive sets. Owning a consistent series builds appointment-viewing habits and meaningfully increases return-visit rates.`,
    links.length > 0
      ? `From reviewing ${links.length} competitor profile${links.length > 1 ? "s" : ""}: the consistent pattern is high promotion, low education, minimal community engagement, and almost no real dialogue with the audience — making it straightforward to stand out through genuine value and authentic interaction.`
      : `Without specific competitor data, the safest assumption is that most players in ${industry} are under-investing in community building — responding to comments, engaging others' content, and creating genuine two-way relationships.`,
  ];
}

function generateTrendingThemes(form, market) {
  const kws = parseList(market.keywords);
  const industry = form.industry || "your industry";
  const country = market.country || "the region";
  return [
    { theme: kws[0] || `${industry} transformation`, momentum: "High", signal: "Search and social engagement trending upward", why: `Audiences in ${country} are actively trying to make sense of this shift. Content that provides clear direction is being saved and shared at elevated rates compared to category averages.`, angle: "Lead with a strong, specific point of view. Your audience already has generic summaries. Tell them what it means for their situation, specifically." },
    { theme: kws[1] || "Cost efficiency and measurable ROI", momentum: "High", signal: "Budget scrutiny environment intensifying", why: "Decision-makers are under increasing pressure to justify every investment. Content that ties your solution to concrete, measurable business outcomes significantly outperforms awareness-only content.", angle: "Lead with real numbers, case results, or before/after comparisons. Specificity converts. Vague value propositions get scrolled past." },
    { theme: kws[2] || "Talent and capability development", momentum: "Medium", signal: "Structural workforce shifts ongoing", why: `Long-term changes in ${industry} are creating anxiety about staying relevant and competitive. Audiences consistently gravitate toward content that offers a clear, actionable path forward.`, angle: `Frame ${form.company || "your brand"} as the guide that helps navigate uncertainty — a thinking partner, not just a service provider.` },
    { theme: "Transparency and trust", momentum: "Medium", signal: "Rising audience scrutiny of brand claims", why: "Audiences have become significantly more sceptical of polished brand content. Brands that openly share their methodology, mistakes, and honest learnings are building trust faster.", angle: "Vulnerability in content is now a differentiation strategy. Show the thinking behind your work — not only the outcome." },
  ];
}

function generateContentOpportunities(form, market) {
  const platform = form.platform || "LinkedIn";
  const topic = form.topic || "your topic";
  const company = form.company || "Your Company";
  const industry = form.industry || "your industry";
  const kws = parseList(market.keywords);
  const formatHint = { LinkedIn: "Carousel or document post (highest organic reach on platform)", TikTok: "60-second structured video series with text overlays", Instagram: "Reels for reach, carousels for saves and depth", XHS: "Image-led carousel with lifestyle context and specific details" }[platform] || "Carousel or long-form post";
  return [
    { title: `Own the "${topic}" Framework`, priority: "High", desc: `Develop a proprietary, named framework for understanding or solving ${topic}. Give it a memorable name. Publish it as a cornerstone piece. This becomes your intellectual property — every future post can reference and reinforce it.`, format: formatHint, effort: "High — one-time investment, long-term compounding returns" },
    { title: "Weekly Market Commentary", priority: "High", desc: `A recurring post on the same day each week reacting to a news story, trend, or market observation in ${industry} with ${company}'s original perspective. Builds appointment-viewing habits and trains the algorithm to expect consistency.`, format: platform === "LinkedIn" ? "Long-form text post (Tue or Thu)" : "Short-form video or thread", effort: "Medium — 1 post per week, high cumulative audience effect" },
    { title: "Human Story Series", priority: "High", desc: `Competitors are avoiding this format entirely. Employee journeys, real client breakthroughs, and unfiltered founder reflections are the highest-converting underutilised content format in ${industry}. People buy from people.`, format: "Any — written, photo, or short video", effort: "Medium — requires editorial commitment and genuine openness" },
    { title: kws[0] ? `"${kws[0]}" Original Data Post` : "Original Research or Survey Post", priority: "Medium", desc: `Survey your network or compile original insights on ${kws[0] || topic}. Publish the findings with clear visual presentation. Original data is the most-shared content type in professional contexts — it gives others a reason to cite and tag you.`, format: platform === "LinkedIn" ? "Poll → insight post → downloadable PDF report" : "Data carousel or infographic Reel", effort: "Medium — requires data collection, very high distribution ROI" },
  ];
}

function generate30DayCalendar(form, market) {
  const platform = form.platform || "LinkedIn";
  const topic = form.topic || "your topic";
  const industry = form.industry || "your industry";
  const audience = form.audience || "your audience";
  const company = form.company || "Your Company";
  const country = market.country || "your market";
  const fmts = { LinkedIn: ["Long-form post", "Carousel", "Poll", "Insight post", "Video post"], TikTok: ["Educational video", "Story video", "Tutorial video", "Trend video", "POV video"], Instagram: ["Reel", "Carousel", "Story series", "Single post", "Collab Reel"], XHS: ["Lifestyle carousel", "Educational post", "Review post", "Tutorial post", "Community post"] }[platform] || ["Long-form post", "Carousel", "Poll", "Insight post", "Video"];
  return [
    { week: 1, theme: "Awareness & Problem Framing", accent: "#3b82f6", goal: "Surface the problem. Capture attention from cold and warm audiences.", posts: [
      { day: "Mon", type: "Market Trend", format: fmts[0], content: `The state of ${topic} in ${country} — what is actually changing right now` },
      { day: "Tue", type: "Problem", format: fmts[1], content: `5 signs ${audience} are underestimating the real impact of ${topic}` },
      { day: "Wed", type: "Engagement", format: fmts[2], content: `Poll: What is the biggest barrier to fixing ${topic} in your organisation?` },
      { day: "Thu", type: "Insight", format: fmts[0], content: `Why the traditional approach to ${topic} no longer works in ${industry}` },
      { day: "Fri", type: "Authority", format: fmts[3], content: `What we have observed working with ${industry} companies on this exact challenge` },
    ]},
    { week: 2, theme: "Education & Framework", accent: "#8b5cf6", goal: "Build trust by teaching. Position the brand as the expert guide.", posts: [
      { day: "Mon", type: "Framework", format: fmts[1], content: `The 3-step framework ${audience} can use to evaluate their ${topic} approach` },
      { day: "Tue", type: "Myth-busting", format: fmts[0], content: `5 misconceptions about ${topic} — and what is actually true` },
      { day: "Wed", type: "Market Insight", format: fmts[0], content: `How leading companies in ${country} are rethinking their approach to ${topic}` },
      { day: "Thu", type: "Value", format: fmts[1], content: `The ${topic} readiness checklist every ${audience} should run through right now` },
      { day: "Fri", type: "Standard-setting", format: fmts[0], content: `What "done well" actually looks like: setting a measurable standard for ${topic}` },
    ]},
    { week: 3, theme: "Authority & Social Proof", accent: "#f59e0b", goal: "Convert trust into credibility. Show evidence. Earn the right to be believed.", posts: [
      { day: "Mon", type: "Case Study", format: fmts[0], content: `Case breakdown: How ${company} helped a client address ${topic} — the full story` },
      { day: "Tue", type: "Social Proof", format: fmts[1], content: `Before and after: What genuinely changes when ${topic} is solved properly` },
      { day: "Wed", type: "Engagement", format: fmts[2], content: `Community question: What would you prioritise first when tackling ${topic}?` },
      { day: "Thu", type: "Thought Leadership", format: fmts[0], content: `Where ${industry} is heading on ${topic}: our honest perspective on the next 12 months` },
      { day: "Fri", type: "Expert Insight", format: fmts[0], content: `Lessons from 50+ ${industry} client conversations on ${topic}` },
    ]},
    { week: 4, theme: "Conversion & Next Action", accent: "#22c55e", goal: "Convert engaged followers into warm leads. Make it easy to take the next step.", posts: [
      { day: "Mon", type: "Pain → CTA", format: fmts[0], content: `Is ${topic} costing your company more than you realise? Here is how to find out` },
      { day: "Tue", type: "Buyer Education", format: fmts[1], content: `3 questions to ask before committing to any ${topic} solution` },
      { day: "Wed", type: "ROI", format: fmts[0], content: `The ROI of getting ${topic} right — a practical breakdown with real numbers` },
      { day: "Thu", type: "Enablement", format: fmts[0], content: `How to start addressing ${topic} in 30 days — a practical first-step guide` },
      { day: "Fri", type: "Direct CTA", format: fmts[3], content: `Ready to move forward on ${topic}? Here is how ${company} can support you` },
    ]},
  ];
}

function generateLeadFunnel(form) {
  const goal = form.goal || "Lead Generation";
  const platform = form.platform || "LinkedIn";
  const topic = form.topic || "your topic";
  const company = form.company || "Your Company";
  const audience = form.audience || "your audience";
  const platformDistribution = { LinkedIn: "Pin your best lead magnet CTA post to the top of your profile. Add a soft CTA in the final line of every educational post. Move warm leads from comments to DMs, and from DMs to email or a discovery call.", TikTok: "Direct followers to your bio link. Use pinned videos as evergreen lead capture. Respond to every comment in the first 60 minutes — early engagement dramatically increases reach.", Instagram: "Use Story link stickers and bio link together. DM anyone who saves or comments on your conversion posts. Use Reels for TOFU reach, carousels for MOFU depth.", XHS: "Include a clear, natural CTA in every post caption. Leverage comment replies to build rapport. Authentic DM conversations convert better than formal outreach in this ecosystem." }[platform] || "Include a discoverable next step in every post. Move engaged followers from public interaction to private conversation (DM, email) as early as appropriate.";
  const goalAlignment = { "Lead Generation": "Your goal is Lead Generation — prioritise MOFU and BOFU content (60%) over pure awareness (40%). Every post should have a discoverable next step, even if subtle. Conversion happens through repetition and trust.", "Thought Leadership": "Your goal is Thought Leadership — prioritise TOFU and MOFU content (70%). Lead with original perspectives, frameworks, and market observations. Qualified leads follow genuine, consistent credibility.", "Awareness": "Your goal is Awareness — prioritise TOFU content heavily (75%). Optimise for reach, shares, and saves rather than direct CTA clicks. Build the audience first; commercial outcomes will follow naturally." }[goal] || "Align your content ratio to your primary goal — awareness, trust-building, and conversion each require a different content mix and different success metrics.";
  return {
    stages: [
      { label: "TOFU", name: "Awareness", color: "#3b82f6", bg: "#eff6ff", objective: `Capture attention from cold ${audience} who do not yet know ${company}`, content: "Hook posts, contrarian takes, industry stats, trend reactions", action: "Follow, like, comment, share with their network", kpi: "Reach, impressions, follower growth rate" },
      { label: "MOFU", name: "Consideration", color: "#8b5cf6", bg: "#f5f3ff", objective: `Build enough trust that ${audience} views ${company} as a credible option worth exploring`, content: "Frameworks, how-to guides, case studies, expert Q&As, comparisons", action: "Save post, visit profile, click bio link, DM, download resource", kpi: "Saves, profile visits, link clicks, DM volume" },
      { label: "BOFU", name: "Conversion", color: "#22c55e", bg: "#f0fdf4", objective: `Convert warm, engaged audience members into qualified leads or booked conversations`, content: "Testimonials, direct offers, consultation invites, results-led CTA posts", action: "Book a call, submit enquiry form, reply to a CTA post", kpi: "Consultation bookings, form submissions, enquiry DMs received" },
    ],
    leadMagnet: `Build a downloadable resource around "${topic}" — a checklist, diagnostic quiz, or short actionable guide that ${audience} can use immediately. Offer it for free in exchange for an email address or a DM.`,
    distribution: platformDistribution,
    goalNote: goalAlignment,
  };
}

// ─── Content Asset Generator ──────────────────────────────────────────

function generateContentAssets(form, market) {
  const company = form.company || "Your Company";
  const industry = form.industry || "your industry";
  const service = form.service || "your service";
  const audience = form.audience || "your target audience";
  const topic = form.topic || "this topic";
  const platform = form.platform || "LinkedIn";

  const linkedInPost = `Most ${industry} companies are still approaching ${topic} the wrong way.\n\nHere's what we've learned after working with dozens of teams on this exact challenge:\n\nThe problem isn't effort. It's direction.\n\nWhen companies try to fix ${topic}, they typically focus on:\n→ Symptoms, not root causes\n→ Short-term fixes, not sustainable systems\n→ Generic solutions, not context-specific approaches\n\nThe ones who get it right do something different.\n\nThey start by understanding exactly where the gap is — before buying anything, hiring anyone, or launching a new initiative.\n\nThat's the shift. Diagnosis before prescription.\n\nIf you're responsible for ${topic} at your company and want a clear framework for thinking about this, drop a comment or send us a message.\n\nWe've built a free diagnostic guide that's helped our clients get clarity fast.\n\n#${industry.replace(/[\s/]+/g, "")} #${topic.replace(/[\s/]+/g, "")} #Strategy`;

  const carouselOutline = [
    `Slide 1 (Cover): "The ${topic} Mistake Most ${industry} Companies Are Making" — bold headline, strong background, ${company} logo.`,
    `Slide 2 (Problem): "${audience} are spending time and budget on ${topic} without a clear diagnostic framework — and it's costing more than they realise."`,
    `Slide 3 (Insight 1): "Most approaches to ${topic} treat it as a one-off project. The highest-performing teams treat it as an ongoing system."`,
    `Slide 4 (Insight 2): "3 questions to answer before investing in any ${topic} solution: What specifically is broken? What does success look like in 90 days? Who owns the outcome?"`,
    `Slide 5 (Framework): "${company}'s 3-Step Approach — Diagnose → Design → Deploy. Each step builds on the last and eliminates wasted effort."`,
    `Slide 6 (Proof): "Teams that follow a clear diagnostic framework typically see measurable improvement in ${topic} within 60–90 days. Starting with Step 1 is the difference."`,
    `Slide 7 (Objection): '"We don\'t have time to do this properly." — That\'s exactly why most companies stay stuck. A clear framework saves time. Guesswork costs it.'`,
    `Slide 8 (CTA): "Want the full ${topic} diagnostic framework? Follow ${company} for more, or message us directly and we'll send the guide across."`,
  ];

  const videoScript = `HOOK (0–3s):\n"If you're responsible for ${topic} in ${industry}, stop for 60 seconds."\n\nPROBLEM (3–15s):\n"Most companies approach ${topic} backwards. They invest in solutions before properly diagnosing the problem — and it's costing them time, budget, and momentum they can't afford to lose."\n\nKEY INSIGHT (15–45s):\n"Here's what actually works. Before you buy anything, hire anyone, or launch a new initiative — run a 3-question diagnostic.\n\nOne: What specifically is broken right now?\nTwo: What does a successful outcome look like in 90 days?\nThree: Who is accountable for making it happen?\n\nWhen you can answer all three clearly, everything else becomes faster and cheaper."\n\nCTA (45–60s):\n"We've built a free diagnostic tool for ${audience} dealing with exactly this. The link is in the bio. And if this was useful, follow ${company} — we publish practical ${industry} content every week."`;

  const xhsPost = `✨ ${topic} | ${industry}从业者必看\n\n很多${audience}都在问同一个问题：\n"为什么投入了这么多，${topic}还是没有改善？"\n\n深入研究后发现，问题几乎都出在同一个地方 👇\n\n❌ 常见误区：\n• 先选解决方案，再想清楚问题\n• 把表面症状当根本原因处理\n• 没有明确的成功衡量标准\n\n✅ 真正有效的做法：\n• 先诊断，再行动\n• 设定清晰的90天目标\n• 明确谁来为结果负责\n\n💡 3个关键问题（投入资源前必须回答）：\n① 现在具体哪里出了问题？\n② 90天后的成功是什么样子？\n③ 谁来为这个结果负责？\n\n${company}整理了一份免费的${topic}诊断框架\n专门为${industry}的${audience}设计 📋\n\n需要的朋友私信我们🙋\n\n#${industry} #${topic} #干货 #职场成长 #实用技巧`;

  const emailDM = `Subject: A quick framework that might be useful for your ${topic} work\n\nHi [First Name],\n\nI came across your profile and noticed you're working in ${industry} — a space where ${topic} is increasingly coming up in leadership conversations.\n\nI wanted to share something that might be useful: we've developed a short diagnostic framework that helps ${audience} identify exactly where their ${topic} gaps are before committing time or budget to a solution.\n\nIt takes about 10 minutes to work through and consistently surfaces 2–3 clear priorities that teams hadn't previously considered.\n\nWould it be useful if I sent it across? No strings attached — it's a resource we share openly because better-informed decisions lead to better outcomes.\n\nAlternatively, I'm happy to walk through it in a 20-minute call and share what we're seeing across the ${industry} market right now.\n\nEither way, no pressure.\n\nBest,\n[Your Name]\n${company} | ${service}`;

  const landingPageCTA = {
    headline: `A Clear Framework for ${topic} in ${industry}`,
    subheadline: `Stop guessing where to start. This 10-minute diagnostic tells you exactly where your ${topic} gaps are and what to fix first.`,
    bulletPoints: [
      `Pinpoint your specific ${topic} gaps in under 10 minutes`,
      `Get a prioritised action plan tailored to your ${industry} context`,
      `Used by ${audience} to eliminate wasted spend and make faster decisions`,
    ],
    ctaButton: `Get the Free ${topic} Diagnostic →`,
    trustLine: `No credit card required. No sales pressure. Used by teams across ${industry}.`,
  };

  const leadMagnet = {
    title: `The ${topic} Clarity Kit`,
    subtitle: `A practical diagnostic guide for ${audience} who want to fix ${topic} without wasting time or budget`,
    outline: [
      `Introduction: Why most ${industry} companies stay stuck on ${topic} — and the one mindset shift that changes everything`,
      `Chapter 1: The 3-Question Diagnostic — How to identify your real problem in 10 minutes`,
      `Chapter 2: The ${topic} Readiness Scorecard — Rate your team, tools, and processes on a simple 1–5 scale`,
      `Chapter 3: The Priority Matrix — How to decide what to fix first when everything feels urgent`,
      `Chapter 4: Building Your 90-Day Action Plan — A template for a clear, accountable roadmap`,
      `Chapter 5: The 5 Mistakes to Avoid — Common traps ${industry} companies fall into when addressing ${topic}`,
      `Closing: What to do next — How to evaluate solutions, build the business case, and move from planning to progress`,
    ],
  };

  return { linkedInPost, carouselOutline, videoScript, xhsPost, emailDM, landingPageCTA, leadMagnet };
}

// ─── Copy Text Builder ────────────────────────────────────────────────

function buildCopyText(report) {
  const lines = [
    report.title, `Generated: ${report.date}`,
    report.aiGenerated ? `Mode: AI (Claude-powered${report.libraryCount > 0 ? ` · ${report.libraryCount} library examples used` : ""})` : "Mode: Rule-Based",
    "─".repeat(60), "",
    "1. STRATEGIC DIRECTION", report.strategicDirection, "",
    "2. AUDIENCE INSIGHT", report.audienceInsight, "",
    "3. WINNING CONTENT ANGLES", ...report.angles.map((a, i) => `${i + 1}. ${a}`), "",
    "4. VIRAL HOOKS", ...report.hooks.map((h, i) => `${i + 1}. ${h}`), "",
    "5. THOUGHT LEADERSHIP IDEAS", ...report.thoughtLeadership.map((t, i) => `${i + 1}. ${t}`), "",
    "6. CONTENT SERIES PLAN", ...report.seriesPlan, "",
    "7. CTA & LEAD MAGNET", ...report.cta, "",
    `8. VIRALITY SCORE: ${report.viralityScore}/100`,
    `9. CONVERSION SCORE: ${report.conversionScore}/100`, "",
    "10. NEXT STEPS", ...report.nextSteps.map((s, i) => `${i + 1}. ${s}`),
  ];
  if (report.marketPatterns) {
    lines.push("", "─".repeat(60), "MARKET INTELLIGENCE", "─".repeat(60), "");
    lines.push("11. MARKET PATTERNS DETECTED", ...report.marketPatterns.map((p, i) => `${i + 1}. ${p}`));
    lines.push("", "12. COMPETITOR CONTENT GAPS", ...report.contentGaps.map((g, i) => `${i + 1}. ${g}`));
    lines.push("", "13. TRENDING THEMES");
    report.trendingThemes.forEach(t => lines.push(`• ${t.theme} [${t.momentum}]`, `  ${t.why}`, `  Angle: ${t.angle}`));
    lines.push("", "14. CONTENT OPPORTUNITIES");
    report.contentOpportunities.forEach((o, i) => lines.push(`${i + 1}. ${o.title} [${o.priority}]`, `   ${o.desc}`, `   Format: ${o.format}`));
    lines.push("", "15. 30-DAY CONTENT CALENDAR");
    report.thirtyDayCalendar.forEach(week => { lines.push(`\nWeek ${week.week}: ${week.theme}`); week.posts.forEach(p => lines.push(`  ${p.day} [${p.type}]: ${p.content}`)); });
    lines.push("", "16. LEAD FUNNEL");
    report.leadFunnel.stages.forEach(s => lines.push(`${s.label} — ${s.name}: ${s.objective}`));
    lines.push(`Lead Magnet: ${report.leadFunnel.leadMagnet}`, `Goal Alignment: ${report.leadFunnel.goalNote}`);
  }
  if (report.websiteIntelligence) {
    const wi = report.websiteIntelligence;
    lines.push("", "─".repeat(60), "WEBSITE INTELLIGENCE", "─".repeat(60), "");
    lines.push(`Positioning: ${wi.positioning}`);
    if (wi.targetAudience) lines.push(`Target Audience: ${wi.targetAudience}`);
    if (wi.brandTone) lines.push(`Brand Tone: ${wi.brandTone}`);
    if (wi.keywords?.length) lines.push(`Keywords: ${wi.keywords.join(", ")}`);
    if (wi.contentPillars?.length) lines.push(`Content Pillars: ${wi.contentPillars.join(", ")}`);
    if (wi.contentGaps?.length) lines.push(`Content Gaps: ${wi.contentGaps.join(", ")}`);
  }
  if (report.competitorBreakdown?.length) {
    lines.push("", "─".repeat(60), "COMPETITOR STRATEGY BREAKDOWN", "─".repeat(60), "");
    report.competitorBreakdown.forEach((c, i) => {
      lines.push(`${i + 1}. ${c.name} [${c.type}]`);
      if (c.positioning) lines.push(`   Positioning: ${c.positioning}`);
      if (c.contentPillars?.length) lines.push(`   Content Pillars: ${c.contentPillars.join(", ")}`);
      if (c.contentGaps?.length) lines.push(`   Gaps: ${c.contentGaps.join(", ")}`);
      if (c.opportunity) lines.push(`   Opportunity: ${c.opportunity}`);
    });
  }
  if (report.realMarketPosts?.length) {
    lines.push("", "─".repeat(60), "REAL MARKET POSTS WORKING NOW", "─".repeat(60), "");
    report.realMarketPosts.forEach((p, i) => {
      lines.push(`${i + 1}. [${p.platform}] ${p.contentType} — ${p.hookType}`);
      lines.push(`   Hook: ${p.hook}`);
      if (p.hookPattern) lines.push(`   Why it works: ${p.hookPattern}`);
      if (p.engagementNotes) lines.push(`   Engagement: ${p.engagementNotes}`);
    });
  }
  if (report.contentAssets) {
    const ca = report.contentAssets;
    lines.push("", "═".repeat(60), "CONTENT PRODUCTION STUDIO", "═".repeat(60), "");
    lines.push("── LinkedIn Post ──", ca.linkedInPost, "");
    lines.push("── Carousel Outline ──", ...ca.carouselOutline.map((s, i) => `${i + 1}. ${s}`), "");
    lines.push("── Short Video Script ──", ca.videoScript, "");
    lines.push("── XHS-Style Post ──", ca.xhsPost, "");
    lines.push("── Email / DM Follow-Up ──", ca.emailDM, "");
    lines.push("── Landing Page CTA ──", `Headline: ${ca.landingPageCTA.headline}`, `Subheadline: ${ca.landingPageCTA.subheadline}`, "");
    ca.landingPageCTA.bulletPoints.forEach((b, i) => lines.push(`${i + 1}. ${b}`));
    lines.push(`CTA Button: ${ca.landingPageCTA.ctaButton}`, `Trust Line: ${ca.landingPageCTA.trustLine}`, "");
    lines.push("── Lead Magnet ──", `Title: ${ca.leadMagnet.title}`, `Subtitle: ${ca.leadMagnet.subtitle}`, "");
    ca.leadMagnet.outline.forEach((o, i) => lines.push(`${i + 1}. ${o}`));
  }
  return lines.join("\n");
}

// ─── V9: Export & Client Report Builder ──────────────────────────────────────

const EXP_TYPE_LABELS = {
  strategy:    "Strategy Report",
  calendar:    "Content Calendar Report",
  performance: "Performance Report",
  full:        "Full Monthly Client Report",
};

function expFilterCalendar(calItems, filters) {
  return calItems.filter(i => {
    const pMatch = filters.platform === "All" || i.platform === filters.platform;
    const sMatch = filters.status === "All" || i.status === filters.status;
    const tMatch = filters.contentType === "All" || i.contentType === filters.contentType;
    const mMatch = !filters.month || (i.publishDate && i.publishDate.startsWith(filters.month));
    return pMatch && sMatch && tMatch && mMatch;
  });
}

function expFilterPerf(perfRecs, filters) {
  return perfRecs.filter(r => {
    const pMatch = filters.platform === "All" || r.platform === filters.platform;
    const tMatch = filters.contentType === "All" || r.contentType === filters.contentType;
    const mMatch = !filters.month || (r.publishedDate && r.publishedDate.startsWith(filters.month));
    return pMatch && tMatch && mMatch;
  });
}

function _strategySection(reports) {
  if (!reports.length) return ["No strategy reports saved yet.", ""];
  const lines = [];
  reports.slice(0, 5).forEach((r, idx) => {
    lines.push(`${idx + 1}. ${r.title}`);
    lines.push(`   Date: ${r.date} | Mode: ${r.aiGenerated ? "AI (Claude)" : "Rule-Based"}`);
    if (r.viralityScore) lines.push(`   Virality: ${r.viralityScore}/100 | Conversion: ${r.conversionScore}/100`);
    if (r.strategicDirection) lines.push(`   Direction: ${r.strategicDirection.slice(0, 220)}${r.strategicDirection.length > 220 ? "…" : ""}`);
    if (r.angles?.length)  lines.push(`   Top Angle: ${r.angles[0]}`);
    if (r.hooks?.length)   lines.push(`   Top Hook: ${r.hooks[0]}`);
    if (r.nextSteps?.length) lines.push(`   Next Step: ${r.nextSteps[0]}`);
    lines.push("");
  });
  return lines;
}

function _calendarSection(items) {
  if (!items.length) return ["No calendar items match the selected filters.", ""];
  const sorted = [...items].sort((a, b) => (a.publishDate || "").localeCompare(b.publishDate || ""));
  const lines = [];
  sorted.forEach((item, idx) => {
    lines.push(`${idx + 1}. ${item.title}`);
    lines.push(`   Platform: ${item.platform} | Type: ${item.contentType} | Status: ${item.status}`);
    lines.push(`   Publish: ${item.publishDate ? formatDate(item.publishDate) : "No date set"} | Owner: ${item.owner || "—"}`);
    if (item.notes)        lines.push(`   Notes: ${item.notes}`);
    if (item.linkedReport) lines.push(`   Linked report: ${item.linkedReport}`);
    lines.push("");
  });
  return lines;
}

function _perfSection(records, insights) {
  const lines = [];
  if (!records.length) { lines.push("No performance records match the selected filters.", ""); return lines; }
  const totalViews  = records.reduce((s, r) => s + pn(r.views), 0);
  const totalEng    = records.reduce((s, r) => s + pn(r.likes) + pn(r.comments) + pn(r.shares) + pn(r.saves), 0);
  const totalClicks = records.reduce((s, r) => s + pn(r.clicks), 0);
  const totalLeads  = records.reduce((s, r) => s + pn(r.leads), 0);
  lines.push("AGGREGATE METRICS");
  lines.push(`Total Reach: ${totalViews.toLocaleString()} views | Total Engagement: ${totalEng.toLocaleString()}`);
  lines.push(`Total Clicks: ${totalClicks.toLocaleString()} | Total Leads: ${totalLeads.toLocaleString()}`);
  if (totalViews) lines.push(`Avg Eng Rate: ${(totalEng / totalViews * 100).toFixed(1)}% | Avg CTR: ${(totalClicks / totalViews * 100).toFixed(2)}%`);
  lines.push("", "INDIVIDUAL RECORDS", "─".repeat(52));
  records.forEach((r, idx) => {
    lines.push(`${idx + 1}. ${r.calItemTitle || r.contentType}`);
    lines.push(`   ${r.platform} | ${r.contentType} | ${r.publishedDate ? formatDate(r.publishedDate) : "—"}`);
    lines.push(`   Views: ${pn(r.views)} | Likes: ${pn(r.likes)} | Comments: ${pn(r.comments)} | Shares: ${pn(r.shares)} | Saves: ${pn(r.saves)}`);
    lines.push(`   Clicks: ${pn(r.clicks)} | Leads: ${pn(r.leads)}`);
    const eng = calcEngRate(r); const ctr = calcCTR(r); const lr = calcLeadRate(r);
    if (eng || ctr || lr) lines.push(`   Eng Rate: ${eng || "—"}% | CTR: ${ctr || "—"}% | Lead Rate: ${lr || "—"}%`);
    if (r.hookUsed) lines.push(`   Hook: "${r.hookUsed}"`);
    if (r.ctaUsed)  lines.push(`   CTA: ${r.ctaUsed}`);
    if (r.notes)    lines.push(`   Notes: ${r.notes}`);
    lines.push("");
  });
  if (insights.length) {
    lines.push("LEARNING INSIGHTS", "─".repeat(52));
    insights.forEach((ins, idx) => lines.push(`${idx + 1}. ${ins}`));
    lines.push("");
  }
  return lines;
}

function _filterDesc(filters, include = ["month","platform","status","contentType"]) {
  const parts = [];
  if (include.includes("month")       && filters.month)                          parts.push(`Month: ${filters.month}`);
  if (include.includes("platform")    && filters.platform !== "All")             parts.push(`Platform: ${filters.platform}`);
  if (include.includes("status")      && filters.status !== "All")               parts.push(`Status: ${filters.status}`);
  if (include.includes("contentType") && filters.contentType !== "All")          parts.push(`Type: ${filters.contentType}`);
  return parts.join(" · ") || "All data";
}

function buildStrategyReportText(reports, filters, wsName) {
  const date = new Date().toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" });
  return [
    "═".repeat(60),
    `STRATEGY REPORT — ${wsName.toUpperCase()}`,
    `Generated: ${date}`,
    _filterDesc(filters, ["month"]),
    "═".repeat(60), "",
    "SAVED STRATEGY REPORTS", "─".repeat(52), "",
    ..._strategySection(reports),
  ].join("\n");
}

function buildCalendarReportText(calItems, filters, wsName) {
  const date = new Date().toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" });
  return [
    "═".repeat(60),
    `CONTENT CALENDAR REPORT — ${wsName.toUpperCase()}`,
    `Generated: ${date}`,
    `Filters: ${_filterDesc(filters)}`,
    `Items: ${calItems.length}`,
    "═".repeat(60), "",
    ..._calendarSection(calItems),
  ].join("\n");
}

function buildPerformanceReportText(perfItems, filters, wsName, insights) {
  const date = new Date().toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" });
  return [
    "═".repeat(60),
    `PERFORMANCE REPORT — ${wsName.toUpperCase()}`,
    `Generated: ${date}`,
    `Filters: ${_filterDesc(filters, ["month","platform","contentType"])}`,
    `Records: ${perfItems.length}`,
    "═".repeat(60), "",
    ..._perfSection(perfItems, insights),
  ].join("\n");
}

function buildFullReportText(wsName, bp, reports, calItems, perfItems, insights, filters) {
  const date = new Date().toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" });
  const lines = [
    "═".repeat(60),
    `FULL MONTHLY CLIENT REPORT — ${wsName.toUpperCase()}`,
    `Generated: ${date}`,
    `Filters: ${_filterDesc(filters)}`,
    "═".repeat(60), "",
  ];
  const bpVals = Object.values(bp).filter(v => v && String(v).trim());
  if (bpVals.length) {
    lines.push("BRAND PROFILE", "─".repeat(52));
    if (bp.brandName)       lines.push(`Brand: ${bp.brandName}`);
    if (bp.industry)        lines.push(`Industry: ${bp.industry}`);
    if (bp.services)        lines.push(`Services: ${bp.services}`);
    if (bp.targetAudience)  lines.push(`Audience: ${bp.targetAudience}`);
    if (bp.brandTone)       lines.push(`Tone: ${bp.brandTone}`);
    if (bp.conversionGoal)  lines.push(`Goal: ${bp.conversionGoal}`);
    if (bp.websiteUrl)      lines.push(`Website: ${bp.websiteUrl}`);
    if (bp.notes)           lines.push(`Notes: ${bp.notes}`);
    lines.push("");
  }
  lines.push("STRATEGY HIGHLIGHTS", "─".repeat(52), "", ..._strategySection(reports));
  lines.push("CONTENT CALENDAR", "─".repeat(52), `Items shown: ${calItems.length}`, "", ..._calendarSection(calItems));
  lines.push("PERFORMANCE SUMMARY", "─".repeat(52), `Records shown: ${perfItems.length}`, "", ..._perfSection(perfItems, insights));
  return lines.join("\n");
}

function buildReportMarkdown(title, text) {
  const date = new Date().toISOString().split("T")[0];
  return `---\ntitle: "${title}"\ngenerated: "${date}"\ntool: "Social AI Agent v9"\n---\n\n${text}`;
}

function buildReportHtml(title, text, wsName, wsColor) {
  const date = new Date().toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" });
  const color = wsColor || "#3b82f6";
  const escaped = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${title}</title>
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:'Segoe UI',system-ui,sans-serif;background:#f1f5f9;color:#1e293b;padding:40px 20px}
.wrap{max-width:820px;margin:0 auto;background:#fff;border-radius:16px;box-shadow:0 4px 32px rgba(0,0,0,.09);overflow:hidden}
.head{background:${color};color:#fff;padding:36px 40px 28px}
.head h1{font-size:1.45rem;font-weight:700;margin-bottom:8px;line-height:1.3}
.head p{font-size:.88rem;opacity:.85}
.body{padding:36px 40px}
pre{font-family:'Cascadia Code','Fira Mono',Consolas,monospace;font-size:.82rem;line-height:1.75;white-space:pre-wrap;color:#334155}
.foot{background:#f8fafc;padding:14px 40px;font-size:.77rem;color:#64748b;border-top:1px solid #e2e8f0}
@media(max-width:600px){.head,.body,.foot{padding-left:18px;padding-right:18px}}
</style>
</head>
<body>
<div class="wrap">
  <div class="head">
    <h1>${title}</h1>
    <p>Workspace: ${wsName} &middot; Generated: ${date}</p>
  </div>
  <div class="body"><pre>${escaped}</pre></div>
  <div class="foot">Generated by Social AI Agent v9 &middot; ${date}</div>
</div>
</body>
</html>`;
}

// ─── V10: Weekly Review Builder ──────────────────────────────────────────────

function buildWeeklyReviewText(wsName, library, perfRecords, calendar, brandProfile) {
  const date = new Date().toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" });
  const weekAgoISO = new Date(Date.now() - 7 * 864e5).toISOString().split("T")[0];

  const recentPerf = perfRecords.filter(r => r.publishedDate && r.publishedDate >= weekAgoISO);
  const recentLib  = library.slice(0, 6);
  const upcoming   = [...calendar]
    .filter(i => i.status !== "Published" && i.publishDate)
    .sort((a, b) => a.publishDate.localeCompare(b.publishDate))
    .slice(0, 6);

  const lines = [
    "═".repeat(60),
    `WEEKLY MARKET REVIEW — ${wsName.toUpperCase()}`,
    `Generated: ${date}`,
    "═".repeat(60), "",
  ];

  // 1. What worked this week
  lines.push("1. WHAT WORKED THIS WEEK", "─".repeat(52));
  if (recentPerf.length) {
    const sorted = [...recentPerf].sort((a, b) =>
      (pn(b.likes)+pn(b.comments)+pn(b.shares)+pn(b.saves)) - (pn(a.likes)+pn(a.comments)+pn(a.shares)+pn(a.saves))
    );
    sorted.forEach((r, i) => {
      const eng = pn(r.likes)+pn(r.comments)+pn(r.shares)+pn(r.saves);
      lines.push(`${i+1}. ${r.calItemTitle || r.contentType} (${r.platform})`);
      lines.push(`   Engagement: ${eng} | Views: ${pn(r.views)} | Leads: ${pn(r.leads)}`);
      if (r.hookUsed)       lines.push(`   Hook: "${r.hookUsed}"`);
      if (calcEngRate(r))   lines.push(`   Eng Rate: ${calcEngRate(r)}%`);
      lines.push("");
    });
  } else {
    lines.push("No performance records logged this week.", "Add records in the Performance Tracker after publishing.", "");
  }

  // 2. What competitors are doing
  lines.push("2. WHAT COMPETITORS ARE DOING", "─".repeat(52));
  if (recentLib.length) {
    recentLib.forEach((e, i) => {
      const hook = e.hook || (e.postContent ? e.postContent.slice(0, 80) + (e.postContent.length > 80 ? "…" : "") : "");
      lines.push(`${i+1}. [${e.platform}] ${hook}`);
      if (e.hook && e.postContent) lines.push(`   Post: ${e.postContent.slice(0, 130)}${e.postContent.length > 130 ? "…" : ""}`);
      if (e.notes) lines.push(`   Note: ${e.notes}`);
      lines.push("");
    });
  } else {
    lines.push("No library entries yet. Add competitor posts to the Market Intelligence Library.", "");
  }

  // 3. Winning content patterns
  lines.push("3. WINNING CONTENT PATTERNS", "─".repeat(52));
  if (perfRecords.length >= 2) {
    const grp = (arr, key, val) => {
      const g = {};
      arr.forEach(r => { (g[r[key]] = g[r[key]] || []).push(val(r)); });
      return Object.entries(g).map(([k, vs]) => ({ key: k, avg: vs.reduce((a,b)=>a+b,0)/vs.length, count: vs.length })).sort((a,b)=>b.avg-a.avg);
    };
    const engOf = r => pn(r.likes)+pn(r.comments)+pn(r.shares)+pn(r.saves);
    const bestPlat = grp(perfRecords, "platform",    engOf)[0];
    const bestType = grp(perfRecords, "contentType", engOf)[0];
    const topHook  = [...perfRecords].filter(r => r.hookUsed).sort((a,b) => engOf(b)-engOf(a))[0];
    if (bestPlat) lines.push(`• Best platform: ${bestPlat.key} (avg ${bestPlat.avg.toFixed(0)} engagements across ${bestPlat.count} posts)`);
    if (bestType) lines.push(`• Best content type: ${bestType.key} (avg ${bestType.avg.toFixed(0)} engagements)`);
    if (topHook)  lines.push(`• Top hook: "${topHook.hookUsed}"`);
    const bestLeadPost = [...perfRecords].filter(r => pn(r.leads) > 0).sort((a,b) => pn(b.leads)-pn(a.leads))[0];
    if (bestLeadPost) lines.push(`• Best lead post: ${bestLeadPost.calItemTitle || bestLeadPost.contentType} — ${pn(bestLeadPost.leads)} leads`);
    lines.push("");
  } else {
    lines.push("Add more performance records to identify patterns (need at least 2).", "");
  }

  // 4. Content gaps
  lines.push("4. CONTENT GAPS IDENTIFIED", "─".repeat(52));
  if (library.length > 0) {
    const libPlats  = [...new Set(library.map(e => e.platform))];
    const perfPlats = [...new Set(perfRecords.map(r => r.platform))];
    const untested  = libPlats.filter(p => !perfPlats.includes(p));
    if (untested.length) lines.push(`• Platforms in library not yet tested: ${untested.join(", ")}`);
    const libIndustries = [...new Set(library.map(e => e.industry).filter(Boolean))];
    if (libIndustries.length > 1) lines.push(`• Library spans ${libIndustries.length} industries: ${libIndustries.slice(0,4).join(", ")}`);
    lines.push(`• Review your ${library.length} saved example${library.length !== 1 ? "s" : ""} for content angles not yet published.`);
    lines.push("");
  } else {
    lines.push("Add competitor posts to the Market Intelligence Library to surface content gaps.", "");
  }

  // 5. Recommended posts for next week
  lines.push("5. RECOMMENDED POSTS FOR NEXT WEEK", "─".repeat(52));
  if (upcoming.length) {
    lines.push("Scheduled / planned posts:");
    upcoming.forEach((item, i) => {
      lines.push(`${i+1}. ${item.title} [${item.platform} · ${item.contentType} · ${item.status}]`);
      if (item.publishDate) lines.push(`   Scheduled: ${formatDate(item.publishDate)}`);
    });
    lines.push("");
  }
  const recs = [];
  if (recentPerf.length === 0)   recs.push("Log this week's post metrics in the Performance Tracker.");
  if (library.length < 3)        recs.push("Save at least 3 competitor examples to the Market Intelligence Library.");
  const drafts = calendar.filter(i => i.status === "Draft").length;
  if (drafts > 0)                recs.push(`Schedule ${drafts} draft post${drafts > 1 ? "s" : ""} in the Content Calendar.`);
  if (!brandProfile?.brandTone)  recs.push("Fill in Brand Tone in the Brand Profile to sharpen AI reports.");
  if (perfRecords.length >= 3)   recs.push("Run a new AI strategy report to incorporate your latest performance data.");
  recs.push("Complete the Weekly Monitoring Checklist to maintain momentum.");
  recs.forEach(r => lines.push(`• ${r}`));
  lines.push("");

  return lines.join("\n");
}

// ─── V11: Campaign Builder Helpers ───────────────────────────────────────────

function generateCampaignInsights(linkedPerf) {
  const insights = [];
  if (!linkedPerf.length) return insights;
  const engOf = r => pn(r.likes)+pn(r.comments)+pn(r.shares)+pn(r.saves);
  const sorted = [...linkedPerf].sort((a, b) => engOf(b) - engOf(a));
  if (sorted[0]) {
    const top = sorted[0];
    insights.push(`Best post: "${top.calItemTitle || top.contentType}" — ${engOf(top)} engagements${top.hookUsed ? ` · Hook: "${top.hookUsed}"` : ""}`);
  }
  const grp = (key) => {
    const g = {};
    linkedPerf.forEach(r => { (g[r[key]] = g[r[key]] || []).push(engOf(r)); });
    return Object.entries(g).map(([k, vs]) => ({ k, avg: vs.reduce((a,b)=>a+b,0)/vs.length, n: vs.length })).sort((a,b)=>b.avg-a.avg);
  };
  const bestPlat = grp("platform")[0];
  const bestType = grp("contentType")[0];
  if (bestPlat) insights.push(`Best platform: ${bestPlat.k} — avg ${bestPlat.avg.toFixed(0)} engagements (${bestPlat.n} post${bestPlat.n>1?"s":""})`);
  if (bestType) insights.push(`Best content type: ${bestType.k} — avg ${bestType.avg.toFixed(0)} engagements`);
  const totalLeads = linkedPerf.reduce((s,r) => s+pn(r.leads), 0);
  if (totalLeads > 0) {
    const lp = [...linkedPerf].filter(r=>pn(r.leads)>0).sort((a,b)=>pn(b.leads)-pn(a.leads))[0];
    insights.push(`Total leads: ${totalLeads}${lp ? ` · Top post: "${lp.calItemTitle||lp.contentType}" (${pn(lp.leads)} leads)` : ""}`);
  }
  const withViews = linkedPerf.filter(r => pn(r.views)>0);
  if (withViews.length) {
    const avgEng = withViews.reduce((s,r) => s+engOf(r)/pn(r.views)*100, 0) / withViews.length;
    insights.push(`Avg engagement rate: ${avgEng.toFixed(1)}%`);
  }
  return insights;
}

function generateCampaignRecs(campaign, linkedCal, linkedPerf) {
  const recs = [];
  const leads = linkedPerf.reduce((s,r) => s+pn(r.leads), 0);
  if (campaign.status === "Planning") {
    if (!linkedCal.length) recs.push("Link calendar items to this campaign to start building momentum.");
    if (campaign.startDate) {
      const days = Math.ceil((new Date(campaign.startDate) - Date.now()) / 864e5);
      if (days > 0 && days <= 7) recs.push(`Campaign launches in ${days} day${days>1?"s":""} — finalize your content schedule now.`);
      else if (days <= 0) recs.push("Campaign start date has passed — consider setting it to Active.");
    }
    if (!campaign.keyMessage) recs.push("Define your key message before creating any content.");
  }
  if (campaign.status === "Active") {
    if (!linkedPerf.length) recs.push("Link published posts to track campaign performance.");
    if (linkedCal.length < 3) recs.push("Add more calendar items to maintain campaign momentum.");
    if (linkedPerf.length >= 2 && leads === 0 && campaign.objective === "Lead Generation") recs.push("No leads yet — review your CTA and lead magnet for this campaign.");
    if (linkedPerf.length >= 3) recs.push("You have enough data — run an AI strategy report to refine your approach.");
    if (campaign.endDate && Math.ceil((new Date(campaign.endDate) - Date.now()) / 864e5) <= 7) recs.push("Campaign ends soon — start planning a wrap-up review and next campaign.");
  }
  if (campaign.status === "Completed") {
    recs.push("Export a campaign summary from the export buttons below.");
    recs.push("Apply learnings from this campaign when planning your next one.");
  }
  if (campaign.status === "Paused") recs.push("Review what caused the pause and decide whether to resume or end this campaign.");
  if (!recs.length) recs.push("Keep tracking performance consistently to surface actionable insights.");
  return recs;
}

function buildCampaignSummaryText(campaign, linkedCal, linkedPerf) {
  const date = new Date().toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" });
  const engOf = r => pn(r.likes)+pn(r.comments)+pn(r.shares)+pn(r.saves);
  const lines = [
    "═".repeat(60),
    `CAMPAIGN SUMMARY — ${campaign.name.toUpperCase()}`,
    `Generated: ${date}`,
    "═".repeat(60), "",
    "CAMPAIGN DETAILS", "─".repeat(52),
    `Objective: ${campaign.objective}`, `Status: ${campaign.status}`,
  ];
  if (campaign.targetAudience) lines.push(`Audience: ${campaign.targetAudience}`);
  if (campaign.coreOffer)      lines.push(`Core Offer: ${campaign.coreOffer}`);
  if (campaign.keyMessage)     lines.push(`Key Message: ${campaign.keyMessage}`);
  if (campaign.platforms?.length) lines.push(`Platforms: ${campaign.platforms.join(", ")}`);
  if (campaign.startDate || campaign.endDate) lines.push(`Timeline: ${campaign.startDate || "—"} → ${campaign.endDate || "ongoing"}`);
  if (campaign.budget) lines.push(`Budget: ${campaign.budget}`);
  if (campaign.owner)  lines.push(`Owner: ${campaign.owner}`);
  if (campaign.notes)  lines.push(`Notes: ${campaign.notes}`);
  lines.push("");
  if (linkedCal.length) {
    lines.push("LINKED CALENDAR ITEMS", "─".repeat(52));
    linkedCal.forEach((item, i) => {
      lines.push(`${i+1}. ${item.title} [${item.platform} · ${item.contentType} · ${item.status}]`);
      if (item.publishDate) lines.push(`   ${formatDate(item.publishDate)}`);
    });
    lines.push("");
  }
  if (linkedPerf.length) {
    const tv = linkedPerf.reduce((s,r)=>s+pn(r.views),0);
    const te = linkedPerf.reduce((s,r)=>s+engOf(r),0);
    const tc = linkedPerf.reduce((s,r)=>s+pn(r.clicks),0);
    const tl = linkedPerf.reduce((s,r)=>s+pn(r.leads),0);
    lines.push("PERFORMANCE RESULTS", "─".repeat(52));
    lines.push(`Records: ${linkedPerf.length}`);
    lines.push(`Reach: ${tv.toLocaleString()} | Engagement: ${te.toLocaleString()} | Clicks: ${tc.toLocaleString()} | Leads: ${tl.toLocaleString()}`);
    if (tv) lines.push(`Avg Eng Rate: ${(te/tv*100).toFixed(1)}%`);
    lines.push("");
    linkedPerf.forEach((r, i) => {
      lines.push(`${i+1}. ${r.calItemTitle||r.contentType} (${r.platform})`);
      lines.push(`   Views: ${pn(r.views)} | Eng: ${engOf(r)} | Leads: ${pn(r.leads)}`);
      if (r.hookUsed) lines.push(`   Hook: "${r.hookUsed}"`);
    });
    lines.push("");
    const ins = generateCampaignInsights(linkedPerf);
    if (ins.length) { lines.push("CAMPAIGN INSIGHTS", "─".repeat(52)); ins.forEach((s,i)=>lines.push(`${i+1}. ${s}`)); lines.push(""); }
  }
  const recs = generateCampaignRecs(campaign, linkedCal, linkedPerf);
  lines.push("RECOMMENDED NEXT ACTIONS", "─".repeat(52));
  recs.forEach(r => lines.push(`• ${r}`));
  return lines.join("\n");
}

// ─── AI Loading Component ─────────────────────────────────────────────

const AI_STEPS = [
  "Analysing your brand profile and market inputs…",
  "Processing your market intelligence library…",
  "Building strategy report and content calendar…",
  "Generating 7 ready-to-use content assets…",
  "Finalising your complete strategy and studio output…",
];

function AILoadingState() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setStep(s => Math.min(s + 1, AI_STEPS.length - 1)), 5000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="ai-loading">
      <div className="ai-orb"><div className="ai-orb-inner" /></div>
      <h3>Claude is crafting your strategy…</h3>
      <p className="ai-step-text">{AI_STEPS[step]}</p>
      <div className="ai-progress-track">
        {AI_STEPS.map((s, i) => <div key={i} className={`ai-progress-dot ${i <= step ? "done" : ""}`} />)}
      </div>
      <p className="ai-time-note">This usually takes 20–40 seconds.</p>
    </div>
  );
}

// ─── Sub-Components ───────────────────────────────────────────────────

function ReportSection({ title, content }) {
  return <div className="section"><h3>{title}</h3><p>{content}</p></div>;
}

function ReportList({ title, items, badge }) {
  return (
    <div className="section">
      <h3>{title}{badge && <span className="new-badge">{badge}</span>}</h3>
      <ul>{items.map((item, i) => <li key={i}>{item}</li>)}</ul>
    </div>
  );
}

function Score({ label, value }) {
  return (
    <div className="score-box">
      <span>{label}</span>
      <strong>{value}/100</strong>
      <div className="bar"><div style={{ width: `${value}%` }} /></div>
    </div>
  );
}

function FieldGroup({ label, children }) {
  return (
    <div className="field-group">
      <label className="field-label">{label}</label>
      {children}
    </div>
  );
}

// ─── Asset Card ───────────────────────────────────────────────────────

function AssetCard({ icon, title, assetKey, content, type = "text", onCopy, copiedKey, onAddToCalendar }) {
  const isCopied = copiedKey === assetKey;

  const handleCopy = () => {
    let text = "";
    if (type === "text") text = content;
    else if (type === "list") text = content.map((s, i) => `${i + 1}. ${s}`).join("\n");
    else if (type === "lp") text = [content.headline, content.subheadline, "", ...content.bulletPoints.map((b, i) => `${i + 1}. ${b}`), "", `CTA: ${content.ctaButton}`, content.trustLine].join("\n");
    else if (type === "lm") text = [content.title, content.subtitle, "", ...content.outline.map((o, i) => `${i + 1}. ${o}`)].join("\n");
    onCopy(assetKey, text);
  };

  return (
    <div className="asset-card">
      <div className="asset-header">
        <span className="asset-title">
          <span className="asset-icon">{icon}</span>
          {title}
        </span>
        <div className="asset-actions">
          {onAddToCalendar && (
            <button className="asset-cal-btn" onClick={() => onAddToCalendar(assetKey, title)}>
              + Calendar
            </button>
          )}
          <button className={`asset-copy-btn ${isCopied ? "copied" : ""}`} onClick={handleCopy}>
            {isCopied ? "✓ Copied" : "⎘ Copy"}
          </button>
        </div>
      </div>
      <div className="asset-body">
        {type === "text" && <pre className="asset-text">{content}</pre>}
        {type === "list" && <ul className="asset-list">{content.map((item, i) => <li key={i}>{item}</li>)}</ul>}
        {type === "lp" && (
          <>
            <div className="lp-headline">{content.headline}</div>
            <div className="lp-subheadline">{content.subheadline}</div>
            <ul className="lp-bullets">{content.bulletPoints.map((b, i) => <li key={i}>{b}</li>)}</ul>
            <div className="lp-cta-preview">{content.ctaButton}</div>
            <div className="lp-trust">{content.trustLine}</div>
          </>
        )}
        {type === "lm" && (
          <>
            <div className="lm-title">{content.title}</div>
            <div className="lm-subtitle">{content.subtitle}</div>
            <ol className="lm-outline">
              {content.outline.map((item, i) => (
                <li key={i}><span className="lm-num">{i + 1}</span><span>{item}</span></li>
              ))}
            </ol>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Workspace Bar ────────────────────────────────────────────────────

function WorkspaceBar({ workspaces, activeId, brandProfile, onSwitch, onManage }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const active = workspaces.find(w => w.id === activeId) || workspaces[0];

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div className="ws-bar">
      <div className="ws-bar-inner">
        <div className="ws-selector-wrap" ref={ref}>
          <button className="ws-selector" onClick={() => setOpen(o => !o)}>
            <span className="ws-dot" style={{ background: active?.color }} />
            <span className="ws-name">{active?.name || "Select Workspace"}</span>
            {active?.isDefault && <span className="ws-default-pill">Default</span>}
            <span className="ws-chevron">{open ? "▲" : "▼"}</span>
          </button>
          {open && (
            <div className="ws-dropdown">
              {workspaces.map(ws => (
                <button
                  key={ws.id}
                  className={`ws-option ${ws.id === activeId ? "ws-option-active" : ""}`}
                  onClick={() => { onSwitch(ws.id); setOpen(false); }}
                >
                  <span className="ws-dot" style={{ background: ws.color }} />
                  <span className="ws-option-name">{ws.name}</span>
                  {ws.isDefault && <span className="ws-default-pill">Default</span>}
                  {ws.id === activeId && <span className="ws-active-pill">Active</span>}
                </button>
              ))}
              <div className="ws-divider" />
              <button className="ws-option ws-manage-opt" onClick={() => { onManage(); setOpen(false); }}>
                <span>⚙</span><span>Manage Workspaces</span>
              </button>
            </div>
          )}
        </div>
        <div className="ws-bar-right">
          {brandProfile?.brandName && (
            <span className="ws-brand-chip"><span>🏢</span>{brandProfile.brandName}</span>
          )}
          <span className="ws-count">{workspaces.length} workspace{workspaces.length !== 1 ? "s" : ""}</span>
        </div>
      </div>
    </div>
  );
}

// ─── Workspace Manager Modal ───────────────────────────────────────────

function WorkspaceManagerModal({ workspaces, activeId, onCreate, onRename, onDelete, onSetDefault, onSwitch, onClose }) {
  const [newName, setNewName] = useState("");
  const [renamingId, setRenamingId] = useState(null);
  const [renameVal, setRenameVal] = useState("");

  const commitRename = (id) => { onRename(id, renameVal); setRenamingId(null); };

  return (
    <div className="cal-overlay" onClick={onClose}>
      <div className="cal-dialog ws-manager-dialog" onClick={e => e.stopPropagation()}>
        <div className="cal-dialog-header">
          <h3>Manage Workspaces</h3>
          <button className="cal-dialog-close" onClick={onClose}>✕</button>
        </div>
        <p className="ws-manager-hint">Each workspace stores its own brand inputs, reports, library, calendar, and performance data independently.</p>

        <div className="ws-manager-list">
          {workspaces.map(ws => (
            <div key={ws.id} className={`ws-manager-item ${ws.id === activeId ? "ws-item-active" : ""}`}>
              <span className="ws-dot ws-dot-lg" style={{ background: ws.color }} />
              <div className="ws-item-info">
                {renamingId === ws.id ? (
                  <input
                    className="ws-rename-input"
                    value={renameVal}
                    onChange={e => setRenameVal(e.target.value)}
                    onKeyDown={e => { if (e.key === "Enter") commitRename(ws.id); if (e.key === "Escape") setRenamingId(null); }}
                    autoFocus
                  />
                ) : (
                  <button className="ws-item-name" onClick={() => { onSwitch(ws.id); onClose(); }}>{ws.name}</button>
                )}
                <div className="ws-item-badges">
                  {ws.isDefault && <span className="ws-default-pill">Default</span>}
                  {ws.id === activeId && <span className="ws-active-pill">Active</span>}
                </div>
              </div>
              <div className="ws-manager-actions">
                {renamingId === ws.id ? (
                  <>
                    <button className="cal-action-btn" onClick={() => commitRename(ws.id)} title="Save name">✓</button>
                    <button className="cal-action-btn" onClick={() => setRenamingId(null)} title="Cancel">✕</button>
                  </>
                ) : (
                  <>
                    <button className="cal-action-btn" onClick={() => { setRenamingId(ws.id); setRenameVal(ws.name); }} title="Rename">✎</button>
                    {!ws.isDefault && <button className="cal-action-btn" onClick={() => onSetDefault(ws.id)} title="Set as default">★</button>}
                    {workspaces.length > 1 && <button className="cal-action-btn delete" onClick={() => onDelete(ws.id)} title="Delete workspace">✕</button>}
                  </>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="ws-create-form">
          <input
            placeholder="New workspace name…"
            value={newName}
            onChange={e => setNewName(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && newName.trim()) { onCreate(newName.trim()); setNewName(""); } }}
          />
          <button
            className="ws-create-btn"
            onClick={() => { if (newName.trim()) { onCreate(newName.trim()); setNewName(""); } }}
            disabled={!newName.trim()}
          >
            ＋ Create
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Brand Profile Card ────────────────────────────────────────────────

function BrandProfileCard({ profile, onUpdate, open, onToggle }) {
  const filled = [profile.brandName, profile.industry, profile.services, profile.targetAudience].filter(Boolean);
  const BRAND_FIELDS = [
    { k: "brandName",      l: "Brand / Company Name",  ph: "e.g. Elitez Asia" },
    { k: "industry",       l: "Industry",              ph: "e.g. HR Tech, Recruitment, SaaS" },
    { k: "services",       l: "Services / Products",   ph: "e.g. Executive search, RPO, workforce planning" },
    { k: "targetAudience", l: "Target Audience",       ph: "e.g. HR Directors, CEOs of 50–500 person companies" },
    { k: "brandTone",      l: "Brand Tone",            ph: "e.g. Professional, authoritative but approachable" },
    { k: "conversionGoal", l: "Main Conversion Goal",  ph: "e.g. Book a discovery call, download lead magnet" },
    { k: "websiteUrl",     l: "Website URL",           ph: "https://…" },
  ];
  return (
    <div className="brand-card">
      <div className="brand-card-header" onClick={onToggle}>
        <div className="brand-card-header-left">
          <span className="brand-icon">🏢</span>
          <div>
            <h3>{profile.brandName || "Brand Profile"}</h3>
            <p className="brand-meta">
              {filled.length > 0
                ? [profile.industry, profile.targetAudience].filter(Boolean).join(" · ") || profile.brandName
                : "Complete your brand profile to personalise all AI outputs for this workspace."}
            </p>
          </div>
        </div>
        <button className="brand-toggle">{open ? "▲ Collapse" : "▼ Edit Profile"}</button>
      </div>
      {open && (
        <div className="brand-card-body">
          <div className="brand-grid">
            {BRAND_FIELDS.map(({ k, l, ph }) => (
              <FieldGroup key={k} label={l}>
                <input placeholder={ph} value={profile[k] || ""} onChange={e => onUpdate(k, e.target.value)} />
              </FieldGroup>
            ))}
          </div>
          <FieldGroup label="Brand Notes">
            <textarea
              placeholder="Tone guidelines, client preferences, content restrictions, key messages…"
              value={profile.notes || ""}
              onChange={e => onUpdate("notes", e.target.value)}
              rows={3}
            />
          </FieldGroup>
        </div>
      )}
    </div>
  );
}

// ─── Performance Record Card ──────────────────────────────────────────

function PerfRecordCard({ record, onEdit, onDelete }) {
  const eng = calcEngRate(record);
  const ctr = calcCTR(record);
  const lr  = calcLeadRate(record);
  const pc  = PLATFORM_COLORS[record.platform] || { bg: "#f1f3f8", color: "#465166" };
  return (
    <div className="perf-record">
      <div className="perf-record-top">
        <div className="perf-record-info">
          <div className="perf-record-title">{record.calItemTitle || record.contentType}</div>
          <div className="perf-record-meta">
            <span className="cal-platform-mini" style={{ background: pc.bg, color: pc.color }}>{record.platform}</span>
            <span className="cal-type-mini">{record.contentType}</span>
            {record.publishedDate && <span className="perf-date">{formatDateShort(record.publishedDate)}</span>}
          </div>
        </div>
        <div className="perf-record-actions">
          <button className="cal-action-btn" onClick={() => onEdit(record)} title="Edit">✎</button>
          <button className="cal-action-btn delete" onClick={() => onDelete(record.id)} title="Delete">✕</button>
        </div>
      </div>
      <div className="perf-metrics-row">
        {pn(record.views) > 0 && <span className="perf-metric"><strong>{pn(record.views).toLocaleString()}</strong><small>Views</small></span>}
        {eng !== null && <span className="perf-metric accent"><strong>{eng}%</strong><small>Eng Rate</small></span>}
        {ctr !== null && <span className="perf-metric"><strong>{ctr}%</strong><small>CTR</small></span>}
        {pn(record.likes)    > 0 && <span className="perf-metric"><strong>{pn(record.likes)}</strong><small>Likes</small></span>}
        {pn(record.comments) > 0 && <span className="perf-metric"><strong>{pn(record.comments)}</strong><small>Cmts</small></span>}
        {pn(record.shares)   > 0 && <span className="perf-metric"><strong>{pn(record.shares)}</strong><small>Shares</small></span>}
        {pn(record.saves)    > 0 && <span className="perf-metric"><strong>{pn(record.saves)}</strong><small>Saves</small></span>}
        {pn(record.clicks)   > 0 && <span className="perf-metric"><strong>{pn(record.clicks)}</strong><small>Clicks</small></span>}
        {pn(record.leads)    > 0 && <span className="perf-metric lead"><strong>{pn(record.leads)}</strong><small>Leads</small></span>}
        {lr !== null && <span className="perf-metric"><strong>{lr}%</strong><small>Lead Rate</small></span>}
      </div>
      {(record.hookUsed || record.ctaUsed) && (
        <div className="perf-record-text">
          {record.hookUsed && <div className="perf-hook"><strong>Hook:</strong> "{record.hookUsed}"</div>}
          {record.ctaUsed  && <div className="perf-cta"><strong>CTA:</strong> {record.ctaUsed}</div>}
        </div>
      )}
      {record.notes && <div className="perf-notes">{record.notes}</div>}
    </div>
  );
}

// ─── Performance Dialog ───────────────────────────────────────────────

function PerfDialog({ initial = {}, calendarItems = [], onSave, onClose }) {
  const [item, setItem] = useState({ ...PERF_DEFAULT, ...initial });
  const set = (f, v) => setItem(p => ({ ...p, [f]: v }));

  const handleCalLink = (calId) => {
    if (!calId) { set("calItemId", ""); set("calItemTitle", ""); return; }
    const ci = calendarItems.find(c => String(c.id) === calId);
    if (ci) setItem(p => ({
      ...p, calItemId: ci.id, calItemTitle: ci.title,
      platform: ci.platform || p.platform,
      contentType: ci.contentType || p.contentType,
      publishedDate: ci.publishDate || p.publishedDate,
    }));
  };

  const numFields = [
    ["views","Views / Impressions"], ["likes","Likes"], ["comments","Comments"],
    ["shares","Shares"], ["saves","Saves"], ["clicks","Clicks"], ["leads","Leads"],
  ];

  return (
    <div className="cal-overlay" onClick={onClose}>
      <div className="cal-dialog perf-dialog" onClick={e => e.stopPropagation()}>
        <div className="cal-dialog-header">
          <h3>{item.id ? "Edit Performance Record" : "Add Performance Record"}</h3>
          <button className="cal-dialog-close" onClick={onClose}>✕</button>
        </div>

        <FieldGroup label="Link to Calendar Item (optional)">
          <select value={item.calItemId ? String(item.calItemId) : ""} onChange={e => handleCalLink(e.target.value)}>
            <option value="">— Manual entry</option>
            {calendarItems.map(c => (
              <option key={c.id} value={String(c.id)}>{c.title} · {c.platform}</option>
            ))}
          </select>
        </FieldGroup>

        <div className="cal-dialog-grid">
          <FieldGroup label="Platform">
            <select value={item.platform} onChange={e => set("platform", e.target.value)}>
              {PLATFORMS.map(p => <option key={p}>{p}</option>)}
            </select>
          </FieldGroup>
          <FieldGroup label="Content Type">
            <select value={item.contentType} onChange={e => set("contentType", e.target.value)}>
              {CAL_CONTENT_TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </FieldGroup>
          <FieldGroup label="Published Date">
            <input type="date" value={item.publishedDate} onChange={e => set("publishedDate", e.target.value)} />
          </FieldGroup>
          <FieldGroup label="Content Title">
            <input placeholder="Post title or description…" value={item.calItemTitle} onChange={e => set("calItemTitle", e.target.value)} />
          </FieldGroup>
        </div>

        <FieldGroup label="Hook Used">
          <input placeholder="The opening hook of this post…" value={item.hookUsed} onChange={e => set("hookUsed", e.target.value)} />
        </FieldGroup>
        <FieldGroup label="CTA Used">
          <input placeholder="The call-to-action used…" value={item.ctaUsed} onChange={e => set("ctaUsed", e.target.value)} />
        </FieldGroup>

        <div className="perf-metrics-grid">
          {numFields.map(([f, label]) => (
            <FieldGroup key={f} label={label}>
              <input type="number" min="0" placeholder="0" value={item[f]} onChange={e => set(f, e.target.value)} />
            </FieldGroup>
          ))}
        </div>

        <FieldGroup label="Notes">
          <textarea value={item.notes} onChange={e => set("notes", e.target.value)} placeholder="Observations, what worked, context…" rows={2} />
        </FieldGroup>

        <div className="cal-dialog-actions">
          <button className="cal-save-btn" onClick={() => { if (item.calItemTitle.trim() || item.contentType) onSave(item); }}>
            {item.id ? "Save Changes" : "Add Record"}
          </button>
          <button className="cal-cancel-btn" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

// ─── Calendar Item Dialog ─────────────────────────────────────────────

function CalendarItemDialog({ initial = {}, onSave, onClose }) {
  const [item, setItem] = useState({ ...DIALOG_DEFAULT, ...initial });
  const set = (f, v) => setItem(p => ({ ...p, [f]: v }));

  return (
    <div className="cal-overlay" onClick={onClose}>
      <div className="cal-dialog" onClick={e => e.stopPropagation()}>
        <div className="cal-dialog-header">
          <h3>{item.id ? "Edit Calendar Item" : "Add to Calendar"}</h3>
          <button className="cal-dialog-close" onClick={onClose}>✕</button>
        </div>
        {item.linkedReport && (
          <div className="cal-dialog-report">Report: {item.linkedReport}</div>
        )}
        <FieldGroup label="Title *">
          <input value={item.title} onChange={e => set("title", e.target.value)} placeholder="Content item title..." />
        </FieldGroup>
        <div className="cal-dialog-grid">
          <FieldGroup label="Platform">
            <select value={item.platform} onChange={e => set("platform", e.target.value)}>
              {PLATFORMS.map(p => <option key={p}>{p}</option>)}
            </select>
          </FieldGroup>
          <FieldGroup label="Content Type">
            <select value={item.contentType} onChange={e => set("contentType", e.target.value)}>
              {CAL_CONTENT_TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </FieldGroup>
          <FieldGroup label="Publish Date">
            <input type="date" value={item.publishDate} onChange={e => set("publishDate", e.target.value)} />
          </FieldGroup>
          <FieldGroup label="Status">
            <select value={item.status} onChange={e => set("status", e.target.value)}>
              {STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
          </FieldGroup>
        </div>
        <FieldGroup label="Owner">
          <input value={item.owner} onChange={e => set("owner", e.target.value)} placeholder="Name or team..." />
        </FieldGroup>
        <FieldGroup label="Notes">
          <textarea value={item.notes} onChange={e => set("notes", e.target.value)} placeholder="Any notes, reminders, or context..." rows={2} />
        </FieldGroup>
        <div className="cal-dialog-actions">
          <button className="cal-save-btn" onClick={() => { if (item.title.trim()) onSave(item); }}>
            {item.id ? "Save Changes" : "Add to Calendar"}
          </button>
          <button className="cal-cancel-btn" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

// ─── Calendar List View ───────────────────────────────────────────────

function CalendarListView({ items, onEdit, onDelete, onStatusChange }) {
  const groups = {};
  [...items]
    .sort((a, b) => {
      if (!a.publishDate && !b.publishDate) return 0;
      if (!a.publishDate) return 1;
      if (!b.publishDate) return -1;
      return a.publishDate.localeCompare(b.publishDate);
    })
    .forEach(item => {
      const key = item.publishDate || "__nodate__";
      if (!groups[key]) groups[key] = [];
      groups[key].push(item);
    });

  return (
    <div className="cal-list">
      {Object.keys(groups).map(dateKey => (
        <div key={dateKey} className="cal-date-group">
          <div className="cal-date-label">
            {dateKey === "__nodate__" ? "No date set" : formatDate(dateKey)}
            <span className="cal-date-count">{groups[dateKey].length}</span>
          </div>
          {groups[dateKey].map(item => {
            const pc = PLATFORM_COLORS[item.platform] || { bg: "#f1f3f8", color: "#465166" };
            const sc = STATUS_CONFIG[item.status] || STATUS_CONFIG.Draft;
            return (
              <div key={item.id} className="cal-item">
                <div className="cal-item-badges">
                  <span className="cal-platform-mini" style={{ background: pc.bg, color: pc.color }}>{item.platform}</span>
                  <span className="cal-type-mini">{item.contentType}</span>
                </div>
                <div className="cal-item-main">
                  <div className="cal-item-title">{item.title}</div>
                  {item.owner && <div className="cal-item-meta">{item.owner}{item.linkedReport ? ` · ${item.linkedReport}` : ""}</div>}
                </div>
                <div className="cal-item-right">
                  <select
                    className="cal-status-select"
                    value={item.status}
                    onChange={e => onStatusChange(item.id, e.target.value)}
                    style={{ color: sc.color, borderColor: sc.border, background: sc.bg }}
                  >
                    {STATUSES.map(s => <option key={s}>{s}</option>)}
                  </select>
                  <button className="cal-action-btn" onClick={() => onEdit(item)} title="Edit">✎</button>
                  <button className="cal-action-btn delete" onClick={() => onDelete(item.id)} title="Delete">✕</button>
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

// ─── Calendar Board View ──────────────────────────────────────────────

function CalendarBoardView({ items, onEdit, onDelete, onStatusChange }) {
  return (
    <div className="cal-board">
      {STATUSES.map(status => {
        const sc = STATUS_CONFIG[status];
        const colItems = [...items]
          .filter(i => i.status === status)
          .sort((a, b) => {
            if (!a.publishDate) return 1;
            if (!b.publishDate) return -1;
            return a.publishDate.localeCompare(b.publishDate);
          });
        return (
          <div key={status} className="cal-column">
            <div className="cal-col-header" style={{ borderBottomColor: sc.color, background: sc.bg }}>
              <span className="cal-col-status" style={{ color: sc.color }}>{status}</span>
              <span className="cal-col-count" style={{ background: sc.color }}>{colItems.length}</span>
            </div>
            <div className="cal-col-body">
              {colItems.length === 0 ? (
                <div className="cal-col-empty">No items</div>
              ) : colItems.map(item => {
                const pc = PLATFORM_COLORS[item.platform] || { bg: "#f1f3f8", color: "#465166" };
                return (
                  <div key={item.id} className="cal-board-card">
                    <div className="cal-board-title">{item.title}</div>
                    <div className="cal-board-badges">
                      <span className="cal-platform-mini" style={{ background: pc.bg, color: pc.color }}>{item.platform}</span>
                      <span className="cal-type-mini">{item.contentType}</span>
                    </div>
                    <div className="cal-board-meta">
                      {item.publishDate ? formatDateShort(item.publishDate) : "No date"}{item.owner ? ` · ${item.owner}` : ""}
                    </div>
                    {item.notes && <div className="cal-board-notes">{item.notes}</div>}
                    <div className="cal-board-actions">
                      <select
                        className="cal-board-status"
                        value={item.status}
                        onChange={e => onStatusChange(item.id, e.target.value)}
                      >
                        {STATUSES.map(s => <option key={s}>{s}</option>)}
                      </select>
                      <button className="cal-action-btn" onClick={() => onEdit(item)} title="Edit">✎</button>
                      <button className="cal-action-btn delete" onClick={() => onDelete(item.id)} title="Delete">✕</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── V11: Campaign Components ────────────────────────────────────────────────

const CAMP_STATUS_STYLE = {
  Planning:  { bg: "#3b82f622", color: "#3b82f6", border: "#3b82f640" },
  Active:    { bg: "#22c55e22", color: "#22c55e", border: "#22c55e40" },
  Completed: { bg: "#8b5cf622", color: "#8b5cf6", border: "#8b5cf640" },
  Paused:    { bg: "#f59e0b22", color: "#f59e0b", border: "#f59e0b40" },
};

function CampaignCard({ campaign, calCount, perfCount, totalLeads, onView, onEdit, onDelete }) {
  const sc = CAMP_STATUS_STYLE[campaign.status] || CAMP_STATUS_STYLE.Planning;
  return (
    <div className="camp-card" style={{ borderColor: sc.border }} onClick={onView}>
      <div className="camp-card-top">
        <span className="camp-status-badge" style={{ background: sc.bg, color: sc.color }}>{campaign.status}</span>
        <div className="camp-card-btns" onClick={e => e.stopPropagation()}>
          <button className="camp-card-btn" onClick={onEdit} title="Edit">✎</button>
          <button className="camp-card-btn camp-del-btn" onClick={onDelete} title="Delete">✕</button>
        </div>
      </div>
      <h3 className="camp-name">{campaign.name}</h3>
      <p className="camp-objective">{campaign.objective}</p>
      {(campaign.startDate || campaign.endDate) && (
        <p className="camp-dates">{campaign.startDate || "?"} → {campaign.endDate || "ongoing"}</p>
      )}
      {campaign.platforms?.length > 0 && (
        <div className="camp-platform-tags">
          {campaign.platforms.map(p => <span key={p} className="camp-plat-tag">{p}</span>)}
        </div>
      )}
      <div className="camp-card-footer">
        <span>📅 {calCount} posts</span>
        <span>📊 {perfCount} records</span>
        {totalLeads > 0 && <span>🎯 {totalLeads} leads</span>}
      </div>
    </div>
  );
}

function CampaignDialog({ initial, onSave, onClose }) {
  const [camp, setCamp] = useState({ ...CAMPAIGN_DEFAULT, ...initial });
  const set = (f, v) => setCamp(c => ({ ...c, [f]: v }));
  const togglePlatform = (p) => setCamp(c => {
    const plats = c.platforms || [];
    return { ...c, platforms: plats.includes(p) ? plats.filter(x => x !== p) : [...plats, p] };
  });
  const isEdit = Boolean(initial.id);
  return (
    <div className="dialog-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="dialog-box camp-dialog">
        <div className="dialog-header">
          <h3>{isEdit ? "Edit Campaign" : "Create Campaign"}</h3>
          <button className="dialog-close" onClick={onClose}>✕</button>
        </div>
        <div className="camp-dialog-body">
          <div className="camp-dialog-row">
            <label className="camp-dialog-field">
              Campaign name *
              <input value={camp.name} onChange={e => set("name", e.target.value)} placeholder="e.g. Q2 Brand Awareness Push" />
            </label>
            <label className="camp-dialog-field">
              Objective
              <select value={camp.objective} onChange={e => set("objective", e.target.value)}>
                {CAMPAIGN_OBJECTIVES.map(o => <option key={o}>{o}</option>)}
              </select>
            </label>
          </div>
          <label className="camp-dialog-field">
            Target audience
            <input value={camp.targetAudience} onChange={e => set("targetAudience", e.target.value)} placeholder="Who are you trying to reach?" />
          </label>
          <label className="camp-dialog-field">
            Core offer / lead magnet
            <input value={camp.coreOffer} onChange={e => set("coreOffer", e.target.value)} placeholder="What are you offering?" />
          </label>
          <label className="camp-dialog-field">
            Key message
            <textarea value={camp.keyMessage} onChange={e => set("keyMessage", e.target.value)} rows={2} placeholder="The one thing you want your audience to remember." />
          </label>
          <div className="camp-dialog-row">
            <label className="camp-dialog-field">
              Start date
              <input type="date" value={camp.startDate} onChange={e => set("startDate", e.target.value)} />
            </label>
            <label className="camp-dialog-field">
              End date
              <input type="date" value={camp.endDate} onChange={e => set("endDate", e.target.value)} />
            </label>
          </div>
          <div className="camp-dialog-field">
            Platforms
            <div className="camp-platform-checks">
              {CAMPAIGN_PLATFORMS.map(p => (
                <label key={p} className="camp-check-label">
                  <input type="checkbox" checked={(camp.platforms||[]).includes(p)} onChange={() => togglePlatform(p)} />
                  {p}
                </label>
              ))}
            </div>
          </div>
          <div className="camp-dialog-row">
            <label className="camp-dialog-field">
              Budget
              <input value={camp.budget} onChange={e => set("budget", e.target.value)} placeholder="e.g. $2,000 / month" />
            </label>
            <label className="camp-dialog-field">
              Owner
              <input value={camp.owner} onChange={e => set("owner", e.target.value)} placeholder="Name or team" />
            </label>
          </div>
          <label className="camp-dialog-field">
            Status
            <select value={camp.status} onChange={e => set("status", e.target.value)}>
              {CAMPAIGN_STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
          </label>
          <label className="camp-dialog-field">
            Notes
            <textarea value={camp.notes} onChange={e => set("notes", e.target.value)} rows={2} placeholder="Any additional context…" />
          </label>
        </div>
        <div className="camp-dialog-actions">
          <button className="secondary" onClick={onClose}>Cancel</button>
          <button onClick={() => { if (!camp.name.trim()) return; onSave(camp); }}>{isEdit ? "Save Changes" : "Create Campaign"}</button>
        </div>
      </div>
    </div>
  );
}

function CampaignDetailModal({ campaign, calendar, perfRecords, onUpdate, onEdit, onDelete, onClose }) {
  const [showCalSel, setShowCalSel] = useState(false);
  const [showPerfSel, setShowPerfSel] = useState(false);
  const [campCopied, setCampCopied] = useState(false);

  const linkedCalSet  = new Set(campaign.linkedCalIds  || []);
  const linkedPerfSet = new Set(campaign.linkedPerfIds || []);
  const linkedCal     = calendar.filter(i => linkedCalSet.has(i.id));
  const linkedPerf    = perfRecords.filter(r => linkedPerfSet.has(r.id));

  const engOf = r => pn(r.likes)+pn(r.comments)+pn(r.shares)+pn(r.saves);
  const totalViews  = linkedPerf.reduce((s,r) => s+pn(r.views),  0);
  const totalEng    = linkedPerf.reduce((s,r) => s+engOf(r),     0);
  const totalClicks = linkedPerf.reduce((s,r) => s+pn(r.clicks), 0);
  const totalLeads  = linkedPerf.reduce((s,r) => s+pn(r.leads),  0);

  const toggleCal = (id) => {
    const next = new Set(linkedCalSet);
    if (next.has(id)) next.delete(id); else next.add(id);
    onUpdate(campaign.id, { linkedCalIds: [...next] });
  };
  const togglePerf = (id) => {
    const next = new Set(linkedPerfSet);
    if (next.has(id)) next.delete(id); else next.add(id);
    onUpdate(campaign.id, { linkedPerfIds: [...next] });
  };

  const insights = generateCampaignInsights(linkedPerf);
  const recs      = generateCampaignRecs(campaign, linkedCal, linkedPerf);
  const sc        = CAMP_STATUS_STYLE[campaign.status] || CAMP_STATUS_STYLE.Planning;

  const copySummary = () => {
    const text = buildCampaignSummaryText(campaign, linkedCal, linkedPerf);
    navigator.clipboard.writeText(text).then(() => { setCampCopied(true); setTimeout(() => setCampCopied(false), 2500); });
  };
  const downloadMd = () => {
    const text = buildCampaignSummaryText(campaign, linkedCal, linkedPerf);
    const slug = campaign.name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    _downloadFile(buildReportMarkdown(`${campaign.name} — Campaign Summary`, text), `campaign-${slug}-${new Date().toISOString().split("T")[0]}.md`, "text/markdown");
  };

  return (
    <div className="dialog-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="dialog-box camp-detail-dialog">
        {/* Header */}
        <div className="camp-detail-head">
          <div className="camp-detail-title-row">
            <div>
              <span className="camp-status-badge" style={{ background: sc.bg, color: sc.color }}>{campaign.status}</span>
              <h2 className="camp-detail-name">{campaign.name}</h2>
              <p className="camp-detail-objective">{campaign.objective}{campaign.platforms?.length ? ` · ${campaign.platforms.join(", ")}` : ""}</p>
            </div>
            <div className="camp-detail-head-actions">
              <button className="secondary" onClick={onEdit}>✎ Edit</button>
              <button className="camp-detail-del-btn" onClick={() => { onDelete(campaign.id); onClose(); }}>✕ Delete</button>
              <button className="dialog-close" onClick={onClose}>✕</button>
            </div>
          </div>
          <div className="camp-detail-meta">
            {campaign.targetAudience && <span>👥 {campaign.targetAudience}</span>}
            {campaign.coreOffer      && <span>🎁 {campaign.coreOffer}</span>}
            {campaign.budget         && <span>💰 {campaign.budget}</span>}
            {campaign.owner          && <span>👤 {campaign.owner}</span>}
            {(campaign.startDate||campaign.endDate) && <span>📅 {campaign.startDate||"?"} → {campaign.endDate||"ongoing"}</span>}
          </div>
          {campaign.keyMessage && <p className="camp-detail-message">"{campaign.keyMessage}"</p>}
          {campaign.notes && <p className="camp-detail-notes">{campaign.notes}</p>}
        </div>

        <div className="camp-detail-body">
          {/* Metrics bar */}
          {linkedPerf.length > 0 && (
            <div className="camp-metrics-bar">
              <div className="camp-metric"><span className="camp-metric-val">{totalViews.toLocaleString()}</span><span className="camp-metric-lbl">Reach</span></div>
              <div className="camp-metric"><span className="camp-metric-val">{totalEng.toLocaleString()}</span><span className="camp-metric-lbl">Engagements</span></div>
              <div className="camp-metric"><span className="camp-metric-val">{totalClicks.toLocaleString()}</span><span className="camp-metric-lbl">Clicks</span></div>
              <div className="camp-metric"><span className="camp-metric-val">{totalLeads.toLocaleString()}</span><span className="camp-metric-lbl">Leads</span></div>
              {totalViews > 0 && <div className="camp-metric"><span className="camp-metric-val">{(totalEng/totalViews*100).toFixed(1)}%</span><span className="camp-metric-lbl">Avg Eng Rate</span></div>}
            </div>
          )}

          {/* Linked Calendar Items */}
          <div className="camp-detail-section">
            <div className="camp-detail-section-head">
              <h4>Linked Calendar Items <span className="camp-detail-count">{linkedCal.length}</span></h4>
              <button className="secondary" onClick={() => setShowCalSel(s => !s)}>{showCalSel ? "Done" : "＋ Link Posts"}</button>
            </div>
            {showCalSel && (
              <div className="camp-link-selector">
                {calendar.length === 0 ? <p className="camp-link-empty">No calendar items yet.</p> :
                  calendar.map(item => (
                    <label key={item.id} className="camp-link-item">
                      <input type="checkbox" checked={linkedCalSet.has(item.id)} onChange={() => toggleCal(item.id)} />
                      <span className="camp-link-title">{item.title}</span>
                      <span className="camp-link-meta">{item.platform} · {item.contentType} · {item.status}</span>
                    </label>
                  ))
                }
              </div>
            )}
            {linkedCal.length > 0 ? (
              <div className="camp-linked-list">
                {linkedCal.map(item => (
                  <div key={item.id} className="camp-linked-item">
                    <div className="camp-linked-item-info">
                      <span className="camp-linked-title">{item.title}</span>
                      <span className="camp-linked-meta">{item.platform} · {item.contentType} · {item.status}{item.publishDate ? ` · ${formatDate(item.publishDate)}` : ""}</span>
                    </div>
                    <button className="camp-unlink-btn" onClick={() => toggleCal(item.id)}>✕</button>
                  </div>
                ))}
              </div>
            ) : !showCalSel && <p className="camp-empty-linked">No posts linked yet. Click "＋ Link Posts" to connect calendar items.</p>}
          </div>

          {/* Linked Performance Records */}
          <div className="camp-detail-section">
            <div className="camp-detail-section-head">
              <h4>Linked Performance Records <span className="camp-detail-count">{linkedPerf.length}</span></h4>
              <button className="secondary" onClick={() => setShowPerfSel(s => !s)}>{showPerfSel ? "Done" : "＋ Link Records"}</button>
            </div>
            {showPerfSel && (
              <div className="camp-link-selector">
                {perfRecords.length === 0 ? <p className="camp-link-empty">No performance records yet.</p> :
                  perfRecords.map(r => (
                    <label key={r.id} className="camp-link-item">
                      <input type="checkbox" checked={linkedPerfSet.has(r.id)} onChange={() => togglePerf(r.id)} />
                      <span className="camp-link-title">{r.calItemTitle || r.contentType}</span>
                      <span className="camp-link-meta">{r.platform} · Views: {pn(r.views)} · Leads: {pn(r.leads)}</span>
                    </label>
                  ))
                }
              </div>
            )}
            {linkedPerf.length > 0 ? (
              <div className="camp-linked-list">
                {linkedPerf.map(r => (
                  <div key={r.id} className="camp-linked-item">
                    <div className="camp-linked-item-info">
                      <span className="camp-linked-title">{r.calItemTitle || r.contentType}</span>
                      <span className="camp-linked-meta">{r.platform} · Views: {pn(r.views).toLocaleString()} · Eng: {engOf(r).toLocaleString()} · Leads: {pn(r.leads)}</span>
                    </div>
                    <button className="camp-unlink-btn" onClick={() => togglePerf(r.id)}>✕</button>
                  </div>
                ))}
              </div>
            ) : !showPerfSel && <p className="camp-empty-linked">No records linked. Click "＋ Link Records" to add performance data.</p>}
          </div>

          {/* Campaign Insights */}
          {insights.length > 0 && (
            <div className="camp-detail-section">
              <h4>Campaign Learning Summary</h4>
              <ul className="camp-insights-list">
                {insights.map((ins, i) => <li key={i}>{ins}</li>)}
              </ul>
            </div>
          )}

          {/* Recommendations */}
          <div className="camp-detail-section">
            <h4>Recommended Next Actions</h4>
            <ul className="camp-recs-list">
              {recs.map((r, i) => <li key={i}>{r}</li>)}
            </ul>
          </div>
        </div>

        {/* Footer export */}
        <div className="camp-detail-footer">
          <button className="exp-action-btn" onClick={copySummary}>{campCopied ? "✓ Copied!" : "Copy Summary"}</button>
          <button className="exp-action-btn" onClick={downloadMd}>Download .md</button>
        </div>
      </div>
    </div>
  );
}

// ─── V10: Monitor Components ─────────────────────────────────────────────────

const STATUS_COLOR = {
  "Not Started": "#64748b",
  "In Progress": "#f59e0b",
  "Done":        "#22c55e",
};

function MonitorTaskCard({ task, onMarkDone, onMarkProgress, onEdit, onDelete }) {
  const color = STATUS_COLOR[task.status] || "#64748b";
  return (
    <div className={`mon-task-card${task.status === "Done" ? " mon-task-done" : ""}`}>
      <div className="mon-task-dot" style={{ background: color }} />
      <div className="mon-task-body">
        <div className="mon-task-top">
          <span className="mon-task-name">{task.name}</span>
          <span className="mon-task-badge" style={{ background: color + "22", color }}>{task.status}</span>
        </div>
        {task.description && <p className="mon-task-desc">{task.description}</p>}
        <div className="mon-task-meta">
          {task.frequency && <span>📅 {task.frequency}</span>}
          {task.dueDate   && <span>Due: {formatDate(task.dueDate)}</span>}
          {task.owner     && <span>👤 {task.owner}</span>}
        </div>
        {task.notes && <p className="mon-task-notes">💬 {task.notes}</p>}
      </div>
      <div className="mon-task-actions">
        {task.status !== "Done"          && <button className="mon-task-btn mon-task-done-btn" onClick={onMarkDone}>✓ Done</button>}
        {task.status === "Not Started"   && <button className="mon-task-btn mon-task-start-btn" onClick={onMarkProgress}>▶ Start</button>}
        <button className="mon-task-btn" onClick={onEdit}>✎ Edit</button>
        <button className="mon-task-btn mon-task-del-btn" onClick={onDelete}>✕</button>
      </div>
    </div>
  );
}

function MonitorTaskDialog({ initial, onSave, onClose }) {
  const [task, setTask] = useState({ ...MONITOR_TASK_DEFAULT, ...initial });
  const set = (f, v) => setTask(t => ({ ...t, [f]: v }));
  const isEdit = Boolean(initial.id);
  return (
    <div className="dialog-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="dialog-box mon-dialog">
        <div className="dialog-header">
          <h3>{isEdit ? "Edit Task" : "Add Task"}</h3>
          <button className="dialog-close" onClick={onClose}>✕</button>
        </div>
        <div className="mon-dialog-body">
          <label className="mon-dialog-field">
            Task name
            <input value={task.name} onChange={e => set("name", e.target.value)} placeholder="e.g. Review competitor posts" />
          </label>
          <label className="mon-dialog-field">
            Description
            <textarea value={task.description} onChange={e => set("description", e.target.value)} rows={2} placeholder="What needs to be done this week?" />
          </label>
          <div className="mon-dialog-row">
            <label className="mon-dialog-field">
              Frequency
              <select value={task.frequency} onChange={e => set("frequency", e.target.value)}>
                <option>Daily</option><option>Weekly</option><option>Bi-weekly</option><option>Monthly</option>
              </select>
            </label>
            <label className="mon-dialog-field">
              Status
              <select value={task.status} onChange={e => set("status", e.target.value)}>
                <option>Not Started</option><option>In Progress</option><option>Done</option>
              </select>
            </label>
          </div>
          <div className="mon-dialog-row">
            <label className="mon-dialog-field">
              Owner
              <input value={task.owner} onChange={e => set("owner", e.target.value)} placeholder="Name or team" />
            </label>
            <label className="mon-dialog-field">
              Due date
              <input type="date" value={task.dueDate} onChange={e => set("dueDate", e.target.value)} />
            </label>
          </div>
          <label className="mon-dialog-field">
            Notes
            <textarea value={task.notes} onChange={e => set("notes", e.target.value)} rows={2} placeholder="Any context or links…" />
          </label>
        </div>
        <div className="mon-dialog-actions">
          <button className="secondary" onClick={onClose}>Cancel</button>
          <button onClick={() => { if (!task.name.trim()) return; onSave(task); }}>{isEdit ? "Save Changes" : "Add Task"}</button>
        </div>
      </div>
    </div>
  );
}

// ─── App ──────────────────────────────────────────────────────────────

function App() {
  const [form, setForm] = useState(initialForm);
  const [market, setMarket] = useState(initialMarket);
  const [report, setReport] = useState(null);
  const [savedReports, setSavedReports] = useState([]);
  const [copied, setCopied] = useState(false);

  // V3
  const [mode, setMode] = useState("rule-based");
  const [isLoading, setIsLoading] = useState(false);
  const [aiError, setAiError] = useState(null);

  // V4
  const [library, setLibrary] = useState([]);
  const [libraryForm, setLibraryForm] = useState(initialLibraryForm);
  const [libFilter, setLibFilter] = useState({ platform: "All", industry: "" });
  const [libFormOpen, setLibFormOpen] = useState(false);

  // V5
  const [copiedAsset, setCopiedAsset] = useState(null);

  // V6
  const [calendar, setCalendar] = useState([]);
  const [calView, setCalView] = useState("list");
  const [calFilter, setCalFilter] = useState({ platform: "All", status: "All", month: "" });
  const [addingAsset, setAddingAsset] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const [calCopied, setCalCopied] = useState(false);

  // V7
  const [perfRecords, setPerfRecords] = useState([]);
  const [perfFilter, setPerfFilter] = useState({ platform: "All", contentType: "All", month: "" });
  const [addingPerf, setAddingPerf] = useState(null);
  const [editingPerf, setEditingPerf] = useState(null);
  const [perfCopied, setPerfCopied] = useState(false);

  // V8
  const [workspaces, setWorkspaces] = useState([]);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState(null);
  const [workspaceManagerOpen, setWorkspaceManagerOpen] = useState(false);
  const [brandProfile, setBrandProfile] = useState(INITIAL_BRAND_PROFILE);
  const [brandProfileOpen, setBrandProfileOpen] = useState(false);

  // V9
  const [expType, setExpType] = useState("full");
  const [expFilters, setExpFilters] = useState({ month: "", platform: "All", status: "All", contentType: "All" });
  const [expPreview, setExpPreview] = useState("");
  const [expCopied, setExpCopied] = useState(false);

  // V10
  const [monitorTasks, setMonitorTasks] = useState([]);
  const [monitorReviews, setMonitorReviews] = useState([]);
  const [monitorDialogTask, setMonitorDialogTask] = useState(null);
  const [latestReview, setLatestReview] = useState("");
  const [reviewCopied, setReviewCopied] = useState(false);

  // V11 — Research Intelligence
  const [research, setResearch] = useState(RESEARCH_DEFAULT);
  const [riLoading, setRiLoading] = useState({ website: false, discovery: false, competitors: false });
  const [riError, setRiError] = useState({ website: null, discovery: null, competitors: null });
  const [riFormOpen, setRiFormOpen] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("socialAgentWorkspaces");
    if (stored) {
      try {
        const { workspaces: wsList, activeId } = JSON.parse(stored);
        setWorkspaces(wsList);
        const activeWs = wsList.find(w => w.id === activeId) || wsList[0];
        if (activeWs) {
          setActiveWorkspaceId(activeWs.id);
          setForm({ ...initialForm, ...(activeWs.form || {}) });
          setMarket({ ...initialMarket, ...(activeWs.market || {}) });
          setLibrary(activeWs.library || []);
          setSavedReports(activeWs.reports || []);
          setCalendar(activeWs.calendar || []);
          setPerfRecords(activeWs.perfRecords || []);
          setBrandProfile({ ...INITIAL_BRAND_PROFILE, ...(activeWs.brandProfile || {}) });
          setMonitorTasks(activeWs.monitorTasks?.length ? activeWs.monitorTasks : makeDefaultMonitorTasks(activeWs.id));
          setMonitorReviews(activeWs.monitorReviews || []);
          setResearch({ ...RESEARCH_DEFAULT, ...(activeWs.research || {}) });
        }
      } catch { /* corrupt data — fall through to migration */ }
    } else {
      // First run — migrate any existing separate-key data into Default Workspace
      const existingReports  = JSON.parse(localStorage.getItem("socialAgentReports"))  || [];
      const existingLibrary  = JSON.parse(localStorage.getItem("socialAgentLibrary"))  || [];
      const existingCalendar = JSON.parse(localStorage.getItem("socialAgentCalendar")) || [];
      const existingPerf     = JSON.parse(localStorage.getItem("socialAgentPerf"))     || [];
      const defaultWs = makeWorkspace("Default Workspace", Date.now(), WORKSPACE_COLORS[0], {
        isDefault: true,
        reports: existingReports, library: existingLibrary,
        calendar: existingCalendar, perfRecords: existingPerf,
      });
      const meta = { workspaces: [defaultWs], activeId: defaultWs.id, defaultId: defaultWs.id };
      localStorage.setItem("socialAgentWorkspaces", JSON.stringify(meta));
      ["socialAgentReports","socialAgentLibrary","socialAgentCalendar","socialAgentPerf"].forEach(k => localStorage.removeItem(k));
      setWorkspaces([defaultWs]);
      setActiveWorkspaceId(defaultWs.id);
      setSavedReports(existingReports);
      setLibrary(existingLibrary);
      setCalendar(existingCalendar);
      setPerfRecords(existingPerf);
      setMonitorTasks(defaultWs.monitorTasks);
      setMonitorReviews([]);
    }
  }, []);

  // Computed
  const filteredLibrary = library.filter(e => {
    const pMatch = libFilter.platform === "All" || e.platform === libFilter.platform;
    const iMatch = !libFilter.industry || e.industry.toLowerCase().includes(libFilter.industry.toLowerCase());
    return pMatch && iMatch;
  });

  const filteredCalendar = calendar.filter(item => {
    const pMatch = calFilter.platform === "All" || item.platform === calFilter.platform;
    const sMatch = calFilter.status === "All" || item.status === calFilter.status;
    const mMatch = !calFilter.month || (item.publishDate && item.publishDate.startsWith(calFilter.month));
    return pMatch && sMatch && mMatch;
  });

  // V7 — Performance computed values
  const filteredPerf = perfRecords.filter(r => {
    const pMatch = perfFilter.platform === "All" || r.platform === perfFilter.platform;
    const tMatch = perfFilter.contentType === "All" || r.contentType === perfFilter.contentType;
    const mMatch = !perfFilter.month || (r.publishedDate && r.publishedDate.startsWith(perfFilter.month));
    return pMatch && tMatch && mMatch;
  });

  const perfTotalReach  = filteredPerf.reduce((s, r) => s + pn(r.views), 0);
  const perfTotalEng    = filteredPerf.reduce((s, r) => s + pn(r.likes) + pn(r.comments) + pn(r.shares) + pn(r.saves), 0);
  const perfTotalClicks = filteredPerf.reduce((s, r) => s + pn(r.clicks), 0);
  const perfTotalLeads  = filteredPerf.reduce((s, r) => s + pn(r.leads), 0);

  const perfWithViews = filteredPerf
    .filter(r => pn(r.views) > 0)
    .map(r => ({
      ...r,
      engRate: (pn(r.likes) + pn(r.comments) + pn(r.shares) + pn(r.saves)) / pn(r.views) * 100,
      ctrVal:  pn(r.clicks) / pn(r.views) * 100,
    }));
  const avgEngRate = perfWithViews.length ? (perfWithViews.reduce((s, r) => s + r.engRate, 0) / perfWithViews.length).toFixed(1) : null;
  const avgCTR     = perfWithViews.length ? (perfWithViews.reduce((s, r) => s + r.ctrVal,  0) / perfWithViews.length).toFixed(2) : null;

  const _grpBy = (arr, key, val) => {
    const g = {};
    arr.forEach(r => { (g[r[key]] = g[r[key]] || []).push(val(r)); });
    return Object.entries(g).map(([k, a]) => ({ key: k, avg: a.reduce((x, y) => x + y, 0) / a.length, count: a.length })).sort((a, b) => b.avg - a.avg);
  };
  const bestPlatformPerf    = _grpBy(perfWithViews, "platform",    r => r.engRate)[0] || null;
  const bestTypePerf        = _grpBy(perfWithViews, "contentType", r => r.engRate)[0] || null;
  const bestHookPerf        = [...perfWithViews].sort((a, b) => b.engRate - a.engRate).find(r => r.hookUsed) || null;
  const bestCTAPerf         = [...perfRecords].filter(r => pn(r.leads) > 0 && r.ctaUsed).sort((a, b) => pn(b.leads) - pn(a.leads))[0] || null;
  const highestLeadPostPerf = [...perfRecords].filter(r => pn(r.leads) > 0).sort((a, b) => pn(b.leads) - pn(a.leads))[0] || null;
  const learningInsights    = generateLearningInsights(perfRecords);
  const perfContentTypes    = [...new Set(perfRecords.map(r => r.contentType))];

  // ── Workspace core ──
  const saveWS = (updates) => {
    setWorkspaces(prev => {
      const updated = prev.map(ws => ws.id === activeWorkspaceId ? { ...ws, ...updates } : ws);
      const meta = { workspaces: updated, activeId: activeWorkspaceId, defaultId: updated.find(w => w.isDefault)?.id || updated[0]?.id };
      localStorage.setItem("socialAgentWorkspaces", JSON.stringify(meta));
      return updated;
    });
  };

  const switchWorkspace = (id) => {
    if (id === activeWorkspaceId) return;
    const currentSaved = workspaces.map(ws => ws.id === activeWorkspaceId ? { ...ws, form, market, brandProfile } : ws);
    const newWs = currentSaved.find(w => w.id === id);
    if (!newWs) return;
    const meta = { workspaces: currentSaved, activeId: id, defaultId: currentSaved.find(w => w.isDefault)?.id || currentSaved[0]?.id };
    localStorage.setItem("socialAgentWorkspaces", JSON.stringify(meta));
    setWorkspaces(currentSaved);
    setActiveWorkspaceId(id);
    setForm({ ...initialForm, ...(newWs.form || {}) });
    setMarket({ ...initialMarket, ...(newWs.market || {}) });
    setLibrary(newWs.library || []);
    setSavedReports(newWs.reports || []);
    setCalendar(newWs.calendar || []);
    setPerfRecords(newWs.perfRecords || []);
    setBrandProfile({ ...INITIAL_BRAND_PROFILE, ...(newWs.brandProfile || {}) });
    setMonitorTasks(newWs.monitorTasks?.length ? newWs.monitorTasks : makeDefaultMonitorTasks(newWs.id));
    setMonitorReviews(newWs.monitorReviews || []);
    setLatestReview(newWs.monitorReviews?.[0]?.text || "");
    setResearch({ ...RESEARCH_DEFAULT, ...(newWs.research || {}) });
    setReport(null); setAiError(null);
  };

  const createWorkspace = (name) => {
    const color = WORKSPACE_COLORS[workspaces.length % WORKSPACE_COLORS.length];
    const newWs = makeWorkspace(name, Date.now(), color);
    const updated = [...workspaces, newWs];
    const meta = { workspaces: updated, activeId: activeWorkspaceId, defaultId: updated.find(w => w.isDefault)?.id || updated[0]?.id };
    localStorage.setItem("socialAgentWorkspaces", JSON.stringify(meta));
    setWorkspaces(updated);
  };

  const renameWorkspace = (id, name) => {
    if (!name.trim()) return;
    const updated = workspaces.map(ws => ws.id === id ? { ...ws, name: name.trim() } : ws);
    const meta = { workspaces: updated, activeId: activeWorkspaceId, defaultId: updated.find(w => w.isDefault)?.id || updated[0]?.id };
    localStorage.setItem("socialAgentWorkspaces", JSON.stringify(meta));
    setWorkspaces(updated);
  };

  const deleteWorkspace = (id) => {
    if (workspaces.length <= 1) return;
    const updated = workspaces.filter(ws => ws.id !== id);
    let newActiveId = activeWorkspaceId;
    if (activeWorkspaceId === id) {
      newActiveId = updated[0].id;
      const newWs = updated[0];
      setForm({ ...initialForm, ...(newWs.form || {}) });
      setMarket({ ...initialMarket, ...(newWs.market || {}) });
      setLibrary(newWs.library || []);
      setSavedReports(newWs.reports || []);
      setCalendar(newWs.calendar || []);
      setPerfRecords(newWs.perfRecords || []);
      setBrandProfile({ ...INITIAL_BRAND_PROFILE, ...(newWs.brandProfile || {}) });
      setMonitorTasks(newWs.monitorTasks?.length ? newWs.monitorTasks : makeDefaultMonitorTasks(newWs.id));
      setMonitorReviews(newWs.monitorReviews || []);
      setLatestReview(newWs.monitorReviews?.[0]?.text || "");
      setResearch({ ...RESEARCH_DEFAULT, ...(newWs.research || {}) });
      setActiveWorkspaceId(newActiveId);
      setReport(null); setAiError(null);
    }
    const meta = { workspaces: updated, activeId: newActiveId, defaultId: updated.find(w => w.isDefault)?.id || updated[0]?.id };
    localStorage.setItem("socialAgentWorkspaces", JSON.stringify(meta));
    setWorkspaces(updated);
  };

  const setDefaultWorkspace = (id) => {
    const updated = workspaces.map(ws => ({ ...ws, isDefault: ws.id === id }));
    const meta = { workspaces: updated, activeId: activeWorkspaceId, defaultId: id };
    localStorage.setItem("socialAgentWorkspaces", JSON.stringify(meta));
    setWorkspaces(updated);
  };

  const updateBrandProfile = (field, value) => {
    const updated = { ...brandProfile, [field]: value };
    setBrandProfile(updated);
    saveWS({ brandProfile: updated });
  };

  // ── Field update helpers ──
  const updateField = (f, v) => setForm(p => ({ ...p, [f]: v }));
  const updateMarket = (f, v) => setMarket(p => ({ ...p, [f]: v }));
  const updateLibraryForm = (f, v) => setLibraryForm(p => ({ ...p, [f]: v }));

  // ── Library CRUD ──
  const addLibraryEntry = () => {
    if (!libraryForm.postContent.trim() && !libraryForm.hook.trim()) return;
    const entry = { id: Date.now(), date: new Date().toLocaleString(), ...libraryForm };
    const updated = [entry, ...library];
    setLibrary(updated);
    saveWS({ library: updated });
    setLibraryForm(initialLibraryForm);
    setLibFormOpen(false);
  };

  const deleteLibraryEntry = (id) => {
    const updated = library.filter(e => e.id !== id);
    setLibrary(updated);
    saveWS({ library: updated });
  };

  // ── Calendar CRUD ──
  const saveCalendar = (updated) => {
    setCalendar(updated);
    saveWS({ calendar: updated });
  };

  const addCalendarItem = (item) => {
    const ws = workspaces.find(w => w.id === activeWorkspaceId);
    saveCalendar([{ ...item, id: Date.now(), createdAt: new Date().toLocaleString(), workspaceName: ws?.name || "", workspaceColor: ws?.color || "#3b82f6" }, ...calendar]);
  };
  const updateCalendarItem = (id, updates) => saveCalendar(calendar.map(i => i.id === id ? { ...i, ...updates } : i));
  const deleteCalendarItem = (id) => saveCalendar(calendar.filter(i => i.id !== id));

  const handleCalSave = (item) => {
    if (item.id) updateCalendarItem(item.id, item);
    else addCalendarItem(item);
    setAddingAsset(null);
    setEditingItem(null);
  };

  const handleAddToCalendar = (assetKey, assetTitle) => {
    setAddingAsset({
      title: assetTitle,
      platform: form.platform,
      contentType: ASSET_META[assetKey]?.contentType || "Content",
      publishDate: "",
      status: "Draft",
      owner: "",
      notes: "",
      linkedReport: report?.title || "",
    });
  };

  const exportCalendar = () => {
    const dated = filteredCalendar.filter(i => i.publishDate).sort((a, b) => a.publishDate.localeCompare(b.publishDate));
    const undated = filteredCalendar.filter(i => !i.publishDate);
    const allItems = [...dated, ...undated];

    const monthLabel = calFilter.month
      ? new Date(calFilter.month + "-01").toLocaleString("en-US", { month: "long", year: "numeric" }).toUpperCase()
      : "ALL DATES";

    const lines = [
      `CONTENT CALENDAR — ${monthLabel}`,
      "═".repeat(52),
      `Exported: ${new Date().toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" })}`,
      `Items: ${allItems.length}`,
      "",
    ];

    allItems.forEach((item, i) => {
      lines.push(
        `${i + 1}. ${item.title}`,
        `   Date:     ${item.publishDate ? formatDate(item.publishDate) : "No date set"}`,
        `   Platform: ${item.platform}`,
        `   Type:     ${item.contentType}`,
        `   Status:   ${item.status}`,
        `   Owner:    ${item.owner || "—"}`,
      );
      if (item.notes) lines.push(`   Notes:    ${item.notes}`);
      if (item.linkedReport) lines.push(`   Report:   ${item.linkedReport}`);
      lines.push("");
    });

    navigator.clipboard.writeText(lines.join("\n")).then(() => {
      setCalCopied(true);
      setTimeout(() => setCalCopied(false), 2500);
    });
  };

  // ── Performance CRUD ──
  const savePerf = (updated) => { setPerfRecords(updated); saveWS({ perfRecords: updated }); };
  const addPerfRecord = (item) => {
    const ws = workspaces.find(w => w.id === activeWorkspaceId);
    savePerf([{ ...item, id: Date.now(), createdAt: new Date().toLocaleString(), workspaceName: ws?.name || "", workspaceColor: ws?.color || "#3b82f6" }, ...perfRecords]);
  };
  const updatePerfRecord = (id, updates) => savePerf(perfRecords.map(r => r.id === id ? { ...r, ...updates } : r));
  const deletePerfRecord = (id) => savePerf(perfRecords.filter(r => r.id !== id));

  const handlePerfSave = (item) => {
    if (item.id) updatePerfRecord(item.id, item); else addPerfRecord(item);
    setAddingPerf(null); setEditingPerf(null);
  };

  const exportPerformance = () => {
    if (!filteredPerf.length) return;
    const lines = [
      "PERFORMANCE SUMMARY", "═".repeat(52),
      `Exported: ${new Date().toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" })}`,
      `Records: ${filteredPerf.length}`, "",
      "AGGREGATE METRICS",
      `Total Reach:      ${perfTotalReach.toLocaleString()} views`,
      `Total Engagement: ${perfTotalEng.toLocaleString()}`,
      `Total Clicks:     ${perfTotalClicks.toLocaleString()}`,
      `Total Leads:      ${perfTotalLeads.toLocaleString()}`,
      ...(avgEngRate ? [`Avg Eng Rate:     ${avgEngRate}%`] : []),
      ...(avgCTR    ? [`Avg CTR:          ${avgCTR}%`]     : []),
      "", "INDIVIDUAL RECORDS", "─".repeat(52),
    ];
    filteredPerf.forEach((r, i) => {
      lines.push(`${i + 1}. ${r.calItemTitle || r.contentType}`);
      lines.push(`   Platform: ${r.platform} | Type: ${r.contentType} | Date: ${r.publishedDate ? formatDate(r.publishedDate) : "—"}`);
      lines.push(`   Views: ${pn(r.views)} | Likes: ${pn(r.likes)} | Comments: ${pn(r.comments)} | Shares: ${pn(r.shares)} | Saves: ${pn(r.saves)}`);
      lines.push(`   Clicks: ${pn(r.clicks)} | Leads: ${pn(r.leads)}`);
      const eng = calcEngRate(r); const ctr = calcCTR(r); const lr = calcLeadRate(r);
      if (eng || ctr || lr) lines.push(`   Eng Rate: ${eng || "—"}% | CTR: ${ctr || "—"}% | Lead Rate: ${lr || "—"}%`);
      if (r.hookUsed) lines.push(`   Hook: "${r.hookUsed}"`);
      if (r.ctaUsed)  lines.push(`   CTA: ${r.ctaUsed}`);
      if (r.notes)    lines.push(`   Notes: ${r.notes}`);
      lines.push("");
    });
    if (learningInsights.length) {
      lines.push("LEARNING INSIGHTS", "─".repeat(52));
      learningInsights.forEach((ins, i) => lines.push(`${i + 1}. ${ins}`));
    }
    navigator.clipboard.writeText(lines.join("\n")).then(() => {
      setPerfCopied(true); setTimeout(() => setPerfCopied(false), 2500);
    });
  };

  // ── Report save helper ──
  const saveAndSet = (newReport) => {
    const ws = workspaces.find(w => w.id === activeWorkspaceId);
    const reportWithWs = { ...newReport, workspaceName: ws?.name || "", workspaceColor: ws?.color || "#3b82f6" };
    setReport(reportWithWs);
    const updated = [reportWithWs, ...savedReports].slice(0, 10);
    setSavedReports(updated);
    saveWS({ reports: updated, form, market });
    setTimeout(() => document.getElementById("report-anchor")?.scrollIntoView({ behavior: "smooth" }), 100);
  };

  // ── Rule-Based Generation ──
  const generateRuleBasedReport = () => {
    const company = form.company || "Your company";
    const industry = form.industry || "your industry";
    const service = form.service || "your service";
    const audience = form.audience || "your target audience";
    const topic = form.topic || "your selected topic";
    saveAndSet({
      id: Date.now(), date: new Date().toLocaleString(),
      title: `${company} — ${topic}`, aiGenerated: false,
      strategicDirection: `${company} should position itself as a trusted voice in ${industry} by creating ${getTone(form.platform)} content around "${topic}". The content should not only educate ${audience}, but also guide them toward understanding why ${service} matters now.`,
      audienceInsight: `${audience} will likely respond best to content that highlights real business pain points, practical solutions, cost impact, risk reduction, and clear next steps.`,
      angles: [`Contrarian angle: Why the usual way of handling ${topic} may no longer work.`, `Problem angle: The hidden cost of ignoring ${topic} in ${industry}.`, `Education angle: What ${audience} should know before choosing a solution.`, `Authority angle: Lessons ${company} has seen from working with companies in this space.`, `Conversion angle: How ${service} helps solve this challenge practically.`],
      hooks: [`Most companies in ${industry} are still overlooking this one issue.`, `If you're responsible for ${topic}, this is worth paying attention to.`, `The real problem is not lack of effort — it is lack of the right system.`, `Here is what many ${audience} misunderstand about ${topic}.`, `Before investing in a solution, ask these 3 questions first.`],
      thoughtLeadership: [`Post 1: Explain the market shift affecting ${industry} and why ${topic} is becoming more important.`, `Post 2: Share a practical framework ${audience} can use to evaluate their current situation.`, `Post 3: Share a founder or company POV on how ${service} creates measurable business value.`],
      seriesPlan: [`Day 1: Awareness post — highlight the problem.`, `Day 2: Insight post — explain why the problem exists.`, `Day 3: Framework post — share a simple checklist.`, `Day 4: Proof post — show an example, result, or scenario.`, `Day 5: Conversion post — invite readers to enquire, download, or book a consultation.`],
      cta: [`Soft CTA: "Follow us for more practical insights on ${industry} growth."`, `Lead CTA: "Speak to ${company} to understand how this applies to your business."`, `Lead magnet: A checklist, diagnostic quiz, calculator, or short guide related to ${topic}.`],
      viralityScore: Math.floor(Math.random() * 16) + 78,
      conversionScore: Math.floor(Math.random() * 16) + 72,
      nextSteps: [`Turn the best hook into a ${form.platform} post this week.`, `Create one carousel explaining the key framework.`, `Build a simple lead magnet connected to ${topic}.`, `Track comments, saves, enquiries and website clicks.`],
      marketPatterns: generateMarketPatterns(form, market),
      contentGaps: generateContentGaps(form, market),
      trendingThemes: generateTrendingThemes(form, market),
      contentOpportunities: generateContentOpportunities(form, market),
      thirtyDayCalendar: generate30DayCalendar(form, market),
      leadFunnel: generateLeadFunnel(form),
      contentAssets: generateContentAssets(form, market),
      ...(research.websiteAnalysis ? {
        websiteIntelligence: {
          positioning: research.websiteAnalysis.positioning || "",
          targetAudience: research.websiteAnalysis.targetAudience || "",
          brandTone: research.websiteAnalysis.brandTone || "",
          keywords: research.websiteAnalysis.keywords || [],
          contentPillars: research.websiteAnalysis.contentPillars || [],
          contentGaps: research.websiteAnalysis.contentGaps || [],
        }
      } : {}),
      ...(research.competitorAnalyses?.length ? {
        competitorBreakdown: research.competitorAnalyses.map(c => ({
          name: c.name, type: c.type || "Direct",
          positioning: c.positioning || "", contentPillars: c.contentPillars || [],
          contentGaps: c.contentGaps || [], opportunity: c.opportunity || "",
        })),
      } : {}),
      ...(library.length > 0 ? {
        realMarketPosts: library.slice(0, 6).map(e => ({
          platform: e.platform, contentType: e.contentType, source: e.source || "",
          hook: e.hook || e.postContent?.slice(0, 120) || "",
          hookType: detectHookType(e), hookPattern: detectHookPattern(e),
          engagementNotes: e.engagementNotes || "",
        })),
      } : {}),
    });
  };

  // ── AI Generation ──
  const generateAIReport = async () => {
    setIsLoading(true);
    setAiError(null);
    setReport(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ form, market, library, perf: perfRecords, brandProfile, weeklyReview: monitorReviews[0]?.text || "", research }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to generate strategy. Please try again.");
      saveAndSet({
        id: Date.now(), date: new Date().toLocaleString(),
        title: `${form.company || "Your company"} — ${form.topic || "your topic"}`,
        aiGenerated: true, libraryCount: library.length, ...data.report,
      });
    } catch (err) {
      setAiError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerate = () => { if (mode === "ai") generateAIReport(); else generateRuleBasedReport(); };
  const handleFallback = () => { setAiError(null); generateRuleBasedReport(); };
  const clearReports = () => { setSavedReports([]); saveWS({ reports: [] }); };

  // ── Asset copy helpers ──
  const copyAsset = (key, text) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedAsset(key);
      setTimeout(() => setCopiedAsset(null), 2500);
    });
  };

  const copyAllAssets = () => {
    if (!report?.contentAssets) return;
    const ca = report.contentAssets;
    const lines = [
      "═".repeat(60), "CONTENT PRODUCTION STUDIO — ALL ASSETS", "═".repeat(60), "",
      "1. LINKEDIN POST", "─".repeat(40), ca.linkedInPost, "",
      "2. CAROUSEL OUTLINE", "─".repeat(40), ...ca.carouselOutline.map((s, i) => `${i + 1}. ${s}`), "",
      "3. SHORT VIDEO SCRIPT", "─".repeat(40), ca.videoScript, "",
      "4. XHS-STYLE POST", "─".repeat(40), ca.xhsPost, "",
      "5. EMAIL / DM FOLLOW-UP", "─".repeat(40), ca.emailDM, "",
      "6. LANDING PAGE CTA", "─".repeat(40),
      `Headline: ${ca.landingPageCTA.headline}`, `Subheadline: ${ca.landingPageCTA.subheadline}`, "",
      ...ca.landingPageCTA.bulletPoints.map((b, i) => `${i + 1}. ${b}`),
      `CTA Button: ${ca.landingPageCTA.ctaButton}`, `Trust Line: ${ca.landingPageCTA.trustLine}`, "",
      "7. LEAD MAGNET", "─".repeat(40),
      `Title: ${ca.leadMagnet.title}`, `Subtitle: ${ca.leadMagnet.subtitle}`, "",
      ...ca.leadMagnet.outline.map((o, i) => `${i + 1}. ${o}`),
    ];
    navigator.clipboard.writeText(lines.join("\n")).then(() => {
      setCopiedAsset("all");
      setTimeout(() => setCopiedAsset(null), 2500);
    });
  };

  const copyReport = () => {
    if (!report) return;
    navigator.clipboard.writeText(buildCopyText(report)).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  // ── V9: Export & Client Report Generator ──
  const generateExportPreview = () => {
    const ws = workspaces.find(w => w.id === activeWorkspaceId);
    const wsName  = ws?.name  || "Workspace";
    const wsColor = ws?.color || "#3b82f6";
    const filtCal  = expFilterCalendar(calendar, expFilters);
    const filtPerf = expFilterPerf(perfRecords, expFilters);
    const insights = generateLearningInsights(filtPerf);
    let text = "";
    if (expType === "strategy")    text = buildStrategyReportText(savedReports, expFilters, wsName);
    else if (expType === "calendar")    text = buildCalendarReportText(filtCal, expFilters, wsName);
    else if (expType === "performance") text = buildPerformanceReportText(filtPerf, expFilters, wsName, insights);
    else text = buildFullReportText(wsName, brandProfile, savedReports, filtCal, filtPerf, insights, expFilters);
    setExpPreview(text);
    void wsColor;
  };

  const copyExport = () => {
    if (!expPreview) return;
    navigator.clipboard.writeText(expPreview).then(() => {
      setExpCopied(true);
      setTimeout(() => setExpCopied(false), 2500);
    });
  };

  const _downloadFile = (content, filename, mimeType) => {
    const blob = new Blob([content], { type: mimeType });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click();
    setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 100);
  };

  const downloadExportMd = () => {
    if (!expPreview) return;
    const ws = workspaces.find(w => w.id === activeWorkspaceId);
    const wsName = ws?.name || "workspace";
    const title  = `${wsName} — ${EXP_TYPE_LABELS[expType]}`;
    const slug   = wsName.toLowerCase().replace(/\s+/g, "-");
    _downloadFile(buildReportMarkdown(title, expPreview), `${slug}-${expType}-${new Date().toISOString().split("T")[0]}.md`, "text/markdown");
  };

  const downloadExportHtml = () => {
    if (!expPreview) return;
    const ws = workspaces.find(w => w.id === activeWorkspaceId);
    const wsName  = ws?.name  || "workspace";
    const wsColor = ws?.color || "#3b82f6";
    const title   = `${wsName} — ${EXP_TYPE_LABELS[expType]}`;
    const slug    = wsName.toLowerCase().replace(/\s+/g, "-");
    _downloadFile(buildReportHtml(title, expPreview, wsName, wsColor), `${slug}-${expType}-${new Date().toISOString().split("T")[0]}.html`, "text/html");
  };

  // ── V10: Market Monitoring ──
  const saveMonitorTasks = (updated) => { setMonitorTasks(updated); saveWS({ monitorTasks: updated }); };
  const saveMonitorReviews = (updated) => { setMonitorReviews(updated); saveWS({ monitorReviews: updated }); };

  const addMonitorTask = (task) => {
    const { id: _id, ...rest } = task;
    saveMonitorTasks([...monitorTasks, { ...rest, id: Date.now(), createdAt: new Date().toLocaleString() }]);
  };

  const updateMonitorTask = (id, updates) =>
    saveMonitorTasks(monitorTasks.map(t => t.id === id ? { ...t, ...updates } : t));

  const deleteMonitorTask = (id) => saveMonitorTasks(monitorTasks.filter(t => t.id !== id));

  const resetWeeklyChecklist = () =>
    saveMonitorTasks(monitorTasks.map(t => ({ ...t, status: "Not Started" })));

  const addDefaultMonitorTasks = () => {
    const base = Date.now();
    const defs = makeDefaultMonitorTasks(base);
    saveMonitorTasks([...monitorTasks, ...defs]);
  };

  const generateWeeklyReview = () => {
    const ws = workspaces.find(w => w.id === activeWorkspaceId);
    const wsName = ws?.name || "Workspace";
    const text = buildWeeklyReviewText(wsName, library, perfRecords, calendar, brandProfile);
    setLatestReview(text);
    const updated = [{ id: Date.now(), date: new Date().toLocaleString(), text }, ...monitorReviews].slice(0, 10);
    saveMonitorReviews(updated);
  };

  const copyWeeklyReview = () => {
    if (!latestReview) return;
    navigator.clipboard.writeText(latestReview).then(() => {
      setReviewCopied(true);
      setTimeout(() => setReviewCopied(false), 2500);
    });
  };

  const downloadWeeklyReviewMd = () => {
    if (!latestReview) return;
    const ws = workspaces.find(w => w.id === activeWorkspaceId);
    const wsName = ws?.name || "workspace";
    const slug   = wsName.toLowerCase().replace(/\s+/g, "-");
    const date   = new Date().toISOString().split("T")[0];
    _downloadFile(buildReportMarkdown(`${wsName} — Weekly Market Review`, latestReview), `${slug}-weekly-review-${date}.md`, "text/markdown");
  };

  // ── V11: Research Intelligence ──
  const updateResearch = (f, v) => {
    setResearch(prev => { const u = { ...prev, [f]: v }; saveWS({ research: u }); return u; });
  };

  const toggleResearchPlatform = (p) => {
    setResearch(prev => {
      const list = prev.platforms.includes(p) ? prev.platforms.filter(x => x !== p) : [...prev.platforms, p];
      const u = { ...prev, platforms: list };
      saveWS({ research: u });
      return u;
    });
  };

  const saveResearch = (updates) => {
    setResearch(prev => { const u = { ...prev, ...updates }; saveWS({ research: u }); return u; });
  };

  const analyzeWebsite = async () => {
    if (!research.websiteUrl.trim()) return;
    setRiLoading(p => ({ ...p, website: true }));
    setRiError(p => ({ ...p, website: null }));
    try {
      const res = await fetch("/api/analyze-website", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ websiteUrl: research.websiteUrl, servicePageUrl: research.servicePageUrl, depth: research.depth }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Website analysis failed.");
      saveResearch({ websiteAnalysis: data.analysis });
    } catch (err) {
      setRiError(p => ({ ...p, website: err.message }));
    } finally {
      setRiLoading(p => ({ ...p, website: false }));
    }
  };

  const discoverCompetitors = async () => {
    setRiLoading(p => ({ ...p, discovery: true }));
    setRiError(p => ({ ...p, discovery: null }));
    try {
      const res = await fetch("/api/discover-competitors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          industry: form.industry, service: form.service,
          country: research.targetCountry || market.country,
          websiteAnalysis: research.websiteAnalysis,
          knownCompetitors: research.knownCompetitors,
          depth: research.depth,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Competitor discovery failed.");
      saveResearch({ competitorSuggestions: data.competitors, selectedCompetitors: data.competitors });
    } catch (err) {
      setRiError(p => ({ ...p, discovery: err.message }));
    } finally {
      setRiLoading(p => ({ ...p, discovery: false }));
    }
  };

  const analyzeCompetitors = async () => {
    const selected = research.selectedCompetitors?.length ? research.selectedCompetitors : research.competitorSuggestions;
    if (!selected?.length) return;
    setRiLoading(p => ({ ...p, competitors: true }));
    setRiError(p => ({ ...p, competitors: null }));
    try {
      const res = await fetch("/api/analyze-competitors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          competitors: selected, industry: form.industry, service: form.service,
          country: research.targetCountry || market.country,
          platforms: research.platforms, brandAnalysis: research.websiteAnalysis,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Competitor analysis failed.");
      const withMeta = data.analyses.map((a, i) => ({ ...a, url: selected[i]?.url, type: selected[i]?.type }));
      saveResearch({ competitorAnalyses: withMeta });
    } catch (err) {
      setRiError(p => ({ ...p, competitors: err.message }));
    } finally {
      setRiLoading(p => ({ ...p, competitors: false }));
    }
  };

  const toggleSelectedCompetitor = (comp) => {
    setResearch(prev => {
      const exists = prev.selectedCompetitors.some(c => c.name === comp.name);
      const list = exists ? prev.selectedCompetitors.filter(c => c.name !== comp.name) : [...prev.selectedCompetitors, comp];
      const u = { ...prev, selectedCompetitors: list };
      saveWS({ research: u });
      return u;
    });
  };

  // ─────────────────────────────────────────────────────────────────────
  return (
    <div className="app">

      {/* ── V8: Workspace Bar ── */}
      {workspaces.length > 0 && (
        <WorkspaceBar
          workspaces={workspaces}
          activeId={activeWorkspaceId}
          brandProfile={brandProfile}
          onSwitch={switchWorkspace}
          onManage={() => setWorkspaceManagerOpen(true)}
        />
      )}

      {/* ── Hero ── */}
      <header className="hero">
        <p className="eyebrow">Social Content Intelligence Agent — Version 11</p>
        <h1>Social Content Intelligence Agent</h1>
        <p>
          Analyze your website and competitors, manage client workspaces, monitor your market weekly, generate content strategies,
          produce 7 content assets, manage your content calendar, track post performance, and export professional client reports.
        </p>
      </header>

      {/* ── V8: Brand Profile ── */}
      <BrandProfileCard
        profile={brandProfile}
        onUpdate={updateBrandProfile}
        open={brandProfileOpen}
        onToggle={() => setBrandProfileOpen(o => !o)}
      />

      {/* ── Mode Toggle ── */}
      <div className="mode-bar">
        <button className={`mode-btn ${mode === "rule-based" ? "active-rule" : ""}`} onClick={() => { setMode("rule-based"); setAiError(null); }}>
          <span className="mode-icon">⚙</span>
          <span className="mode-label">Rule-Based Mode</span>
          <span className="mode-sub">Instant · works offline · no API key needed</span>
        </button>
        <button className={`mode-btn ${mode === "ai" ? "active-ai" : ""}`} onClick={() => { setMode("ai"); setAiError(null); }}>
          <span className="mode-icon">✦</span>
          <span className="mode-label">AI Mode</span>
          <span className="mode-sub">Claude-powered · uses intelligence library · deeper insight</span>
        </button>
      </div>

      <main className="layout">
        {/* ── LEFT: Forms ── */}
        <div className="left-col">
          <section className="card form-card">
            <h2>Content Strategy Input</h2>
            <div className="grid">
              <input placeholder="Company name" value={form.company} onChange={e => updateField("company", e.target.value)} />
              <input placeholder="Industry" value={form.industry} onChange={e => updateField("industry", e.target.value)} />
              <input placeholder="Service / product" value={form.service} onChange={e => updateField("service", e.target.value)} />
              <input placeholder="Target audience" value={form.audience} onChange={e => updateField("audience", e.target.value)} />
              <select value={form.platform} onChange={e => updateField("platform", e.target.value)}>
                <option>LinkedIn</option><option>XHS</option><option>TikTok</option><option>Instagram</option>
              </select>
              <select value={form.goal} onChange={e => updateField("goal", e.target.value)}>
                <option>Awareness</option><option>Thought Leadership</option><option>Lead Generation</option>
              </select>
            </div>
            <input className="full" placeholder="Topic e.g. workforce optimisation, recruitment, AI automation" value={form.topic} onChange={e => updateField("topic", e.target.value)} />
            <textarea placeholder="Competitor / market examples you noticed..." value={form.examples} onChange={e => updateField("examples", e.target.value)} />
            <textarea placeholder="Past post performance notes e.g. what got views, likes, leads..." value={form.performance} onChange={e => updateField("performance", e.target.value)} />

            {/* ── V11: Research Settings Collapsible ── */}
            <div className="ri-settings-block">
              <button className="ri-settings-toggle" onClick={() => setRiFormOpen(o => !o)}>
                <span>🔬 Website + Competitor Research {research.websiteAnalysis ? "✓" : ""}</span>
                <span className="ri-toggle-arrow">{riFormOpen ? "▲" : "▼"}</span>
              </button>
              {riFormOpen && (
                <div className="ri-settings-body">
                  <div className="ri-field-row">
                    <input className="ri-input" placeholder="Website URL e.g. https://yourcompany.com" value={research.websiteUrl} onChange={e => updateResearch("websiteUrl", e.target.value)} />
                    <input className="ri-input" placeholder="Service page URL (optional)" value={research.servicePageUrl} onChange={e => updateResearch("servicePageUrl", e.target.value)} />
                  </div>
                  <div className="ri-field-row">
                    <input className="ri-input" placeholder="Target country / region e.g. Malaysia, Singapore" value={research.targetCountry} onChange={e => updateResearch("targetCountry", e.target.value)} />
                    <input className="ri-input" placeholder="Known competitors (comma-separated, optional)" value={research.knownCompetitors} onChange={e => updateResearch("knownCompetitors", e.target.value)} />
                  </div>
                  <div className="ri-option-rows">
                    <div className="ri-option-row">
                      <span className="ri-option-label">Discovery Mode</span>
                      <div className="ri-radio-group">
                        {["Auto", "Manual"].map(m => (
                          <label key={m} className="ri-radio-label">
                            <input type="radio" name="discoveryMode" value={m} checked={research.discoveryMode === m} onChange={() => updateResearch("discoveryMode", m)} /> {m}
                          </label>
                        ))}
                      </div>
                    </div>
                    <div className="ri-option-row">
                      <span className="ri-option-label">Platforms to Analyse</span>
                      <div className="ri-check-group">
                        {["LinkedIn", "Instagram", "TikTok", "XHS"].map(p => (
                          <label key={p} className="ri-check-label">
                            <input type="checkbox" checked={research.platforms.includes(p)} onChange={() => toggleResearchPlatform(p)} /> {p}
                          </label>
                        ))}
                      </div>
                    </div>
                    <div className="ri-option-row">
                      <span className="ri-option-label">Research Depth</span>
                      <div className="ri-radio-group">
                        {["Quick", "Standard", "Deep"].map(d => (
                          <label key={d} className="ri-radio-label">
                            <input type="radio" name="depth" value={d} checked={research.depth === d} onChange={() => updateResearch("depth", d)} /> {d}
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                  <button className="ri-analyze-btn" onClick={analyzeWebsite} disabled={riLoading.website || !research.websiteUrl.trim()}>
                    {riLoading.website ? "Analyzing website…" : "🔍 Analyze Website"}
                  </button>
                  {riError.website && <p className="ri-error">{riError.website}</p>}
                  {research.websiteAnalysis && <p className="ri-success">✓ Website analyzed — {research.websiteAnalysis.positioning?.slice(0, 80)}…</p>}
                </div>
              )}
            </div>

            <button onClick={handleGenerate}>
              {mode === "ai" ? `✦ Generate with AI${library.length > 0 ? ` · ${library.length} library example${library.length !== 1 ? "s" : ""}` : ""}` : "Generate Strategy"}
            </button>
          </section>

          <section className="card market-card">
            <div className="market-header">
              <div className="market-icon">📊</div>
              <div>
                <h2>Market Study Input</h2>
                <p className="market-subtitle">Add competitive intelligence to unlock 6 additional report sections including a 30-day content calendar and lead funnel map.</p>
              </div>
            </div>
            <div className="market-fields">
              <FieldGroup label="Competitor Profile Links">
                <textarea placeholder={"One URL per line:\nhttps://linkedin.com/company/competitor-a"} value={market.competitorLinks} onChange={e => updateMarket("competitorLinks", e.target.value)} rows={4} />
              </FieldGroup>
              <FieldGroup label="Market Post Examples">
                <textarea placeholder="Describe posts or content you have seen performing well in your market..." value={market.marketExamples} onChange={e => updateMarket("marketExamples", e.target.value)} rows={3} />
              </FieldGroup>
              <FieldGroup label="Industry Keywords">
                <input placeholder="e.g. workforce planning, AI recruitment, talent gap, HR automation" value={market.keywords} onChange={e => updateMarket("keywords", e.target.value)} />
              </FieldGroup>
              <FieldGroup label="Target Country / Region">
                <input placeholder="e.g. Malaysia, Southeast Asia, Singapore, Australia" value={market.country} onChange={e => updateMarket("country", e.target.value)} />
              </FieldGroup>
              <FieldGroup label="What Content Seems to Perform Well">
                <textarea placeholder="Note any observations about content formats, topics, or styles that resonate..." value={market.performanceNotes} onChange={e => updateMarket("performanceNotes", e.target.value)} rows={3} />
              </FieldGroup>
            </div>
            <button className="market-generate-btn" onClick={handleGenerate}>
              {mode === "ai" ? "✦ Generate Full Report with AI ↑" : "Generate Full Strategy Report ↑"}
            </button>
          </section>
        </div>

        {/* ── RIGHT: Report ── */}
        <section className="card report-card">
          {isLoading && <AILoadingState />}

          {!isLoading && aiError && (
            <div className="ai-error-box">
              <div className="error-icon">⚠</div>
              <h3>AI generation failed</h3>
              <div className="error-msg">{aiError}</div>
              <div className="error-actions">
                <button className="btn-retry" onClick={generateAIReport}>Try Again</button>
                <button className="btn-fallback" onClick={handleFallback}>Use Rule-Based Instead</button>
              </div>
            </div>
          )}

          {!isLoading && !aiError && !report && (
            <div className="empty">
              <div className="empty-icon">✦</div>
              <h2>Your strategy report will appear here</h2>
              <p>
                {mode === "ai"
                  ? `AI Mode is active${library.length > 0 ? ` with ${library.length} library example${library.length !== 1 ? "s" : ""} ready` : ""}. Fill in the form and click "Generate with AI" — Claude will craft your strategy and 7 content assets.`
                  : "Fill in the form and click \"Generate Strategy\" to produce an instant report and 7 content assets."}
              </p>
            </div>
          )}

          {!isLoading && !aiError && report && (
            <>
              <div className="report-header" id="report-anchor">
                <div>
                  <div className="report-header-top">
                    <p className="eyebrow">Generated Report</p>
                    {report.aiGenerated && (
                      <span className="ai-badge">✦ Claude AI{report.libraryCount > 0 ? ` · ${report.libraryCount} library example${report.libraryCount !== 1 ? "s" : ""}` : ""}</span>
                    )}
                  </div>
                  <h2>{report.title}</h2>
                  <small>{report.date}</small>
                </div>
                <button className={`secondary ${copied ? "copied" : ""}`} onClick={copyReport}>
                  {copied ? "✓ Copied!" : "⎘ Copy Report"}
                </button>
              </div>

              <ReportSection title="1. Strategic Direction" content={report.strategicDirection} />
              <ReportSection title="2. Audience Insight" content={report.audienceInsight} />
              <ReportList title="3. Winning Content Angles" items={report.angles} />
              <ReportList title="4. Viral Hooks" items={report.hooks} />
              <ReportList title="5. Thought Leadership Ideas" items={report.thoughtLeadership} />
              <ReportList title="6. Content Series Plan" items={report.seriesPlan} />
              <ReportList title="7. CTA & Lead Magnet" items={report.cta} />
              <div className="scores">
                <Score label="Virality Score" value={report.viralityScore} />
                <Score label="Conversion Score" value={report.conversionScore} />
              </div>
              <ReportList title="10. Next Steps" items={report.nextSteps} />

              {report.marketPatterns && (
                <>
                  <div className="v2-divider"><span>Market Intelligence</span></div>
                  <ReportList title="11. Market Patterns Detected" items={report.marketPatterns} badge="NEW" />
                  <ReportList title="12. Competitor Content Gaps" items={report.contentGaps} badge="NEW" />
                  <div className="section">
                    <h3>13. Trending Themes <span className="new-badge">NEW</span></h3>
                    <div className="theme-grid">
                      {report.trendingThemes.map((t, i) => (
                        <div key={i} className="theme-card">
                          <div className="theme-top">
                            <span className="theme-name">{t.theme}</span>
                            <span className={`momentum-badge momentum-${t.momentum.toLowerCase()}`}>{t.momentum}</span>
                          </div>
                          <div className="theme-signal">Signal: {t.signal}</div>
                          <p className="theme-why">{t.why}</p>
                          <div className="theme-angle"><strong>Angle:</strong> {t.angle}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="section">
                    <h3>14. Recommended Content Opportunities <span className="new-badge">NEW</span></h3>
                    <div className="opp-list">
                      {report.contentOpportunities.map((o, i) => (
                        <div key={i} className="opp-card">
                          <div className="opp-header">
                            <span className="opp-title">{o.title}</span>
                            <span className={`priority-badge priority-${o.priority.toLowerCase()}`}>{o.priority}</span>
                          </div>
                          <p className="opp-desc">{o.desc}</p>
                          <div className="opp-meta"><span><strong>Format:</strong> {o.format}</span><span><strong>Effort:</strong> {o.effort}</span></div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="section">
                    <h3>15. 30-Day Content Calendar <span className="new-badge">NEW</span></h3>
                    <div className="calendar-grid">
                      {report.thirtyDayCalendar.map((week, i) => (
                        <div key={i} className="week-card">
                          <div className="week-header" style={{ background: week.accent }}>
                            <div className="week-num">Week {week.week}</div>
                            <div className="week-theme">{week.theme}</div>
                            <div className="week-goal">{week.goal}</div>
                          </div>
                          <div className="week-posts">
                            {week.posts.map((post, j) => (
                              <div key={j} className="week-post">
                                <span className="post-day">{post.day}</span>
                                <div className="post-body">
                                  <span className="post-type">{post.type}</span>
                                  <span className="post-content">{post.content}</span>
                                  <span className="post-format">{post.format}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="section" style={{ borderBottom: "none" }}>
                    <h3>16. Lead Funnel Recommendation <span className="new-badge">NEW</span></h3>
                    <div className="funnel-stages">
                      {report.leadFunnel.stages.map((stage, i) => (
                        <div key={i} className="funnel-stage" style={{ borderColor: stage.color, background: stage.bg }}>
                          <div className="funnel-top">
                            <span className="funnel-label" style={{ color: stage.color }}>{stage.label}</span>
                            <span className="funnel-name" style={{ color: stage.color }}>{stage.name}</span>
                          </div>
                          <p className="funnel-objective">{stage.objective}</p>
                          <div className="funnel-row"><strong>Content:</strong> {stage.content}</div>
                          <div className="funnel-row"><strong>Action:</strong> {stage.action}</div>
                          <div className="funnel-kpi"><strong>KPI:</strong> {stage.kpi}</div>
                        </div>
                      ))}
                    </div>
                    <div className="funnel-notes">
                      <div className="funnel-note"><strong>Lead Magnet:</strong> {report.leadFunnel.leadMagnet}</div>
                      <div className="funnel-note"><strong>Distribution ({form.platform}):</strong> {report.leadFunnel.distribution}</div>
                      <div className="funnel-note goal-note"><strong>Goal Alignment:</strong> {report.leadFunnel.goalNote}</div>
                    </div>
                  </div>

                  {/* V11 report sections */}
                  {report.websiteIntelligence && (
                    <div className="section">
                      <h3>17. Website Intelligence Summary <span className="new-badge">V11</span></h3>
                      <div className="ri-report-wi">
                        {report.websiteIntelligence.positioning && <p className="ri-report-positioning">{report.websiteIntelligence.positioning}</p>}
                        <div className="ri-report-row"><strong>Detected Audience:</strong> {report.websiteIntelligence.targetAudience}</div>
                        <div className="ri-report-row"><strong>Brand Tone:</strong> {report.websiteIntelligence.brandTone}</div>
                        {report.websiteIntelligence.keywords?.length > 0 && (
                          <div className="ri-report-row"><strong>Keywords:</strong>
                            <div className="ri-tag-row">{report.websiteIntelligence.keywords.map((k, i) => <span key={i} className="ri-tag">{k}</span>)}</div>
                          </div>
                        )}
                        {report.websiteIntelligence.contentPillars?.length > 0 && (
                          <div className="ri-report-row"><strong>Content Pillars:</strong>
                            <div className="ri-tag-row">{report.websiteIntelligence.contentPillars.map((p, i) => <span key={i} className="ri-tag ri-tag-blue">{p}</span>)}</div>
                          </div>
                        )}
                        {report.websiteIntelligence.contentGaps?.length > 0 && (
                          <div className="ri-report-row"><strong>Site Content Gaps:</strong>
                            <div className="ri-tag-row">{report.websiteIntelligence.contentGaps.map((g, i) => <span key={i} className="ri-tag ri-tag-amber">{g}</span>)}</div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {report.competitorBreakdown?.length > 0 && (
                    <div className="section">
                      <h3>18. Competitor Strategy Breakdown <span className="new-badge">V11</span></h3>
                      <div className="ri-report-comps">
                        {report.competitorBreakdown.map((c, i) => (
                          <div key={i} className="ri-report-comp-card">
                            <div className="ri-ar-header">
                              <span className="ri-ar-name">{c.name}</span>
                              {c.type && <span className={`ri-type-badge ri-type-${c.type.toLowerCase().replace(/\s+/g, "-")}`}>{c.type}</span>}
                            </div>
                            {c.positioning && <p className="ri-ar-positioning">{c.positioning}</p>}
                            {c.contentPillars?.length > 0 && (
                              <div className="ri-ar-row"><strong>Pillars:</strong>
                                <div className="ri-tag-row">{c.contentPillars.map((p, j) => <span key={j} className="ri-tag ri-tag-blue">{p}</span>)}</div>
                              </div>
                            )}
                            {c.contentGaps?.length > 0 && (
                              <div className="ri-ar-row"><strong>Gaps:</strong>
                                <div className="ri-tag-row">{c.contentGaps.map((g, j) => <span key={j} className="ri-tag ri-tag-amber">{g}</span>)}</div>
                              </div>
                            )}
                            {c.opportunity && <div className="ri-ar-opportunity"><strong>Opportunity:</strong> {c.opportunity}</div>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {report.realMarketPosts?.length > 0 && (
                    <div className="section" style={{ borderBottom: "none" }}>
                      <h3>19. Real Market Posts Working Now <span className="new-badge">V11</span></h3>
                      <div className="ri-posts-grid ri-posts-report">
                        {report.realMarketPosts.map((p, i) => {
                          const colors = PLATFORM_COLORS[p.platform] || PLATFORM_COLORS.LinkedIn;
                          return (
                            <div key={i} className="ri-post-card">
                              <div className="ri-post-top">
                                <span className="ri-post-platform" style={{ background: colors.bg, color: colors.color }}>{p.platform}</span>
                                <span className="ri-post-type">{p.contentType}</span>
                                <span className="ri-hook-type-badge">{p.hookType}</span>
                              </div>
                              {p.hook && <p className="ri-post-hook">"{p.hook.slice(0, 140)}{p.hook.length > 140 ? "…" : ""}"</p>}
                              <div className="ri-why-works"><span className="ri-why-label">Why it works:</span> {p.hookPattern}</div>
                              {p.engagementNotes && <p className="ri-post-eng">{p.engagementNotes}</p>}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </section>
      </main>

      {/* ── V11: Research Intelligence ── */}
      {(research.websiteAnalysis || research.competitorSuggestions?.length > 0) && (
        <section className="card ri-card">
          <div className="ri-card-header">
            <span className="ri-icon">🔬</span>
            <div>
              <p className="eyebrow" style={{ margin: "0 0 4px" }}>Website + Competitor Intelligence Engine</p>
              <h2 style={{ margin: "0 0 4px" }}>Research Intelligence</h2>
              <p className="ri-subtitle">Live website intelligence and competitive landscape analysis to sharpen your content strategy.</p>
            </div>
          </div>

          <div className="ri-panels">
            {/* Website Analysis Panel */}
            {research.websiteAnalysis && (
              <div className="ri-panel">
                <h3 className="ri-panel-title">🌐 Website Intelligence</h3>
                <div className="ri-analysis-grid">
                  {research.websiteAnalysis.positioning && (
                    <div className="ri-analysis-card ri-full">
                      <span className="ri-a-label">Positioning</span>
                      <p className="ri-a-value">{research.websiteAnalysis.positioning}</p>
                    </div>
                  )}
                  {research.websiteAnalysis.targetAudience && (
                    <div className="ri-analysis-card">
                      <span className="ri-a-label">Target Audience</span>
                      <p className="ri-a-value">{research.websiteAnalysis.targetAudience}</p>
                    </div>
                  )}
                  {research.websiteAnalysis.brandTone && (
                    <div className="ri-analysis-card">
                      <span className="ri-a-label">Brand Tone</span>
                      <p className="ri-a-value">{research.websiteAnalysis.brandTone}</p>
                    </div>
                  )}
                  {research.websiteAnalysis.keywords?.length > 0 && (
                    <div className="ri-analysis-card ri-full">
                      <span className="ri-a-label">Keywords Detected</span>
                      <div className="ri-tag-row">{research.websiteAnalysis.keywords.map((k, i) => <span key={i} className="ri-tag">{k}</span>)}</div>
                    </div>
                  )}
                  {research.websiteAnalysis.contentPillars?.length > 0 && (
                    <div className="ri-analysis-card ri-full">
                      <span className="ri-a-label">Content Pillars</span>
                      <div className="ri-tag-row">{research.websiteAnalysis.contentPillars.map((p, i) => <span key={i} className="ri-tag ri-tag-blue">{p}</span>)}</div>
                    </div>
                  )}
                  {research.websiteAnalysis.contentGaps?.length > 0 && (
                    <div className="ri-analysis-card ri-full">
                      <span className="ri-a-label">Site Content Gaps</span>
                      <div className="ri-tag-row">{research.websiteAnalysis.contentGaps.map((g, i) => <span key={i} className="ri-tag ri-tag-amber">{g}</span>)}</div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Competitor Discovery Panel */}
            {(research.competitorSuggestions?.length > 0 || research.websiteAnalysis) && (
              <div className="ri-panel">
                <div className="ri-panel-header-row">
                  <h3 className="ri-panel-title">🏢 Competitor Intelligence</h3>
                  <button className="ri-action-btn" onClick={discoverCompetitors} disabled={riLoading.discovery}>
                    {riLoading.discovery ? "Discovering…" : "Discover Competitors"}
                  </button>
                </div>
                {riError.discovery && <p className="ri-error">{riError.discovery}</p>}
                {research.competitorSuggestions?.length > 0 && (
                  <>
                    <p className="ri-helper">Select competitors to analyse their social strategy:</p>
                    <div className="ri-comp-list">
                      {research.competitorSuggestions.map((c, i) => {
                        const selected = research.selectedCompetitors?.some(s => s.name === c.name);
                        return (
                          <div key={i} className={`ri-comp-card ${selected ? "ri-comp-selected" : ""}`} onClick={() => toggleSelectedCompetitor(c)}>
                            <div className="ri-comp-top">
                              <span className="ri-comp-name">{c.name}</span>
                              <span className={`ri-type-badge ri-type-${(c.type || "Direct").toLowerCase().replace(/\s+/g, "-")}`}>{c.type || "Direct"}</span>
                            </div>
                            {c.reason && <p className="ri-comp-reason">{c.reason}</p>}
                            {c.url && <a className="ri-comp-url" href={c.url} target="_blank" rel="noreferrer">{c.url}</a>}
                            <div className="ri-comp-check">{selected ? "✓ Selected" : "+ Select"}</div>
                          </div>
                        );
                      })}
                    </div>
                    <button className="ri-action-btn ri-action-primary" onClick={analyzeCompetitors}
                      disabled={riLoading.competitors || !(research.selectedCompetitors?.length > 0)}>
                      {riLoading.competitors ? "Analyzing…" : `Analyze ${research.selectedCompetitors?.length || 0} Selected`}
                    </button>
                    {riError.competitors && <p className="ri-error">{riError.competitors}</p>}
                  </>
                )}
                {research.competitorAnalyses?.length > 0 && (
                  <div className="ri-analyses">
                    <h4 className="ri-analyses-title">Strategy Breakdown</h4>
                    {research.competitorAnalyses.map((c, i) => (
                      <div key={i} className="ri-analysis-result">
                        <div className="ri-ar-header">
                          <span className="ri-ar-name">{c.name}</span>
                          {c.type && <span className={`ri-type-badge ri-type-${(c.type).toLowerCase().replace(/\s+/g, "-")}`}>{c.type}</span>}
                        </div>
                        {c.positioning && <p className="ri-ar-positioning">{c.positioning}</p>}
                        {c.contentPillars?.length > 0 && (
                          <div className="ri-ar-row"><strong>Content Pillars:</strong>
                            <div className="ri-tag-row">{c.contentPillars.map((p, j) => <span key={j} className="ri-tag ri-tag-blue">{p}</span>)}</div>
                          </div>
                        )}
                        {c.contentGaps?.length > 0 && (
                          <div className="ri-ar-row"><strong>Their Gaps:</strong>
                            <div className="ri-tag-row">{c.contentGaps.map((g, j) => <span key={j} className="ri-tag ri-tag-amber">{g}</span>)}</div>
                          </div>
                        )}
                        {c.opportunity && <div className="ri-ar-opportunity"><strong>Opportunity for you:</strong> {c.opportunity}</div>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Real Market Posts Panel */}
            {library.length > 0 && (
              <div className="ri-panel ri-panel-full">
                <h3 className="ri-panel-title">📈 Real Market Posts Working Now</h3>
                <p className="ri-helper">Top posts from your Market Intelligence Library — analysed for what makes them work.</p>
                <div className="ri-posts-grid">
                  {library.slice(0, 6).map((entry, i) => {
                    const hookType = detectHookType(entry);
                    const hookPattern = detectHookPattern(entry);
                    const colors = PLATFORM_COLORS[entry.platform] || PLATFORM_COLORS.LinkedIn;
                    return (
                      <div key={i} className="ri-post-card">
                        <div className="ri-post-top">
                          <span className="ri-post-platform" style={{ background: colors.bg, color: colors.color }}>{entry.platform}</span>
                          <span className="ri-post-type">{entry.contentType}</span>
                          <span className="ri-hook-type-badge">{hookType}</span>
                        </div>
                        {(entry.hook || entry.postContent) && (
                          <p className="ri-post-hook">"{(entry.hook || entry.postContent || "").slice(0, 140)}{(entry.hook || entry.postContent || "").length > 140 ? "…" : ""}"</p>
                        )}
                        <div className="ri-why-works">
                          <span className="ri-why-label">Why it works:</span> {hookPattern}
                        </div>
                        {entry.engagementNotes && <p className="ri-post-eng">{entry.engagementNotes}</p>}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── V5: Content Production Studio ── */}
      {report?.contentAssets && (
        <section className="card studio-card">
          <div className="studio-header">
            <div className="studio-header-left">
              <span className="studio-icon">✍</span>
              <div>
                <p className="eyebrow" style={{ margin: "0 0 4px" }}>Content Production Studio</p>
                <h2 style={{ margin: "0 0 4px" }}>Ready-to-Use Content Assets</h2>
                <p className="studio-subtitle">
                  7 assets generated from your strategy inputs — copy, adapt, and publish.{report.aiGenerated && " Crafted by Claude AI."}
                </p>
              </div>
            </div>
            <button className={`secondary ${copiedAsset === "all" ? "copied" : ""}`} onClick={copyAllAssets}>
              {copiedAsset === "all" ? "✓ All Copied!" : "⎘ Copy All Assets"}
            </button>
          </div>

          <div className="asset-grid">
            {[
              { icon: "💼", title: "LinkedIn Post",           assetKey: "linkedInPost",    type: "text" },
              { icon: "🃏", title: "Carousel Outline",        assetKey: "carouselOutline", type: "list" },
              { icon: "🎬", title: "Short Video Script",      assetKey: "videoScript",     type: "text" },
              { icon: "🌸", title: "XHS-Style Post",          assetKey: "xhsPost",         type: "text" },
              { icon: "✉️", title: "Email / DM Follow-Up",   assetKey: "emailDM",         type: "text" },
              { icon: "🎯", title: "Landing Page CTA Copy",   assetKey: "landingPageCTA",  type: "lp"   },
            ].map(({ icon, title, assetKey, type }) => (
              <AssetCard key={assetKey} icon={icon} title={title} assetKey={assetKey}
                content={report.contentAssets[assetKey]} type={type}
                onCopy={copyAsset} copiedKey={copiedAsset}
                onAddToCalendar={handleAddToCalendar}
              />
            ))}
            <div className="asset-full">
              <AssetCard icon="📖" title="Lead Magnet Title + Outline" assetKey="leadMagnet"
                content={report.contentAssets.leadMagnet} type="lm"
                onCopy={copyAsset} copiedKey={copiedAsset}
                onAddToCalendar={handleAddToCalendar}
              />
            </div>
          </div>
        </section>
      )}

      {/* ── V6: Content Calendar & Approval Board ── */}
      <section className="card cal-card">
        <div className="cal-header">
          <div className="cal-header-left">
            <span className="cal-icon">📅</span>
            <div>
              <p className="eyebrow" style={{ margin: "0 0 4px" }}>Content Calendar</p>
              <h2 style={{ margin: "0 0 4px" }}>Approval Board</h2>
              <p className="cal-subtitle">
                Schedule, review, and track all content items through to publication.
              </p>
            </div>
          </div>
          <div className="cal-header-right">
            {calendar.length > 0 && <span className="lib-count">{calendar.length} item{calendar.length !== 1 ? "s" : ""}</span>}
            <button className="secondary" onClick={() => setAddingAsset({ ...DIALOG_DEFAULT })}>＋ Add Item</button>
            <button className={`secondary ${calCopied ? "copied" : ""}`} onClick={exportCalendar}>
              {calCopied ? "✓ Copied!" : "⎘ Export Plan"}
            </button>
          </div>
        </div>

        {/* Toolbar */}
        <div className="cal-toolbar">
          <div className="cal-filter-group">
            <div className="platform-pills">
              {["All", ...PLATFORMS].map(p => (
                <button key={p} className={`pill ${calFilter.platform === p ? "pill-active" : ""}`} onClick={() => setCalFilter(f => ({ ...f, platform: p }))}>{p}</button>
              ))}
            </div>
          </div>
          <div className="cal-filter-group">
            <div className="platform-pills">
              {["All", ...STATUSES].map(s => {
                const isActive = calFilter.status === s;
                const sc = s !== "All" ? STATUS_CONFIG[s] : null;
                return (
                  <button
                    key={s}
                    className={`pill ${isActive ? "pill-active" : ""}`}
                    style={isActive && sc ? { background: sc.color, borderColor: sc.color } : {}}
                    onClick={() => setCalFilter(f => ({ ...f, status: s }))}
                  >{s}</button>
                );
              })}
            </div>
          </div>
          <div className="cal-toolbar-right">
            <input type="month" className="cal-filter-month" value={calFilter.month} onChange={e => setCalFilter(f => ({ ...f, month: e.target.value }))} />
            <div className="cal-view-toggle">
              <button className={`cal-view-btn ${calView === "list" ? "active" : ""}`} onClick={() => setCalView("list")}>☰ List</button>
              <button className={`cal-view-btn ${calView === "board" ? "active" : ""}`} onClick={() => setCalView("board")}>⊞ Board</button>
            </div>
          </div>
        </div>

        {/* Calendar Content */}
        {filteredCalendar.length === 0 ? (
          <div className="cal-empty">
            <div className="cal-empty-icon">📅</div>
            <p>{calendar.length === 0 ? "No content scheduled yet." : "No items match the current filters."}</p>
            {calendar.length === 0 && (
              <p>
                Generate a report above, then use the <strong>+ Calendar</strong> buttons in the Content
                Production Studio to schedule content — or click <strong>＋ Add Item</strong> to add manually.
              </p>
            )}
          </div>
        ) : calView === "list" ? (
          <CalendarListView
            items={filteredCalendar}
            onEdit={setEditingItem}
            onDelete={deleteCalendarItem}
            onStatusChange={(id, status) => updateCalendarItem(id, { status })}
          />
        ) : (
          <CalendarBoardView
            items={filteredCalendar}
            onEdit={setEditingItem}
            onDelete={deleteCalendarItem}
            onStatusChange={(id, status) => updateCalendarItem(id, { status })}
          />
        )}
      </section>

      {/* ── V7: Performance Tracker + Learning Loop ── */}
      <section className="card perf-card">
        <div className="perf-header">
          <div className="perf-header-left">
            <span className="perf-icon">📈</span>
            <div>
              <p className="eyebrow" style={{ margin: "0 0 4px" }}>Performance Tracker</p>
              <h2 style={{ margin: "0 0 4px" }}>Learning Loop</h2>
              <p className="perf-subtitle">
                Log real post results, surface what hooks, CTAs, and formats actually drive leads, and feed those insights into your next strategy.
              </p>
            </div>
          </div>
          <div className="perf-header-right">
            {perfRecords.length > 0 && <span className="perf-count-badge">{perfRecords.length} record{perfRecords.length !== 1 ? "s" : ""}</span>}
            <button className="secondary" onClick={() => setAddingPerf({ ...PERF_DEFAULT })}>＋ Add Record</button>
            {filteredPerf.length > 0 && (
              <button className={`secondary ${perfCopied ? "copied" : ""}`} onClick={exportPerformance}>
                {perfCopied ? "✓ Copied!" : "⎘ Export Summary"}
              </button>
            )}
          </div>
        </div>

        {perfRecords.length > 0 && (
          <>
            {/* Filters */}
            <div className="perf-filters">
              <div className="platform-pills">
                {["All", ...PLATFORMS].map(p => (
                  <button key={p} className={`pill ${perfFilter.platform === p ? "pill-active" : ""}`} onClick={() => setPerfFilter(f => ({ ...f, platform: p }))}>{p}</button>
                ))}
              </div>
              {perfContentTypes.length > 1 && (
                <div className="platform-pills">
                  {["All", ...perfContentTypes].map(t => (
                    <button key={t} className={`pill ${perfFilter.contentType === t ? "pill-active" : ""}`} onClick={() => setPerfFilter(f => ({ ...f, contentType: t }))}>{t}</button>
                  ))}
                </div>
              )}
              <input type="month" className="cal-filter-month" value={perfFilter.month} onChange={e => setPerfFilter(f => ({ ...f, month: e.target.value }))} />
            </div>

            {/* Aggregate Stats */}
            <div className="perf-stats-bar">
              <div className="perf-stat-card">
                <div className="perf-stat-value">{perfTotalReach.toLocaleString()}</div>
                <div className="perf-stat-label">Total Reach</div>
              </div>
              <div className="perf-stat-card">
                <div className="perf-stat-value">{perfTotalEng.toLocaleString()}</div>
                <div className="perf-stat-label">Total Engagement</div>
              </div>
              <div className="perf-stat-card">
                <div className="perf-stat-value">{perfTotalClicks.toLocaleString()}</div>
                <div className="perf-stat-label">Total Clicks</div>
              </div>
              <div className="perf-stat-card accent">
                <div className="perf-stat-value">{perfTotalLeads.toLocaleString()}</div>
                <div className="perf-stat-label">Total Leads</div>
              </div>
              {avgEngRate && (
                <div className="perf-stat-card">
                  <div className="perf-stat-value">{avgEngRate}%</div>
                  <div className="perf-stat-label">Avg Eng Rate</div>
                </div>
              )}
              {avgCTR && (
                <div className="perf-stat-card">
                  <div className="perf-stat-value">{avgCTR}%</div>
                  <div className="perf-stat-label">Avg CTR</div>
                </div>
              )}
            </div>
          </>
        )}

        {/* Records list */}
        {filteredPerf.length === 0 ? (
          <div className="perf-empty">
            <div className="perf-empty-icon">📈</div>
            <h3>{perfRecords.length === 0 ? "No performance data yet" : "No records match the current filters."}</h3>
            <p>
              {perfRecords.length === 0
                ? 'Click "+ Add Record" to log real results for your published content. Over time this builds your personal learning loop — surfacing which hooks, CTAs, platforms, and formats actually drive engagement and leads.'
                : "Try adjusting your filters."}
            </p>
          </div>
        ) : (
          <div className="perf-list">
            {filteredPerf.map(record => (
              <PerfRecordCard key={record.id} record={record} onEdit={setEditingPerf} onDelete={deletePerfRecord} />
            ))}
          </div>
        )}

        {/* Insight Cards */}
        {perfRecords.length >= 2 && (
          <>
            <div className="perf-section-divider">Performance Insights</div>
            <div className="perf-insights-grid">
              <div className="perf-insight-card">
                <div className="perf-insight-icon">🏆</div>
                <div className="perf-insight-label">Best Platform</div>
                <div className="perf-insight-value">{bestPlatformPerf ? bestPlatformPerf.key : "—"}</div>
                <div className="perf-insight-sub">{bestPlatformPerf ? `${bestPlatformPerf.avg.toFixed(1)}% avg engagement` : "Add more records"}</div>
              </div>
              <div className="perf-insight-card">
                <div className="perf-insight-icon">🎯</div>
                <div className="perf-insight-label">Best Content Type</div>
                <div className="perf-insight-value">{bestTypePerf ? bestTypePerf.key : "—"}</div>
                <div className="perf-insight-sub">{bestTypePerf ? `${bestTypePerf.avg.toFixed(1)}% avg engagement` : "Add more records"}</div>
              </div>
              <div className="perf-insight-card">
                <div className="perf-insight-icon">🪝</div>
                <div className="perf-insight-label">Best Hook Style</div>
                <div className="perf-insight-value perf-insight-quote">
                  {bestHookPerf ? `"${bestHookPerf.hookUsed.slice(0, 55)}${bestHookPerf.hookUsed.length > 55 ? "…" : ""}"` : "No hooks recorded yet"}
                </div>
                <div className="perf-insight-sub">{bestHookPerf ? `${bestHookPerf.engRate.toFixed(1)}% engagement` : "Fill hook field when logging"}</div>
              </div>
              <div className="perf-insight-card">
                <div className="perf-insight-icon">📣</div>
                <div className="perf-insight-label">Best CTA</div>
                <div className="perf-insight-value perf-insight-quote">
                  {bestCTAPerf ? `"${bestCTAPerf.ctaUsed.slice(0, 55)}${bestCTAPerf.ctaUsed.length > 55 ? "…" : ""}"` : "No CTAs recorded yet"}
                </div>
                <div className="perf-insight-sub">{bestCTAPerf ? `${pn(bestCTAPerf.leads)} leads generated` : "Fill CTA field when logging"}</div>
              </div>
              <div className="perf-insight-card accent">
                <div className="perf-insight-icon">💎</div>
                <div className="perf-insight-label">Highest Lead Post</div>
                <div className="perf-insight-value">
                  {highestLeadPostPerf ? (highestLeadPostPerf.calItemTitle || highestLeadPostPerf.contentType).slice(0, 45) + ((highestLeadPostPerf.calItemTitle || highestLeadPostPerf.contentType).length > 45 ? "…" : "") : "—"}
                </div>
                <div className="perf-insight-sub">{highestLeadPostPerf ? `${pn(highestLeadPostPerf.leads)} leads · ${highestLeadPostPerf.platform}` : "No leads recorded yet"}</div>
              </div>
            </div>
          </>
        )}

        {/* Learning Summary */}
        {learningInsights.length > 0 && (
          <>
            <div className="perf-section-divider">Learning Summary</div>
            <div className="perf-learning-card">
              <div className="perf-learning-icon">🧠</div>
              <div className="perf-learning-content">
                <p className="perf-learning-intro">
                  Based on your {perfRecords.length} performance record{perfRecords.length !== 1 ? "s" : ""}, here's what the data says:
                </p>
                <ul className="perf-learning-list">
                  {learningInsights.map((ins, i) => (
                    <li key={i} className="perf-learning-item">
                      <span className="perf-learning-num">{i + 1}</span>
                      <span>{ins}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </>
        )}
      </section>

      {/* ── V9: Export & Client Report Generator ── */}
      <section className="card exp-card">
        <div className="exp-header">
          <span className="exp-icon">📄</span>
          <div>
            <p className="eyebrow" style={{ margin: "0 0 4px" }}>Export & Client Report Generator</p>
            <h2 style={{ margin: "0 0 4px" }}>Report Builder</h2>
            <p className="exp-subtitle">Generate professional client reports from your workspace data. Export as plain text, Markdown, or a styled HTML document.</p>
          </div>
        </div>

        {/* Report type selector */}
        <div className="exp-type-selector">
          {Object.entries(EXP_TYPE_LABELS).map(([key, label]) => (
            <button
              key={key}
              className={`exp-type-btn${expType === key ? " active" : ""}`}
              onClick={() => { setExpType(key); setExpPreview(""); }}
            >{label}</button>
          ))}
        </div>

        {/* Filters */}
        <div className="exp-filters">
          <label className="exp-filter-label">
            <span>Month</span>
            <input type="month" value={expFilters.month} onChange={e => setExpFilters(f => ({ ...f, month: e.target.value }))} />
          </label>
          {expType !== "strategy" && (
            <label className="exp-filter-label">
              <span>Platform</span>
              <select value={expFilters.platform} onChange={e => setExpFilters(f => ({ ...f, platform: e.target.value }))}>
                <option>All</option>
                <option>LinkedIn</option><option>XHS</option><option>TikTok</option><option>Instagram</option>
              </select>
            </label>
          )}
          {(expType === "calendar" || expType === "full") && (
            <label className="exp-filter-label">
              <span>Status</span>
              <select value={expFilters.status} onChange={e => setExpFilters(f => ({ ...f, status: e.target.value }))}>
                <option>All</option>
                <option>Draft</option><option>Scheduled</option><option>Published</option><option>Archived</option>
              </select>
            </label>
          )}
          {expType !== "strategy" && (
            <label className="exp-filter-label">
              <span>Content Type</span>
              <select value={expFilters.contentType} onChange={e => setExpFilters(f => ({ ...f, contentType: e.target.value }))}>
                <option>All</option>
                {[...new Set([...calendar.map(i => i.contentType), ...perfRecords.map(r => r.contentType)])].filter(Boolean).map(t => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
          )}
          <button className="exp-generate-btn" onClick={generateExportPreview}>Generate Preview</button>
        </div>

        {/* Preview panel */}
        {expPreview ? (
          <div className="exp-preview-panel">
            <div className="exp-preview-toolbar">
              <span className="exp-preview-label">Preview — {EXP_TYPE_LABELS[expType]}</span>
              <div className="exp-actions">
                <button className="exp-action-btn" onClick={copyExport}>
                  {expCopied ? "✓ Copied!" : "Copy Text"}
                </button>
                <button className="exp-action-btn" onClick={downloadExportMd}>Download .md</button>
                <button className="exp-action-btn exp-action-primary" onClick={downloadExportHtml}>Download .html</button>
              </div>
            </div>
            <pre className="exp-preview-content">{expPreview}</pre>
          </div>
        ) : (
          <div className="exp-empty">
            <div className="exp-empty-icon">📄</div>
            <p>Select a report type, apply filters, then click <strong>Generate Preview</strong>.</p>
          </div>
        )}
      </section>

      {/* ── V10: Market Monitoring Workflow ── */}
      <section className="card mon-card">
        {/* Header */}
        <div className="mon-header">
          <span className="mon-icon">🔍</span>
          <div className="mon-header-text">
            <p className="eyebrow" style={{ margin: "0 0 4px" }}>Market Monitoring Workflow</p>
            <h2 style={{ margin: "0 0 4px" }}>Weekly Checklist</h2>
            <p className="mon-subtitle">Stay on top of your market every week with a structured monitoring process.</p>
          </div>
          <div className="mon-header-actions">
            <button className="secondary" onClick={resetWeeklyChecklist} title="Reset all tasks to Not Started">↺ Reset Week</button>
            <button onClick={() => setMonitorDialogTask({ ...MONITOR_TASK_DEFAULT })}>＋ Add Task</button>
          </div>
        </div>

        {/* Progress bar */}
        {monitorTasks.length > 0 && (() => {
          const done = monitorTasks.filter(t => t.status === "Done").length;
          const pct  = Math.round(done / monitorTasks.length * 100);
          return (
            <div className="mon-progress">
              <div className="mon-progress-bar-wrap">
                <div className="mon-progress-fill" style={{ width: `${pct}%` }} />
              </div>
              <span className="mon-progress-label">{done} / {monitorTasks.length} done ({pct}%)</span>
            </div>
          );
        })()}

        {/* Task list */}
        <div className="mon-tasks">
          {monitorTasks.length > 0 ? monitorTasks.map(task => (
            <MonitorTaskCard
              key={task.id}
              task={task}
              onMarkDone={() => updateMonitorTask(task.id, { status: "Done" })}
              onMarkProgress={() => updateMonitorTask(task.id, { status: "In Progress" })}
              onEdit={() => setMonitorDialogTask(task)}
              onDelete={() => deleteMonitorTask(task.id)}
            />
          )) : (
            <div className="mon-empty-tasks">
              <p>No monitoring tasks yet.</p>
              <button onClick={addDefaultMonitorTasks}>＋ Add Default Weekly Tasks</button>
            </div>
          )}
        </div>

        {/* Weekly Review Generator */}
        <div className="mon-review-section">
          <div className="mon-review-header">
            <div>
              <h3 className="mon-review-title">Weekly Market Review</h3>
              <p className="mon-review-desc">Generates a review summary from your library, performance data, and calendar.</p>
            </div>
            <button onClick={generateWeeklyReview}>Generate Review</button>
          </div>

          {latestReview ? (
            <div className="mon-review-panel">
              <div className="mon-review-toolbar">
                <span className="mon-review-label">Latest Review — {monitorReviews[0]?.date || ""}</span>
                <div className="mon-review-actions">
                  <button className="exp-action-btn" onClick={copyWeeklyReview}>
                    {reviewCopied ? "✓ Copied!" : "Copy Text"}
                  </button>
                  <button className="exp-action-btn" onClick={downloadWeeklyReviewMd}>Download .md</button>
                </div>
              </div>
              <pre className="mon-review-content">{latestReview}</pre>
            </div>
          ) : (
            <div className="mon-review-empty">
              <p>Click <strong>Generate Review</strong> to create a weekly summary from your workspace data.</p>
            </div>
          )}

          {monitorReviews.length > 1 && (
            <div className="mon-review-history">
              <p className="mon-review-history-label">Previous reviews ({monitorReviews.length - 1})</p>
              <div className="mon-review-history-list">
                {monitorReviews.slice(1).map(r => (
                  <button key={r.id} className="mon-review-history-btn" onClick={() => setLatestReview(r.text)}>
                    {r.date}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── V4: Market Intelligence Library ── */}
      <section className="card lib-card">
        <div className="lib-header">
          <div className="lib-header-left">
            <span className="lib-icon">🗂</span>
            <div>
              <h2>Market Intelligence Library</h2>
              <p className="lib-subtitle">Save competitor posts, hooks, and market examples. AI reports will analyse this library to surface deeper, real-world insights.</p>
            </div>
          </div>
          <div className="lib-header-right">
            {library.length > 0 && <span className="lib-count">{library.length} example{library.length !== 1 ? "s" : ""}</span>}
            <button className="secondary" onClick={() => { setLibFormOpen(!libFormOpen); if (libFormOpen) setLibraryForm(initialLibraryForm); }}>
              {libFormOpen ? "✕ Cancel" : "＋ Add Example"}
            </button>
          </div>
        </div>

        {libFormOpen && (
          <div className="lib-form">
            <div className="lib-form-grid">
              <FieldGroup label="Source / Competitor Name"><input placeholder="e.g. CompanyX, Competitor A" value={libraryForm.source} onChange={e => updateLibraryForm("source", e.target.value)} /></FieldGroup>
              <FieldGroup label="Platform"><select value={libraryForm.platform} onChange={e => updateLibraryForm("platform", e.target.value)}>{PLATFORMS.map(p => <option key={p}>{p}</option>)}</select></FieldGroup>
              <FieldGroup label="Industry"><input placeholder="e.g. HR Tech, Fintech, SaaS" value={libraryForm.industry} onChange={e => updateLibraryForm("industry", e.target.value)} /></FieldGroup>
              <FieldGroup label="Content Type"><select value={libraryForm.contentType} onChange={e => updateLibraryForm("contentType", e.target.value)}>{CONTENT_TYPES.map(t => <option key={t}>{t}</option>)}</select></FieldGroup>
            </div>
            <FieldGroup label="Hook Used (optional)"><input placeholder="The opening line or hook of the post..." value={libraryForm.hook} onChange={e => updateLibraryForm("hook", e.target.value)} /></FieldGroup>
            <FieldGroup label="Post Content / Description *"><textarea placeholder="Describe what the post was about, the format, structure, or include the full text..." value={libraryForm.postContent} onChange={e => updateLibraryForm("postContent", e.target.value)} rows={3} /></FieldGroup>
            <FieldGroup label="Engagement Notes"><textarea placeholder="What engagement did it get? Why do you think it worked?" value={libraryForm.engagementNotes} onChange={e => updateLibraryForm("engagementNotes", e.target.value)} rows={2} /></FieldGroup>
            <div className="lib-form-actions">
              <button className="lib-save-btn" onClick={addLibraryEntry}>Save to Library</button>
              <button className="lib-cancel-btn" onClick={() => { setLibFormOpen(false); setLibraryForm(initialLibraryForm); }}>Cancel</button>
            </div>
          </div>
        )}

        {library.length > 0 && (
          <div className="lib-filters">
            <div className="platform-pills">
              {["All", ...PLATFORMS].map(p => (
                <button key={p} className={`pill ${libFilter.platform === p ? "pill-active" : ""}`} onClick={() => setLibFilter(f => ({ ...f, platform: p }))}>{p}</button>
              ))}
            </div>
            <input className="lib-search" placeholder="Filter by industry..." value={libFilter.industry} onChange={e => setLibFilter(f => ({ ...f, industry: e.target.value }))} />
          </div>
        )}

        {library.length === 0 ? (
          <div className="lib-empty">
            <div className="lib-empty-icon">🗂</div>
            <p>No market examples saved yet.</p>
            <p>Click <strong>＋ Add Example</strong> to start building your competitive intelligence library.</p>
            {mode === "ai" && <p className="lib-ai-hint">✦ In AI Mode, Claude will analyse all saved library examples alongside your form inputs.</p>}
          </div>
        ) : filteredLibrary.length === 0 ? (
          <div className="lib-empty"><p>No examples match the current filters.</p></div>
        ) : (
          <div className="lib-list">
            {filteredLibrary.map(entry => {
              const pc = PLATFORM_COLORS[entry.platform] || { bg: "#f1f3f8", color: "#465166" };
              return (
                <div key={entry.id} className="lib-item">
                  <div className="lib-item-top">
                    <div className="lib-item-badges">
                      <span className="lib-platform-tag" style={{ background: pc.bg, color: pc.color }}>{entry.platform}</span>
                      <span className="lib-type-tag">{entry.contentType}</span>
                      {entry.industry && <span className="lib-industry-tag">{entry.industry}</span>}
                    </div>
                    <div className="lib-item-right">
                      {entry.source && <span className="lib-source">{entry.source}</span>}
                      <span className="lib-date">{entry.date}</span>
                      <button className="lib-delete" onClick={() => deleteLibraryEntry(entry.id)} title="Remove from library">✕</button>
                    </div>
                  </div>
                  {(entry.hook || entry.postContent || entry.engagementNotes) && (
                    <div className="lib-item-body">
                      {entry.hook && <div className="lib-hook"><strong>Hook:</strong> "{entry.hook}"</div>}
                      {entry.postContent && <div className="lib-post">{entry.postContent}</div>}
                      {entry.engagementNotes && <div className="lib-notes"><strong>Notes:</strong> {entry.engagementNotes}</div>}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ── Saved Reports ── */}
      <section className="saved card">
        <div className="saved-header">
          <h2>Saved Reports</h2>
          <button className="secondary" onClick={clearReports}>Clear All</button>
        </div>
        {savedReports.length === 0 ? (
          <p style={{ color: "#667085" }}>No saved reports yet.</p>
        ) : (
          savedReports.map(item => (
            <div className="saved-item" key={item.id} onClick={() => {
              setReport(item); setAiError(null);
              setTimeout(() => document.getElementById("report-anchor")?.scrollIntoView({ behavior: "smooth" }), 50);
            }}>
              <div className="saved-item-left">
                <strong>{item.title}</strong>
                <span>{item.date}{item.contentAssets ? " · ✍ Studio" : ""}</span>
                {item.workspaceName && (
                  <span className="ws-item-badge" style={{ background: (item.workspaceColor || "#3b82f6") + "22", color: item.workspaceColor || "#3b82f6" }}>
                    ● {item.workspaceName}
                  </span>
                )}
              </div>
              {item.aiGenerated && <span className="saved-ai-badge">✦ AI{item.libraryCount > 0 ? ` · ${item.libraryCount}` : ""}</span>}
            </div>
          ))
        )}
      </section>

      {/* ── Dialogs ── */}
      {addingAsset !== null && (
        <CalendarItemDialog initial={addingAsset} onSave={handleCalSave} onClose={() => setAddingAsset(null)} />
      )}
      {editingItem !== null && (
        <CalendarItemDialog initial={editingItem} onSave={handleCalSave} onClose={() => setEditingItem(null)} />
      )}
      {addingPerf !== null && (
        <PerfDialog initial={addingPerf} calendarItems={calendar} onSave={handlePerfSave} onClose={() => setAddingPerf(null)} />
      )}
      {editingPerf !== null && (
        <PerfDialog initial={editingPerf} calendarItems={calendar} onSave={handlePerfSave} onClose={() => setEditingPerf(null)} />
      )}
      {monitorDialogTask !== null && (
        <MonitorTaskDialog
          initial={monitorDialogTask}
          onSave={(task) => {
            if (task.id) updateMonitorTask(task.id, task);
            else addMonitorTask(task);
            setMonitorDialogTask(null);
          }}
          onClose={() => setMonitorDialogTask(null)}
        />
      )}
      {workspaceManagerOpen && (
        <WorkspaceManagerModal
          workspaces={workspaces}
          activeId={activeWorkspaceId}
          onCreate={createWorkspace}
          onRename={renameWorkspace}
          onDelete={deleteWorkspace}
          onSetDefault={setDefaultWorkspace}
          onSwitch={switchWorkspace}
          onClose={() => setWorkspaceManagerOpen(false)}
        />
      )}

    </div>
  );
}

export default App;
