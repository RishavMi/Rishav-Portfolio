export const LINKEDIN_URL = 'https://www.linkedin.com/in/rishav-mishra-06a242164'

export const CONTACT_EMAIL =
  import.meta.env.VITE_CONTACT_EMAIL || 'rishavmishra1@gmail.com'

export const BOOKING_LINK = (
  import.meta.env.VITE_BOOKING_LINK ||
  'https://calendly.com/rishavmishra1/discovery-call-with-rishav'
).trim()

export const EMAILJS = {
  serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID || 'service_g1vypdw',
  templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID || 'template_pbcemh4',
  publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY || 'K8gBnr68CM5_rPNMS',
}

export const MEETING_WINDOWS = [
  { id: 'Morning', label: 'Morning', detail: '8:00–11:00' },
  { id: 'Midday', label: 'Midday', detail: '11:00–2:00' },
  { id: 'Afternoon', label: 'Afternoon', detail: '2:00–5:00' },
]

export const PROJECT_TYPES = [
  'AI workflow & ops automation',
  'Personal or team AI adoption setup',
  'Custom AI assistant or internal tool',
  'Rapid web app or MVP',
  'Other',
]
