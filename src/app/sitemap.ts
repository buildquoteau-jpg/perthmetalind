import type { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || 'https://hoodee.com.au').replace(/\/$/, '')
  const now = new Date()
  return [
    { url: `${base}/`, lastModified: now, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${base}/configure`, lastModified: now, changeFrequency: 'weekly', priority: 0.95 },
    { url: `${base}/gallery`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/engineering`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${base}/finishes`, lastModified: now, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${base}/sun-calculator`, lastModified: now, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${base}/contact`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${base}/trade`, lastModified: now, changeFrequency: 'monthly', priority: 0.85 },
  ]
}
