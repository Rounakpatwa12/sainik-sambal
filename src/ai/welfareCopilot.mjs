/**
 * SAINIK SAMBAL Welfare Copilot Orchestrator.
 * Pipeline: OPSEC Guard -> LRU Cache -> BM25 Retriever -> Prompt Builder -> Gemini / Grounded RAG -> Citations & Disclaimer.
 */

import { LruCache } from '../utils/lruCache.mjs';
import { SERVER_CONFIG } from '../config/constants.mjs';
import { inspectAndSanitizeInput } from '../security/opsecGuard.mjs';
import { welfareRetriever } from './retriever.mjs';
import { buildGroundedPrompts, generateWithGemini } from './geminiClient.mjs';

export const copilotCache = new LruCache(SERVER_CONFIG.cacheMaxEntries, SERVER_CONFIG.cacheTtlMs);

const DISCLAIMERS = Object.freeze({
  en: 'Important Notice: SAINIK SAMBAL provides verified welfare guidance and official portal links for convenience only. It does not replace official Defence/Government authorities or provide binding legal, financial, or medical advice. Always confirm final eligibility on the linked official portal or at your Zila Sainik Board.',
  hi: 'महत्वपूर्ण सूचना: सैनिक संबल केवल सुविधा के लिए प्रमाणित कल्याणकारी मार्गदर्शन और आधिकारिक पोर्टल लिंक प्रदान करता है। यह आधिकारिक रक्षा/सरकारी प्राधिकरणों का स्थान नहीं लेता और न ही कानूनी, वित्तीय या चिकित्सकीय सलाह देता है। अंतिम पात्रता की पुष्टि संबंधित आधिकारिक पोर्टल या जिला सैनिक बोर्ड से अवश्य करें।'
});

/**
 * Synthesize a deterministic, structured, bilingual response directly from retrieved verified sources.
 * @param {Array<{ scheme: Record<string, any>, score: number, matchedTerms: string[] }>} retrieved
 * @param {'en'|'hi'} lang
 * @returns {{ headline: string, summary: string, matchedSchemes: Array<Record<string, any>> }}
 */
function synthesizeLocalGroundedResponse(retrieved, lang) {
  if (retrieved.length === 0) {
    return {
      headline:
        lang === 'hi'
          ? 'सटीक योजना नहीं मिली — आधिकारिक सहायता केंद्र देखें'
          : 'No exact scheme matched — Recommended Official Welfare Channels',
      summary:
        lang === 'hi'
          ? 'कृपया अपनी आवश्यकता (जैसे छात्रवृत्ति, ECHS इलाज, SPARSH पेंशन, आवास, या कानूनी सहायता) थोड़े और विवरण के साथ लिखें, या नीचे दिए गए आधिकारिक पोर्टल और जिला सैनिक बोर्ड (ZSB) से संपर्क करें।'
          : 'Please describe your need (e.g., scholarship, ECHS healthcare, SPARSH pension, marriage/penury grant, housing, or legal aid), or check the official portals below and your nearest Zila Sainik Board (ZSB).',
      matchedSchemes: []
    };
  }

  const top = retrieved[0].scheme;
  const headline = top.title[lang] || top.title.en;
  const summary =
    lang === 'hi'
      ? `आपकी पूछताछ के आधार पर सबसे उपयुक्त योजना "${top.title.hi}" (${top.authority}) है। ${top.benefitSummary.hi}`
      : `Based on your query, the primary matching support program is "${top.title.en}" (${top.authority}). ${top.benefitSummary.en}`;

  const matchedSchemes = retrieved.map(({ scheme, score, matchedTerms }) => ({
    id: scheme.id,
    category: scheme.category,
    title: scheme.title[lang] || scheme.title.en,
    authority: scheme.authority,
    officialUrl: scheme.officialUrl,
    helpline: scheme.helpline,
    benefitSummary: scheme.benefitSummary[lang] || scheme.benefitSummary.en,
    eligibility: scheme.eligibility,
    documentsRequired: scheme.documentsRequired,
    steps: scheme.steps,
    relevanceScore: score,
    matchedTerms,
    lastVerified: scheme.lastVerified
  }));

  return { headline, summary, matchedSchemes };
}

/**
 * Run the full end-to-end Welfare Copilot pipeline.
 * @param {{ query: string, lang?: string, branch?: string, beneficiary?: string, category?: string, apiKey?: string }} input
 */
export async function answerWelfareQuery(input) {
  const startedAt = performance.now();
  const lang = input.lang === 'hi' ? 'hi' : 'en';
  const branch = input.branch || 'all';
  const beneficiary = input.beneficiary || 'all';
  const category = input.category || 'all';

  // 1. OPSEC & Prompt Injection Guardrail
  const guard = inspectAndSanitizeInput(input.query);
  if (guard.blocked) {
    return {
      status: 'blocked',
      opsec: guard,
      answer: {
        headline: guard.blockReason === 'OPERATIONAL_OPSEC' ? 'OPSEC Boundary Enforced' : 'Security Guardrail Triggered',
        summary: guard.message,
        aiNarrative: null,
        matchedSchemes: [],
        disclaimer: DISCLAIMERS[lang]
      },
      meta: {
        model: 'opsec-guardrail',
        usedGemini: false,
        cacheHit: false,
        latencyMs: Number((performance.now() - startedAt).toFixed(2))
      }
    };
  }

  const cacheKey = `${lang}|${branch}|${beneficiary}|${category}|${guard.sanitizedText.toLowerCase()}`;
  const useLiveGemini = Boolean((input.apiKey && input.apiKey.trim()) || process.env.GEMINI_API_KEY);

  // 2. Sub-millisecond Cache Hit (only when not bypassing with a custom request API key)
  if (!input.apiKey) {
    const cached = copilotCache.get(cacheKey);
    if (cached) {
      return {
        ...cached,
        opsec: guard,
        meta: {
          ...cached.meta,
          cacheHit: true,
          latencyMs: Number((performance.now() - startedAt).toFixed(2))
        }
      };
    }
  }

  // 3. Verified Hybrid BM25 Retrieval (fallback to unrestricted branch/beneficiary if strict filter yields 0)
  let retrieved = welfareRetriever.search(guard.sanitizedText, {
    branch,
    beneficiary,
    category,
    limit: 3
  });
  if (retrieved.length === 0) {
    retrieved = welfareRetriever.search(guard.sanitizedText, { limit: 3 });
  }

  // 4. Structured Prompt Engineering + Optional Gemini Synthesis
  const prompts = buildGroundedPrompts(guard.sanitizedText, retrieved, { lang, branch, beneficiary });
  const geminiResult = await generateWithGemini({
    systemPrompt: prompts.systemPrompt,
    userPrompt: prompts.userPrompt,
    apiKey: input.apiKey
  });

  const localSynthesis = synthesizeLocalGroundedResponse(retrieved, lang);

  const responsePayload = {
    status: 'ok',
    opsec: guard,
    answer: {
      headline: localSynthesis.headline,
      summary: localSynthesis.summary,
      aiNarrative: geminiResult.text,
      matchedSchemes: localSynthesis.matchedSchemes,
      disclaimer: DISCLAIMERS[lang]
    },
    promptTransparency: {
      systemPrompt: prompts.systemPrompt,
      retrievedSourcesCount: retrieved.length,
      geminiStatus: geminiResult.reason
    },
    meta: {
      model: geminiResult.model,
      usedGemini: geminiResult.usedGemini,
      cacheHit: false,
      latencyMs: Number((performance.now() - startedAt).toFixed(2))
    }
  };

  if (!useLiveGemini) {
    copilotCache.set(cacheKey, responsePayload);
  }

  return responsePayload;
}
