# Security Policy

Kinship stores contacts, notes, deals and files for its users, so we take
reports seriously.

## Report a vulnerability privately

Do not open a public issue, pull request or discussion for a security problem.

Use GitHub's private vulnerability reporting for this repository:

**https://github.com/devanshbhatt213-png/kinship-crm/security/advisories/new**

Please include:

- A short description of the issue and its impact.
- Steps to reproduce, or a proof of concept.
- Affected URLs, commit or version, and browser if relevant.
- Any suggested fix or mitigation.

Never include real user data, access tokens, cookies or secrets in a report.
Use test accounts and redact values where possible.

## Scope

In scope:

- The public site at `https://devanshbhatt213-png.github.io/kinship-crm/` and
  the legal pages.
- The `/api/*` endpoints and `/app/*` workspace when deployed with the
  Cloudflare Worker backend.
- Authentication and session handling, authorization between accounts, file
  access, and cross-site request protections.

Out of scope:

- Denial of service through bulk traffic or resource exhaustion.
- Reports from automated scanners without a demonstrated impact.
- Missing hardening headers that do not create an exploitable issue.
- Social engineering of the operator or users.

## What to expect

Reports are reviewed as capacity allows, normally within a few business days.
If the report is valid, we will work on a fix and coordinate disclosure with
you through the private advisory. Please give us a reasonable window to fix the
issue before publishing details.

## Safe harbour

We will not pursue legal action against researchers who act in good faith,
avoid privacy violations and service disruption, and give us time to respond
before disclosure.

## Supported versions

This is a single-branch project. Security fixes land on `main`; there are no
separately maintained release branches.
