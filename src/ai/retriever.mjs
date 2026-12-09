/**
 * Pre-indexed Inverted BM25 Retriever with bilingual English/Hindi/Hinglish synonym expansion.
 * Built once at startup for O(1) posting lookups and sub-millisecond retrieval.
 */

import { WELFARE_SCHEMES } from '../data/welfareKnowledgeBase.mjs';

const SYNONYM_MAP = Object.freeze({
  padhai: ['education', 'scholarship', 'school', 'college'],
  shiksha: ['education', 'scholarship', 'school', 'college'],
  chatravriti: ['scholarship', 'pmss', 'education'],
  ilaj: ['healthcare', 'medical', 'hospital', 'echs'],
  dawai: ['healthcare', 'medical', 'echs'],
  aspatal: ['hospital', 'echs', 'healthcare'],
  vidhwa: ['widow', 'veer', 'nari', 'family', 'pension'],
  shadi: ['marriage', 'daughter', 'grant'],
  vivah: ['marriage', 'daughter', 'grant'],
  tanav: ['stress', 'mental', 'counselling', 'telemanas'],
  chinta: ['anxiety', 'stress', 'mental', 'telemanas'],
  zameen: ['land', 'property', 'legal', 'nalsa'],
  kanoon: ['legal', 'nalsa', 'litigation', 'court'],
  makan: ['housing', 'accommodation', 'awho'],
  awas: ['housing', 'accommodation', 'awho'],
  canteen: ['csd', 'smart', 'card', 'grocery']
});

const STOP_WORDS = new Set([
  'the', 'is', 'am', 'are', 'was', 'were', 'a', 'an', 'and', 'or', 'for', 'to', 'of',
  'in', 'on', 'my', 'me', 'i', 'we', 'our', 'with', 'how', 'what', 'which', 'can',
  'get', 'need', 'please', 'help', 'about', 'tell', 'ki', 'ka', 'ke', 'ko', 'hai', 'mein'
]);

/**
 * Tokenize and expand query terms with bilingual synonyms.
 * @param {string} text
 * @returns {string[]}
 */
export function tokenizeAndExpand(text) {
  const cleaned = text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));

  const expanded = new Set(cleaned);
  for (const token of cleaned) {
    const syns = SYNONYM_MAP[token];
    if (syns) {
      for (const s of syns) {
        expanded.add(s);
      }
    }
  }
  return [...expanded];
}

class WelfareRetriever {
  constructor(schemes) {
    this.schemes = schemes;
    this.docLengths = [];
    this.termFreqs = [];
    /** @type {Map<string, number>} */
    this.docFreq = new Map();
    this.buildIndex();
  }

  buildIndex() {
    let totalLen = 0;
    for (const scheme of this.schemes) {
      const corpus = [
        scheme.title.en,
        scheme.title.hi,
        scheme.authority,
        scheme.category,
        scheme.benefitSummary.en,
        scheme.benefitSummary.hi,
        ...scheme.eligibility,
        ...scheme.documentsRequired,
        ...scheme.steps,
        ...scheme.keywords
      ].join(' ');

      const tokens = tokenizeAndExpand(corpus);
      const tf = new Map();
      for (const t of tokens) {
        tf.set(t, (tf.get(t) || 0) + 1);
      }
      for (const uniqueTerm of tf.keys()) {
        this.docFreq.set(uniqueTerm, (this.docFreq.get(uniqueTerm) || 0) + 1);
      }
      this.termFreqs.push(tf);
      this.docLengths.push(tokens.length || 1);
      totalLen += tokens.length || 1;
    }
    this.avgDocLength = totalLen / Math.max(1, this.schemes.length);
  }

  /**
   * Search and rank schemes using BM25 + optional profile/category filters.
   * @param {string} query
   * @param {{ branch?: string, beneficiary?: string, category?: string, limit?: number }} [filters]
   * @returns {Array<{ scheme: typeof WELFARE_SCHEMES[number], score: number, matchedTerms: string[] }>}
   */
  search(query, filters = {}) {
    const { branch, beneficiary, category, limit = 3 } = filters;
    const queryTerms = tokenizeAndExpand(query);
    const nDocs = this.schemes.length;
    const k1 = 1.5;
    const b = 0.75;

    const results = [];
    for (let i = 0; i < nDocs; i += 1) {
      const scheme = this.schemes[i];
      if (category && category !== 'all' && scheme.category !== category) {
        continue;
      }
      if (branch && branch !== 'all' && !scheme.branches.includes(branch)) {
        continue;
      }
      if (beneficiary && beneficiary !== 'all' && !scheme.beneficiaryTypes.includes(beneficiary)) {
        continue;
      }

      const tfMap = this.termFreqs[i];
      const docLen = this.docLengths[i];
      let score = 0;
      const matchedTerms = [];

      for (const term of queryTerms) {
        const tf = tfMap.get(term) || 0;
        if (tf === 0) {
          continue;
        }
        matchedTerms.push(term);
        const df = this.docFreq.get(term) || 0;
        const idf = Math.log(1 + (nDocs - df + 0.5) / (df + 0.5));
        const numerator = tf * (k1 + 1);
        const denominator = tf + k1 * (1 - b + (b * docLen) / this.avgDocLength);
        score += idf * (numerator / denominator);
      }

      // Exact keyword tag boost improves recall for short acronyms (PMSS, ECHS, SPARSH, CSD)
      for (const kw of scheme.keywords) {
        if (queryTerms.includes(kw.toLowerCase())) {
          score += 1.25;
        }
      }

      if (score > 0 || queryTerms.length === 0) {
        results.push({
          scheme,
          score: Number(score.toFixed(3)),
          matchedTerms: [...new Set(matchedTerms)]
        });
      }
    }

    results.sort((a, bResult) => bResult.score - a.score);
    return results.slice(0, limit);
  }
}

export const welfareRetriever = new WelfareRetriever(WELFARE_SCHEMES);
