import Constants from 'expo-constants';

const GEMINI_API_KEY =
  Constants.expoConfig?.extra?.GEMINI_API_KEY ||
  Constants.manifest?.extra?.GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
  throw new Error('GEMINI_API_KEY not found');
}

const GEMINI_MODEL = 'gemini-2.5-flash';
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

function extractIndexFromId(rawId) {
  if (rawId === null || rawId === undefined) return null;
  if (typeof rawId === 'number' && Number.isFinite(rawId)) return Math.trunc(rawId);
  const s = String(rawId).trim();
  if (/^-?\d+$/.test(s)) return Number.parseInt(s, 10);
  const m = s.match(/(\d+)/);
  if (m) return Number.parseInt(m[1], 10);
  return null;
}

function extractJSON(text) {
  if (!text || typeof text !== 'string') return null;
  const start = text.indexOf('{');
  const last = text.lastIndexOf('}');
  if (start === -1 || last === -1) return null;
  const substring = text.substring(start, last + 1);
  try {
    return JSON.parse(substring);
  } catch (e) {
    return null;
  }
}

export async function sendAIRequest(promptObject, catalog) {
  if (!GEMINI_API_KEY) {
    throw new Error('No GEMINI_API_KEY configured in utils/api.js. Set your key.');
  }

  const combinedText = `${promptObject.system}\n\n${promptObject.user}`;

  const payload = {
    contents: [
      {
        parts: [
          {
            text: combinedText
          }
        ]
      }
    ],
  };

  const resp = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': GEMINI_API_KEY
    },
    body: JSON.stringify(payload)
  });

  

  if (!resp.ok) {
    const txt = await resp.text();
    throw new Error(`Gemini request failed: ${resp.status} ${txt}`);
  }

  const data = await resp.json();

  console.log("res", data);

  const assistantText =
    data?.candidates?.[0]?.content?.parts?.[0]?.text ??
    (data?.candidates?.[0]?.content?.[0]?.text ?? null);

  if (!assistantText) {
    throw new Error('Gemini returned no assistant text.');
  }

  let parsed = null;
  try {
    parsed = JSON.parse(assistantText);
  } catch (err) {
    parsed = extractJSON(assistantText);
  }

  if (!parsed) {
    throw new Error('Failed to parse JSON from Gemini response. Raw excerpt: ' + assistantText.slice(0, 1000));
  }

  if (!Array.isArray(parsed.recommendations)) {
    throw new Error('Gemini JSON did not include "recommendations" array.');
  }

  const mapped = parsed.recommendations.map((r) => {
    const rawId = r.id ?? r.productId ?? r.index ?? null;
    const idx = extractIndexFromId(rawId);
    let product = null;
    if (idx !== null && Number.isFinite(idx) && idx >= 0 && idx < catalog.length) {
      product = catalog[idx];
    } else {
      product = null;
    }

    return {
      id: rawId === undefined ? null : rawId,
      score: typeof r.score === 'number' ? r.score : (r.score ? Number(r.score) : null),
      reasons: r.reasons ?? r.reason ?? '',
      product,
      raw: r
    };
  });

  return {
    recommendations: mapped,
    explanation: parsed.explanation ?? '',
    raw: assistantText
  };
}
