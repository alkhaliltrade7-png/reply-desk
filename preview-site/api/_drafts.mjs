// Reply Desk — draft reply generator.
// Deterministic, specific, on-brand drafts built from the review + the owner's tone profile.
// No external AI call is required for the default path. If DRAFT_LLM_URL is set (OpenAI-compatible
// endpoint) the generator upgrades to that model and falls back to templates on any failure.

const POS = /(lovely|great|amazing|delicious|fantastic|best|friendly|warm|quick|perfect|recommend|excellent|good|nice|favourite|favorite|cosy|cozy|fresh|attentive|helpful|generous|clean)/i;
const NEG = /(cold|slow|wait|rude|dirty|expensive|overpriced|wrong|missing|bland|dry|burnt|noisy|loud|late|forgot|ignored|stale|soggy|rude|unfriendly|poor)/i;

function topic(text) {
  const t = (text || '').toLowerCase();
  if (/wait|slow|late|delay|forever|ages|queue|line/.test(t)) return 'wait';
  if (/cold|lukewarm|tepid/.test(t)) return 'temperature';
  if (/food|dish|meal|taste|flavour|flavor|portion|breakfast|lunch|dinner|brunch/.test(t)) return 'food';
  if (/coffee|tea|drink|latte|flat white|espresso|cappuccino|juice/.test(t)) return 'drink';
  if (/staff|service|server|waiter|waitress|rude|friendly|attentive|helpful/.test(t)) return 'service';
  if (/price|expensive|overpriced|bill|cost|value/.test(t)) return 'price';
  if (/dirty|clean|hygiene|smell|sticky|filthy/.test(t)) return 'cleanliness';
  if (/noise|noisy|loud|music/.test(t)) return 'noise';
  if (/book|reserv|table|seating|seat/.test(t)) return 'booking';
  if (/veg|vegan|gluten|dietary|allerg/.test(t)) return 'dietary';
  return 'general';
}

const TOPIC_LINE = {
  wait: 'the wait you ran into is exactly the kind of thing we are working to fix',
  temperature: 'a drink that does not arrive at the right temperature should never leave the bar',
  food: 'how the food landed matters enormously to us',
  drink: 'how the drink was made and served matters enormously to us',
  service: 'the way you were treated is something we take personally',
  price: 'we want every guest to feel the value is there',
  cleanliness: 'standards of cleanliness are non-negotiable here',
  noise: 'the noise level is something we can still do better on',
  booking: 'getting the table right from the start matters to us',
  dietary: 'we take dietary needs seriously',
  general: 'your experience is what we are here for'
};

function firstName(name) {
  if (!name) return '';
  const n = String(name).trim().split(/\s+/)[0];
  return n && n.length <= 18 ? n : '';
}

function signOff(voice, business) {
  const v = voice || {};
  if (v.sign_off) return String(v.sign_off).trim();
  const owner = (v.owner_name || '').trim();
  if (owner && business) return `${owner}, ${business}`;
  if (owner) return owner;
  if (business) return `— ${business}`;
  return '';
}

function avoidHits(text, voice) {
  const avoid = String((voice && voice.avoid) || '').toLowerCase().split(/[,\n]+/).map(s => s.trim()).filter(Boolean);
  if (!avoid.length) return false;
  const t = String(text || '').toLowerCase();
  return avoid.some(w => t.includes(w));
}

function fallback({ stars, text, reviewerName, business, voice }) {
  const v = voice || {};
  const formal = v.tone === 'formal';
  const concise = v.tone === 'concise';
  const hi = formal ? 'Hello' : 'Hi';
  const name = firstName(reviewerName);
  const greet = name ? `${hi} ${name},` : `${hi},`;
  const biz = business || 'our team';
  const tp = topic(text);
  const sign = signOff(voice, business);
  const thanks = formal ? 'Thank you for taking the time to share this.' : 'Thanks so much for taking the time to share this.';

  let body;
  if (stars >= 5) {
    body = concise
      ? `really glad you enjoyed it — it means a lot to the team at ${biz}. See you again soon.`
      : `this is exactly the kind of visit we want every guest to have, and the team at ${biz} will be delighted to hear it. Thank you for the kind words — we would love to welcome you back soon.`;
  } else if (stars === 4) {
    body = concise
      ? `thanks for the kind words and for flagging ${TOPIC_LINE[tp]}. We're on it — hope to see you again.`
      : `really glad it was a good visit overall, and thank you for flagging ${TOPIC_LINE[tp]}. The team at ${biz} has noted it and we would love to make your next visit a five-star one.`;
  } else if (stars === 3) {
    body = concise
      ? `thanks for the honest feedback — ${TOPIC_LINE[tp]}. We're working on it and would love another chance to get it right.`
      : `thank you for the honest, balanced feedback. You are right that ${TOPIC_LINE[tp]}, and we are working on it. We would genuinely welcome another chance to get it right for you.`;
  } else if (stars === 2) {
    body = concise
      ? `I'm sorry we let you down — ${TOPIC_LINE[tp]}. I've shared this with the team at ${biz} and we would love the chance to put it right.`
      : `I'm sorry we let you down. ${TOPIC_LINE[tp].charAt(0).toUpperCase() + TOPIC_LINE[tp].slice(1)}, and I have shared your feedback with the team at ${biz} so we can put it right. We would really value the chance to make your next visit a better one.`;
  } else {
    body = concise
      ? `I'm truly sorry this was your experience. I've taken it to the team at ${biz} directly and would welcome the chance to speak with you.`
      : `I'm truly sorry this was your experience — it is not the standard we hold ourselves to. I have taken your feedback directly to the team at ${biz} and would welcome the chance to speak with you so we can understand exactly what happened and put it right.`;
  }

  const out = `${greet} ${thanks} ${body}${sign ? `\n\n${sign}` : ''}`;
  return out.replace(/\s+/g, ' ').replace(/\n\s*\n/g, '\n\n').trim();
}

async function llmDraft(input) {
  const url = process.env.DRAFT_LLM_URL;
  if (!url) return null;
  try {
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(process.env.DRAFT_LLM_KEY ? { Authorization: `Bearer ${process.env.DRAFT_LLM_KEY}` } : {}) },
      body: JSON.stringify({
        model: process.env.DRAFT_LLM_MODEL || 'gpt-4o-mini',
        temperature: 0.4,
        max_tokens: 220,
        messages: [
          { role: 'system', content: 'You write short, warm, specific Google review replies for a small cafe or restaurant. Sound like the owner, not a corporation. No emojis. Never invent facts, refunds, discounts or promises. 2-4 sentences. Sign off with the business name.' },
          { role: 'user', content: JSON.stringify(input) }
        ]
      })
    });
    if (!r.ok) return null;
    const data = await r.json();
    const text = data?.choices?.[0]?.message?.content;
    return text && text.trim().length > 20 ? text.trim() : null;
  } catch { return null; }
}

export async function generateDraft({ stars, text, reviewerName, business, voice }) {
  const n = Number(stars) || 5;
  const base = fallback({ stars: n, text, reviewerName, business, voice });
  const llm = await llmDraft({ stars: n, review: text || '', reviewer: reviewerName || '', business: business || '', voice: voice || {}, template: base });
  const draft = llm || base;
  return { draft, source: llm ? 'llm' : 'template', sensitive: false, topic: topic(text) };
}
