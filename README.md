This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Contact email

The contact form sends messages through Resend. Set these environment variables for local development and deployment:

```bash
RESEND_API_KEY=your_resend_api_key
RESEND_FROM_EMAIL=Community <contact@your-verified-domain.com>
CONTACT_TO_EMAIL=admin@laconchitabeach.com
```

Use a sender address on a domain verified in Resend. Keep the API key out of source control.
Contact form submissions are also saved in MongoDB and available under Admin → Emails.
New resident registration requests are emailed to `CONTACT_TO_EMAIL` and can be approved or denied from Admin → Profiles.

## Zoho inbox

Admin → Emails shows the latest 50 messages from the Zoho Inbox using a read-only IMAP connection. Replies are sent through Zoho SMTP, and deleting an inbox message moves it to Zoho Trash (so IMAP write access is required for that action). Enable IMAP for the Zoho mailbox. The IMAP host defaults to the Zoho SMTP host with its `smtp` prefix changed to `imap` (or `smtppro.zoho.com` if no SMTP host is configured); override it if Zoho specifies a different host for your account:

```bash
ZOHO_IMAP_HOST=your-account-imap-host
```

The inbox connection uses port 993 and reuses `ZOHO_SMTP_USER` and `ZOHO_SMTP_PASSWORD` when `ZOHO_IMAP_USER` and `ZOHO_IMAP_PASSWORD` are not set. Admin replies use the IMAP-specific credentials first for Zoho SMTP authentication, falling back to the SMTP credentials. Set `ZOHO_IMAP_PORT` only if your account uses a different secure IMAP port, and keep mailbox credentials out of source control.

If Zoho rejects the SMTP credentials for IMAP, set `ZOHO_IMAP_USER` to the full mailbox address and `ZOHO_IMAP_PASSWORD` to a Zoho app-specific password. Do not paste passwords into the admin page or chat.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
