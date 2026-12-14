/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Lets a test build use its own folder so it never clashes with `next dev` (.next)
  distDir: process.env.NEXT_DIST_DIR || '.next',
}

module.exports = nextConfig
