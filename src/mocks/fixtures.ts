// Mock data shaped like a real run against
// agent/data/test-rfps/Request-for-Proposal-1.docx (the CRM/email-delivery
// RFP referenced in apex-backend/docs/plan.md Phase 7: 6 asks, 27 verified
// claims, 0 gaps). Numbers/wording here are illustrative stand-ins for the
// real retrieval output, not the actual case-study text.
import type { PitchPackResult, AuditEvent, SessionSummary } from "../api/types";

export const MOCK_SESSION_ID = "mock-session-1";

export const MOCK_SESSIONS: SessionSummary[] = [
  { session_id: MOCK_SESSION_ID, started_at: 1796930734.12, last_event: 1796930980.1, event_count: 3 },
];

export const MOCK_PITCH_PACK: PitchPackResult = {
  total_gaps: 0,
  total_dropped: 2,
  coverage: { quick_win: 2, low_effort: 4, high_effort: 0, gap: 0, total: 6 },
  asks: [
    {
      ask: "Omnichannel CRM platform covering email, SMS, and push with unified customer profiles",
      classification: "Quick Win",
      verified_claims: [
        {
          source: "s3://rfp-db-nxt/CaseStudy/Credential-23.docx",
          client: "a Leading IT Solutions and Services Provider",
          statement:
            "Delivered a unified customer data platform integrating email, SMS, and push channels with a single customer profile store.",
          score: 87,
        },
        {
          source: "s3://rfp-db-nxt/CaseStudy/Credential-114.docx",
          client: "a Global Consumer Electronics Retailer",
          statement:
            "Built omnichannel campaign orchestration across 3 channels for a retail CRM rollout, reducing campaign setup time by 40%.",
          score: 72,
        },
      ],
      dropped_uncited_claims: [],
    },
    {
      ask: "Deliverability and sender-reputation management at scale (50M+ emails/month)",
      classification: "Quick Win",
      verified_claims: [
        {
          source: "s3://rfp-db-nxt/CaseStudy/Credential-67.docx",
          client: "a Leading Fortune 500 Bank",
          statement:
            "Managed sender reputation and deliverability monitoring for 60M+ monthly transactional and marketing emails.",
          score: 91,
        },
        {
          source: "s3://rfp-db-nxt/Proposal Responses/ProposalResponse-09.docx",
          client: "a National Telecom Operator",
          statement:
            "Proposed and implemented IP warm-up and reputation monitoring strategy ahead of a large-scale migration.",
          score: 55,
        },
      ],
      dropped_uncited_claims: [
        {
          source: "s3://rfp-db-nxt/CaseStudy/Credential-200.docx",
          client: "a Regional Logistics Provider",
          statement: "Claimed deliverability work with no matching tool result this session.",
        },
      ],
    },
    {
      ask: "Real-time behavioral triggers (cart abandonment, browse abandonment)",
      classification: "Low Effort",
      verified_claims: [
        {
          source: "s3://rfp-db-nxt/CaseStudy/Credential-88.docx",
          client: "a Leading E-Commerce Marketplace",
          statement: "Implemented real-time cart-abandonment trigger campaigns on a streaming event pipeline.",
          score: 64,
        },
      ],
      dropped_uncited_claims: [],
    },
    {
      ask: "Data residency and compliance in EU and APAC regions",
      classification: "Low Effort",
      verified_claims: [
        {
          source: "s3://rfp-db-nxt/CaseStudy/Credential-141.docx",
          client: "a Multinational Insurance Group",
          statement: "Deployed region-pinned data storage meeting GDPR and APAC data residency requirements.",
          score: 58,
        },
      ],
      dropped_uncited_claims: [],
    },
    {
      ask: "AI-generated subject line and send-time optimization",
      classification: "Low Effort",
      verified_claims: [
        {
          source: "s3://rfp-db-nxt/Proposal Responses/ProposalResponse-31.docx",
          client: "a Leading IT Solutions and Services Provider",
          statement: "Proposed ML-based send-time optimization using historical open-rate data.",
          score: 51,
        },
      ],
      dropped_uncited_claims: [
        {
          source: "s3://rfp-db-nxt/CaseStudy/Credential-5.docx",
          client: "a Leading IT Solutions and Services Provider",
          statement: "Claimed subject-line generation work with no matching tool result this session.",
        },
      ],
    },
    {
      ask: "Dedicated account management and 24/7 support SLA",
      classification: "Low Effort",
      verified_claims: [
        {
          source: "s3://rfp-db-nxt/Proposal Responses/ProposalResponse-02.docx",
          client: "a Global Consumer Electronics Retailer",
          statement: "Proposed a named account team with 24/7 follow-the-sun support coverage.",
          score: 60,
        },
      ],
      dropped_uncited_claims: [],
    },
  ],
};

export const MOCK_DECK_NARRATIVE = {
  problem_statement:
    "The Client needs a simpler, faster CRM delivery model with fewer hand-offs and stronger Salesforce capability.",
  capabilities: [
    "Integrated email creative & production with a reusable design system",
    "Salesforce Data 360 / Marketing Cloud campaign build & automation",
    "Third-party personalisation & decisioning integration",
  ],
  stakeholders: ["Bid Manager", "Client CRM Lead", "Salesforce Platform Team"],
  approach:
    "Consolidate brief-to-deployment into one accountable team, backed by a modular email design system and automated journeys.",
  usp: "Proven omnichannel CRM delivery at scale, with sourced evidence for every claim.",
  enablement: "Dedicated account pod plus a phased Salesforce capability uplift roadmap.",
  proof_points: [
    {
      ask: "Omnichannel CRM platform covering email, SMS, and push with unified customer profiles",
      classification: "Quick Win",
      evidence: [
        {
          source: "s3://rfp-db-nxt/CaseStudy/Credential-23.docx",
          client: "a Leading IT Solutions and Services Provider",
          statement:
            "Delivered a unified customer data platform integrating email, SMS, and push channels with a single customer profile store.",
        },
      ],
    },
  ],
};

MOCK_PITCH_PACK.deck_narrative = MOCK_DECK_NARRATIVE;
MOCK_PITCH_PACK.deck_history = [
  {
    pptx_path: "pitch-pack-mock.pptx",
    pdf_path: "pitch-pack-mock.pdf",
    pptx_s3_key: "reports/mock-session-1/pitch-pack-mock.pptx",
    pdf_s3_key: "reports/mock-session-1/pitch-pack-mock.pdf",
    generated_at: 1796930980.1,
    narrative: MOCK_DECK_NARRATIVE,
  },
];

export const MOCK_EXPERTS = [
  {
    name: "Resume-07",
    skills: ["Email Deliverability", "CRM Platforms", "Data Pipelines"],
    certifications: ["AWS Certified Solutions Architect"],
    sql_match_count: 3,
    fit_score: 82,
  },
  {
    name: "Resume-19",
    skills: ["Marketing Automation", "GDPR Compliance", "SQL"],
    certifications: [],
    sql_match_count: 2,
    fit_score: 68,
  },
];

export const MOCK_AUDIT_LOG: AuditEvent[] = [
  { event: "invoke", session_id: MOCK_SESSION_ID, role: "bid_manager", timestamp: "2026-12-10T10:00:01Z" },
  { event: "pitch_pack_submitted", session_id: MOCK_SESSION_ID, role: "bid_manager", timestamp: "2026-12-10T10:00:42Z" },
  { event: "deck_generated", session_id: MOCK_SESSION_ID, role: "bid_manager", timestamp: "2026-12-10T10:00:47Z" },
];

export const MOCK_DECK_URL =
  "https://example-artifacts-bucket.s3.amazonaws.com/decks/mock-session-1/pitch-pack-mock.pptx?MOCK=1";
