import type { LegalDocument } from './types'

export const acceptableUse: LegalDocument = {
  slug: 'acceptable-use',
  title: 'Acceptable Use Policy',
  shortTitle: 'Acceptable Use',
  icon: 'use',
  summary: 'What you can and cannot do with Kinship, and how we handle abuse reports.',
  plain:
    'Use Kinship lawfully and with respect for other people. Do not upload data you have no right to hold, send spam, break security, or interfere with the Service. If you see abuse, report it through the issue tracker.',
  sections: [
    {
      id: 'purpose',
      heading: 'Purpose',
      body: [
        'This Acceptable Use Policy explains what is expected of everyone who visits the Kinship website or uses the Kinship workspace. It is part of our [Terms of Service](/legal/terms). It protects Kinship, our providers and the people whose information you may store.',
      ],
    },
    {
      id: 'applies',
      heading: 'Who this applies to',
      body: [
        'This policy applies to you whenever you access or use the Service, whether or not you have signed in. If you use the Service for an organisation, you are responsible for making sure everyone who uses your account follows it.',
      ],
    },
    {
      id: 'prohibited',
      heading: 'What you must not do',
      body: [
        'You must not, and must not help anyone else to:',
        [
          'break any law or regulation, or use the Service for fraud, deception or unlawful surveillance;',
          'infringe copyright, trademarks, trade secrets, privacy or other rights;',
          'upload or process personal data without the rights, notices or lawful basis required by law;',
          'send spam, chain messages or unsolicited bulk communications;',
          'harass, threaten, stalk, defame, discriminate against or abuse anyone;',
          'impersonate a person or organisation, or misrepresent your connection to them;',
          'upload viruses, malware, ransomware, spyware or other harmful code;',
          'probe, scan, test or bypass the security or authentication of the Service, or access another account\'s data;',
          'disrupt, overload, crash or interfere with the Service or its infrastructure;',
          'scrape, crawl, harvest or extract data from the Service with automated tools without written permission, except ordinary indexing of public pages by search engines that respect robots.txt;',
          'click ads on Kinship public pages artificially, or use bots, scripts or automated tools to generate ad impressions, clicks or other ad activity;',
          'reverse engineer or decompile the Service, except where the law expressly allows it;',
          'resell, sublicense, rent, time-share or white-label the Service without our written permission;',
          'use the Service to build a competing product, model or dataset, or to train AI systems on its output;',
          'use the AI agent to create unlawful, deceptive or harmful content, or attempt to make it ignore its safeguards or reach data outside your own workspace;',
          'store sensitive personal data such as government identifiers, financial account numbers, health records, biometric data, passwords or children\'s data, unless you have a lawful basis and suitable safeguards;',
          'enter another person\'s data without their knowledge where notice is required, or add contacts in bulk without a lawful source;',
          'use the Service in a way that could reasonably harm Kinship, its providers or other people.',
        ],
      ],
    },
    {
      id: 'content',
      heading: 'Your responsibilities',
      body: [
        'You are responsible for the contacts, companies, deals, notes, tasks and files you add. Keep them accurate enough for their purpose, respect other people\'s privacy rights, and respond to their requests as required by law. If you are unsure whether you may store or use someone\'s information, get advice before adding it.',
      ],
    },
    {
      id: 'enforcement',
      heading: 'How we enforce this policy',
      body: [
        'We do not monitor every workspace. We may investigate reports of abuse and may remove content, limit features, suspend access or close a workspace if we reasonably believe this policy has been broken. Where appropriate and safe, we will give notice and a chance to fix the problem. Serious abuse may be reported to law enforcement or affected providers. We may keep limited records needed to deal with abuse and legal claims.',
      ],
    },
    {
      id: 'reporting',
      heading: 'Reporting abuse',
      body: [
        'Report suspected abuse through the [Kinship issue tracker](https://github.com/devanshbhatt213-png/kinship-crm/issues). Do not include another person\'s confidential or personal information in a public issue; ask for a private channel first. For security vulnerabilities, follow our [Security Policy](/legal/security) instead.',
      ],
    },
    {
      id: 'changes',
      heading: 'Changes and contact',
      body: [
        'We may update this policy as the Service changes. The new version will appear on this page with a new effective date. Questions about this policy can be sent through the [issue tracker](https://github.com/devanshbhatt213-png/kinship-crm/issues).',
      ],
    },
  ],
}
