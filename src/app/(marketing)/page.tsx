import type { Metadata } from 'next'
import HomeClient from '@/components/marketing/HomeClient'

export const metadata: Metadata = {
  title: 'Hoodee | Architectural Aluminium Sun Hoods · Perth WA & Australia-Wide',
}

export default function HomePage() {
  return <HomeClient />
}
