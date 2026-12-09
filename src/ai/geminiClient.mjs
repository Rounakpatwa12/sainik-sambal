/**
 * Prompt-Engineered Gemini API Client for SAINIK SAMBAL.
 * Enforces strict OPSEC, citation-only grounding, structured output, and timeout bounds.
 * Gracefully signals fallback when no API key is configured or network is unavailable.
 */

import { SERVER_CONFIG } from '../config/constants.mjs';

/**
 * Construct a grounded system + context prompt from verified retrieved schemes.
 * Exposed for Prompt Engineering transparency in the UI.
 * @param {string} sanitizedQuery
 * @param {Array<{ scheme: Record<string, any>, score: number }>} retrieved
 * @param {{ lang: string, branch: string, beneficiary: string }} profile
 * @returns {{ systemPrompt: string, userPrompt: string }}
 */
export function buildGroundedPrompts(sanitizedQuery, retrieved, profile) {
  const languageLabel = profile.lang === 'hi' ? 'Hindi (Devanagari, simple respectful tone)' : 'English (clear, empathetic, plain language)';

  const systemPrompt = [
    'You are SAINIK SAMBAL, an AI Welfare Assistant for Indian Armed Forces & Paramilitary families.',
    'STRICT SAFETY & OPSEC RULES:',
    '1. Serve ONLY civilian family welfare, education, healthcare, pension, housing, and legal aid queries.',
    '2. NEVER ask for, store, or speculate about deployment locations, unit coordinates, troop movements, or classified data.',
    '3. Ground every scheme fact, document, and link ONLY in the VERIFIED SOURCES provided below. Do NOT invent amounts, URLs, or phone numbers.',
    '4. Clarify that you do not replace official authorities or provide binding legal, financial, or medical advice.',
    `5. Respond in ${languageLabel} tailored for a ${profile.branch} / ${profile.beneficiary} family member.`,
    '6. Structure your answer concisely with: Direct Answer, Eligibility, Required Documents, Next Steps, and Official Source Links.'
  ].join('\n');

  const sourceContext = retrieved
    .map(({ scheme }, idx) => {
      return [
        `[SOURCE ${idx + 1}] ${scheme.title.en} (${scheme.authority})`,
        `Official URL: ${scheme.officialUrl} | Helpline: ${scheme.helpline}`,
        `Summary: ${scheme.benefitSummary.en}`,
        `Eligibility: ${scheme.eligibility.join(' ; ')}`,
        `Documents: ${scheme.documentsRequired.join(' ; ')}`,
        `Steps: ${scheme.steps.join(' -> ')}`
      ].join('\n');
    })
    .join('\n\n');

  const userPrompt = [
    `Family Query (OPSEC-Sanitized): "${sanitizedQuery}"`,
    '',
    'VERIFIED TRUSTED SOURCES:',
    sourceContext || 'No exact scheme matched; guide user to Kendriya Sainik Board (https://ksb.gov.in/) and DESW (https://www.desw.gov.in/).'
  ].join('\n');

  return { systemPrompt, userPrompt };
}

/**
 * Call Gemini REST API when an API key is provided; otherwise return usedGemini=false.
 * Never logs or persists the API key.
 * @param {{ systemPrompt: string, userPrompt: string, apiKey?: string }} params
 * @returns {Promise<{ usedGemini: boolean, text: string | null, model: string, reason: string }>}
 */
export async function generateWithGemini({ systemPrompt, userPrompt, apiKey }) {
  const resolvedKey = (apiKey && typeof apiKey === 'string' ? apiKey.trim() : '') || process.env.GEMINI_API_KEY || '';
  if (!resolvedKey) {
    return {
      usedGemini: false,
      text: null,
      model: 'local-grounded-rag',
      reason: 'No GEMINI_API_KEY configured; serving deterministic citation-grounded RAG response.'
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SERVER_CONFIG.geminiTimeoutMs);

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      SERVER_CONFIG.geminiModel
    )}:generateContent`;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': resolvedKey
      },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: systemPrompt }]
        },
        contents: [
          {
            role: 'user',
            parts: [{ text: userPrompt }]
          }
        ],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 700
        }
      }),
      signal: controller.signal
    });

    if (!response.ok) {
      return {
        usedGemini: false,
        text: null,
        model: 'local-grounded-rag',
        reason: `Gemini API returned HTTP ${response.status}; safely fell back to local grounded RAG.`
      };
    }

    const data = await response.json();
    const candidateText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof candidateText === 'string' && candidateText.trim().length > 0) {
      return {
        usedGemini: true,
        text: candidateText.trim(),
        model: SERVER_CONFIG.geminiModel,
        reason: 'Live Gemini grounded synthesis succeeded.'
      };
    }

    return {
      usedGemini: false,
      text: null,
      model: 'local-grounded-rag',
      reason: 'Gemini returned empty candidate; served local grounded RAG.'
    };
  } catch {
    return {
      usedGemini: false,
      text: null,
      model: 'local-grounded-rag',
      reason: 'Gemini network call unavailable or timed out; served local grounded RAG.'
    };
  } finally {
    clearTimeout(timer);
  }
}
