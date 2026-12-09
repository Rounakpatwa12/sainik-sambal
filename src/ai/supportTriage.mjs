/**
 * Family Well-being Triage & Official Grievance / Application Letter Generator.
 * Ensures empathetic escalation to human helplines during distress and generates clean formal drafts.
 */

const HIGH_DISTRESS_PATTERN =
  /\b(?:suicide|kill\s+myself|end\s+my\s+life|self\s*harm|want\s+to\s+die|hopeless|cannot\s+go\s+on|harassment|domestic\s+violence|urgent\s+emergency)\b/i;

const MODERATE_STRESS_PATTERN =
  /\b(?:lonely|alone|depressed|anxious|anxiety|stress|panic|sleepless|crying|overwhelmed|tanav|pareshan|akela|dar)\b/i;

/**
 * Assess emotional/support triage level safely and provide verified human helplines.
 * @param {string} message
 */
export function assessSupportTriage(message) {
  const text = typeof message === 'string' ? message.trim() : '';

  if (HIGH_DISTRESS_PATTERN.test(text)) {
    return {
      urgency: 'IMMEDIATE_HUMAN_ESCALATION',
      empatheticGuidance:
        'You are not alone, and immediate confidential human support is available right now. Please reach out to a trained counsellor or emergency responder immediately.',
      helplines: [
        { name: 'Tele-MANAS 24x7 Mental Health Helpline', number: '14416', note: 'Free, confidential, multilingual support' },
        { name: 'National Emergency Response', number: '112', note: 'Immediate police / medical / safety emergency' },
        { name: 'Women Helpline (NCW / Emergency)', number: '181', note: '24x7 domestic safety & distress support' }
      ],
      disclaimer: 'AI cannot provide crisis intervention or medical diagnosis. Always connect with trained human responders above.'
    };
  }

  if (MODERATE_STRESS_PATTERN.test(text)) {
    return {
      urgency: 'SUPPORTIVE_COUNSELLING',
      empatheticGuidance:
        'Managing household responsibilities during a loved one’s service or transition is genuinely challenging. Consider speaking confidentially with Tele-MANAS (14416) or your Station Family Welfare Cell (AWWA/NWWA/AFWWA).',
      helplines: [
        { name: 'Tele-MANAS 24x7 Counselling', number: '14416', note: 'Confidential emotional support in 20+ languages' },
        { name: 'Zila Sainik Board / Station Welfare Cell', number: 'Local ZSB', note: 'Peer support, skilling, and family community' }
      ],
      disclaimer: 'For persistent sleep disturbance, sadness, or medical concerns, please consult an ECHS medical specialist or Tele-MANAS counsellor.'
    };
  }

  return {
    urgency: 'STANDARD_GUIDANCE',
    empatheticGuidance:
      'Your request falls under standard family welfare and documentation support. Use the Copilot or Eligibility Finder to get step-by-step checklists.',
    helplines: [
      { name: 'SPARSH Pension Helpline', number: '1800-180-5325', note: 'Pension & PPO queries' },
      { name: 'ECHS Helpline', number: '1800-114-115', note: 'Medical cards & referrals' }
    ],
    disclaimer: 'Information is provided for guidance; verify final submissions with your Zila Sainik Board or official portal.'
  };
}

/**
 * Generate a safe, OPSEC-clean formal application / inquiry draft letter.
 * Uses placeholders instead of collecting actual service numbers or deployment details.
 * @param {{ applicantName: string, relation: string, topic: string, district: string }} params
 */
export function generateFormalDraft({ applicantName, relation, topic, district }) {
  const safeName = applicantName || '[Applicant Full Name]';
  const safeRelation = relation || '[Spouse / Dependent / Veer Nari]';
  const safeTopic = topic || 'Welfare Scheme / Documentation Assistance';
  const safeDistrict = district || '[District Name]';
  const today = new Date().toISOString().slice(0, 10);

  return [
    `Date: ${today}`,
    '',
    'To,',
    `The Zila Sainik Welfare Officer / Officer-in-Charge,`,
    `Zila Sainik Board (ZSB), ${safeDistrict}`,
    '',
    `Subject: Request for guidance & verification regarding ${safeTopic}`,
    '',
    'Respected Sir / Madam,',
    '',
    `I, ${safeName}, am a ${safeRelation} of an Armed Forces / Ex-Servicemen family residing in ${safeDistrict}.`,
    `I respectfully seek assistance and procedural verification for "${safeTopic}" under the applicable Kendriya Sainik Board / Service Welfare guidelines.`,
    '',
    'Self-attested supporting documents enclosed (for official verification only):',
    '1. Zila Sainik Board Dependent / ESM / Widow Identity Card copy',
    '2. PPO / Discharge Book / Eligibility Proof (redacted from online tools)',
    '3. Aadhaar-linked Bank Mandate & relevant scheme annexures',
    '',
    'Kindly guide me on any additional formalities required at the ZSB or online portal.',
    '',
    'Yours faithfully,',
    `${safeName}`,
    'Contact: [Provide directly on physical form — do not share publicly online]'
  ].join('\n');
}
