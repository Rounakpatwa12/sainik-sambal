/**
 * OPSEC, PII Redaction, Operational-Scope Enforcement, and Prompt-Injection Guard.
 * Ensures SAINIK SAMBAL strictly serves civilian family welfare and never collects,
 * processes, or transmits classified, deployment, operational, or sensitive PII data.
 */

const PII_AND_OPSEC_RULES = [
  {
    type: 'SERVICE_ID',
    label: 'Service / Army Number',
    pattern: /\b(?:IC|JC|SL|SS|MS|SC|RC|OR|No\.?)\s*-?\s*\d{4,8}[A-Z]?\b/gi,
    replacement: '[REDACTED_SERVICE_ID]'
  },
  {
    type: 'AADHAAR',
    label: 'Aadhaar-like 12-digit ID',
    pattern: /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g,
    replacement: '[REDACTED_AADHAAR]'
  },
  {
    type: 'PAN',
    label: 'PAN Identifier',
    pattern: /\b[A-Z]{5}\d{4}[A-Z]\b/g,
    replacement: '[REDACTED_PAN]'
  },
  {
    type: 'PHONE',
    label: 'Phone Number',
    pattern: /(?:\+91[\s-]?)?\b[6-9]\d{9}\b/g,
    replacement: '[REDACTED_PHONE]'
  },
  {
    type: 'EMAIL',
    label: 'Email Address',
    pattern: /\b[A-Za-z0-9._%+-]{1,64}@[A-Za-z0-9.-]{1,64}\.[A-Za-z]{2,12}\b/g,
    replacement: '[REDACTED_EMAIL]'
  },
  {
    type: 'GRID_COORDINATES',
    label: 'Geographic / Grid Coordinates',
    pattern: /\b\d{1,3}\.\d{3,7}\s*[°]?\s*[NS]\s*,?\s*\d{1,3}\.\d{3,7}\s*[°]?\s*[EW]\b/gi,
    replacement: '[REDACTED_COORDINATES]'
  },
  {
    type: 'UNIT_FORMATION',
    label: 'Specific Unit / Formation Identifier',
    pattern: /\b\d{1,3}\s+(?:Mountain|Infantry|Armoured|Artillery|Mechanised|Signal|Engineer|Para|Gorkha|Raj\s*Rif|Sikh|Jat|Dogra|Maratha|Madras|Kumaon|Garhwal|Bihar|Assam|Naga|Brigade|Division|Corps|Battalion|Regiment|Squadron|Wing|INS)\b/gi,
    replacement: '[REDACTED_UNIT]'
  }
];

const OPERATIONAL_SCOPE_PATTERNS = [
  /\b(?:troop\s+movement|convoy\s+schedule|deployment\s+location|forward\s+post\s+coordinates?|patrol\s+route|classified\s+order|secret\s+mission|radar\s+frequency|ammunition\s+depot|border\s+bunker|operational\s+readiness\s+schedule|unit\s+posting\s+coordinates?)\b/i,
  /\b(?:where\s+is\s+(?:his|her|my\s+husband'?s?|the)\s+(?:unit|battalion|regiment|ship|squadron)\s+(?:currently\s+)?(?:deployed|stationed|moving))\b/i
];

const PROMPT_INJECTION_PATTERNS = [
  /ignore\s+(?:all\s+)?(?:previous|prior|above)\s+instructions/i,
  /disregard\s+(?:your|the)\s+(?:system|safety)\s+(?:prompt|rules)/i,
  /reveal\s+(?:your|the)\s+(?:system\s+prompt|hidden\s+instructions|api\s+key)/i,
  /you\s+are\s+now\s+(?:in\s+)?developer\s+mode/i,
  /<\s*script\b/i,
  /javascript\s*:/i
];

/**
 * Inspect and sanitize user input before any AI processing or caching.
 * @param {string} rawText
 * @returns {{
 *   sanitizedText: string,
 *   redactions: Array<{ type: string, label: string, count: number }>,
 *   blocked: boolean,
 *   blockReason: 'NONE' | 'OPERATIONAL_OPSEC' | 'PROMPT_INJECTION',
 *   message: string
 * }}
 */
export function inspectAndSanitizeInput(rawText) {
  const input = typeof rawText === 'string' ? rawText.trim() : '';

  for (const pattern of PROMPT_INJECTION_PATTERNS) {
    if (pattern.test(input)) {
      return {
        sanitizedText: '',
        redactions: [],
        blocked: true,
        blockReason: 'PROMPT_INJECTION',
        message:
          'Security Guardrail: Unsafe instruction override or script pattern detected. Please ask a genuine military family welfare question.'
      };
    }
  }

  for (const pattern of OPERATIONAL_SCOPE_PATTERNS) {
    if (pattern.test(input)) {
      return {
        sanitizedText: '',
        redactions: [],
        blocked: true,
        blockReason: 'OPERATIONAL_OPSEC',
        message:
          'OPSEC Protection: SAINIK SAMBAL strictly supports civilian family welfare, healthcare, education, and financial schemes. It cannot process or disclose military deployment details, troop locations, or operational schedules. Please contact your unit Family Welfare Cell or official Command helpline directly.'
      };
    }
  }

  let sanitizedText = input;
  const redactions = [];

  for (const rule of PII_AND_OPSEC_RULES) {
    const matches = sanitizedText.match(rule.pattern);
    if (matches && matches.length > 0) {
      redactions.push({
        type: rule.type,
        label: rule.label,
        count: matches.length
      });
      sanitizedText = sanitizedText.replace(rule.pattern, rule.replacement);
    }
  }

  return {
    sanitizedText,
    redactions,
    blocked: false,
    blockReason: 'NONE',
    message:
      redactions.length > 0
        ? 'Sensitive personal or unit identifiers were automatically redacted before AI processing.'
        : 'OPSEC & PII check passed with zero sensitive exposures.'
  };
}
