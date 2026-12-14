import type { Metadata } from 'next'
import EngineeringClient from '@/components/marketing/EngineeringClient'

export const metadata: Metadata = {
  title: 'Engineering, Connection Details & Original CAD Library · Hoodee',
  description:
    'Download Hoodee interlocking connection specs, assembly CAD plates, and all 8 original vector DWG substrate wall fixing details.',
}

export default function EngineeringPage() {
  return <EngineeringClient />
}
