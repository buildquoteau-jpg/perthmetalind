import type { Metadata } from 'next'
import SiteHeader from '@/components/marketing/SiteHeader'

export const metadata: Metadata = {
  title: '3D Build & Quote Wizard · Instant Price & Buy Online',
  description:
    'Step-by-step 3D window hood configurator — choose your profile, size, edge, Colorbond or Corten finish, and review or buy online from Hoodee Booragoon WA.',
}

export default async function ConfigurePage({
  searchParams,
}: {
  searchParams: Promise<{ step?: string }>
}) {
  const sp = await searchParams
  const stepParam = sp?.step ? `?step=${encodeURIComponent(sp.step)}` : ''

  return (
    <div className="min-h-screen flex flex-col bg-[#0b0d12] text-white">
      <SiteHeader />
      <iframe
        src={`/prototype/index.html${stepParam}`}
        title="Hoodee 3D Window Hood Build & Quote Wizard"
        className="flex-1 w-full min-h-[calc(100vh-6.25rem)] border-0"
      />
    </div>
  )
}
