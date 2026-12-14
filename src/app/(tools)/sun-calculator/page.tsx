import type { Metadata } from 'next'
import SiteHeader from '@/components/marketing/SiteHeader'
import SiteFooter from '@/components/marketing/SiteFooter'
import SunCalculatorClient from '@/components/tools/SunCalculatorClient'

export const metadata: Metadata = {
  title: 'Australian Sun & Hood Depth Calculator · Hoodee',
  description:
    'Calculate the optimal aluminium window hood projection depth and side-panel shading for Perth, Sydney, Melbourne, Brisbane & Adelaide across ground, 2nd & 3rd storeys.',
}

export default function SunCalculatorPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#0b0c0e]">
      <SiteHeader />
      <div className="flex-1">
        <SunCalculatorClient />
      </div>
      <SiteFooter />
    </div>
  )
}
