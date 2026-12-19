import type { LegalDocument } from './types'

export const dpa: LegalDocument = {
  slug: 'dpa',
  title: 'Data Processing Addendum',
  shortTitle: 'Data Processing',
  icon: 'dpa',
  summary: 'Contract terms for businesses that use Kinship to process personal data about their contacts.',
  plain:
    'If you use Kinship for business contact data, you are the controller and Kinship is your processor. We process data only to run the Service, use listed subprocessors such as Google, Groq, Cloudflare and Freebuff Sites, help with data subject requests and breaches, and delete data when you clear it or leave.',
  sections: [
    {
      id: 'scope',
      heading: 'Scope and priority',
      body: [
        'This Data Processing Addendum ("DPA") applies when you use the Kinship workspace to process personal data on behalf of a business or another organisation. It forms part of our [Terms of Service](/legal/terms). If there is a conflict between this DPA and the Terms about processing of personal data, this DPA prevails.',
        'This DPA does not change the rights of individuals under data protection law, and it does not apply to the extent Kinship processes data for its own account administration, security or legal compliance.',
      ],
    },
    {
      id: 'roles',
      heading: 'Roles of the parties',
      body: [
        'You are the controller of the personal data you add to the workspace, or a processor acting for another controller. Kinship acts as your processor (or subprocessor, if you are a processor). You are responsible for having a lawful basis for the processing, providing required notices to data subjects and ensuring the data is accurate.',
        'Kinship is an independently operated project. Nothing in this DPA makes either party the agent, employee or partner of the other.',
      ],
    },
    {
      id: 'details',
      heading: 'Details of processing',
      body: [
        '**Subject matter:** providing the Kinship CRM workspace and related support.',
        '**Duration:** while your workspace is active, plus the limited period described in the retention section of our [Privacy Policy](/legal/privacy).',
        '**Nature and purpose:** storage, retrieval, organisation, searching, display, transmission, backup and deletion of workspace records to provide the Service, and, when you use the AI agent, sending your prompt, recent chat history and the records the agent looks up to Groq to generate a reply.',
        '**Categories of data subjects:** your contacts, leads, customers, clients, colleagues and other individuals whose data you choose to add.',
        '**Types of personal data:** identifiers, contact details, job titles, employer details, notes and communications you log, profile photos, files you attach, onboarding details about the workspace user and AI chat messages.',
        '**Sensitive data:** the Service is not intended for special category or sensitive personal data. Do not add it unless you have a lawful basis and suitable safeguards.',
        '**Frequency:** continuous while you use the Service.',
      ],
    },
    {
      id: 'instructions',
      heading: 'Our obligations',
      body: [
        'We will:',
        [
          'process personal data only on your documented instructions, which are these Terms, this DPA and your configuration and use of the Service, unless the law requires us to act otherwise (in which case we will tell you unless prohibited by law);',
          'send records to Groq for AI agent replies only when the workspace user sends an agent request, and only as needed to answer that request;',
          'tell you promptly if an instruction appears to break applicable data protection law;',
          'keep personnel and contractors who handle personal data bound by confidentiality and give access only where needed;',
          'take reasonable steps to make sure anyone processing personal data is reliable and trained as appropriate;',
          'assist you, at your reasonable request, in meeting your obligations under applicable data protection law, taking into account the nature of the processing and the information available to us.',
        ],
      ],
    },
    {
      id: 'security',
      heading: 'Security',
      body: [
        'We will maintain the technical and organisational measures described in our [Security Policy](/legal/security), taking into account the nature of the data and the risks. These include HTTPS, per-account data separation, same-origin checks on changes, private API caching rules, ownership checks for files and server-side credentials.',
        'We may update the measures as long as the overall level of protection does not materially decrease. You are responsible for your own account, devices and any data you export or copy outside the Service.',
      ],
    },
    {
      id: 'subprocessors',
      heading: 'Subprocessors',
      body: [
        'You authorise us to use these subprocessors:',
        [
          '**Google** for Sign in with Google and account authentication.',
          '**Groq** for generating AI agent replies. Prompts, relevant chat history and the records the agent looks up are sent to Groq and, under Groq\'s services agreement, are not used to train or fine-tune its models. Zero Data Retention is enabled for inference APIs.',
          '**Cloudflare** for hosting, compute (Workers), database (D1) and file storage (R2).',
          '**Freebuff Sites** for hosting the Worker deployment and its environment secrets.',
          '**GitHub** for source code hosting, the public website and issue tracking. Workspace data is not stored there unless you choose to include it in a message or file you post.',
        ],
        'Google AdSense runs on the public website only after a visitor opts in. It does not process workspace personal data and is not a subprocessor for this DPA.',
        'We will give notice of any intended addition or replacement of a subprocessor that processes workspace personal data by updating this page before the change takes effect. You may object on reasonable data protection grounds. If we cannot accommodate the objection, you may stop using the affected Service. We impose data protection obligations on subprocessors that are no less protective than this DPA, and we remain responsible for their performance.',
      ],
    },
    {
      id: 'rights',
      heading: 'Data subject requests',
      body: [
        'If a data subject contacts you to exercise their rights, you can use the workspace tools to access, correct or delete most records and files. If a data subject contacts us directly, we will not respond to the request ourselves unless you ask us to or the law requires it. We will tell you promptly and help you respond using reasonable technical and organisational measures.',
      ],
    },
    {
      id: 'breach',
      heading: 'Personal data breaches',
      body: [
        'We will notify you without undue delay after becoming aware of a personal data breach affecting personal data we process for you. The notice will include the information we reasonably have at the time, such as what happened, the likely effects and the steps we are taking. We will help you meet your notification obligations where reasonable and will not make unnecessary delays. Notice is not an admission of fault.',
      ],
    },
    {
      id: 'transfers',
      heading: 'International transfers',
      body: [
        'Our subprocessors operate globally, so personal data may be processed outside your country, including in the United States. Where applicable law requires transfer safeguards, we rely on the European Commission Standard Contractual Clauses, the UK International Data Transfer Addendum or another lawful mechanism, together with our subprocessors\' safeguards.',
      ],
    },
    {
      id: 'audits',
      heading: 'Audits and information',
      body: [
        'We will make available the information reasonably needed to show that we meet this DPA, normally through written responses and public documentation such as our Security Policy. If a regulator or applicable law requires an audit, we will cooperate on reasonable terms, with reasonable confidentiality protections and at your cost. We do not offer on-site audits or formal certification reports.',
      ],
    },
    {
      id: 'deletion',
      heading: 'Return and deletion',
      body: [
        'You can delete individual records, clear the AI chat with New chat, clear the workspace in Settings, or ask us to delete workspace data through the [issue tracker](https://github.com/devanshbhatt213-png/kinship-crm/issues). On termination, we will delete workspace personal data on your instruction or after a reasonable period, unless the law requires us to keep it. Backup copies are deleted or overwritten on their normal cycle. We will confirm deletion in writing on reasonable request.',
      ],
    },
    {
      id: 'ccpa',
      heading: 'CCPA and CPRA terms',
      body: [
        'When you are a business and we act as a service provider under the California Consumer Privacy Act as amended by the CPRA, we will:',
        [
          'process personal information only for the business purposes described in this DPA and the Terms;',
          'not sell or share personal information;',
          'not retain, use or disclose personal information outside the direct business relationship or for a commercial purpose other than providing the Service;',
          'not combine personal information we receive from you with personal information from another source except as permitted by law;',
          'comply with applicable obligations and give you notice if we can no longer meet them;',
          'allow you to take reasonable and appropriate steps to stop or fix unauthorised use, and cooperate with audits as described above.',
        ],
      ],
    },
    {
      id: 'liability',
      heading: 'Liability',
      body: [
        'The liability limits and exclusions in our [Terms of Service](/legal/terms) apply to this DPA to the extent permitted by law. Nothing in this DPA limits liability that cannot be limited by applicable data protection law.',
      ],
    },
    {
      id: 'term',
      heading: 'Term, changes and contact',
      body: [
        'This DPA stays in effect for as long as we process personal data for you. We may update it to reflect changes in the Service or the law; the updated version will be posted on this page with a new effective date. Questions or instructions can be sent through the [Kinship issue tracker](https://github.com/devanshbhatt213-png/kinship-crm/issues). Ask for a private channel before sharing confidential information.',
      ],
    },
  ],
}
