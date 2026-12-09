/**
 * SAINIK KAVACH — Anti-Scam, Phishing & Impersonation Shield for Military Families.
 * Protects pensioners, Veer Naris, and families against fake SPARSH KYC, CSD, ECHS, and UPI frauds.
 */

const SCAM_RULES = [
  {
    id: 'URGENCY_THREAT',
    weight: 22,
    label: 'Artificial Urgency / Suspension Threat',
    pattern: /\b(?:immediately|urgent|within\s+\d+\s*(?:hours?|hrs?|minutes?)|suspended|blocked|deactivated|stopped\s+today|last\s+warning)\b/i,
    explanation: 'Official defence portals (SPARSH, ECHS, KSB) never abruptly cancel pensions or cards via random SMS threats.'
  },
  {
    id: 'DEFENCE_IMPERSONATION',
    weight: 24,
    label: 'Defence Authority / Portal Impersonation',
    pattern: /\b(?:sparsh|echs|ksb|csd|pcda|army\s*hq|record\s*office|zila\s*sainik)\b.*\b(?:kyc|update|verify|verification|link|otp|fee|refund)\b/i,
    explanation: 'Mentions defence portals alongside KYC/OTP/fee requests — a classic military pensioner phishing lure.'
  },
  {
    id: 'CREDENTIAL_OR_PAYMENT_HARVEST',
    weight: 30,
    label: 'OTP / PIN / UPI / Processing Fee Request',
    pattern: /\b(?:share\s+otp|enter\s+otp|upi\s*pin|cvv|anydesk|teamviewer|rustdesk|quicksupport|processing\s+fee|pay\s+rs\.?\s*\d+|₹\s*\d+)\b/i,
    explanation: 'No government officer or welfare board will ever ask for OTPs, screen-sharing apps, or UPI processing fees.'
  },
  {
    id: 'UNOFFICIAL_OR_SHORT_URL',
    weight: 24,
    label: 'Suspicious / Non-.gov.in Link or URL Shortener',
    pattern: /(?:https?:\/\/(?![a-z0-9.-]*\.(?:gov\.in|nic\.in)(?:\/|$|\s))[^\s]+|\b(?:bit\.ly|tinyurl\.com|cutt\.ly|t\.co|rb\.gy)\/[^\s]+)/i,
    explanation: 'Contains a non-government domain or shortened URL instead of an official .gov.in / .nic.in portal.'
  },
  {
    id: 'OPSEC_HONEYTRAP_PROBE',
    weight: 28,
    label: 'Suspicious Operational / Unit Information Probe',
    pattern: /\b(?:send\s+unit\s+location|posting\s+details|where\s+is\s+husband\s+posted|share\s+movement\s+order|send\s+icard\s+photo)\b/i,
    explanation: 'Solicits sensitive unit posting or identity card images. Never share service IDs or deployment info with unverified contacts.'
  }
];

/**
 * Analyze a suspicious SMS, WhatsApp forward, call script, or URL for scam indicators.
 * @param {string} messageText
 */
export function analyzeScamRisk(messageText) {
  const startedAt = performance.now();
  const text = typeof messageText === 'string' ? messageText.trim() : '';

  const findings = [];
  let totalScore = 0;

  for (const rule of SCAM_RULES) {
    if (rule.pattern.test(text)) {
      totalScore += rule.weight;
      findings.push({
        id: rule.id,
        label: rule.label,
        severity: rule.weight >= 25 ? 'high' : 'medium',
        explanation: rule.explanation
      });
    }
  }

  const riskScore = Math.min(100, totalScore);
  let riskLevel = 'LOW';
  let verdict = 'No obvious scam patterns detected, though you should always verify links end in .gov.in or .nic.in.';

  if (riskScore >= 50) {
    riskLevel = 'HIGH';
    verdict = 'HIGH RISK SCAM ALERT: Do NOT click links, share OTPs, install screen-sharing apps, or transfer money.';
  } else if (riskScore >= 20) {
    riskLevel = 'MEDIUM';
    verdict = 'CAUTION ADVISED: Suspicious indicators found. Verify independently via official helplines before taking action.';
  }

  return {
    riskScore,
    riskLevel,
    verdict,
    findings,
    safeActions: [
      'Only log in directly by typing official portals: https://sparsh.defencepension.gov.in/, https://ksb.gov.in/, or https://www.echs.gov.in/.',
      'Call official verification helplines: SPARSH (1800-180-5325) or ECHS (1800-114-115).',
      'Report financial/cyber fraud immediately at Helpline 1930 or https://cybercrime.gov.in/.'
    ],
    latencyMs: Number((performance.now() - startedAt).toFixed(2))
  };
}
