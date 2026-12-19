import type { LegalDocument } from './types'

export const privacy: LegalDocument = {
  slug: 'privacy',
  title: 'Privacy Policy',
  shortTitle: 'Privacy Policy',
  icon: 'privacy',
  summary: 'What we collect, why we collect it, who helps us run Kinship, and how to exercise your privacy rights.',
  plain:
    'We collect only what Kinship needs to work: your Google sign-in details, the details you add during onboarding, the records you put in your workspace and, if you use the AI agent, your chat messages. We do not sell your data. Ads appear on public pages only, after you choose to allow them, and never in your workspace. We do not use workspace content to train AI models. You can clear your workspace in Settings.',
  sections: [
    {
      id: 'who-we-are',
      heading: 'Who we are and what this policy covers',
      body: [
        'Kinship is a quiet CRM made of a public website and a signed-in workspace (the "Service"). The Service is operated by the owner of the [devanshbhatt213-png](https://github.com/devanshbhatt213-png) GitHub account ("Kinship", "we", "us" or "our"). This policy explains how we handle personal data when you visit the website, sign in or use the workspace.',
        'If you use Kinship to manage contacts for a business or another organisation, you may be the "controller" of that contact data and we act as your "processor". Our [Data Processing Addendum](/legal/dpa) covers that role. If you use Kinship for yourself, we handle your workspace data as described here.',
        'This policy does not cover third-party websites or services, including Google, Groq, Cloudflare, Freebuff Sites and GitHub. They have their own privacy policies.',
      ],
    },
    {
      id: 'data-we-collect',
      heading: 'Personal data we collect',
      body: [
        '**Account data.** Sign in with Google shares your name, email address, profile photo (if your Google account has one), account identifier and whether your email is verified. We do not receive or store your Google password.',
        '**Onboarding details.** After your first sign-in you tell us your full name, company or organisation, role, team size and, optionally, a short goal. You can change these in Settings at any time.',
        '**Workspace content.** This is the information you add to Kinship: workspace name; contacts (such as names, email addresses, phone numbers, job titles, status and profile photos); companies; deals; tasks; notes, calls, emails and meetings you log; files or images you attach; and the messages you exchange with the AI agent.',
        '**AI agent processing.** When you send a message to the AI agent, we send that message, recent chat history, your onboarding details and the workspace records the agent looks up to Groq to generate a reply. Under Groq\'s services agreement, Groq does not use inputs or outputs to train or fine-tune its models, and Zero Data Retention is enabled for inference requests, so Groq does not store those inputs or outputs. The agent only looks up records in your own workspace.',
        '**Technical data.** Our hosting provider processes standard request data such as IP address, browser and device type, requested URL, timestamps and security events. Kinship sets session cookies to keep you signed in. See the [Cookie Policy](/legal/cookies).',
        '**Advertising data on public pages (opt-in).** If you visit a public page and choose "Allow ads", Google AdSense may load and may store or read cookies and device identifiers in your browser to show ads, limit how often you see them, detect invalid traffic and report aggregated performance. We request non-personalized ads and never send your workspace data to Google. If you do not allow ads, the ad script does not load. See the [Cookie Policy](/legal/cookies).',
        '**Messages you send us.** If you contact us through GitHub, we receive the information you include, such as your GitHub username and message. Public issues are visible to everyone, so do not put personal or confidential information in one.',
        'Do not add sensitive personal data to Kinship. This includes government identifiers, financial account numbers, health records, biometric data, precise location, passwords or data about children. The Service is not designed for that information.',
      ],
    },
    {
      id: 'how-we-use',
      heading: 'How we use personal data',
      body: [
        'We use personal data only to:',
        [
          'provide, run, secure and maintain the Service, including signing you in, storing and displaying your records, and handling files you attach;',
          'answer your AI agent requests and carry out the actions you ask it to take;',
          'keep your workspace separate from other accounts and prevent fraud, abuse and security incidents;',
          'respond to your questions, reports and legal requests;',
          'show Google ads on public pages when you allow them, measure aggregated ad performance and prevent invalid ad traffic;',
          'comply with applicable law and enforce our [Terms of Service](/legal/terms);',
          'understand and fix technical problems using aggregated, non-identifying service health information.',
        ],
        'We do not sell personal data. We do not use workspace content for advertising or behavioural profiling, and we do not use it to train artificial intelligence models. Ads from Google AdSense appear on public pages only, only after you allow them, and we request non-personalized ads. Workspace data is never sent to advertising networks. Our AI provider processes agent requests only to generate replies and, under its services agreement, does not use that data to train or fine-tune its models. We do not make decisions about you with legal or similarly significant effects based solely on automated processing.',
      ],
    },
    {
      id: 'legal-bases',
      heading: 'Legal bases (EEA and UK)',
      body: [
        'If the General Data Protection Regulation or UK GDPR applies, we rely on these legal bases:',
        [
          '**Contract:** processing needed to provide the Service you ask for, such as keeping your workspace and files available.',
          '**Legitimate interests:** securing the Service, preventing abuse, keeping it reliable, and answering your messages. We balance these interests against your rights.',
          '**Legal obligation:** keeping or sharing data when the law requires it.',
          '**Consent:** where we ask for it, for example for Google ads on public pages. You can withdraw consent at any time without affecting earlier processing.',
        ],
      ],
    },
    {
      id: 'sharing',
      heading: 'Who we share data with',
      body: [
        'We share personal data only with providers that help us run Kinship, and only as needed:',
        [
          '**Google** provides Sign in with Google. It handles your account identity and sign-in, and receives standard sign-in data when you choose to continue with Google.',
          '**Google AdSense** shows ads on public pages when you allow them. It runs in your browser on those pages only, receives ad requests and may set or read cookies as described in our [Cookie Policy](/legal/cookies). It never receives workspace data.',
          '**Groq** hosts the AI models for the AI agent. It processes your prompts, relevant chat history and the workspace records the agent looks up in order to generate replies. Under Groq\'s services agreement, Groq does not use inputs or outputs to train or fine-tune its models, and Zero Data Retention is enabled for inference requests.',
          '**Cloudflare** hosts the Service and provides the database (D1), file storage (R2) and network security.',
          '**Freebuff Sites** hosts the Worker deployment and its environment secrets.',
          '**GitHub** hosts the public source code, public website files and issue tracker. Workspace data is not stored in the GitHub repository.',
          '**Authorities or advisers** when required by law, or to establish, exercise or defend legal claims.',
        ],
        'We may also share data if we reorganise or transfer the project, provided the recipient remains bound by this policy. Our current infrastructure providers act as our processors or subprocessors. See our [Data Processing Addendum](/legal/dpa) for more detail.',
        'We do not share workspace data with advertising networks, data brokers or social media trackers. Advertising cookies on public pages are set by Google in your browser only after you opt in, and we request non-personalized ads.',
      ],
    },
    {
      id: 'retention',
      heading: 'How long we keep data',
      body: [
        'We keep workspace content and AI chat messages while your workspace remains active and as needed to provide the Service. You can restore sample data or clear your workspace at any time in Settings. Clearing your workspace deletes its companies, contacts, deals, tasks, notes, file records and AI chat messages, and removes the stored files from Kinship’s storage. You can clear only the AI chat with New chat on the AI Agent page.',
        'Server logs and security records are kept for a limited period needed for security and troubleshooting, then deleted or overwritten under our providers’ standard cycles. Backup copies may remain for a limited period before they expire. We may keep limited records longer if the law requires it or to resolve disputes.',
        'To request deletion of your account-related data, contact us through the [project issue tracker](https://github.com/devanshbhatt213-png/kinship-crm/issues). Ask for a private channel before sharing any sensitive details. We may need to verify that you control the account.',
      ],
    },
    {
      id: 'security',
      heading: 'How we protect data',
      body: [
        'We use HTTPS, access controls, per-account data separation, same-origin checks for changes, and private cache rules for signed-in responses. Files are served through Kinship after we check that the signed-in account owns them. You can read more in our [Security Policy](/legal/security).',
        'No online service is completely secure. Please use a secure Google account, sign out on shared devices, and keep independent copies of important files.',
      ],
    },
    {
      id: 'transfers',
      heading: 'International data transfers',
      body: [
        'Google (including AdSense), Groq, Cloudflare, Freebuff Sites and GitHub operate globally, so personal data may be processed in countries other than your own, including the United States. Where required by law, we rely on appropriate safeguards such as the European Commission Standard Contractual Clauses or the UK International Data Transfer Addendum, together with our providers’ safeguards.',
      ],
    },
    {
      id: 'rights',
      heading: 'Your privacy rights',
      body: [
        'Depending on where you live, you may have the right to:',
        [
          'access the personal data we hold about you and receive a copy;',
          'correct personal data that is inaccurate or incomplete;',
          'delete personal data;',
          'restrict or object to processing;',
          'receive data you provided in a portable, machine-readable format;',
          'withdraw consent, where processing relies on consent;',
          'complain to your local data protection authority.',
        ],
        'You can turn ads off at any time with the Turn off ads button in the ad area on public pages. Turning ads off removes the ad unit, stops new ad requests and saves your choice in your browser.',
        'If you are a California resident, you also have the right to know what categories of personal information we collect and why, to request deletion or correction, to opt out of the sale or sharing of personal information, and to limit the use of sensitive personal information. We do not sell personal information. We do not share it for cross-context behavioural advertising unless you allow ads on public pages, and those ads are requested as non-personalized; you can turn ads off at any time. We do not knowingly collect sensitive personal information for inferring characteristics. We will not discriminate against you for exercising your rights.',
        'To use your rights, contact us through the [issue tracker](https://github.com/devanshbhatt213-png/kinship-crm/issues) and ask for a private channel. Do not post personal or account information publicly. You may use an authorised agent where the law allows it. If we refuse a request, you can ask us to reconsider and may have the right to appeal or complain to a regulator.',
        'If you are a contact in someone else’s Kinship workspace, please contact that workspace owner first. We will help them respond as described in our [Data Processing Addendum](/legal/dpa).',
      ],
    },
    {
      id: 'children',
      heading: 'Children',
      body: [
        'Kinship is not intended for anyone under 16, or under the minimum age for digital consent in their country if that age is higher. We do not knowingly collect personal data from children. Do not add children’s personal data to a workspace without a lawful basis and proper safeguards. If you believe a child has given us personal data, contact us and we will take appropriate steps to delete it.',
      ],
    },
    {
      id: 'changes',
      heading: 'Changes to this policy',
      body: [
        'We may update this policy as Kinship changes or the law changes. We will post the new version on this page with a new effective date. If a change is material, we will provide reasonable notice on the website or in the workspace before it takes effect. Where the law requires your consent, we will ask for it.',
      ],
    },
    {
      id: 'contact',
      heading: 'How to contact us',
      body: [
        'Questions, privacy requests or concerns can be sent through the [Kinship issue tracker](https://github.com/devanshbhatt213-png/kinship-crm/issues). Open a minimal issue asking for a private channel, and do not include personal or confidential information in the public issue itself.',
      ],
    },
  ],
}
