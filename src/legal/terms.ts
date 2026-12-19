import type { LegalDocument } from './types'

export const terms: LegalDocument = {
  slug: 'terms',
  title: 'Terms of Service',
  shortTitle: 'Terms of Service',
  icon: 'terms',
  summary: 'The rules for using Kinship, what you own, what we promise, and how disputes are handled.',
  plain:
    "Kinship is a free, single-account CRM workspace with an optional AI agent, funded by optional ads on its public pages. You own your content and you are responsible for having the right to store it. Use the Service lawfully, keep your own backups, check AI replies before relying on them, and understand that the Service is provided as-is with limits on liability.",
  sections: [
    {
      id: 'agreement',
      heading: 'Agreement to these Terms',
      body: [
        'These Terms of Service ("Terms") are an agreement between you and the operator of Kinship ("Kinship", "we", "us" or "our"), the owner of the [devanshbhatt213-png](https://github.com/devanshbhatt213-png) GitHub account. They govern your use of the Kinship website, the signed-in workspace and related services (together, the "Service").',
        'By using the Service, you agree to these Terms. If you do not agree, do not use the Service. If you use the Service for an organisation, you confirm that you have authority to accept these Terms for it.',
        'Our [Privacy Policy](/legal/privacy), [Cookie Policy](/legal/cookies), [Acceptable Use Policy](/legal/acceptable-use), [Security Policy](/legal/security), [Data Processing Addendum](/legal/dpa) and [Legal Notice](/legal/legal-notice) form part of these Terms.',
      ],
    },
    {
      id: 'eligibility',
      heading: 'Who may use the Service',
      body: [
        'You must be at least 16 years old, and old enough to enter into a binding contract in your country, to use the Service. You must use the Service only for lawful purposes and in a way that does not harm Kinship, other users or third parties.',
      ],
    },
    {
      id: 'service',
      heading: 'The Service',
      body: [
        'Kinship is a single-account customer relationship management workspace. It lets you keep contacts, companies, deals, tasks, notes and files together. Sign-in is provided through Sign in with Google. An optional AI agent can answer questions about your records and, when you ask, create tasks, add notes or move a deal stage.',
        'Kinship is currently free to use. The public pages may show Google ads to support the free Service; you can allow or turn off ads on those pages at any time, and ads never appear in the signed-in workspace. We may add, change, limit or remove features, or stop offering the Service, at any time. We do not promise that the Service will always be available, uninterrupted or error-free, and we do not offer a service level agreement unless we agree to one separately in writing.',
        'We may suspend the Service for maintenance, security or legal reasons. We will try to give reasonable notice when practical.',
      ],
    },
    {
      id: 'accounts',
      heading: 'Your account and security',
      body: [
        'You need a Google account to access the workspace. You are responsible for your Google account and for keeping your sign-in details secure. Do not share your account or let another person use it. Tell us promptly if you believe your account or workspace has been compromised.',
        'You are responsible for activity carried out through your account, except where that activity is caused by our breach of these Terms or by something outside your control.',
      ],
    },
    {
      id: 'your-content',
      heading: 'Your content and data',
      body: [
        'You keep ownership of the content you put in the workspace, including contacts, companies, deals, notes, tasks and files ("Your Content"). You give us a limited, worldwide, non-exclusive, royalty-free licence to host, store, copy, process, transmit and display Your Content only as needed to provide, secure and support the Service. This licence ends when Your Content is deleted, except for backup copies that expire on their normal cycle and content we must keep by law.',
        'You are responsible for Your Content. You confirm that you have the rights and lawful basis needed to add it, including any personal data about your contacts. If you are a business using Kinship for customer data, you are the controller of that data and must give any notices and obtain any consents the law requires. Do not add sensitive personal data, such as government identifiers, financial account numbers, health records, biometric data, passwords or children\'s data, unless you have a lawful basis and appropriate safeguards. Kinship is not designed for that information.',
        'We do not use Your Content for advertising or to train AI models. When you use the AI agent, we send your message, recent chat history and the records the agent looks up to Groq to generate a reply; under Groq\'s services agreement, that data is not used to train or fine-tune its models. The agent acts only on your workspace and only makes changes you ask for. We do not review Your Content except when needed to investigate a reported violation, keep the Service secure, or comply with law.',
        'Keep independent copies of anything important. The Service is not a backup service.',
      ],
    },
    {
      id: 'acceptable-use',
      heading: 'Acceptable use',
      body: [
        'Your use of the Service must follow our [Acceptable Use Policy](/legal/acceptable-use), which is part of these Terms. In short, do not use Kinship to break the law, harm others, infringe rights, send spam, spread malware, access another person\'s data, or interfere with the Service.',
      ],
    },
    {
      id: 'third-parties',
      heading: 'Third-party services',
      body: [
        'The Service relies on third-party services, including Google for sign-in and for optional AdSense ads on public pages, Groq for AI agent replies, Cloudflare for hosting, database and file storage, and Freebuff Sites for hosting the Worker deployment. Your use of those services may be subject to their own terms and privacy policies. We are not responsible for third-party services, and links to them do not mean we endorse them.',
      ],
    },
    {
      id: 'fees',
      heading: 'Fees',
      body: [
        'Kinship is offered without charge and is supported by optional Google ads on its public pages. You can turn ads off at any time, and ads are never shown in the signed-in workspace. If we introduce paid features, we will tell you clearly before they take effect. We will not charge you unless you agree to the price and terms for those features.',
      ],
    },
    {
      id: 'ip',
      heading: 'Intellectual property',
      body: [
        'Kinship, the Kinship name and logo, the website, the workspace design, and the software behind the Service are owned by us or our licensors and are protected by intellectual property laws. We give you a limited, revocable, non-exclusive, non-transferable right to use the Service in accordance with these Terms.',
        'You may not copy, modify, distribute, sell, sublicense, rent, reverse engineer or scrape the Service, or use it to build a competing product or dataset, except to the extent the law expressly allows it and you cannot validly waive that right. If you send us feedback or suggestions, you allow us to use them without obligation to you.',
      ],
    },
    {
      id: 'disclaimers',
      heading: 'Disclaimers',
      body: [
        'To the fullest extent permitted by law, the Service is provided "as is" and "as available". We disclaim all warranties, whether express, implied or statutory, including implied warranties of merchantability, fitness for a particular purpose, title, accuracy and non-infringement. We do not warrant that the Service will be uninterrupted, secure or error-free, or that data will not be lost or altered.',
        'Information on the website, including sample records, product descriptions and legal documents, is provided for general information only and is not legal, financial, tax or other professional advice. The sample contacts, companies and deals shown on the website are illustrative.',
        'AI agent replies are generated automatically and can be wrong, incomplete or out of date. They are not professional advice. Check important details before you act on a reply, and review any task, note or deal change the agent makes at your request.',
        'Nothing in these Terms excludes or limits a warranty or right that cannot lawfully be excluded or limited, including your mandatory consumer rights.',
      ],
    },
    {
      id: 'liability',
      heading: 'Limitation of liability',
      body: [
        'To the fullest extent permitted by law, we will not be liable for any indirect, incidental, special, consequential or punitive damages, or for any loss of profits, revenue, goodwill, opportunity, data or business interruption, arising out of or relating to your use of or inability to use the Service.',
        'To the fullest extent permitted by law, our total aggregate liability for all claims relating to the Service in any 12-month period will not exceed the greater of (a) the amount you paid us for the Service in that period, or (b) US$100. Because Kinship is currently free, this amount will usually be US$100.',
        'These limits do not apply to liability that cannot be limited by law, including liability for death or personal injury caused by negligence, fraud or wilful misconduct, or gross negligence. Some countries do not allow certain exclusions, so parts of this section may not apply to you.',
      ],
    },
    {
      id: 'indemnity',
      heading: 'Indemnity',
      body: [
        'To the extent permitted by law, you agree to defend, indemnify and hold harmless the operator of Kinship from third-party claims, liabilities, damages, losses and reasonable costs (including legal fees) arising from: (a) Your Content; (b) your breach of these Terms or applicable law; (c) your processing of personal data about your contacts; or (d) your misuse of the Service. We will tell you about a covered claim, let you control its defence where reasonable, and may join in with our own counsel. You may not settle a claim in a way that admits fault on our part without our written consent.',
      ],
    },
    {
      id: 'termination',
      heading: 'Suspension and termination',
      body: [
        'You may stop using the Service at any time and clear your workspace in Settings. We may suspend or end your access if we reasonably believe you have broken these Terms, created a legal or security risk, or if we must do so by law. Where practical, we will give notice and a chance to fix the issue before ending access.',
        'When access ends, your right to use the Service stops. We may delete workspace data after a reasonable period, unless the law requires us to keep it or we agree otherwise in writing. Sections that by their nature should survive termination, including ownership, disclaimers, liability limits, indemnity and governing law, will survive.',
      ],
    },
    {
      id: 'changes',
      heading: 'Changes to these Terms',
      body: [
        'We may update these Terms from time to time. We will post the updated version on this page with a new effective date. If a change is material, we will give reasonable notice on the website or in the workspace. If you keep using the Service after the new Terms take effect, you accept them. If you do not agree, stop using the Service.',
      ],
    },
    {
      id: 'law',
      heading: 'Governing law and disputes',
      body: [
        'These Terms are governed by the laws of the country in which the operator of Kinship resides, without regard to conflict-of-law rules. Before starting a formal claim, please contact us through the [issue tracker](https://github.com/devanshbhatt213-png/kinship-crm/issues) and give us 30 days to try to resolve the dispute informally.',
        'Subject to the paragraph below, the courts of the operator\'s country of residence will have jurisdiction over disputes. If you are a consumer, you keep the benefit of any mandatory protections under the laws of your country of residence, including any right to bring proceedings in your local courts. Nothing in these Terms prevents either party from seeking urgent injunctive relief to protect its rights.',
      ],
    },
    {
      id: 'general',
      heading: 'General',
      body: [
        'If any part of these Terms is found invalid or unenforceable, the rest remains in effect. A failure to enforce a provision is not a waiver. You may not assign these Terms without our consent; we may assign them as part of a reorganisation or transfer of the project, provided this does not reduce your rights. These Terms, together with the policies listed above, are the entire agreement between you and us about the Service. Events beyond our reasonable control may delay or prevent performance. Headings are for convenience only. Where these Terms are provided in more than one language, the English version controls.',
      ],
    },
    {
      id: 'contact',
      heading: 'Contact',
      body: [
        'Questions about these Terms can be sent through the [Kinship issue tracker](https://github.com/devanshbhatt213-png/kinship-crm/issues). Please open a minimal issue asking for a private channel if your message contains confidential information.',
      ],
    },
  ],
}
