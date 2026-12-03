import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      { protocol: 'https', hostname: 'media.hoodee.com.au' },
      { protocol: 'https', hostname: '**.r2.dev' },
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ]
  },
  async redirects() {
    return [
      // Clean 301 cutover redirects from legacy Wix URLs so zero SEO authority is lost
      { source: '/category-page/all-products', destination: '/configure', permanent: true },
      { source: '/category/all-products', destination: '/configure', permanent: true },
      { source: '/product-page/:slug*', destination: '/configure', permanent: true },
    ]
  },
}

export default nextConfig
