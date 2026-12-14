import type { Metadata } from 'next'
import FinishesClient from '@/components/marketing/FinishesClient'

export const metadata: Metadata = {
  title: 'Colours, Lead Times & Australia-Wide Delivery · Hoodee',
  description:
    'Explore Dulux, Colorbond & Weathered Corten finishes, Booragoon WA fabrication lead times, and Perth WA + Australia-wide flat-pack shipping.',
}

export default function FinishesPage() {
  return <FinishesClient />
}
