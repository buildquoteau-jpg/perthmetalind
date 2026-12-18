import type { Metadata } from 'next'
import Script from 'next/script'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://hoodee.com.au'),
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
    apple: '/favicon.svg',
  },
  title: {
    default: 'Hoodee | Architectural Aluminium Sun Hoods · Made in Booragoon, WA',
    template: '%s | Hoodee Australia',
  },
  description:
    'Best pricing in Australia on locally made architectural aluminium window hoods & sun shrouds. Made in Booragoon, Western Australia (19A Shields Crescent · 0493 717 553) with instant 3D quoting and flat-pack Australia-wide delivery.',
  keywords: [
    'aluminium window hoods',
    'architectural sun hoods Australia',
    'window shrouds Perth',
    'folded aluminium window hoods WA',
    '7 star NCC window shading',
    'Perth Metal Industries',
    'Hoodee',
  ],
  openGraph: {
    type: 'website',
    locale: 'en_AU',
    siteName: 'Hoodee Australia',
    title: 'Hoodee · Architectural Aluminium Sun Hoods (Perth WA & Australia-Wide)',
    description:
      'Locally made architectural aluminium sun hoods with instant 3D quoting, premium Colorbond/Dulux/Corten finishes, and Australia-wide flat-pack delivery.',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const clarityId = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID

  return (
    <html lang="en-AU">
      <body className="antialiased bg-[#0b0c0e] text-[#f3f3f1]">
        {children}
        {clarityId && (
          <Script id="microsoft-clarity" strategy="afterInteractive">
            {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${clarityId}");`}
          </Script>
        )}
      </body>
    </html>
  )
}
