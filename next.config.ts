import type { NextConfig } from 'next'
const config: NextConfig = {
  poweredByHeader: false,
  env: { ASCEND_BUILD_PREVIEW: process.env.ASCEND_PREVIEW === '1' || process.env.VERCEL ? '1' : '0' },
  devIndicators: false,
  outputFileTracingRoot: process.cwd(),
  outputFileTracingIncludes: { '/*': ['./db/*.sql', './.preview-key'] },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'no-referrer' },
          {
            key: 'Content-Security-Policy',
            value:
              "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'; img-src 'self' data:; media-src 'self' https:",
          },
        ],
      },
    ]
  },
}
export default config
