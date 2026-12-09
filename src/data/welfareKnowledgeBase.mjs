/**
 * Verified Military Family Welfare & Civilian Support Knowledge Base.
 * Strictly civilian welfare, education, healthcare, pension, housing, and legal aid.
 * Every record cites official Government of India / Defence Welfare portals.
 */

export const OFFICIAL_PORTALS = Object.freeze([
  {
    id: 'desw',
    name: 'Department of Ex-Servicemen Welfare (DESW)',
    category: 'Policy & Welfare',
    url: 'https://www.desw.gov.in/',
    description: 'Ministry of Defence nodal portal for ex-servicemen, Veer Naris, and family welfare policies.'
  },
  {
    id: 'ksb',
    name: 'Kendriya Sainik Board (KSB) Secretariat',
    category: 'Scholarships & Grants',
    url: 'https://ksb.gov.in/',
    description: 'Official portal for PMSS scholarships, AFFDF welfare grants, marriage, penury, and medical grants.'
  },
  {
    id: 'sparsh',
    name: 'SPARSH Defence Pension Portal',
    category: 'Pension & PPO',
    url: 'https://sparsh.defencepension.gov.in/',
    description: 'System for Pension Administration (Raksha) for PPO status, family pension, and Jeevan Pramaan.'
  },
  {
    id: 'echs',
    name: 'Ex-Servicemen Contributory Health Scheme (ECHS)',
    category: 'Healthcare',
    url: 'https://www.echs.gov.in/',
    description: 'Cashless healthcare, 64 KB smart card tracking, polyclinics, and empanelled hospital directory.'
  },
  {
    id: 'nalsa',
    name: 'NALSA Veer Parivar Sahayata Yojana',
    category: 'Legal Aid',
    url: 'https://nalsa.gov.in/',
    description: 'Free legal representation and civil/family documentation protection for defence families via DLSAs.'
  },
  {
    id: 'telemanas',
    name: 'Tele-MANAS National Mental Health Helpline (14416)',
    category: 'Well-being',
    url: 'https://telemanas.mohfw.gov.in/',
    description: '24x7 confidential, multilingual mental health and emotional counselling helpline (Dial 14416).'
  },
  {
    id: 'cybercrime',
    name: 'National Cyber Crime Portal (Helpline 1930)',
    category: 'Fraud Reporting',
    url: 'https://cybercrime.gov.in/',
    description: 'Official Government of India portal to report pension/KYC/UPI impersonation scams.'
  }
]);

export const WELFARE_SCHEMES = Object.freeze([
  {
    id: 'pmss-scholarship',
    category: 'education',
    title: {
      en: "Prime Minister's Scholarship Scheme (PMSS)",
      hi: 'प्रधानमंत्री छात्रवृत्ति योजना (PMSS)'
    },
    authority: 'Kendriya Sainik Board (KSB), Ministry of Defence',
    officialUrl: 'https://ksb.gov.in/',
    helpline: '011-26715250 (KSB Secretariat)',
    branches: ['army', 'navy', 'airforce', 'veteran', 'veer_nari'],
    beneficiaryTypes: ['ward', 'widow', 'veer_nari', 'veteran'],
    benefitSummary: {
      en: 'Annual scholarship for professional degree courses (Engineering, Medical, MBA, MCA, Nursing, etc.) for dependent wards and widows of Ex-Servicemen / Coast Guard.',
      hi: 'भूतपूर्व सैनिकों और वीर नारियों के आश्रित बच्चों एवं विधवाओं को व्यावसायिक डिग्री पाठ्यक्रमों (इंजीनियरिंग, मेडिकल, एमबीए आदि) के लिए वार्षिक छात्रवृत्ति।'
    },
    eligibility: [
      'Dependent ward or widow of Ex-Servicemen / Coast Guard personnel (typically PBOR/JCO priority; check latest annual KSB brochure for rank coverage).',
      'Minimum 60% marks in Minimum Entry Qualification (MEQ: 10+2, Diploma, or Graduation).',
      'Admitted to first year of a recognized professional degree course (AICTE/MCI/UGC approved).'
    ],
    documentsRequired: [
      'Ex-Servicemen / Widow Identity Card issued by Zila Sainik Board (ZSB)',
      'PPO / Discharge Book copy showing service particulars',
      'Bonafide Student Certificate from the college/university',
      'MEQ Marksheet (10+2 / Diploma / Graduation) showing >= 60%',
      'Aadhaar-linked active bank passbook & fee receipt'
    ],
    steps: [
      'Verify Zila Sainik Board (ZSB) ESM/Widow registration and obtain Annexure-1/Bonafide format from ksb.gov.in.',
      'Register online on the Kendriya Sainik Board (ksb.gov.in) PMSS portal during the annual application window.',
      'Upload self-attested scanned copies of Discharge Book/PPO, Bonafide Certificate, and MEQ marksheet.',
      'Track verification status from ZSB -> Rajya Sainik Board -> KSB Secretariat directly on your dashboard.'
    ],
    keywords: [
      'scholarship', 'pmss', 'education', 'college', 'engineering', 'medical', 'degree', 'tuition',
      'student', 'ward', 'child', 'study', 'fees', 'ksb', 'chatravriti', 'padhai', 'shiksha'
    ],
    lastVerified: '2026-Q4'
  },
  {
    id: 'ksb-education-grant',
    category: 'education',
    title: {
      en: 'KSB / AFFDF Education & Book Grant (Class I to Graduation)',
      hi: 'केन्द्रीय सैनिक बोर्ड शिक्षा अनुदान (कक्षा 1 से स्नातक)'
    },
    authority: 'Kendriya Sainik Board (Armed Forces Flag Day Fund)',
    officialUrl: 'https://ksb.gov.in/',
    helpline: '011-26715250',
    branches: ['army', 'navy', 'airforce', 'veteran', 'veer_nari'],
    beneficiaryTypes: ['ward', 'widow', 'veer_nari', 'veteran'],
    benefitSummary: {
      en: 'Financial assistance for school/undergraduate education of up to two dependent children of Ex-Servicemen (Havildar rank & equivalent or below) and widows.',
      hi: 'हवलदार व समकक्ष रैंक तक के भूतपूर्व सैनिकों व विधवाओं के अधिकतम दो बच्चों की स्कूल/स्नातक शिक्षा के लिए वित्तीय सहायता।'
    },
    eligibility: [
      'Ex-Servicemen up to Havildar rank (or equivalent in Navy/Air Force) or their widows.',
      'Minimum 50% marks in previous academic year (waived in special compassionate cases per rules).',
      'Applicant should not be availing duplicate state/central education grant for the same academic year.'
    ],
    documentsRequired: [
      'ESM / Widow Identity Card from Zila Sainik Board',
      'Discharge Book / Service Certificate',
      'School / College Marksheet and Fee/Bonafide Certificate',
      'Bank account details (Account number & IFSC) & Aadhaar copy'
    ],
    steps: [
      'Create or log into your applicant profile at ksb.gov.in.',
      'Select Welfare Schemes -> Education Grant and complete the online form for each eligible child.',
      'Submit and carry originals to your local Zila Sainik Board (ZSB) if physical verification is requested.',
      'Disbursement happens directly via DBT to the linked bank account.'
    ],
    keywords: [
      'school', 'education grant', 'affdf', 'books', 'class', 'graduation', 'ba', 'bsc', 'bcom',
      'zsb', 'hawaldar', 'pbor', 'school fees', 'baccho ki padhai'
    ],
    lastVerified: '2026-Q4'
  },
  {
    id: 'echs-healthcare',
    category: 'healthcare',
    title: {
      en: 'ECHS Cashless Healthcare, Smart Card & Emergency Referral',
      hi: 'ईसीएचएस (ECHS) कैशलेस स्वास्थ्य सेवा व स्मार्ट कार्ड'
    },
    authority: 'Central Organisation ECHS, Ministry of Defence',
    officialUrl: 'https://www.echs.gov.in/',
    helpline: '1800-114-115 (ECHS Toll-Free)',
    branches: ['army', 'navy', 'airforce', 'veteran', 'veer_nari'],
    beneficiaryTypes: ['veteran', 'spouse', 'ward', 'widow', 'veer_nari', 'parents'],
    benefitSummary: {
      en: 'Comprehensive cashless medical care through 400+ ECHS Polyclinics and empanelled private hospitals for pensioners and eligible dependents.',
      hi: 'पेंशनभोगी सैनिकों व आश्रित परिवारों के लिए 400+ पॉलीक्लिनिक और सूचीबद्ध अस्पतालों में कैशलेस चिकित्सा सुविधा।'
    },
    eligibility: [
      'All Ex-Servicemen pensioners, family pensioners (widows/Veer Naris), and registered eligible dependents (spouse, unmarried/unemployed children within age/income norms, dependent parents).',
      'Valid 64 KB ECHS Smart Card (or temporary slip during renewal/processing).'
    ],
    documentsRequired: [
      'PPO (Pension Payment Order) copy',
      '64 KB ECHS Smart Card / Temporary Slip',
      'Dependent eligibility proofs (Birth Certificate / Income Certificate / PAN / Aadhaar)',
      'In emergency: Hospital Emergency Admission Certificate & referral intimation within 48 hours'
    ],
    steps: [
      'For routine care: Visit your parent ECHS Polyclinic; if specialist care is needed, obtain an official referral to an empanelled hospital.',
      'For life-threatening emergencies: Admit directly to the nearest empanelled (or nearest available) hospital and inform your parent ECHS Polyclinic within 48 hours.',
      'For new/renewal smart cards: Apply online at echs.gov.in and track card printing -> Station HQ collection.',
      'Submit emergency reimbursement claims (if non-empanelled) through your Polyclinic -> Regional Centre ECHS.'
    ],
    keywords: [
      'echs', 'hospital', 'health', 'medical', 'doctor', 'smart card', 'cashless', 'emergency',
      'medicine', 'treatment', 'referral', 'ilaj', 'dawai', 'aspatal', 'swasthya'
    ],
    lastVerified: '2026-Q4'
  },
  {
    id: 'sparsh-pension-family',
    category: 'financial',
    title: {
      en: 'SPARSH Family Pension, PPO Tracking & Jeevan Pramaan',
      hi: 'स्पर्श (SPARSH) पारिवारिक पेंशन, पीपीओ व जीवन प्रमाण'
    },
    authority: 'PCDA (Pensions) / Ministry of Defence',
    officialUrl: 'https://sparsh.defencepension.gov.in/',
    helpline: '1800-180-5325 (SPARSH Toll-Free)',
    branches: ['army', 'navy', 'airforce', 'veteran', 'veer_nari'],
    beneficiaryTypes: ['veteran', 'widow', 'veer_nari', 'spouse'],
    benefitSummary: {
      en: 'Centralized defence pension portal for downloading e-PPO, initiating family pension transition, updating Aadhaar/PAN/bank details, and submitting annual Digital Life Certificate.',
      hi: 'ई-पीपीओ डाउनलोड, पारिवारिक पेंशन हस्तांतरण, बैंक/आधार अपडेट और वार्षिक डिजिटल जीवन प्रमाण पत्र जमा करने का आधिकारिक पोर्टल।'
    },
    eligibility: [
      'All defence pensioners and family pensioners migrated to SPARSH.',
      'Next-of-Kin / Spouse listed in PPO eligible for Ordinary or Special Family Pension upon pensioner demise.'
    ],
    documentsRequired: [
      'SPARSH PPO Number / Legacy PPO Number & Regimental/Service Number',
      'Death Certificate & Bank Passbook (for initiating Family Pension)',
      'Aadhaar & PAN linked with mobile number for Jeevan Pramaan / OTP verification',
      'Record Office / Zila Sainik Board forwarding endorsement if bank/service records have mismatches'
    ],
    steps: [
      'Check migration status and log in at sparsh.defencepension.gov.in (or visit the nearest SPARSH Service Centre / CSC / DPDO).',
      'For annual Life Certificate: Use Jeevan Pramaan Face App, biometric CSC, or bank branch before the due date.',
      'For Family Pension initiation: Report death via SPARSH "Report Event" or through Record Office / ZSB with Death Certificate and joint bank account details.',
      'Never share SPARSH OTP or pay any third party—use only official SPARSH Grievance Module or helpline 1800-180-5325.'
    ],
    keywords: [
      'sparsh', 'pension', 'ppo', 'family pension', 'life certificate', 'jeevan pramaan', 'kyc',
      'bank', 'widow pension', 'pcda', 'arrears', 'orop', 'vidhwa pension'
    ],
    lastVerified: '2026-Q4'
  },
  {
    id: 'ksb-medical-penury-marriage',
    category: 'financial',
    title: {
      en: 'KSB Medical, Penury & Daughter Marriage Grants (AFFDF)',
      hi: 'केन्द्रीय सैनिक बोर्ड चिकित्सा, निर्धनता व पुत्री विवाह अनुदान'
    },
    authority: 'Kendriya Sainik Board (KSB)',
    officialUrl: 'https://ksb.gov.in/',
    helpline: '011-26715250',
    branches: ['army', 'navy', 'airforce', 'veteran', 'veer_nari'],
    beneficiaryTypes: ['veteran', 'widow', 'veer_nari'],
    benefitSummary: {
      en: 'Financial grants for non-pensioner ESM/widows in financial hardship (Penury Grant), marriage of up to two daughters/widow remarriage, and serious non-ECHS medical emergencies.',
      hi: 'गैर-पेंशनभोगी भूतपूर्व सैनिकों/विधवाओं के लिए निर्धनता अनुदान, पुत्री विवाह अनुदान और गंभीर रोग चिकित्सा सहायता।'
    },
    eligibility: [
      'Non-pensioner Ex-Servicemen (up to Havildar rank) and their widows (age/income criteria apply per scheme type).',
      'Daughter Marriage Grant applies up to two daughters (18+ years) of eligible ESM / widows.',
      'Medical Grant covers non-ECHS members for serious ailments (e.g., cancer, bypass, dialysis, joint replacement).'
    ],
    documentsRequired: [
      'ZSB-issued ESM / Widow Identity Card & Discharge Book',
      'Non-pensioner declaration / Income certificate (for Penury Grant)',
      'Marriage Card, Age Proof, and Marriage Registration Certificate (for Marriage Grant)',
      'Original hospital bills, discharge summary & non-ECHS declaration (for Medical Grant)'
    ],
    steps: [
      'Confirm eligibility guidelines for the specific AFFDF scheme on ksb.gov.in.',
      'Upload documents within the prescribed window (e.g., within 180 days of marriage or hospital discharge).',
      'Coordinate Zila Sainik Board verification and monitor online status until DBT credit.'
    ],
    keywords: [
      'marriage', 'daughter', 'shadi', 'vivah', 'penury', 'financial help', 'grant', 'non pensioner',
      'cancer', 'dialysis', 'serious disease', 'medical grant', 'widow remarriage', 'garib', 'sahayata'
    ],
    lastVerified: '2026-Q4'
  },
  {
    id: 'awwa-afwwa-nwwa-support',
    category: 'wellbeing',
    title: {
      en: 'AWWA / NWWA / AFWWA & Tele-MANAS Family Well-being Support',
      hi: 'AWWA / NWWA / AFWWA व टेली-मानस परिवार कल्याण एवं मानसिक स्वास्थ्य सहायता'
    },
    authority: 'Service Wives Welfare Associations & Ministry of Health (Tele-MANAS)',
    officialUrl: 'https://telemanas.mohfw.gov.in/',
    helpline: '14416 / 1800-891-4416 (Tele-MANAS 24x7)',
    branches: ['army', 'navy', 'airforce', 'paramilitary', 'veer_nari'],
    beneficiaryTypes: ['spouse', 'widow', 'veer_nari', 'ward', 'parents'],
    benefitSummary: {
      en: 'Emotional counselling, deployment loneliness support, vocational skilling, Veer Nari rehabilitation cells, and 24x7 confidential Tele-MANAS multilingual mental health support.',
      hi: 'तैनाती के दौरान भावनात्मक परामर्श, व्यावसायिक प्रशिक्षण, वीर नारी पुनर्वास प्रकोष्ठ और 24x7 गोपनीय टेली-मानस मानसिक स्वास्थ्य सहायता।'
    },
    eligibility: [
      'All serving personnel families, spouses during field/remote deployments, veterans, and Veer Naris.',
      'Tele-MANAS (14416) is free, confidential, and open 24x7 in 20+ Indian languages.'
    ],
    documentsRequired: [
      'No documents required for Tele-MANAS confidential helpline (dial 14416).',
      'For AWWA/NWWA/AFWWA vocational grants or Veer Nari hostel/rehabilitation: Dependent Card / ZSB ID / Veer Nari Certificate.'
    ],
    steps: [
      'For immediate emotional stress, anxiety, or sleeplessness: Call 14416 (Tele-MANAS) anytime in your preferred language.',
      'For local community & vocational support: Reach out to your Station / Regimental Centre Family Welfare Cell (AWWA/NWWA/AFWWA) or Zila Sainik Board.',
      'Note: Never share unit location or deployment dates during external calls; focus strictly on personal & family well-being.'
    ],
    keywords: [
      'stress', 'mental health', 'lonely', 'depression', 'anxiety', 'counselling', 'awwa', 'nwwa',
      'afwwa', 'veer nari', 'vocational', 'skill', 'telemanas', '14416', 'wellbeing', 'tanav', 'chinta'
    ],
    lastVerified: '2026-Q4'
  },
  {
    id: 'nalsa-legal-protection',
    category: 'legal',
    title: {
      en: 'NALSA Veer Parivar Sahayata Yojana & Soldier Litigation Protection',
      hi: 'नालसा (NALSA) वीर परिवार सहायता योजना एवं विधिक सुरक्षा'
    },
    authority: 'National Legal Services Authority (NALSA) & DESW',
    officialUrl: 'https://nalsa.gov.in/',
    helpline: '15100 (NALSA National Legal Aid Helpline)',
    branches: ['army', 'navy', 'airforce', 'paramilitary', 'veteran', 'veer_nari'],
    beneficiaryTypes: ['spouse', 'widow', 'veer_nari', 'veteran', 'parents'],
    benefitSummary: {
      en: 'Free legal aid clinics at Zila Sainik Boards and statutory court postponement/protection under the Indian Soldiers (Litigation) Act, 1925 while personnel serve under special conditions.',
      hi: 'जिला सैनिक बोर्डों में निःशुल्क विधिक सहायता और तैनाती के दौरान सैनिकों व परिवारों के लिए दीवानी मामलों में कानूनी संरक्षण।'
    },
    eligibility: [
      'Serving Armed Forces & Paramilitary personnel posted in field/remote areas and their dependent families.',
      'Ex-Servicemen and Veer Naris seeking civil, property, succession, or family documentation legal aid.'
    ],
    documentsRequired: [
      'Dependent / ESM / Veer Nari Identity Card',
      'Copy of court notice / property or succession dispute summary (without classified unit movement papers)',
      'Standard Commanding Officer certificate (when invoking Indian Soldiers Litigation Act postponement)'
    ],
    steps: [
      'Call NALSA Helpline 15100 or visit your District Legal Services Authority (DLSA) / Zila Sainik Board Legal Aid Clinic.',
      'Request assistance under the NALSA Veer Parivar Sahayata Yojana for land/property, succession, or pension documentation issues.',
      'Note: SAINIK SAMBAL provides process guidance only—consult an authorized DLSA / legal advocate for binding legal advice.'
    ],
    keywords: [
      'legal', 'court', 'land', 'property', 'dispute', 'advocate', 'lawyer', 'nalsa', '15100',
      'litigation', 'succession', 'kanoon', 'zameen', 'mukadma'
    ],
    lastVerified: '2026-Q4'
  },
  {
    id: 'housing-csd-documentation',
    category: 'documentation',
    title: {
      en: 'Separated Family (SF) Accommodation, AWHO Housing & CSD Dependent Card',
      hi: 'सेपरेटेड फैमिली आवास (SF), AWHO व सीएसडी कैंटीन आश्रित कार्ड'
    },
    authority: 'Station HQ / AWHO / Canteen Stores Department (CSD)',
    officialUrl: 'https://afd.csdindia.gov.in/',
    helpline: 'Local Station Headquarters Welfare Cell / ZSB',
    branches: ['army', 'navy', 'airforce', 'veteran', 'veer_nari'],
    beneficiaryTypes: ['spouse', 'veteran', 'widow', 'veer_nari', 'parents'],
    benefitSummary: {
      en: 'Guidance for retaining Married / Separated Family (SF) accommodation during field postings, AWHO housing schemes, and obtaining or renewing CSD Grocery/Liquor Smart Cards.',
      hi: 'फील्ड पोस्टिंग के दौरान पारिवारिक आवास (SF), AWHO आवास और सीएसडी कैंटीन स्मार्ट कार्ड प्राप्त/नवीनीकरण की प्रक्रिया।'
    },
    eligibility: [
      'Serving families whose spouse is posted to field/operational/non-family stations (SF Accommodation).',
      'Ex-Servicemen, widows, and Veer Naris with valid PPO/Discharge Book for CSD Smart Card.'
    ],
    documentsRequired: [
      'Dependent Identity Card / Part-II Order / Family Details Certificate',
      'PPO & Discharge Book (for retired / Veer Nari CSD Smart Card)',
      'Aadhaar, PAN, Passport-size photos & Registered Mobile Number',
      'No-Objection / Station HQ allotment endorsement for SF Accommodation'
    ],
    steps: [
      'For SF Accommodation: Apply through the soldier’s Record/Unit Welfare Cell to the desired Station HQ quartering office.',
      'For CSD Smart Card: Register/apply at nearest URC (Unit Run Canteen) with PPO, Discharge Book, and Aadhaar.',
      'Keep family Part-II Order / Joint Photo & Bank Mandate updated to avoid delays in housing or canteen benefits.'
    ],
    keywords: [
      'csd', 'canteen', 'smart card', 'grocery', 'housing', 'quarter', 'sf accommodation',
      'separated family', 'awho', 'part 2 order', 'dependent card', 'awas', 'makan'
    ],
    lastVerified: '2026-Q4'
  }
]);
