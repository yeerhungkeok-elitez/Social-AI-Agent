import express from 'express';
import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';

dotenv.config({ path: '.env.local' });

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json({ limit: '1mb' }));

const apiKey = process.env.ANTHROPIC_API_KEY;
if (!apiKey) {
  console.error('\n✗ ANTHROPIC_API_KEY is not set in .env.local\n');
  process.exit(1);
}

const anthropic = new Anthropic({ apiKey });

// ─── Prompt Builder ────────────────────────────────────────────────

function buildLibrarySection(library = []) {
  if (!library.length) return 'MARKET INTELLIGENCE LIBRARY: No saved examples provided.';

  const entries = library.slice(0, 20).map((e, i) => {
    const lines = [
      `[Example ${i + 1}] ${e.platform} · ${e.contentType} · Industry: ${e.industry || 'General'} · Source: ${e.source || 'Unknown'}`,
    ];
    if (e.hook) lines.push(`Hook: "${e.hook}"`);
    if (e.postContent) lines.push(`Post: ${e.postContent}`);
    if (e.engagementNotes) lines.push(`Engagement: ${e.engagementNotes}`);
    return lines.join('\n');
  });

  return `MARKET INTELLIGENCE LIBRARY (${library.length} saved example${library.length !== 1 ? 's' : ''}):\n\n${entries.join('\n---\n')}\n\nUse these library examples to:\n1. Identify hook styles and content formats that resonate in this space\n2. Spot patterns in what earns high engagement and why\n3. Surface gaps competitors are missing\n4. Inform your recommended angles, hooks, and content opportunities with real-world evidence`;
}

function buildPerformanceSection(perf = []) {
  if (!perf.length) return 'PERFORMANCE DATA: No performance records provided.';

  const n = v => parseFloat(v) || 0;
  const records = perf.slice(0, 20);

  const totalViews  = records.reduce((s, r) => s + n(r.views),  0);
  const totalLeads  = records.reduce((s, r) => s + n(r.leads),  0);
  const totalClicks = records.reduce((s, r) => s + n(r.clicks), 0);

  const withViews = records.filter(r => n(r.views) > 0);
  const avgEng = withViews.length
    ? (withViews.reduce((s, r) => s + (n(r.likes)+n(r.comments)+n(r.shares)+n(r.saves))/n(r.views)*100, 0) / withViews.length).toFixed(1)
    : null;

  const byPlatform = {};
  withViews.forEach(r => { (byPlatform[r.platform] = byPlatform[r.platform] || []).push((n(r.likes)+n(r.comments)+n(r.shares)+n(r.saves))/n(r.views)*100); });
  const bestPlatform = Object.entries(byPlatform).map(([p, a]) => [p, a.reduce((x,y)=>x+y,0)/a.length]).sort((a,b)=>b[1]-a[1])[0];

  const byType = {};
  withViews.forEach(r => { (byType[r.contentType] = byType[r.contentType] || []).push((n(r.likes)+n(r.comments)+n(r.shares)+n(r.saves))/n(r.views)*100); });
  const bestType = Object.entries(byType).map(([t, a]) => [t, a.reduce((x,y)=>x+y,0)/a.length]).sort((a,b)=>b[1]-a[1])[0];

  const topLeadPost = [...records].sort((a,b)=>n(b.leads)-n(a.leads)).find(r => n(r.leads) > 0);

  const entries = records.slice(0, 10).map((r, i) => {
    const eng = n(r.views) > 0 ? ((n(r.likes)+n(r.comments)+n(r.shares)+n(r.saves))/n(r.views)*100).toFixed(1) : '—';
    const lines = [`[Record ${i+1}] ${r.platform} · ${r.contentType} · ${r.publishedDate || 'No date'}`];
    if (r.calItemTitle) lines.push(`Content: "${r.calItemTitle}"`);
    if (r.hookUsed)     lines.push(`Hook: "${r.hookUsed}"`);
    if (r.ctaUsed)      lines.push(`CTA: "${r.ctaUsed}"`);
    lines.push(`Metrics: ${n(r.views)} views · ${n(r.likes)} likes · ${n(r.comments)} cmts · ${n(r.shares)} shares · ${n(r.saves)} saves · ${n(r.clicks)} clicks · ${n(r.leads)} leads`);
    lines.push(`Engagement Rate: ${eng}%`);
    if (r.notes) lines.push(`Notes: ${r.notes}`);
    return lines.join('\n');
  });

  return [
    `PERFORMANCE TRACKER (${records.length} record${records.length !== 1 ? 's' : ''}):`,
    `Total: ${totalViews.toLocaleString()} views | ${totalClicks} clicks | ${totalLeads} leads`,
    avgEng       ? `Avg Engagement Rate: ${avgEng}%`                                                   : '',
    bestPlatform ? `Best Platform: ${bestPlatform[0]} (${bestPlatform[1].toFixed(1)}% avg engagement)` : '',
    bestType     ? `Best Content Type: ${bestType[0]} (${bestType[1].toFixed(1)}% avg engagement)`     : '',
    topLeadPost  ? `Top Lead Post: "${topLeadPost.calItemTitle || topLeadPost.contentType}" — ${n(topLeadPost.leads)} leads on ${topLeadPost.platform}` : '',
    '',
    'Performance Records:',
    entries.join('\n---\n'),
    '',
    'Use this performance data to:',
    '1. Prioritise platforms, formats, and hook styles proven to drive engagement with this brand\'s audience',
    '2. Recommend CTAs and angles similar to top-performing posts',
    '3. Set realistic engagement and lead targets based on actual historical baselines',
    '4. Identify underperforming formats to avoid or improve',
  ].filter(Boolean).join('\n');
}

function buildBrandProfileSection(bp = {}) {
  const vals = Object.values(bp).filter(v => v && String(v).trim());
  if (!vals.length) return '';
  const v = s => (s && String(s).trim()) ? String(s).trim() : 'Not specified';
  return `CLIENT / BRAND PROFILE (permanent workspace record — treat as master context for all strategy and content decisions):
- Brand Name: ${v(bp.brandName)}
- Industry: ${v(bp.industry)}
- Services / Products: ${v(bp.services)}
- Target Audience: ${v(bp.targetAudience)}
- Brand Tone: ${v(bp.brandTone)}
- Main Conversion Goal: ${v(bp.conversionGoal)}
- Website: ${v(bp.websiteUrl)}
- Brand Notes: ${v(bp.notes)}`;
}

function buildWeeklyReviewSection(review = '') {
  const r = String(review || '').trim();
  if (!r) return '';
  return `LATEST WEEKLY MARKET REVIEW (generated from real workspace data — use this as grounding for current market signals, competitor activity, and content recommendations):
${r}`;
}

function buildPrompt(form, market, library = [], perf = [], brandProfile = {}, weeklyReview = '', research = {}) {
  const v = (s, fb = 'Not provided') => (s && String(s).trim()) ? String(s).trim() : fb;

  return `You are an expert social media content strategist. Generate a complete, brand-specific social content strategy report for the following brand.

${buildBrandProfileSection(brandProfile)}

${buildResearchSection(research)}

${buildWeeklyReviewSection(weeklyReview)}

PERFORMANCE HISTORY:
${buildPerformanceSection(perf)}

BRAND PROFILE:
- Company: ${v(form.company, 'Not specified')}
- Industry: ${v(form.industry, 'Not specified')}
- Service / Product: ${v(form.service, 'Not specified')}
- Target Audience: ${v(form.audience, 'Not specified')}
- Primary Platform: ${v(form.platform, 'LinkedIn')}
- Business Goal: ${v(form.goal, 'Lead Generation')}
- Content Topic: ${v(form.topic, 'Not specified')}
- Competitor / Market Observations: ${v(form.examples)}
- Past Post Performance Notes: ${v(form.performance)}

MARKET INTELLIGENCE:
- Competitor Profile Links: ${v(market.competitorLinks)}
- Market Post Examples: ${v(market.marketExamples)}
- Industry Keywords: ${v(market.keywords)}
- Target Country / Region: ${v(market.country)}
- Content Performance Notes: ${v(market.performanceNotes)}

${buildLibrarySection(library)}

Return a single valid JSON object matching EXACTLY this schema. Every string must be specific, actionable, and tailored to the brand inputs above. No placeholders. No generic filler. For contentAssets, generate complete ready-to-use content — not descriptions of what to write.

{
  "strategicDirection": "2–3 sentences of specific brand positioning strategy",
  "audienceInsight": "2–3 sentences of audience behavioural insight",
  "angles": ["angle 1", "angle 2", "angle 3", "angle 4", "angle 5"],
  "hooks": ["hook 1", "hook 2", "hook 3", "hook 4", "hook 5"],
  "thoughtLeadership": ["Post 1: ...", "Post 2: ...", "Post 3: ..."],
  "seriesPlan": ["Day 1: ...", "Day 2: ...", "Day 3: ...", "Day 4: ...", "Day 5: ..."],
  "cta": ["Soft CTA: ...", "Lead CTA: ...", "Lead magnet: ..."],
  "viralityScore": 82,
  "conversionScore": 76,
  "nextSteps": ["step 1", "step 2", "step 3", "step 4"],
  "marketPatterns": ["pattern 1", "pattern 2", "pattern 3", "pattern 4", "pattern 5"],
  "contentGaps": ["gap 1", "gap 2", "gap 3", "gap 4", "gap 5"],
  "trendingThemes": [
    {"theme": "string", "momentum": "High", "signal": "string", "why": "string", "angle": "string"},
    {"theme": "string", "momentum": "High", "signal": "string", "why": "string", "angle": "string"},
    {"theme": "string", "momentum": "Medium", "signal": "string", "why": "string", "angle": "string"},
    {"theme": "string", "momentum": "Medium", "signal": "string", "why": "string", "angle": "string"}
  ],
  "contentOpportunities": [
    {"title": "string", "priority": "High", "desc": "string", "format": "string", "effort": "string"},
    {"title": "string", "priority": "High", "desc": "string", "format": "string", "effort": "string"},
    {"title": "string", "priority": "Medium", "desc": "string", "format": "string", "effort": "string"},
    {"title": "string", "priority": "Medium", "desc": "string", "format": "string", "effort": "string"}
  ],
  "thirtyDayCalendar": [
    {
      "week": 1, "theme": "Awareness and Problem Framing", "accent": "#3b82f6",
      "goal": "string describing week 1 goal",
      "posts": [
        {"day": "Mon", "type": "string", "format": "string", "content": "specific post topic"},
        {"day": "Tue", "type": "string", "format": "string", "content": "specific post topic"},
        {"day": "Wed", "type": "string", "format": "string", "content": "specific post topic"},
        {"day": "Thu", "type": "string", "format": "string", "content": "specific post topic"},
        {"day": "Fri", "type": "string", "format": "string", "content": "specific post topic"}
      ]
    },
    {
      "week": 2, "theme": "Education and Framework", "accent": "#8b5cf6",
      "goal": "string describing week 2 goal",
      "posts": [
        {"day": "Mon", "type": "string", "format": "string", "content": "specific post topic"},
        {"day": "Tue", "type": "string", "format": "string", "content": "specific post topic"},
        {"day": "Wed", "type": "string", "format": "string", "content": "specific post topic"},
        {"day": "Thu", "type": "string", "format": "string", "content": "specific post topic"},
        {"day": "Fri", "type": "string", "format": "string", "content": "specific post topic"}
      ]
    },
    {
      "week": 3, "theme": "Authority and Social Proof", "accent": "#f59e0b",
      "goal": "string describing week 3 goal",
      "posts": [
        {"day": "Mon", "type": "string", "format": "string", "content": "specific post topic"},
        {"day": "Tue", "type": "string", "format": "string", "content": "specific post topic"},
        {"day": "Wed", "type": "string", "format": "string", "content": "specific post topic"},
        {"day": "Thu", "type": "string", "format": "string", "content": "specific post topic"},
        {"day": "Fri", "type": "string", "format": "string", "content": "specific post topic"}
      ]
    },
    {
      "week": 4, "theme": "Conversion and Next Action", "accent": "#22c55e",
      "goal": "string describing week 4 goal",
      "posts": [
        {"day": "Mon", "type": "string", "format": "string", "content": "specific post topic"},
        {"day": "Tue", "type": "string", "format": "string", "content": "specific post topic"},
        {"day": "Wed", "type": "string", "format": "string", "content": "specific post topic"},
        {"day": "Thu", "type": "string", "format": "string", "content": "specific post topic"},
        {"day": "Fri", "type": "string", "format": "string", "content": "specific post topic"}
      ]
    }
  ],
  "leadFunnel": {
    "stages": [
      {
        "label": "TOFU", "name": "Awareness", "color": "#3b82f6", "bg": "#eff6ff",
        "objective": "string", "content": "string", "action": "string", "kpi": "string"
      },
      {
        "label": "MOFU", "name": "Consideration", "color": "#8b5cf6", "bg": "#f5f3ff",
        "objective": "string", "content": "string", "action": "string", "kpi": "string"
      },
      {
        "label": "BOFU", "name": "Conversion", "color": "#22c55e", "bg": "#f0fdf4",
        "objective": "string", "content": "string", "action": "string", "kpi": "string"
      }
    ],
    "leadMagnet": "string",
    "distribution": "string",
    "goalNote": "string"
  },
  "contentAssets": {
    "linkedInPost": "Complete ready-to-post LinkedIn post (200-250 words). Hook line 1, problem lines 2-4, insight/framework, specific CTA, 3 hashtags. Brand-specific, no placeholders.",
    "carouselOutline": [
      "Slide 1 (Cover): bold headline + brand name",
      "Slide 2 (Problem): audience pain point",
      "Slide 3 (Insight 1): key insight or stat",
      "Slide 4 (Insight 2): deeper insight or framework step",
      "Slide 5 (Framework): named 3-step or 4-step method",
      "Slide 6 (Proof): result, case or before/after",
      "Slide 7 (Objection): handle the main objection",
      "Slide 8 (CTA): specific next action"
    ],
    "videoScript": "HOOK (0-3s): ...\n\nPROBLEM (3-15s): ...\n\nKEY INSIGHT (15-45s): ...\n\nCTA (45-60s): ...",
    "xhsPost": "Complete XHS-style post with emoji headers, bullet structure, Chinese where natural, relevant tags. Authentic peer tone, specific and relatable.",
    "emailDM": "Subject: ...\n\nHi [First Name],\n\n[Opening connecting to their context]\n\n[Value paragraph — specific resource or insight]\n\n[Soft CTA — low friction ask]\n\n[Sign-off]\n[Name]\n[Company]",
    "landingPageCTA": {
      "headline": "Compelling 8-12 word headline for landing page",
      "subheadline": "One sentence that clarifies the offer and who it is for",
      "bulletPoints": ["Specific benefit 1", "Specific benefit 2", "Specific benefit 3"],
      "ctaButton": "Action-oriented button text (5-8 words)",
      "trustLine": "Social proof or trust signal — one line"
    },
    "leadMagnet": {
      "title": "Specific, compelling lead magnet title",
      "subtitle": "One sentence describing who it is for and the primary outcome",
      "outline": [
        "Introduction: ...",
        "Chapter 1: ...",
        "Chapter 2: ...",
        "Chapter 3: ...",
        "Chapter 4: ...",
        "Chapter 5: ...",
        "Closing: ..."
      ]
    }
  }
}`;
}

// ─── Website Intelligence Utilities ───────────────────────────────

function extractWebsiteText(html) {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<head\b[^>]*>[\s\S]*?<\/head>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/&lt;/gi, '<').replace(/&gt;/gi, '>')
    .replace(/&#\d+;/g, ' ').replace(/\s+/g, ' ').trim()
    .slice(0, 9000);
}

async function fetchUrl(url, timeoutMs = 14000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; SocialAIBot/1.0)' },
      redirect: 'follow',
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return extractWebsiteText(await res.text());
  } finally {
    clearTimeout(timer);
  }
}

function buildResearchSection(research = {}) {
  const parts = [];
  if (research.websiteAnalysis) {
    const wa = research.websiteAnalysis;
    parts.push('WEBSITE INTELLIGENCE (anchor all brand voice and positioning to this):');
    if (wa.positioning)           parts.push(`- Positioning: ${wa.positioning}`);
    if (wa.targetAudience)        parts.push(`- Detected Audience: ${wa.targetAudience}`);
    if (wa.brandTone)             parts.push(`- Brand Tone: ${wa.brandTone}`);
    if (wa.keywords?.length)      parts.push(`- Keywords: ${wa.keywords.slice(0, 6).join(', ')}`);
    if (wa.contentPillars?.length) parts.push(`- Content Pillars: ${wa.contentPillars.join(', ')}`);
    if (wa.contentGaps?.length)   parts.push(`- Site Content Gaps: ${wa.contentGaps.join(', ')}`);
  }
  if (research.competitorAnalyses?.length) {
    parts.push('\nCOMPETITOR INTELLIGENCE (use to build differentiated angles and positioning):');
    research.competitorAnalyses.slice(0, 4).forEach(c => {
      parts.push(`\nCompetitor: ${c.name}${c.type ? ` [${c.type}]` : ''}`);
      if (c.positioning)            parts.push(`  Positioning: ${c.positioning}`);
      if (c.contentPillars?.length) parts.push(`  Content Pillars: ${c.contentPillars.join(', ')}`);
      if (c.contentGaps?.length)    parts.push(`  Their Gaps: ${c.contentGaps.join(', ')}`);
      if (c.opportunity)            parts.push(`  Opportunity for us: ${c.opportunity}`);
    });
  }
  return parts.join('\n');
}

// ─── Research API Routes ───────────────────────────────────────────

app.post('/api/analyze-website', async (req, res) => {
  const { websiteUrl, servicePageUrl, depth } = req.body;
  if (!websiteUrl) return res.status(400).json({ success: false, error: 'websiteUrl is required.' });

  let homeText = '';
  try { homeText = await fetchUrl(websiteUrl.trim()); }
  catch (e) { return res.status(400).json({ success: false, error: `Could not fetch ${websiteUrl}: ${e.message}` }); }

  let serviceText = '';
  if (servicePageUrl?.trim()) {
    try { serviceText = await fetchUrl(servicePageUrl.trim()); } catch { /* optional */ }
  }

  const maxLen = depth === 'Quick' ? 3500 : depth === 'Deep' ? 8000 : 5500;
  const content = [homeText ? `HOME PAGE:\n${homeText}` : '', serviceText ? `SERVICE PAGE:\n${serviceText}` : '']
    .filter(Boolean).join('\n\n---\n\n').slice(0, maxLen);

  const prompt = `Analyze this website and return ONLY a valid JSON object with these exact fields (arrays of up to 5 strings each):
{"positioning":"1-2 sentence brand positioning","services":["svc1"],"targetAudience":"who they serve","brandTone":"tone description","ctas":["CTA1"],"painPoints":["pain1"],"proofPoints":["proof1"],"keywords":["kw1"],"contentGaps":["gap1"],"contentPillars":["pillar1"]}

WEBSITE CONTENT:
${content}`;

  try {
    const r = await anthropic.messages.create({
      model: 'claude-sonnet-4-6', max_tokens: 1800,
      system: 'Return only valid JSON. No markdown. No explanations.',
      messages: [{ role: 'user', content: prompt }],
    });
    let raw = r.content[0].text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    const s = raw.indexOf('{'), e2 = raw.lastIndexOf('}');
    if (s === -1) throw new SyntaxError('No JSON found');
    return res.json({ success: true, analysis: JSON.parse(raw.slice(s, e2 + 1)) });
  } catch (err) {
    console.error('[/api/analyze-website]', err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/discover-competitors', async (req, res) => {
  const { industry, service, country, websiteAnalysis, knownCompetitors, depth } = req.body;
  if (!industry && !service) return res.status(400).json({ success: false, error: 'industry or service required.' });

  const ctx = [
    industry ? `Industry: ${industry}` : '',
    service  ? `Service: ${service}` : '',
    country  ? `Market: ${country}` : '',
    websiteAnalysis?.positioning ? `Our Positioning: ${websiteAnalysis.positioning}` : '',
    websiteAnalysis?.keywords?.length ? `Our Keywords: ${websiteAnalysis.keywords.slice(0, 5).join(', ')}` : '',
    knownCompetitors ? `Already Identified: ${knownCompetitors}` : '',
  ].filter(Boolean).join('\n');

  const count = depth === 'Quick' ? 4 : depth === 'Deep' ? 10 : 6;
  const prompt = `Suggest ${count} relevant competitors or reference brands. Return ONLY a valid JSON array:
[{"name":"Company","url":"https://url.com","reason":"Why relevant (1-2 sentences)","type":"Direct|Indirect|Alternative|Inspiration"}]

BUSINESS PROFILE:\n${ctx}`;

  try {
    const r = await anthropic.messages.create({
      model: 'claude-sonnet-4-6', max_tokens: 1200,
      system: 'Return only valid JSON arrays. No markdown.',
      messages: [{ role: 'user', content: prompt }],
    });
    let raw = r.content[0].text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    const s = raw.indexOf('['), e2 = raw.lastIndexOf(']');
    if (s === -1) throw new SyntaxError('No JSON array found');
    return res.json({ success: true, competitors: JSON.parse(raw.slice(s, e2 + 1)) });
  } catch (err) {
    console.error('[/api/discover-competitors]', err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/analyze-competitors', async (req, res) => {
  const { competitors, industry, service, country, platforms, brandAnalysis } = req.body;
  if (!competitors?.length) return res.status(400).json({ success: false, error: 'No competitors provided.' });

  const ctx = [
    industry ? `Our Industry: ${industry}` : '',
    service  ? `Our Service: ${service}` : '',
    country  ? `Our Market: ${country}` : '',
    platforms?.length ? `Target Platforms: ${platforms.join(', ')}` : '',
    brandAnalysis?.positioning ? `Our Positioning: ${brandAnalysis.positioning}` : '',
  ].filter(Boolean).join('\n');

  const compList = competitors.map(c => `- ${c.name}${c.url ? ` (${c.url})` : ''}${c.type ? ` [${c.type}]` : ''}`).join('\n');

  const prompt = `Analyze these competitors for a ${industry || 'B2B'} brand. Return ONLY a valid JSON array:
[{"name":"Name","positioning":"their 1-2 sentence positioning","contentPillars":["pillar1","pillar2","pillar3"],"socialStrategy":"their social approach","ctaStrategy":"their CTA style","strengths":["s1","s2"],"weaknesses":["w1","w2"],"contentGaps":["gap1","gap2"],"opportunity":"the opportunity for our brand vs this competitor"}]

OUR BRAND:\n${ctx}

COMPETITORS:\n${compList}`;

  try {
    const r = await anthropic.messages.create({
      model: 'claude-sonnet-4-6', max_tokens: 3500,
      system: 'Return only valid JSON arrays. No markdown.',
      messages: [{ role: 'user', content: prompt }],
    });
    let raw = r.content[0].text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    const s = raw.indexOf('['), e2 = raw.lastIndexOf(']');
    if (s === -1) throw new SyntaxError('No JSON array found');
    return res.json({ success: true, analyses: JSON.parse(raw.slice(s, e2 + 1)) });
  } catch (err) {
    console.error('[/api/analyze-competitors]', err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
});

// ─── API Route ─────────────────────────────────────────────────────

app.post('/api/generate', async (req, res) => {
  const { form, market, library, perf, brandProfile, weeklyReview, research } = req.body;

  if (!form) {
    return res.status(400).json({ success: false, error: 'Missing form data in request body.' });
  }

  try {
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 8000,
      system:
        'You are a social media content strategy AI. You MUST respond with valid JSON only. No markdown formatting. No code fences. No explanation text. Your entire response must start with { and end with }.',
      messages: [{ role: 'user', content: buildPrompt(form, market || {}, library || [], perf || [], brandProfile || {}, weeklyReview || '', research || {}) }],
    });

    let raw = response.content[0].text.trim();

    // Strip markdown code fences if Claude added them despite instructions
    raw = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();

    // Find the outermost JSON object in case of any leading/trailing text
    const start = raw.indexOf('{');
    const end = raw.lastIndexOf('}');
    if (start === -1 || end === -1) {
      throw new SyntaxError('Response did not contain a JSON object.');
    }
    raw = raw.slice(start, end + 1);

    const report = JSON.parse(raw);
    return res.json({ success: true, report });

  } catch (err) {
    console.error('[/api/generate]', err.message);

    if (err instanceof SyntaxError) {
      return res.status(500).json({
        success: false,
        error: 'Claude returned a response that could not be parsed. Please try again.',
      });
    }
    if (err.status === 401) {
      return res.status(401).json({
        success: false,
        error: 'Invalid API key. Check ANTHROPIC_API_KEY in your .env.local file.',
      });
    }
    if (err.status === 429) {
      return res.status(429).json({
        success: false,
        error: 'Rate limit reached. Wait a moment and try again.',
      });
    }

    return res.status(500).json({
      success: false,
      error: err.message || 'An unexpected error occurred.',
    });
  }
});

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, keyConfigured: !!apiKey });
});

// Serve production build
app.use(express.static(path.join(__dirname, 'dist')));
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

// ─── Start ─────────────────────────────────────────────────────────

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`\n✓ Social AI Agent backend  →  http://localhost:${PORT}`);
  console.log(`  API key: ${apiKey ? 'configured ✓' : 'MISSING ✗'}\n`);
});
