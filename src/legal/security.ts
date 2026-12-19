import type { LegalDocument } from './types'

export const security: LegalDocument = {
  slug: 'security',
  title: 'Security Policy',
  shortTitle: 'Security',
  icon: 'security',
  summary: 'How Kinship protects workspace data, how to report a vulnerability, and what we ask of you.',
  plain:
    'Your workspace is tied to your signed-in Google account, private responses are not cached, and files are only served after an ownership check. The AI agent can only reach your own workspace. No system is perfectly secure. Report vulnerabilities privately through GitHub security advisories, and test only your own workspace.',
  sections: [
    {
      id: 'commitment',
      heading: 'Our approach',
      body: [
        'Kinship holds contact details, private notes and files, so security is part of the product rather than an add-on. We keep the design simple, limit who can reach data, and ask researchers to report problems privately so they can be fixed before they are public.',
        'This policy describes our current measures. It is not a claim of certification such as SOC 2 or ISO 27001, and no online service can promise perfect security.',
      ],
    },
    {
      id: 'safeguards',
      heading: 'Technical and organisational safeguards',
      body: [
        'Kinship currently uses these safeguards:',
        [
          '**Sign-in through Google.** You sign in with your Google account using OAuth 2.0 with PKCE over HTTPS. Kinship does not receive or store your Google password. Sessions use HttpOnly, SameSite cookies and hashed session tokens.',
          '**Per-account separation.** Every company, contact, deal, task, note and file record is tied to the signed-in account identifier, and database queries scope by that identifier.',
          '**Same-origin checks on changes.** Requests that create, change or delete data must come from the Kinship site. Cross-site requests are refused.',
          '**Private API responses.** Signed-in responses are marked private and not stored by shared caches.',
          '**Protected files.** Uploaded files live in private object storage. Kinship serves a file only after looking up its database record and checking that it belongs to the signed-in account.',
          '**Server-side credentials.** Deployment credentials, storage bindings and API keys are held in the hosting platform, not in client code or the public repository.',
          '**Scoped AI agent.** The AI agent only reads and changes records owned by the signed-in account. It has a fixed set of tools, makes changes only when you ask, rate-limits messages and treats stored record content as untrusted data to reduce prompt-injection risk. When you use it, your request and the records it looks up are sent to OpenAI through a server-side API key.',
          '**Cloudflare infrastructure.** The signed-in Service runs on Cloudflare Workers with D1 database and R2 file storage, using the provider\'s network and access controls.',
          '**Static public pages.** The landing page and legal center are static files. They do not contain workspace data. Google ads can appear on the landing page only, and only after a visitor opts in.',
        ],
      ],
    },
    {
      id: 'hosting',
      heading: 'Where data is hosted',
      body: [
        'Workspace data is stored with Cloudflare in the regions Cloudflare selects for the configured D1 database and R2 bucket. Sign-in is handled by Google, and AI agent requests are processed by OpenAI when you use the agent. The Worker runs on Freebuff Sites. The public website source code, landing page and legal pages are hosted on GitHub; Google AdSense runs on the landing page only after a visitor opts in and never receives workspace data. See our [Privacy Policy](/legal/privacy) and [Data Processing Addendum](/legal/dpa) for more about providers and transfers.',
      ],
    },
    {
      id: 'your-part',
      heading: 'Your responsibilities',
      body: [
        'Security works best when both sides take part. Please:',
        [
          'protect your Google account and sign out on shared devices;',
          'do not share your account or paste passwords, API keys or sensitive personal data into notes, files or public issues;',
          'keep independent copies of important files and records;',
          'tell us promptly if you believe your workspace has been accessed without permission;',
          'report vulnerabilities privately as described below.',
        ],
      ],
    },
    {
      id: 'incidents',
      heading: 'Incidents and personal data breaches',
      body: [
        'If we become aware of a personal data breach affecting workspace data, we will investigate, take reasonable steps to contain and fix it, and notify affected users and regulators where and when the law requires. We may also post a notice on the website or in the workspace. We will not speculate about cause or impact before we have verified the facts.',
      ],
    },
    {
      id: 'reporting',
      heading: 'Reporting a vulnerability',
      body: [
        'If you think you found a security issue in Kinship, report it privately through GitHub\'s security advisory form: [Report a vulnerability](https://github.com/devanshbhatt213-png/kinship-crm/security/advisories/new). If the form is not available, open a minimal issue asking for a private channel without sharing details. Please include the affected URL or route, a short description, steps to reproduce, possible impact and how you found it.',
        'When researching, please:',
        [
          'test only with your own account and workspace, or a local copy of the project;',
          'do not access, change or share another person\'s data, and do not disrupt the Service (no denial-of-service, stress or load testing);',
          'do not use social engineering, phishing or physical attacks;',
          'give us a reasonable time to fix the issue before public disclosure, usually 90 days or another period we agree.',
        ],
        'We will acknowledge reports within about 5 business days where possible, keep you updated on progress and credit you if you want. We do not offer a paid bug bounty. If you follow this policy in good faith, we will not pursue legal action against you for your research. That protection does not cover illegal acts or activity outside this policy. Google, OpenAI, Cloudflare, Freebuff Sites and GitHub are third-party services; report issues in them to the relevant provider.',
      ],
    },
    {
      id: 'changes',
      heading: 'Changes and contact',
      body: [
        'We may update this policy as the Service or our providers change. The new version will appear on this page with a new effective date. Non-security questions can go through the [Kinship issue tracker](https://github.com/devanshbhatt213-png/kinship-crm/issues).',
      ],
    },
  ],
}
