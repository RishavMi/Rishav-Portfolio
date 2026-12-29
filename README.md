# Rishav Mishra — AI adoption & workflow automation

Consulting site for [rishavmishra.com](https://rishavmishra.com), focused on practical AI adoption, workflow automation, and digital systems for individuals, founders, and small businesses worldwide.

Career history lives on [LinkedIn](https://www.linkedin.com/in/rishav-mishra-06a242164). The site is organized around a free AI automation audit, services, case studies, a short enquiry form, and a discovery call.

## Local development

```bash
npm install
npm run dev
```

`npm run dev` serves the site and `/api/lead`. Leave the server-only lead env vars empty to confirm integrations skip cleanly.

## Production build

```bash
npm run lint
npm run build
npm run preview
```

`npm run build` creates the Vite production bundle, then pre-renders `/` and `/audit` into static HTML so crawlers can read both pages without executing JavaScript.

## Configuration

Copy `.env.example` to `.env` if you need to override defaults.

| Variable | Purpose |
| --- | --- |
| `VITE_EMAILJS_SERVICE_ID` | EmailJS service ID used by the browser fallback |
| `VITE_EMAILJS_TEMPLATE_ID` | EmailJS template ID used by the browser fallback |
| `VITE_EMAILJS_PUBLIC_KEY` | EmailJS public key used by the browser fallback |
| `VITE_CONTACT_EMAIL` | Mailto fallback address |
| `VITE_BOOKING_LINK` | Calendly URL for every Book a call CTA |
| `LEADS_SHEET_WEBHOOK_URL` | Google Apps Script web-app URL |
| `LEADS_SHEET_SECRET` | Shared secret checked by the Apps Script |
| `TELEGRAM_BOT_TOKEN` | Telegram bot token for instant alerts |
| `TELEGRAM_CHAT_ID` | Telegram chat that should receive alerts |
| `EMAILJS_SERVICE_ID` | Server-side EmailJS service ID |
| `EMAILJS_TEMPLATE_ID` | Server-side notification template |
| `EMAILJS_PUBLIC_KEY` | Server-side EmailJS public key |
| `EMAILJS_PRIVATE_KEY` | EmailJS private key for REST sends |
| `EMAILJS_AUTOREPLY_TEMPLATE_ID` | Optional thank-you template sent to the lead |

Every server integration is skipped when its env var is missing. Forms POST to `/api/lead` first. If that API cannot notify Rishav by EmailJS, the browser still sends the existing EmailJS notification. If both fail, the form shows the email address and Calendly link.

## Lead capture setup

### 1. Google Sheet + Apps Script

1. Create a Google Sheet and rename the first tab to `Leads`.
2. Open **Extensions → Apps Script**.
3. Replace the default code with `scripts/leads-apps-script.gs` and save.
4. Open **Project Settings → Script properties** and add `LEADS_SHEET_SECRET` with a long random string.
5. Click **Deploy → New deployment → Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
6. Copy the web app URL.

### 2. Vercel environment variables

In the `rishav-portfolio` project, add these for Production and Preview:

- `LEADS_SHEET_WEBHOOK_URL` = the Apps Script web app URL
- `LEADS_SHEET_SECRET` = the same secret stored in Apps Script
- `TELEGRAM_BOT_TOKEN`
- `TELEGRAM_CHAT_ID`
- `EMAILJS_SERVICE_ID` = `service_g1vypdw`
- `EMAILJS_TEMPLATE_ID` = `template_pbcemh4`
- `EMAILJS_PUBLIC_KEY` = the EmailJS public key
- `EMAILJS_PRIVATE_KEY` = EmailJS Account → API keys → Private Key
- `EMAILJS_AUTOREPLY_TEMPLATE_ID` = the thank-you template ID, after you create it

Redeploy after saving the variables.

### 3. Telegram bot

1. In Telegram, open [@BotFather](https://t.me/BotFather) and send `/newbot`.
2. Copy the bot token into `TELEGRAM_BOT_TOKEN`.
3. Start a chat with the new bot and send any message.
4. Open `https://api.telegram.org/bot<token>/getUpdates` and copy the `chat.id` value into `TELEGRAM_CHAT_ID`.

### 4. EmailJS thank-you email

The free plan allows about 200 sends a month. A notification plus a thank-you uses two sends.

Create a second EmailJS template for the lead:

- **To email:** `{{email}}`
- **Reply-to:** `rishavmishra1@gmail.com`
- **Subject:** `{{title}}`
- **Body:** include `{{name}}`, `{{message}}`, `{{report_summary}}`, and `{{calendly_link}}`

Then either:

1. Put that template ID in `EMAILJS_AUTOREPLY_TEMPLATE_ID`, **or**
2. Open the existing notification template `template_pbcemh4`, go to the **Auto-Reply** tab, link the thank-you template, and save.

Use one of those two options, not both, or the lead will receive two thank-you emails. Auto-Reply also uses an extra send from the monthly quota.

If EmailJS blocks server REST calls, enable API access for non-browser applications in the EmailJS account security settings and add `EMAILJS_PRIVATE_KEY`.

## Forms

The enquiry form is two steps. Step 1 sends name, email, and the time-consuming task immediately. Step 2 is optional and sends phone, company, website, time zone, meeting window, and service interest as a follow-up linked by lead ID.

The audit lives at `/audit`. Visitors answer seven questions, see a preview, then enter name and email to unlock the full report on the page.
