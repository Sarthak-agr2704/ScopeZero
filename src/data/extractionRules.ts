import type { Priority, RequirementCategory } from '../types/analysis';

export interface ExtractionRule {
  id: string;
  key: string;
  title: string;
  description: string;
  category: RequirementCategory;
  priority: Priority;
  pattern: RegExp;
  /** If true, always marks as unclear unless specificity guard passes (e.g. generic online payments without naming gateway) */
  allowMultiple?: boolean;
  /** Whether a bare mention confirms the requirement or marks it as needing detail */
  isFeatureMention?: boolean;
  /**
   * Optional dynamic description/title builder using the regex match array.
   * Safe pure string formatting only.
   */
  formatTitle?: (match: RegExpMatchArray) => string;
  formatDescription?: (match: RegExpMatchArray) => string;
  /** When matched as mandatory, optionally note a follow-up unresolved spec question without duplicating */
  impliedUnclearDetail?: {
    key: string;
    title: string;
    category: RequirementCategory;
    priority: Priority;
    description: string;
    question: string;
    reason: string;
    /** Skip if the full request already mentions any of these */
    satisfiedBy?: RegExp;
  };
  deliverableTitle?: string;
}

export const NEGATION_CUE_REGEX =
  /\b(?:do\s+not|don't|dont|does\s+not|doesn't|no|not\s+required|not\s+needed|don't\s+want|do\s+not\s+want|without|exclude|excluding|skip|omit|won't\s+need|will\s+not\s+need|neither|nor|never)\b/i;

export const OPTIONAL_CUE_REGEX =
  /\b(?:would\s+be\s+nice|nice\s+to\s+have|if\s+possible|if\s+time\s+permits?|if\s+budget\s+allows?|optional(?:ly)?|bonus|maybe|perhaps|ideally|could\s+also|might\s+want|phase\s*2|later\s+phase|future\s+update|stretch\s+goal|good\s+to\s+have)\b/i;

export const EXTRACTION_RULES: ExtractionRule[] = [
  // Platforms & Technical
  {
    id: 'ext-android',
    key: 'platform_android',
    title: 'Android platform support',
    description: 'The product must support the Android mobile platform.',
    category: 'technical',
    priority: 'high',
    pattern: /\bandroid(?:\s+(?:app(?:lication)?|mobile|phone|device))?\b/i,
    deliverableTitle: 'Android application build',
  },
  {
    id: 'ext-ios',
    key: 'platform_ios',
    title: 'iOS platform support',
    description: 'The product must support Apple iOS devices.',
    category: 'technical',
    priority: 'high',
    pattern: /\b(?:ios|iphone|ipad)(?:\s+(?:app(?:lication)?|device))?\b/i,
    deliverableTitle: 'iOS application build',
  },
  {
    id: 'ext-cross-platform',
    key: 'platform_cross',
    title: 'Cross-platform mobile framework',
    description: 'A cross-platform framework is requested for mobile delivery.',
    category: 'technical',
    priority: 'medium',
    pattern: /\b(?:flutter|react\s+native|cross[- ]platform)\b/i,
    formatTitle: (m) => `Cross-platform stack (${m[0].trim()})`,
  },
  {
    id: 'ext-stack',
    key: 'tech_stack',
    title: 'Preferred technology stack',
    description: 'A specific implementation technology or framework was requested.',
    category: 'technical',
    priority: 'medium',
    pattern: /\b(?:react(?:\.js|js)?|next\.?js|vue(?:\.js)?|angular|node\.?js|django|flask|laravel|wordpress|shopify|woocommerce|webflow|supabase|firebase|postgresql|mongodb|typescript|python|java|kotlin|swift|tailwind(?:\s+css)?)\b/i,
    allowMultiple: true,
    formatTitle: (m) => `Technology: ${m[0].trim()}`,
    formatDescription: (m) => `The client explicitly referenced ${m[0].trim()} as part of the technical approach.`,
  },

  // Functional features
  {
    id: 'ext-online-payments',
    key: 'online_payments',
    title: 'Online payment processing',
    description: 'The request includes online payment functionality for transactions.',
    category: 'functional',
    priority: 'high',
    pattern: /\b(?:online\s+payments?|accept\s+payments?|payment\s+processing|card\s+payments?|upi\s+payments?|in[- ]app\s+purchases?)\b/i,
    deliverableTitle: 'Online payment integration',
    impliedUnclearDetail: {
      key: 'payment_gateway',
      title: 'Payment gateway selection',
      category: 'integrations',
      priority: 'high',
      description: 'Online payments were requested, but the specific payment provider, currencies, and methods (cards, UPI, wallets) are not specified.',
      question: 'Which payment gateway and payment methods should be integrated (e.g., Stripe, Razorpay, PayPal, UPI, cards)?',
      reason: 'An online payment feature cannot be estimated or implemented reliably until the gateway and compliance requirements are selected.',
      satisfiedBy: /\b(stripe|razorpay|paypal|square|adyen|paytm|phonepe|cashfree|braintree|apple\s+pay|google\s+pay)\b/i,
    },
  },
  {
    id: 'ext-payment-gateway-named',
    key: 'payment_gateway',
    title: 'Named payment gateway integration',
    description: 'A specific payment gateway provider was explicitly requested.',
    category: 'integrations',
    priority: 'high',
    pattern: /\b(?:stripe|razorpay|paypal|square|adyen|paytm|phonepe|cashfree|braintree)\b/i,
    formatTitle: (m) => `Payment gateway: ${m[0].trim()}`,
    formatDescription: (m) => `Integrate ${m[0].trim()} for processing transactions.`,
    deliverableTitle: 'Payment gateway setup and checkout verification',
  },
  {
    id: 'ext-checkout',
    key: 'checkout',
    title: 'Shopping cart and checkout flow',
    description: 'Support for cart management and checkout flow.',
    category: 'functional',
    priority: 'high',
    pattern: /\b(?:shopping\s+cart|cart\s+and\s+checkout|checkout(?:\s+flow|\s+page)?|order\s+checkout)\b/i,
    deliverableTitle: 'Shopping cart and checkout flow',
  },
  {
    id: 'ext-catalogue',
    key: 'product_catalogue',
    title: 'Product catalogue',
    description: 'Listing and browsing products in a structured catalogue.',
    category: 'functional',
    priority: 'high',
    pattern: /\b(?:product\s+catalog(?:ue)?|product\s+listings?|product\s+pages?|catalog(?:ue)?\s+of\s+products|browse\s+products)\b/i,
    deliverableTitle: 'Product catalogue module',
  },
  {
    id: 'ext-inventory',
    key: 'inventory',
    title: 'Inventory management',
    description: 'Track stock levels, availability, or product inventory updates.',
    category: 'functional',
    priority: 'medium',
    pattern: /\b(?:inventory\s+(?:management|tracking|system)|stock\s+(?:management|tracking)|manage\s+inventory)\b/i,
    deliverableTitle: 'Inventory tracking module',
  },
  {
    id: 'ext-order-mgmt',
    key: 'order_management',
    title: 'Order management',
    description: 'Manage, view, or track customer orders and statuses.',
    category: 'functional',
    priority: 'medium',
    pattern: /\b(?:order\s+(?:management|tracking|history|statuses?)|manage\s+orders|track\s+orders)\b/i,
    deliverableTitle: 'Order management workflow',
  },
  {
    id: 'ext-google-login',
    key: 'google_login',
    title: 'Google sign-in',
    description: 'Authenticate users using Google OAuth / Google login.',
    category: 'functional',
    priority: 'medium',
    pattern: /\b(?:google\s+(?:login|sign[- ]?in|auth(?:entication)?|oauth)|sign\s+in\s+with\s+google)\b/i,
    deliverableTitle: 'Google OAuth sign-in flow',
  },
  {
    id: 'ext-user-auth',
    key: 'user_auth',
    title: 'User login and accounts',
    description: 'User authentication, login, registration, or account management.',
    category: 'functional',
    priority: 'high',
    pattern: /\b(?:customer\s+login|user\s+login|user\s+accounts?|sign[- ]?up|login\s+and\s+signup|authentication|register\s+accounts?|member\s+login|accounts?\s+login|\blogin\b)\b/i,
    deliverableTitle: 'User authentication and account flow',
  },
  {
    id: 'ext-roles',
    key: 'roles_permissions',
    title: 'Role-based access control',
    description: 'Distinct user roles or permission boundaries were requested.',
    category: 'functional',
    priority: 'high',
    pattern: /\b(?:role[- ]based\s+access|rbac|user\s+roles?|admin\s+and\s+user\s+roles?|permissions?|multi[- ]tenant)\b/i,
    deliverableTitle: 'Role-based access permissions',
  },
  {
    id: 'ext-contact-form',
    key: 'contact_form',
    title: 'Contact form',
    description: 'Provide a form allowing visitors to submit inquiries or messages.',
    category: 'functional',
    priority: 'medium',
    pattern: /\b(?:contact\s+form|inquiry\s+form|enquiry\s+form|get[- ]in[- ]touch\s+form|lead\s+form)\b/i,
    deliverableTitle: 'Contact form with submission handling',
  },
  {
    id: 'ext-expense-tracking',
    key: 'expense_tracking',
    title: 'Expense tracking',
    description: 'Core functionality to record, categorize, and track expenses.',
    category: 'functional',
    priority: 'high',
    pattern: /\b(?:expense\s+track(?:er|ing)|track\s+expenses|spending\s+track(?:er|ing)|budget\s+track(?:er|ing))\b/i,
    deliverableTitle: 'Expense entry and tracking module',
  },
  {
    id: 'ext-reports',
    key: 'reports',
    title: 'Reports and analytics',
    description: 'Generate summaries, charts, or periodic spending/activity reports.',
    category: 'functional',
    priority: 'medium',
    pattern: /\b(?:(?:monthly|weekly|daily|yearly|annual|spending|sales|financial|usage|custom)\s+)?(?:reports?|reporting|analytics(?:\s+dashboard)?)\b/i,
    formatTitle: (m) => {
      const text = m[0].trim();
      return text.charAt(0).toUpperCase() + text.slice(1);
    },
    formatDescription: (m) => `Provide ${m[0].trim().toLowerCase()} capabilities as requested by the client.`,
    deliverableTitle: 'Reporting and summary view',
  },
  {
    id: 'ext-csv-export',
    key: 'csv_export',
    title: 'CSV export',
    description: 'Export structured application data in CSV format.',
    category: 'functional',
    priority: 'medium',
    pattern: /\b(?:csv\s+export|export\s+(?:to|as)\s+csv|download(?:able)?\s+csv)\b/i,
    deliverableTitle: 'CSV data export functionality',
  },
  {
    id: 'ext-pdf-export',
    key: 'pdf_export',
    title: 'PDF export',
    description: 'Export or download reports, invoices, or summaries as PDF.',
    category: 'functional',
    priority: 'medium',
    pattern: /\b(?:pdf\s+export|export\s+(?:to|as)\s+pdf|download(?:able)?\s+pdf|generate\s+pdf(?:\s+invoices?)?)\b/i,
    deliverableTitle: 'PDF export functionality',
  },
  {
    id: 'ext-admin-dashboard',
    key: 'admin_dashboard',
    title: 'Admin dashboard / panel',
    description: 'Administrative interface to manage records, users, or content.',
    category: 'functional',
    priority: 'high',
    pattern: /\b(?:admin\s+(?:panel|dashboard|portal|interface|area)|management\s+dashboard|back[- ]?office)\b/i,
    deliverableTitle: 'Admin management dashboard',
  },
  {
    id: 'ext-search-filter',
    key: 'search',
    title: 'Search and filtering',
    description: 'Allow users to search, sort, or filter records/items.',
    category: 'functional',
    priority: 'medium',
    pattern: /\b(?:search\s+(?:bar|functionality|feature)|filter(?:ing)?\s+(?:by|options?)|sort\s+and\s+filter)\b/i,
    deliverableTitle: 'Search and filtering controls',
  },
  {
    id: 'ext-notifications',
    key: 'notifications',
    title: 'Notifications / alerts',
    description: 'Send email, push, SMS, or in-app notifications.',
    category: 'functional',
    priority: 'medium',
    pattern: /\b(?:push\s+notifications?|email\s+notifications?|sms\s+alerts?|notifications?|reminders?)\b/i,
    deliverableTitle: 'Notification workflow',
  },
  {
    id: 'ext-booking',
    key: 'booking',
    title: 'Booking / scheduling',
    description: 'Allow users to book appointments, slots, or reservations.',
    category: 'functional',
    priority: 'high',
    pattern: /\b(?:booking(?:\s+system)?|appointment\s+scheduling|calendar\s+booking|reservations?)\b/i,
    deliverableTitle: 'Booking and scheduling workflow',
  },
  {
    id: 'ext-cms-blog',
    key: 'cms',
    title: 'CMS / blog capability',
    description: 'Manage pages, articles, or blog content without editing code.',
    category: 'functional',
    priority: 'medium',
    pattern: /\b(?:cms|content\s+management\s+system|blog(?:\s+section|\s+feature)?)\b/i,
    deliverableTitle: 'CMS / blog management setup',
  },
  {
    id: 'ext-multilang',
    key: 'multi_language',
    title: 'Multi-language support',
    description: 'Support multiple languages or localization across the interface.',
    category: 'functional',
    priority: 'medium',
    pattern: /\b(?:multi[- ]?language|multilingual|i18n|localization|translation\s+support)\b/i,
  },
  {
    id: 'ext-dark-mode',
    key: 'dark_mode',
    title: 'Dark mode theme',
    description: 'Include a dark color theme option.',
    category: 'design',
    priority: 'low',
    pattern: /\b(?:dark\s+mode|dark\s+theme|light\s+and\s+dark\s+mode)\b/i,
    deliverableTitle: 'Light and dark theme support',
  },
  {
    id: 'ext-subscriptions',
    key: 'subscriptions',
    title: 'Subscription billing',
    description: 'Support recurring subscription plans or tiered access.',
    category: 'integrations',
    priority: 'high',
    pattern: /\b(?:subscriptions?|recurring\s+billing|pricing\s+tiers?|monthly\s+plans?|saas\s+billing)\b/i,
    deliverableTitle: 'Subscription billing integration',
  },
  {
    id: 'ext-api-integration',
    key: 'integrations',
    title: 'Third-party API integration',
    description: 'Connect to external APIs, webhooks, or third-party services.',
    category: 'integrations',
    priority: 'medium',
    pattern: /\b(?:api\s+integration|third[- ]party\s+(?:api|integration)|webhooks?|rest\s+api|graphql\s+api|google\s+maps|whatsapp\s+integration|zapier|slack\s+integration)\b/i,
    formatTitle: (m) => `Integration: ${m[0].trim()}`,
    deliverableTitle: 'Third-party API integration',
  },
  {
    id: 'ext-offline',
    key: 'offline_support',
    title: 'Offline mode / local storage',
    description: 'Support offline operation or local persistence when disconnected.',
    category: 'technical',
    priority: 'medium',
    pattern: /\b(?:offline\s+(?:mode|support|first|access)|work(?:s|ing)?\s+offline|local\s+storage)\b/i,
    deliverableTitle: 'Offline persistence support',
  },

  // Non-functional explicit metrics / requirements
  {
    id: 'ext-responsive',
    key: 'responsive_design',
    title: 'Mobile-responsive layout',
    description: 'Interface must adapt cleanly across desktop, tablet, and mobile screen sizes.',
    category: 'non-functional',
    priority: 'medium',
    pattern: /\b(?:mobile[- ]responsive|responsive\s+(?:design|layout|website)|mobile[- ]first|works?\s+on\s+mobile(?:\s+and\s+desktop)?)\b/i,
    deliverableTitle: 'Responsive layouts for mobile and desktop',
  },
  {
    id: 'ext-seo',
    key: 'seo',
    title: 'SEO optimization',
    description: 'Search engine optimization structure, metadata, or visibility practices.',
    category: 'non-functional',
    priority: 'medium',
    pattern: /\b(?:seo[- ]?friendly|seo\s+optimization|search\s+engine\s+optimization|\bseo\b)\b/i,
    deliverableTitle: 'Basic on-page SEO metadata and structure',
  },
  {
    id: 'ext-accessibility',
    key: 'accessibility',
    title: 'Accessibility compliance',
    description: 'Accessibility standard or assistive-technology support was requested.',
    category: 'non-functional',
    priority: 'medium',
    pattern: /\b(?:wcag(?:\s*2\.[012](?:\s*aa|\s*a)?)?|accessibility\s+compliant|accessible\s+design|screen\s+reader\s+support|ada\s+compliant)\b/i,
  },

  // Budget (concrete numeric amounts)
  {
    id: 'ext-budget-amount',
    key: 'budget',
    title: 'Specified project budget',
    description: 'An explicit monetary budget or budget range was provided.',
    category: 'budget',
    priority: 'high',
    pattern: /(?:budget(?:\s+is|\s+of|\s*:|\s+around|\s+up\s+to|\s+under|\s+approximately)?\s*)?(?:₹|rs\.?\s?|inr\s?|\$|usd\s?|€|eur\s?|£|gbp\s?)\s*\d[\d,]*(?:\.\d{1,2})?(?:\s*[kKmM]|\s*(?:lakhs?|lacs?|crores?|thousand|million))?(?:\s*(?:[-–to]+)\s*(?:₹|rs\.?\s?|inr\s?|\$|usd\s?|€|eur\s?|£|gbp\s?)?\s*\d[\d,]*(?:\.\d{1,2})?(?:\s*[kKmM]|\s*(?:lakhs?|lacs?|crores?|thousand|million))?)?/gi,
    allowMultiple: true,
    formatTitle: (m) => `Budget: ${m[0].replace(/^budget(?:\s+is|\s+of|\s*:|\s+around|\s+up\s+to|\s+under|\s+approximately)?\s*/i, '').trim()}`,
    formatDescription: (m) => `Client stated a monetary figure/budget reference: "${m[0].trim()}". Verify whether hosting, taxes, and third-party fees are included.`,
  },

  // Deadlines (concrete absolute & relative)
  {
    id: 'ext-deadline-relative',
    key: 'timeline',
    title: 'Target delivery duration',
    description: 'A relative timeframe for completion was stated.',
    category: 'timeline',
    priority: 'high',
    pattern: /\b(?:(?:deadline|launch|deliver(?:y|ed)?|complete(?:d)?|ready|finish(?:ed)?|done|live)\s+(?:is\s+|in\s+|within\s+|by\s+)?)?(?:within|in)\s+(?:one|two|three|four|five|six|seven|eight|nine|ten|twelve|\d+)\s+(?:business\s+)?(?:days?|weeks?|months?)\b|\bdeadline\s+(?:is|of|:)\s*(?:one|two|three|four|five|six|\d+)\s+(?:business\s+)?(?:days?|weeks?|months?)\b|\b(?:\d+|one|two|three|four|five|six)\s+(?:business\s+)?(?:days?|weeks?|months?)\s+(?:deadline|timeline|turnaround)\b/i,
    formatTitle: (m) => `Timeline: ${m[0].trim()}`,
    formatDescription: (m) => `Client specified a relative delivery window ("${m[0].trim()}"). Confirm exact start date and calendar launch date.`,
  },
  {
    id: 'ext-deadline-absolute',
    key: 'timeline',
    title: 'Target calendar deadline',
    description: 'A calendar date, month, or quarter deadline was provided.',
    category: 'timeline',
    priority: 'high',
    pattern: /\b(?:by|before|deadline\s*(?:is|of|:)?|launch(?:ing)?\s+(?:on|by))\s+(?:(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+\d{1,2}(?:st|nd|rd|th)?(?:,?\s*20\d{2})?|\d{1,2}\s+(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)(?:,?\s*20\d{2})?|\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2}\/\d{2,4}|q[1-4]\s*20\d{2})\b/i,
    formatTitle: (m) => `Deadline: ${m[0].trim()}`,
    formatDescription: (m) => `Client referenced a calendar deadline ("${m[0].trim()}").`,
  },

  // Content ownership & responsibilities
  {
    id: 'ext-content-client',
    key: 'content_ownership',
    title: 'Client provides content assets',
    description: 'The client confirmed responsibility for providing text, images, or media.',
    category: 'content',
    priority: 'medium',
    pattern: /\b(?:i|we)\s+(?:will|can|'ll)\s+(?:provide|supply|share|send|deliver)\s+(?:all\s+(?:the\s+)?)?(?:images?|photos?|text|copy|content|logos?|videos?|media|assets?)(?:\s+and\s+(?:images?|photos?|text|copy|content|logos?|videos?|media|assets?))*\b|\b(?:images?|photos?|text|copy|content)\s+(?:will\s+be\s+)?provided\s+by\s+(?:us|me|the\s+client)\b/i,
    formatTitle: () => 'Content provided by client',
    formatDescription: (m) => `Responsibility noted: "${m[0].trim()}". Clarify delivery format and handover date for assets.`,
  },
  {
    id: 'ext-content-vendor',
    key: 'content_ownership',
    title: 'Content creation requested from developer/team',
    description: 'The client expects the delivery team to produce copy, images, or assets.',
    category: 'content',
    priority: 'medium',
    pattern: /\b(?:you|your\s+team|the\s+developer)\s+(?:will\s+|should\s+)?(?:write|create|provide|supply)\s+(?:the\s+)?(?:content|copy|text|images?|graphics?|photos?)\b|\bneed\s+copywriting\b/i,
    formatTitle: () => 'Content creation by delivery team',
    formatDescription: (m) => `Responsibility noted: "${m[0].trim()}". Confirm volume and revision limits.`,
  },

  // Hosting & deployment
  {
    id: 'ext-hosting',
    key: 'hosting',
    title: 'Hosting / deployment preference',
    description: 'Specific hosting provider, domain, or deployment target mentioned.',
    category: 'hosting',
    priority: 'medium',
    pattern: /\b(?:aws|amazon\s+web\s+services|vercel|netlify|github\s+pages|cloudflare\s+pages|heroku|digitalocean|azure|gcp|google\s+cloud|cpanel|shared\s+hosting|play\s+store|app\s+store|existing\s+domain|own\s+hosting)\b/i,
    formatTitle: (m) => `Hosting / deployment: ${m[0].trim()}`,
    formatDescription: (m) => `Client mentioned "${m[0].trim()}" for hosting or deployment.`,
  },

  // Maintenance & support
  {
    id: 'ext-maintenance',
    key: 'maintenance',
    title: 'Maintenance and support',
    description: 'Ongoing support, updates, or post-launch maintenance was mentioned.',
    category: 'maintenance',
    priority: 'low',
    pattern: /\b(?:ongoing\s+(?:maintenance|support)|post[- ]launch\s+support|monthly\s+maintenance|\d+\s+months?\s+(?:of\s+)?(?:support|maintenance|warranty)|bug\s+fix(?:es)?\s+after\s+launch)\b/i,
    deliverableTitle: 'Post-launch support and maintenance terms',
  },

  // Target audience
  {
    id: 'ext-audience',
    key: 'target_audience',
    title: 'Target audience specified',
    description: 'The request mentions who the intended users or customers are.',
    category: 'target-audience',
    priority: 'low',
    pattern: /\b(?:target\s+audience\s+(?:is|are|:)\s+[^.;,\n]+|(?:for|aimed\s+at|built\s+for)\s+(?:small\s+business(?:es)?|students|freelancers|clinics|patients|parents|enterprise\s+teams|developers|local\s+customers|shoppers|retailers|agencies|startups))\b/i,
    formatTitle: (m) => `Audience: ${m[0].trim()}`,
    formatDescription: (m) => `Intended user group noted: "${m[0].trim()}".`,
  },

  // Acceptance criteria / testing
  {
    id: 'ext-acceptance',
    key: 'acceptance_criteria',
    title: 'Testing / acceptance criteria',
    description: 'Explicit quality, testing, or sign-off criteria were stated.',
    category: 'acceptance-criteria',
    priority: 'medium',
    pattern: /\b(?:acceptance\s+criteria|unit\s+tests?|automated\s+tests?|end[- ]to[- ]end\s+tests?|lighthouse\s*(?:score)?\s*(?:>=|>|above|at\s+least)?\s*\d+|load(?:s|ing)?\s+(?:within|under)\s+(?:one|two|three|\d+(?:\.\d+)?)\s*(?:ms|s|sec|seconds?)[^.;\n]*|\d+\s+rounds?\s+of\s+revisions?)\b/i,
    formatTitle: (m) => `Criteria: ${m[0].trim().slice(0, 48)}`,
    formatDescription: (m) => `Measurable expectation or acceptance criterion stated: "${m[0].trim()}".`,
  },

  // Graphic design formats
  {
    id: 'ext-design-formats',
    key: 'design_formats',
    title: 'Design deliverable file formats',
    description: 'Specific export or source file formats were requested.',
    category: 'deliverables',
    priority: 'high',
    pattern: /\b(?:figma(?:\s+files?)?|svg|png|pdf|eps|ai\s+files?|psd|cmyk|rgb|print[- ]ready|vector\s+files?|brand\s+guidelines?(?:\s+pdf)?)\b/i,
    formatTitle: (m) => `Deliverable format: ${m[0].trim()}`,
    deliverableTitle: 'Final design source and export files',
  },

  // Store / website generic existence
  {
    id: 'ext-website-base',
    key: 'website_build',
    title: 'Website build',
    description: 'Development of a web presence / website was requested.',
    category: 'deliverables',
    priority: 'high',
    pattern: /\b(?:e-?commerce\s+website|business\s+website|portfolio\s+website|clothing\s+(?:business|store|brand)\s+website|website|web\s+application|web\s+app)\b/i,
    formatTitle: (m) => {
      const label = m[0].trim();
      return label.charAt(0).toUpperCase() + label.slice(1);
    },
    formatDescription: (m) => `Primary deliverable requested: ${m[0].trim()}.`,
    deliverableTitle: 'Complete website build and deployment package',
  },
];

/**
 * Regex to detect explicit page lists such as:
 * "with Home, About, Products and Contact pages"
 * "pages: Home, About, Services, Contact"
 */
export const PAGE_LIST_REGEX =
  /\b(?:(?:include|with|have|containing|pages?\s*(?:are|:)|screens?\s*(?:are|:)|need)\s+)?((?:home|about(?:\s+us)?|services?|products?|projects?|portfolio|contact(?:\s+us)?|pricing|blog|faq|team|careers?|shop|store|gallery|testimonials?|case\s+studies|checkout|cart|dashboard|login|register|privacy(?:\s+policy)?|terms)(?:\s*(?:,|\/|&|\band\b)\s*(?:home|about(?:\s+us)?|services?|products?|projects?|portfolio|contact(?:\s+us)?|pricing|blog|faq|team|careers?|shop|store|gallery|testimonials?|case\s+studies|checkout|cart|dashboard|login|register|privacy(?:\s+policy)?|terms))+)(?:\s+(?:pages?|screens?|sections?))?\b/i;

export const PAGE_COUNT_REGEX =
  /\b(\d+|two|three|four|five|six|seven|eight|nine|ten)\s+(?:[- ]page\s+)?(?:pages?|screens?)\b/i;
