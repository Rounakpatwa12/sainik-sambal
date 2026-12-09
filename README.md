# SAINIK SAMBAL (सैनिक संबल)

**Privacy-First AI Welfare Copilot, Scheme Discovery Hub, Document Readiness Vault & Anti-Scam Shield for Military Families**  
*Built for **PromptWars x HackAegis***

---

## Why SAINIK SAMBAL?

Military families navigate fragmented portals (DESW, KSB, SPARSH, ECHS, AWWA/NWWA/AFWWA, NALSA) for scholarships, healthcare, pensions, housing, and legal aid. **SAINIK SAMBAL** unifies verified government & defence welfare guidance into one **accessible, bilingual (English + हिन्दी), OPSEC-safe, and scam-protected** platform.

---

## System Architecture

```mermaid
flowchart LR
  UI["Accessible Bilingual UI (EN / HI / Voice / High Contrast)"] -->|"HTTPS / JSON + Strict CSP"| API["Node.js Security Router (Rate Limit + Validation)"]
  API --> OPSEC["OPSEC & PII Guard (Redacts Service IDs, Aadhaar, Phone, Units)"]
  OPSEC -->|"Blocked if Operational / Injection"| SafeRefusal["OPSEC Safe Refusal"]
  OPSEC -->|"Sanitized Query"| Cache["O(1) Bounded LRU Cache"]
  Cache -->|"Miss"| BM25["Pre-Indexed Bilingual BM25 Retriever"]
  BM25 --> Prompt["Prompt-Engineered Grounded Context Builder"]
  Prompt -->|"Optional Session Key"| Gemini["Gemini API (with Timeout + Grounding)"]
  Prompt -->|"Zero-Key Default"| LocalRAG["Deterministic Citation-Grounded RAG"]
  API --> Kavach["Sainik Kavach (Anti-Scam & Phishing Shield)"]
  API --> Triage["Human Escalation Triage (14416 / 112 / 1930)"]
```

---

## Alignment with Evaluation Criteria

| Criteria | Implementation Highlights |
| :--- | :--- |
| **Problem Statement Alignment** | Covers all 8 core pillars: AI Assistance, Welfare Scheme Discovery (KSB/PMSS/AFFDF), Eligibility Guidance, Educational Support, Healthcare & Well-being (ECHS + Tele-MANAS 14416), Document & Letter Guidance, Bilingual Support (EN/हिन्दी/Hinglish), and Centralized Official Portals. Strictly civilian welfare — blocks deployment/operational queries. |
| **Code Quality** | Clean modular ES modules (`config/`, `security/`, `ai/`, `data/`, `server/`, `utils/`), JSDoc contracts, single-responsibility functions, zero runtime npm bloat. |
| **Security (HackAegis)** | Automatic PII & Unit OPSEC Redaction, Prompt-Injection Guard, Strict CSP (`script-src 'self'`), `X-Frame-Options: DENY`, `nosniff`, Sliding-Window Rate Limiter, 32 KB body cap, Prototype-Pollution-Safe JSON parser, Path-Traversal containment, zero `innerHTML` sinks, plus **Sainik Kavach** scam detector. |
| **Efficiency** | Pre-indexed inverted BM25 index + O(1) bounded LRU cache with TTL, ETag static caching, zero external runtime dependencies (~30 MB RAM, sub-5ms local RAG latency). |
| **Testing** | Automated unit, HTTP integration, adversarial security, WCAG accessibility, and latency benchmark tests via `node --test`. |
| **Accessibility** | WCAG-aligned landmarks (`banner`, `tablist`, `tabpanel`, `contentinfo`), skip-link, keyboard tab navigation, `English / हिन्दी` toggle, `A / A+ / A++` font scaling, High Contrast mode, `aria-live` announcements, and Web Speech Voice Input / Read-Aloud. |

---

## Quick Start (Zero Setup Errors)

**Requirements:** Node.js `>= 20.0.0` (verified on Node `v26.13.1`). No external database or mandatory API key needed.

```bash
# 1. Start SAINIK SAMBAL
npm start
# Server listens at http://127.0.0.1:3000

# 2. Run full syntax verification + automated test suite
npm run verify
```

### Optional Live Gemini Synthesis
SAINIK SAMBAL works 100% out-of-the-box using its deterministic citation-grounded RAG engine. To enable live Gemini synthesis in addition to RAG grounding:
- Set environment variable `GEMINI_API_KEY=your_key` before running `npm start`, **or**
- Click **Gemini Key** in the top toolbar of the web UI to supply a key strictly in browser session memory.

---

## Important Safety & Authority Notice
- **Strictly Civilian Welfare:** Never enter troop movements, unit deployment locations, or classified operational data.
- **Advisory Only:** SAINIK SAMBAL provides citation-backed procedural guidance and links to official `.gov.in` / `.nic.in` portals. It does not replace Kendriya Sainik Board, PCDA (SPARSH), ECHS, or legal/medical professionals.
