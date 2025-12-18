/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  images: {
    domains: ['localhost'],
    unoptimized: true,
  },
  // Enable JSX transform
  compiler: {
    emotion: false,
  },
}

module.exports = nextConfig
