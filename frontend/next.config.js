/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: [
      'images.unsplash.com',
      'cdn.shopify.com',
      'oaidalleapiprodscus.blob.core.windows.net',
      'assets.mixkit.co'
    ],
  },
};

module.exports = nextConfig;
