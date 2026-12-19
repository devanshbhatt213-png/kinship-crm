import type { LegalDocument } from './types'

export const legalNotice: LegalDocument = {
  slug: 'legal-notice',
  title: 'Legal Notice and Disclaimers',
  shortTitle: 'Legal Notice',
  icon: 'notice',
  summary: 'Website operator details, intellectual property, copyright complaints and general disclaimers.',
  plain:
    'Kinship owns the website, brand and software. The records shown in product previews are examples. Nothing on the site is professional advice. To report copyright infringement, contact us privately through GitHub and follow the notice steps below.',
  sections: [
    {
      id: 'operator',
      heading: 'Website operator',
      body: [
        'The Kinship website and workspace are operated by the owner of the [devanshbhatt213-png](https://github.com/devanshbhatt213-png) GitHub account ("Kinship", "we", "us" or "our"). You can contact us through the [Kinship issue tracker](https://github.com/devanshbhatt213-png/kinship-crm/issues). For formal notices, open a minimal issue with the subject "Legal notice" and ask for a private channel. Do not include confidential information in a public issue.',
      ],
    },
    {
      id: 'ip',
      heading: 'Intellectual property',
      body: [
        '© 2026 Kinship. All rights reserved. The Kinship name, logo, website design, text, graphics, interface and software are owned by us or our licensors and are protected by copyright, trademark and other laws.',
        'You may view and print public pages for personal, non-commercial reference. You may not reproduce, modify, distribute, frame, scrape or use them commercially without our written permission, except where the law expressly allows it. Nothing on this website gives you a licence to use the Kinship name or logo.',
      ],
    },
    {
      id: 'sample',
      heading: 'Sample data and examples',
      body: [
        'The product previews on this website use illustrative sample records, including fictional contact names, companies, deal values and tasks. They are not real customers, endorsements or performance claims. Features shown in previews may change as the Service develops.',
      ],
    },
    {
      id: 'no-advice',
      heading: 'No professional advice',
      body: [
        'The content of this website and the legal center is provided for general information about Kinship. It is not legal, financial, tax, accounting or other professional advice, and you should not rely on it as such. Laws differ between countries and change over time. If you need advice about your own situation, consult a qualified professional.',
      ],
    },
    {
      id: 'links',
      heading: 'External links',
      body: [
        'The website may link to third-party sites or services such as GitHub, Google, OpenAI, Cloudflare or Freebuff. We do not control those sites and are not responsible for their content, security or privacy practices. A link does not mean we endorse the site or its operator.',
      ],
    },
    {
      id: 'dmca',
      heading: 'Copyright complaints',
      body: [
        'If you believe content on this website or in our public repository infringes your copyright, please tell us. You can use GitHub\'s copyright takedown process for repository content, or contact us privately through the [issue tracker](https://github.com/devanshbhatt213-png/kinship-crm/issues) with the subject "Copyright notice" and ask for a private channel.',
        'A useful notice includes:',
        [
          'your name, address, telephone number and email address;',
          'identification of the copyrighted work you say has been infringed;',
          'the URL or exact location of the material you say is infringing;',
          'a statement that you have a good-faith belief the use is not authorised by the owner, its agent or the law;',
          'a statement, under penalty of perjury or its equivalent, that the information in your notice is accurate and that you are the owner or authorised to act for the owner;',
          'your physical or electronic signature.',
        ],
        'We may remove or disable access to material we believe in good faith is infringing, and we may notify the person who posted it. If you believe your material was removed by mistake, you can send a counter-notice with similar details. We may close accounts of repeat infringers. We may share your notice with the person who posted the content and with GitHub as needed to process it.',
      ],
    },
    {
      id: 'feedback',
      heading: 'Feedback and public issues',
      body: [
        'If you send feedback or suggestions, you allow us to use them without obligation to you. Do not include confidential information, trade secrets or another person\'s personal data in a public issue, pull request or discussion. Public contributions to the repository may be visible, copied and indexed by others.',
      ],
    },
    {
      id: 'disclaimers',
      heading: 'Disclaimers and liability',
      body: [
        'The website and Service are provided "as is" and "as available", subject to our [Terms of Service](/legal/terms), which contain important disclaimers and limits on liability. Nothing in this notice excludes liability that cannot be excluded by law, including your mandatory consumer rights.',
      ],
    },
    {
      id: 'language',
      heading: 'Language',
      body: [
        'We write our public pages and policies in English. If we provide a translation, the English version controls to the extent permitted by law. Headings are for convenience only.',
      ],
    },
    {
      id: 'contact',
      heading: 'Contact',
      body: [
        'For any question about this notice, contact us through the [Kinship issue tracker](https://github.com/devanshbhatt213-png/kinship-crm/issues). We will try to respond within a reasonable time.',
      ],
    },
  ],
}
