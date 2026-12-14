import type { Metadata } from 'next'
import GalleryClient from '@/components/marketing/GalleryClient'

export const metadata: Metadata = {
  title: 'Real Installations Gallery · Perth & WA Architectural Sun Hoods',
  description:
    'Inspect real Hoodee architectural aluminium window hood installations across Perth, Booragoon, Cottesloe, City Beach, and regional WA.',
}

export default function GalleryPage() {
  return <GalleryClient />
}
