import type { Priority, RequirementCategory } from '../types/analysis';

export interface AmbiguityRule {
  id: string;
  label: string;
  category: RequirementCategory;
  priority: Priority;
  pattern: RegExp;
  /**
   * If the surrounding sentence/clause matches this specificity guard,
   * the term is considered sufficiently quantified and NOT flagged as vague.
   */
  specificityGuard?: RegExp;
  whyUnclear: string;
  informationRequired: string;
  suggestedQuestion: string;
}

export const AMBIGUITY_RULES: AmbiguityRule[] = [
  {
    id: 'amb-modern',
    label: 'Subjective visual term ("modern")',
    category: 'design',
    priority: 'medium',
    pattern: /\b(modern|contemporary|trendy|fresh|sleek|stylish|attractive|eye-?catching|stunning|beautiful|cool|nice-looking)\b/i,
    specificityGuard: /\b(figma|brand\s+guideline|style\s+guide|#[0-9a-f]{3,6}|reference\s+(?:site|link|url)|like\s+https?:\/\/|inspired\s+by\s+[A-Z][\w.-]+|material\s+design|tailwind|apple\s+hig|minimalist\s+with\s+\w+\s+palette)\b/i,
    whyUnclear: 'Visual style descriptors are subjective and can mean very different layouts, typography, and color palettes to different stakeholders.',
    informationRequired: 'Reference websites/apps, brand colors, typography preferences, or existing design files.',
    suggestedQuestion: 'Could you share 2–3 reference websites or brand guidelines that reflect the visual style you have in mind?',
  },
  {
    id: 'amb-simple',
    label: 'Unquantified usability term ("simple" / "user-friendly")',
    category: 'non-functional',
    priority: 'low',
    pattern: /\b(simple|user[- ]friendly|intuitive|easy\s+to\s+use|seamless|effortless|clean\s+ux|good\s+ux|smooth\s+experience)\b/i,
    specificityGuard: /\b(wcag\s*2\.[012]|max(?:imum)?\s+\d+\s+(?:clicks?|steps?|taps?)|usability\s+test|sus\s+score|keyboard\s+nav|screen\s+reader|single[- ]page\s+checkout)\b/i,
    whyUnclear: 'Usability terms do not define concrete interaction flows, accessibility standards, or maximum steps to complete key tasks.',
    informationRequired: 'Target accessibility standard (e.g., WCAG AA), target user skill level, or desired number of steps for key tasks.',
    suggestedQuestion: 'Are there specific usability or accessibility standards to meet (such as WCAG 2.1 AA, mobile-first design, or single-step checkout)?',
  },
  {
    id: 'amb-professional',
    label: 'Subjective quality term ("professional")',
    category: 'design',
    priority: 'low',
    pattern: /\b(professional|polish(?:ed)?|high[- ]end|premium|enterprise[- ]grade|world[- ]class|top[- ]notch|best[- ]in[- ]class)\b/i,
    specificityGuard: /\b(brand\s+guideline|design\s+system|figma\s+file|soc\s*2|iso\s*27001|wcag)\b/i,
    whyUnclear: '"Professional" lacks measurable design, content, or quality benchmarks.',
    informationRequired: 'Visual benchmarks, industry examples, or specific quality criteria.',
    suggestedQuestion: 'What qualities or reference examples define a professional look and standard for your audience?',
  },
  {
    id: 'amb-fast',
    label: 'Unmeasured performance term ("fast" / "quickly")',
    category: 'non-functional',
    priority: 'medium',
    pattern: /\b(fast|quick(?:ly)?|speedy|lightning[- ]fast|instant(?:ly)?|high[- ]performance|responsive\s+speed|loads?\s+fast|performant)\b/i,
    specificityGuard: /\b(\d+(?:\.\d+)?\s*(?:ms|msec|milliseconds?|s|sec|seconds?)|lighthouse\s*(?:score\s*)?>?=?\s*\d{2,3}|lcp\s*[<≤]?\s*\d|core\s+web\s+vitals|under\s+\d+\s*(?:ms|s|sec|seconds?)|within\s+(?:one|two|three|\d+)\s+seconds?|\d+\s*(?:rps|req(?:uests)?\/s|fps))\b/i,
    whyUnclear: 'Performance expectations are stated without a measurable threshold, network condition, or target benchmark.',
    informationRequired: 'Target load time (e.g., LCP under 2.5s), Lighthouse score, or expected concurrent user load.',
    suggestedQuestion: 'What measurable performance target should we design for (e.g., page load under 2 seconds on 4G, or Lighthouse score above 90)?',
  },
  {
    id: 'amb-affordable',
    label: 'Unquantified budget term ("affordable" / "cheap")',
    category: 'budget',
    priority: 'high',
    pattern: /\b(affordable|cheap(?:er)?|low[- ]?cost|budget[- ]friendly|cost[- ]effective|reasonable\s+price|not\s+too\s+expensive|minimal\s+budget)\b/i,
    specificityGuard: /([₹$€£]\s?\d|\b(?:usd|inr|eur|gbp|rs\.?)\s*\d|\d[\d,.]*\s*(?:k|lakh|lakhs|crore|thousand|million)\b)/i,
    whyUnclear: 'Cost descriptors vary widely between clients and do not establish an actionable budget ceiling.',
    informationRequired: 'Concrete budget amount or numeric range, including whether hosting/third-party fees are separate.',
    suggestedQuestion: 'What numeric budget range are you aiming for, and does it include hosting, domains, and third-party tool fees?',
  },
  {
    id: 'amb-asap',
    label: 'Unquantified urgency ("ASAP" / "soon")',
    category: 'timeline',
    priority: 'high',
    pattern: /\b(asap|as\s+soon\s+as\s+possible|urgently?|right\s+away|immediately|at\s+the\s+earliest|earliest\s+possible|ready\s+soon|very\s+soon)\b/i,
    specificityGuard: /\b(\d{1,2}\s+(?:days?|weeks?|months?)|(?:one|two|three|four|six)\s+(?:days?|weeks?|months?)|by\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|\d{1,2}[/-]\d{1,2}|monday|tuesday|wednesday|thursday|friday)|q[1-4]\s*20\d{2}|20\d{2}-\d{2}-\d{2})\b/i,
    whyUnclear: '"ASAP" does not provide a calendar date or duration, making sprint planning and milestone scheduling unreliable.',
    informationRequired: 'Exact target launch date, MVP deadline, or any external event driving the urgency.',
    suggestedQuestion: 'What exact calendar date or timeframe is required for launch, and is there flexibility for a phased MVP release?',
  },
  {
    id: 'amb-scalable',
    label: 'Unquantified scalability ("scalable")',
    category: 'non-functional',
    priority: 'medium',
    pattern: /\b(scalable|scale\s+easily|future[- ]proof|handle\s+growth|large\s+scale|lots?\s+of\s+users|high\s+traffic)\b/i,
    specificityGuard: /\b(\d[\d,]*\s*(?:concurrent|active|daily|monthly)?\s*(?:users?|visitors?|requests?|orders?|transactions?|rows?|records?|rps))\b/i,
    whyUnclear: 'Scalability means different architectures for 500 monthly visitors versus 50,000 concurrent users.',
    informationRequired: 'Expected launch traffic, peak concurrent users, and 12-month growth projections.',
    suggestedQuestion: 'What traffic or usage volume do you expect at launch and over the next 12 months (e.g., daily users, concurrent requests, or record count)?',
  },
  {
    id: 'amb-secure',
    label: 'Unquantified security ("secure")',
    category: 'non-functional',
    priority: 'medium',
    pattern: /\b(secure|very\s+safe|hack[- ]proof|strong\s+security|safe\s+and\s+secure)\b/i,
    specificityGuard: /\b(owasp|gdpr|hipaa|pci[- ]?dss|soc\s*2|iso\s*27001|oauth\s*2|2fa|mfa|tls\s*1\.[23]|aes[- ]?256|jwt|sso|saml|https\s+only|penetration\s+test|encryption\s+at\s+rest)\b/i,
    whyUnclear: 'Security requirements cannot be validated without naming applicable standards, authentication controls, or compliance needs.',
    informationRequired: 'Compliance standards (PCI-DSS, GDPR, HIPAA), authentication controls (2FA/SSO), or encryption/audit needs.',
    suggestedQuestion: 'Which specific security controls or compliance standards apply (e.g., HTTPS, 2FA, role-based access, GDPR, or PCI-DSS)?',
  },
  {
    id: 'amb-maintainable',
    label: 'Unquantified maintainability ("easy to maintain")',
    category: 'maintenance',
    priority: 'low',
    pattern: /\b(easy\s+to\s+maintain|easy\s+to\s+update|easy\s+to\s+manage|maintainable|flexible|customizable|extensible)\b/i,
    specificityGuard: /\b(cms|wordpress|sanity|contentful|strapi|typescript|unit\s+tests?|documentation|ci\/cd|docker|readme|coverage\s*>?\s*\d+%)\b/i,
    whyUnclear: 'Maintainability depends on who will maintain the project (non-technical editor via CMS vs. engineering team with tests and docs).',
    informationRequired: 'Who will make updates post-launch and whether a CMS, admin panel, documentation, or test suite is expected.',
    suggestedQuestion: 'Who will update content or code after launch, and do you require a CMS/admin panel or developer documentation?',
  },
  {
    id: 'amb-reliable',
    label: 'Unquantified reliability ("reliable" / "robust")',
    category: 'non-functional',
    priority: 'low',
    pattern: /\b(reliable|robust|always\s+available|never\s+crash(?:es)?|bug[- ]free|stable)\b/i,
    specificityGuard: /\b(99\.\d+%\s*uptime|sla|backup|disaster\s+recovery|rpo|rto|monitoring|sentry|alerting)\b/i,
    whyUnclear: 'No uptime SLA, backup frequency, or error-monitoring target is specified.',
    informationRequired: 'Target availability/uptime SLA, backup schedule, and error tracking needs.',
    suggestedQuestion: 'Do you have a target uptime SLA (e.g., 99.9%) or specific backup and monitoring expectations?',
  },
  {
    id: 'amb-vague-features',
    label: 'Open-ended scope ("etc." / "all standard features")',
    category: 'functional',
    priority: 'high',
    pattern: /\b(all\s+(?:the\s+)?(?:standard|usual|basic|necessary)\s+features?|everything\s+needed|similar\s+to\s+(?:amazon|uber|instagram|airbnb|netflix|spotify)|and\s+more|etc\.)\b/i,
    specificityGuard: undefined,
    whyUnclear: 'Open-ended phrases invite unstated assumptions about what features are included versus out of scope.',
    informationRequired: 'An explicit, itemized list of mandatory features and any features deferred to later phases.',
    suggestedQuestion: 'Could you list the exact features required for the first release so nothing is assumed or omitted?',
  },
];
