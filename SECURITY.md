# Security

Cloud in Motion keeps names, e-mail addresses and progress for the people who use it, so a security problem matters even on a free site.

## Report a problem

Please report it privately: open [a security advisory](https://github.com/SihanUdayaratna03/cloud-in-motion/security/advisories/new) on this repository. Do not open a public issue, and do not post the details anywhere until the problem is fixed.

Say what you found, how to see it happen, and what somebody could do with it. You get an answer within a week.

## What is in scope

- The site, https://cloud-in-motion.vercel.app
- Its API, https://cloud-in-motion-api.vercel.app

Please test only with your own account and your own certificates. Do not read or change the data of others, do not flood the site, and do not try to break the hosting of Vercel, Neon or Google.

## How the site protects people

- A strict Content Security Policy: the site runs only its own scripts, talks only to its own API, and with Trusted Types the browser refuses to turn text into code.
- Sign-in is only through Google. The API checks every ID token against Google's keys, the client id, its age, a verified e-mail address and a nonce that it gave out once.
- Names, e-mail addresses and progress are encrypted in the database (AES-256-GCM), each with a key that the database does not hold. The key of an account also needs a secret of the server.
- Every request to the API is limited per hour, for each address and for everybody together where rows are added, and only a fingerprint of the address is kept, for a day.
