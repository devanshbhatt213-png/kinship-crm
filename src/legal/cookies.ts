import type { LegalDocument } from './types'

export const cookies: LegalDocument = {
  slug: 'cookies',
  title: 'Cookie Policy',
  shortTitle: 'Cookie Policy',
  icon: 'cookies',
  summary: 'The small number of cookies and browser storage keys Kinship uses, and how to control them.',
  plain:
    'Kinship uses cookies only to sign you in and keep the Service secure. We do not use analytics, advertising or social media tracking cookies. Your browser also stores one setting so the cookie notice stays closed after you dismiss it.',
  sections: [
    {
      id: 'scope',
      heading: 'What this policy covers',
      body: [
        'This Cookie Policy explains how Kinship uses cookies and similar technologies, such as browser local storage, on the public website and in the signed-in workspace. It should be read with our [Privacy Policy](/legal/privacy).',
      ],
    },
    {
      id: 'what-are',
      heading: 'What cookies and local storage are',
      body: [
        'Cookies are small text files that a website stores in your browser. They can remember that you are signed in, help protect forms from forgery, and keep a site working securely. Local storage is a similar browser feature that keeps small values on your device until you clear your browser data. Local storage values are not sent to a server unless the website code chooses to read them.',
      ],
    },
    {
      id: 'cookies-we-use',
      heading: 'What Kinship uses',
      body: [
        '**Sign-in cookies (essential).** When you choose "Continue with Google", Kinship sets a short-lived cookie named `kinship_oauth` to protect the sign-in flow, and a session cookie named `kinship_session` after sign-in to keep you signed in for up to 30 days. Both are HttpOnly and SameSite=Lax and are sent only to the Kinship site. Without them, the workspace cannot work. Google also sets its own cookies on its sign-in pages during the flow.',
        '**Cookie notice preference (local storage).** When you dismiss the cookie notice, your browser stores the key `kinship-cookie-notice-v1` in local storage so the notice does not appear on every page. This value stays in your browser until you clear site data. It is a simple preference, not a tracking identifier.',
        '**Security and routing cookies (essential).** Our hosting provider may set strictly necessary cookies or similar tokens to route requests, balance load and block malicious traffic. These help keep the Service available and secure.',
      ],
    },
    {
      id: 'no-tracking',
      heading: 'What we do not use',
      body: [
        'Kinship does not use analytics cookies, advertising cookies, social media pixels, cross-site tracking, device fingerprinting or session recording. We do not sell cookie data. Because we do not track you across other websites, there is no cross-site tracking to switch off when your browser sends a "Do Not Track" signal.',
      ],
    },
    {
      id: 'controls',
      heading: 'Your choices',
      body: [
        'Essential cookies are needed for sign-in and security, so we do not ask for consent where the law does not require it. We show a notice instead. You can block or delete cookies and local storage in your browser settings. If you block sign-in cookies, you will not be able to use the workspace. Clearing local storage brings back the cookie notice.',
        'For more information about cookies and your choices, visit your browser help pages or a regulator such as the UK Information Commissioner\'s Office or the US Federal Trade Commission.',
      ],
    },
    {
      id: 'third-parties',
      heading: 'Third parties',
      body: [
        'Google provides Sign in with Google and sets cookies on its own sign-in pages as part of that flow. Cloudflare provides hosting and security. Their use of data is described in their own privacy and cookie policies. We do not control third-party cookies, so please review those policies.',
      ],
    },
    {
      id: 'changes',
      heading: 'Changes and contact',
      body: [
        'We will update this policy if our use of cookies changes. If we ever want to add non-essential cookies, we will ask for your consent first where the law requires it.',
        'Questions can be sent through the [Kinship issue tracker](https://github.com/devanshbhatt213-png/kinship-crm/issues).',
      ],
    },
  ],
}
