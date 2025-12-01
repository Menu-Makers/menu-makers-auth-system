/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    dirs: ['src']
  },
  // Enhanced hydration handling
  experimental: {
    optimizeServerReact: true
  },
  // Additional configuration to handle hydration issues
  reactStrictMode: false, // Temporarily disable strict mode to reduce hydration warnings
  swcMinify: true,
  // Ensure proper SSR handling
  poweredByHeader: false,
  compress: true
};

export default nextConfig;
