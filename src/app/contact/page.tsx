import type { Metadata } from 'next'
import ContactClient from '@/components/marketing/ContactClient'

export const metadata: Metadata = {
  title: 'Contact Us · Booragoon WA Headquarters & Direct Enquiries | Hoodee',
  description:
    'Contact Hoodee / Perth Metal Industries at 19A Shields Crescent, Booragoon WA. Call 0493 717 553, email sales@hoodee.com.au, or use our pre-filled enquiry form.',
}

export default function ContactPage() {
  return <ContactClient />
}
