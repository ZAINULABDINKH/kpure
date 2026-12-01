const r2PublicHost = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_R2_PUBLIC_URL || '').hostname;
  } catch {
    return null;
  }
})();

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,
  poweredByHeader: false,
  compress: true,

  // Product & site images are served as pre-generated WebP widths (160/320/640/960/1280)
  // via Cloudflare R2 when NEXT_PUBLIC_R2_PUBLIC_URL is set, or locally from /public/images.
  images: {
    loader: 'custom',
    loaderFile: './src/lib/r2ImageLoader.js',
    deviceSizes: [320, 640, 960, 1280],
    imageSizes: [160],
    remotePatterns: [
      ...(r2PublicHost
        ? [{ protocol: 'https', hostname: r2PublicHost, pathname: '/**' }]
        : []),
      {
        protocol: 'https',
        hostname: 'pub-fe202568d21e437ab9e4054829c731f9.r2.dev',
        pathname: '/**',
      },
    ],
  },

  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },

  async redirects() {
    return [
      {
        source: '/kpure-100-gpd-7-stage-ro-plant-with-stand-gauge',
        destination: '/ro-plant/domestic-ro-plant/kpure-100-gpd-7-stage-ro-plant-with-stand-gauge',
        permanent: true,
      },
      {
        source: '/kpure-100-gpd-7-stage-ro-plant-wall-hanging',
        destination: '/ro-plant/domestic-ro-plant/kpure-100-gpd-7-stage-ro-plant-wall-hanging',
        permanent: true,
      },
    ];
  },

  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains; preload' },
        ],
      },
    ];
  },
};

export default nextConfig;
