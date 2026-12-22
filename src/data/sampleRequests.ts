export interface SampleRequest {
  id: string;
  name: string;
  projectName: string;
  categoryLabel: string;
  summary: string;
  text: string;
}

export const SAMPLE_REQUESTS: SampleRequest[] = [
  {
    id: 'sample-ecommerce-vague',
    name: 'Clothing Store (Vague)',
    projectName: 'Modern Clothing E-commerce Store',
    categoryLabel: 'E-commerce',
    summary: 'Classic incomplete request with vague quality words and no budget or exact deadline.',
    text: 'I need a modern e-commerce website for my clothing business. It should be fast, affordable and ready as soon as possible. I also want online payments.',
  },
  {
    id: 'sample-android-expense',
    name: 'Expense Tracker App',
    projectName: 'Android Expense Tracking App',
    categoryLabel: 'Mobile App',
    summary: 'Well-scoped request containing platform, features, ₹ budget, and 30-day deadline.',
    text: 'Develop an Android expense tracking application with Google login, monthly spending reports and CSV export. The budget is ₹40,000 and the deadline is 30 days.',
  },
  {
    id: 'sample-portfolio-clear',
    name: 'Portfolio Website',
    projectName: 'Personal Design Portfolio',
    categoryLabel: 'Portfolio',
    summary: 'Explicit 4-page scope with client-supplied content and a two-week relative deadline.',
    text: 'Create a portfolio website with Home, About, Projects and Contact pages. I will provide all images and text. Complete it within two weeks.',
  },
  {
    id: 'sample-exclusions',
    name: 'Contact Site (With Exclusions)',
    projectName: 'Simple Informational Website',
    categoryLabel: 'Business Website',
    summary: 'Tests negation handling — explicitly excludes online payments and customer login.',
    text: 'Create a website with a contact form. We do not need online payments or customer login.',
  },
  {
    id: 'sample-saas-detailed',
    name: 'B2B SaaS Dashboard',
    projectName: 'Team Analytics SaaS Platform',
    categoryLabel: 'SaaS',
    summary: 'Mixed mandatory and optional requirements, measurable performance, and Stripe billing.',
    text: 'We are building a multi-tenant SaaS platform with role-based access control, Stripe subscription billing, and monthly analytics reports for small businesses. The homepage should load within two seconds on a standard broadband connection. Google login would be nice if possible. Budget is $8,000–$12,000 and target launch is within 8 weeks. Deploy on Vercel.',
  },
  {
    id: 'sample-graphic-design',
    name: 'Brand Identity Package',
    projectName: 'Coffee Roaster Brand Refresh',
    categoryLabel: 'Graphic Design',
    summary: 'Non-code creative project demonstrating project-aware design templates.',
    text: 'We need a logo design and brand identity refresh for our local coffee shop. It should look professional and modern. Please deliver vector SVG, PNG, and print-ready CMYK PDF files. Target completion is 3 weeks with a budget of $1,500.',
  },
];
