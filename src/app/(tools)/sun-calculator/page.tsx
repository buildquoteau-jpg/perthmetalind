import type { Metadata } from 'next'
import SunCalculatorClient from '@/components/tools/SunCalculatorClient'

export const metadata: Metadata = {
  title: 'Australian Sun & Hood Depth Calculator',
  description:
    'Calculate the optimal aluminium window hood projection depth for Perth, Sydney, Melbourne, Brisbane & Adelaide summer shade and winter sun across ground, 2nd & 3rd storeys.',
}

export default function SunCalculatorPage() {
  return <SunCalculatorClient />
}
