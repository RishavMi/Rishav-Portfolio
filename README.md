# Rishav Mishra — AI adoption & workflow automation

Consulting site for [rishavmishra.com](https://rishavmishra.com), focused on practical AI adoption, workflow automation, and digital systems for individuals, founders, and small businesses worldwide.

Career history lives on [LinkedIn](https://www.linkedin.com/in/rishav-mishra-06a242164). This site is organized around services, case studies, and a discovery call.

## Local development

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

`npm run build` creates the Vite production bundle, then pre-renders the React app into static HTML in `dist/index.html` so crawlers can read the page without executing JavaScript.

## Configuration

Copy `.env.example` to `.env` if you need to override defaults.

| Variable | Purpose |
| --- | --- |
| `VITE_EMAILJS_SERVICE_ID` | EmailJS service ID |
| `VITE_EMAILJS_TEMPLATE_ID` | EmailJS template ID |
| `VITE_EMAILJS_PUBLIC_KEY` | EmailJS public key |
| `VITE_CONTACT_EMAIL` | Mailto fallback address |
| `VITE_BOOKING_LINK` | Calendly URL for every Book a Discovery Call CTA |

**Book a 30-Min Discovery Call** opens `https://calendly.com/rishavmishra1/discovery-call-with-rishav` in a new tab. The contact section keeps a separate inquiry form for visitors who prefer to send a message.

The inquiry form keeps EmailJS compatibility with the existing template fields: `from_name`, `from_email`, `from_phone`, and `message`. Time zone, meeting window, company, and project type are included in the message body. Phone is optional and accepts international formats.
