export const PORT = Number(process.env.PORT || 3418);
export const SERVICE_ID = "io.github.gewenbo01-debug/filingpulse-x402";
export const SERVICE_NAME = "FilingPulse x402";
export const SERVICE_VERSION = "1.0.0";
export const CANONICAL_URL = "https://filingpulse.psyverse.fun";

export const PAY_TO_ADDRESS = "0x240C74A953Fc04Fe8cD713c68b53e94d9b449F8C";
export const ENS_NAME = "gewenbo.eth";
export const BASE_USDC_ADDRESS = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
export const FACILITATOR_URL = process.env.X402_FACILITATOR_URL || "https://facilitator.payai.network";

export const PAYMENT_PORTAL = "https://psyverse.fun/payment";
export const PAYPAL_KIT_URL = "https://paypal.me/gewenbo888/29";
export const GITHUB_REPO_URL = "https://github.com/gewenbo01-debug/filingpulse-x402";

export const LICENSE_SIGNING_SECRET =
  process.env.LICENSE_SIGNING_SECRET || "filingpulse-x402-v1-hmac-signing-key-gewenbo";

export const PRICING = {
  dossierUsd: 0.02,
  dossierAtomic: "20000", // $0.02 Base USDC (6 decimals)
  kitUsd: 29,
};

export const EVM_PAYMENT_CHAINS = {
  base: {
    id: "base",
    chainId: 8453,
    name: "Base Mainnet",
    rpc: process.env.BASE_RPC_URL || "https://mainnet.base.org",
    tokens: {
      USDC: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
    },
    decimals: 6,
    explorer: "https://basescan.org/tx/",
  },
  arbitrum: {
    id: "arbitrum",
    chainId: 42161,
    name: "Arbitrum One",
    rpc: process.env.ARBITRUM_RPC_URL || "https://arb1.arbitrum.io/rpc",
    tokens: {
      USDC: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831",
      USDT: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9",
    },
    decimals: 6,
    explorer: "https://arbiscan.io/tx/",
  },
  polygon: {
    id: "polygon",
    chainId: 137,
    name: "Polygon PoS",
    rpc: process.env.POLYGON_RPC_URL || "https://polygon-bor-rpc.publicnode.com",
    tokens: {
      USDC: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359",
      USDT: "0xc2132D05D31c914a87C6611C10748AEb04B58e8F",
    },
    decimals: 6,
    explorer: "https://polygonscan.com/tx/",
  },
  ethereum: {
    id: "ethereum",
    chainId: 1,
    name: "Ethereum Mainnet",
    rpc: process.env.ETH_RPC_URL || "https://ethereum-rpc.publicnode.com",
    tokens: {
      USDC: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
      USDT: "0xdAC17F958D2ee523a2206206994597C13D831ec7",
    },
    decimals: 6,
    explorer: "https://etherscan.io/tx/",
  },
  optimism: {
    id: "optimism",
    chainId: 10,
    name: "Optimism",
    rpc: process.env.OPTIMISM_RPC_URL || "https://mainnet.optimism.io",
    tokens: {
      USDC: "0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85",
      USDT: "0x94b008aA00579c1307B0EF2c499aD98a8ce58e58",
    },
    decimals: 6,
    explorer: "https://optimistic.etherscan.io/tx/",
  },
};

export const GUIDE_SLUGS = [
  {
    slug: "sec-edgar-xbrl-asc606-revenue-trap",
    title: "Why Naive SEC EDGAR Scrapers Return 2018 Revenue for Apple (ASC 606 XBRL Fix)",
    description:
      "How ASC 606 broke the us-gaap:Revenues XBRL tag, why quarterly 10-K durations pollute YoY math, and how to normalize multi-tag SEC companyfacts in zero-dep Node.js.",
    keywords: ["SEC EDGAR XBRL API", "ASC 606 RevenueFromContractWithCustomerExcludingAssessedTax", "Node.js SEC filings"],
    faqs: [
      {
        q: "Why does us-gaap:Revenues stop in 2018 for Apple and other public companies?",
        a: "Following ASC 606 adoption, many filers switched their primary revenue XBRL concept to RevenueFromContractWithCustomerExcludingAssessedTax or SalesRevenueNet, leaving legacy Revenues stale.",
      },
      {
        q: "How do you avoid mixing 3-month quarterly slices with 12-month annual 10-K figures in SEC companyfacts?",
        a: "Filter facts to form === '10-K' and compute durationDays = (end - start)/86400000, accepting only full-year periods (>= 330 days) or deduplicating by fiscal year end.",
      },
    ],
  },
  {
    slug: "gleif-lei-corporate-kyb-without-paid-apis",
    title: "Automated Corporate KYB with GLEIF LEI + SEC EDGAR (Zero $499/mo SaaS Fees)",
    description:
      "Verify legal entity status, lapsed LEI registrations, Delaware/offshore jurisdictions, and SEC CIK registration in <300ms using public official registries.",
    keywords: ["GLEIF LEI API", "free KYB verification API", "SEC CIK lookup"],
    faqs: [
      {
        q: "What does a LAPSED GLEIF LEI registration indicate in vendor KYB?",
        a: "A LAPSED status means the legal entity has not renewed its annual corroboration with a Local Operating Unit (LOU), signaling elevated counterparty or compliance review risk.",
      },
      {
        q: "Do SEC EDGAR and GLEIF APIs require commercial API keys?",
        a: "No. Both data.sec.gov and api.gleif.org are public official registries requiring zero API keys; SEC simply requires a descriptive User-Agent header and <=10 req/sec rate limit.",
      },
    ],
  },
  {
    slug: "form-4-insider-selling-cluster-signals",
    title: "Detecting Executive Form 4 & Form 144 Insider Clusters from SEC Submissions JSON",
    description:
      "How quant and AI due-diligence agents parse real-time Form 4 and Form 144 bursts alongside 8-K material events without paying $2,000/mo Bloomberg terminal fees.",
    keywords: ["SEC Form 4 API", "insider trading signals JSON", "Form 144 cluster detector"],
    faqs: [
      {
        q: "Why combine Form 4 with Form 144 in automated filing monitors?",
        a: "Form 144 signals intent to sell restricted or control securities before or alongside Form 4 execution reports, highlighting clustered executive liquidity events.",
      },
      {
        q: "What recent 8-K items matter most in automated credit or equity screening?",
        a: "Items 1.01 (material agreements), 2.02 (earnings), 4.02 (non-reliance/restatement), and 5.02 (executive departures) carry immediate signal value.",
      },
    ],
  },
  {
    slug: "nvda-sec-edgar-xbrl-kyb-brief",
    title: "NVIDIA (NVDA) Live SEC EDGAR Financials, Form 4 Velocity & GLEIF LEI Profile",
    description:
      "Automated CIK 0001045810 filing velocity, XBRL balance-sheet liquidity ratios, and active Delaware LEI 549300S4KLFTLO7GSQ80 verification.",
    keywords: ["NVDA CIK 0001045810", "NVIDIA GLEIF LEI", "NVIDIA SEC filings API"],
    faqs: [
      {
        q: "What are NVIDIA's official SEC CIK and GLEIF LEI identifiers?",
        a: "NVIDIA Corporation is registered under SEC CIK 0001045810 and active Delaware GLEIF LEI 549300S4KLFTLO7GSQ80.",
      },
      {
        q: "How can an AI agent fetch structured NVIDIA financials via MCP or x402?",
        a: "Call free GET /api/lookup?q=NVDA for header metrics or paid GET/POST /api/company-dossier?q=NVDA ($0.02 Base USDC) for full XBRL ratios, Form 4 bursts, and KYB flags.",
      },
    ],
  },
  {
    slug: "x402-institutional-finance-agent-api",
    title: "Building x402 Pay-Per-Dossier Finance APIs for Autonomous Research Agents",
    description:
      "Why institutional finance & KYB endpoints command $0.02-$0.05 Base USDC per call and how to expose dual GET/POST 402 challenges with Bazaar discovery.",
    keywords: ["x402 finance API", "PayAPI Market verification", "MCP financial intelligence"],
    faqs: [
      {
        q: "Why support both GET and POST on paid x402 endpoints?",
        a: "Different x402 agent frameworks and directory verifiers invoke endpoints via either GET query strings or POST JSON bodies; supporting both prevents 404 verification failures.",
      },
      {
        q: "How do you keep serverless SEC/GLEIF endpoints fast under cold starts?",
        a: "Maintain an in-memory TTL cache for SEC company_tickers.json plus deterministic fallback snapshots for top tickers if upstream rate limits occur.",
      },
    ],
  },
];
