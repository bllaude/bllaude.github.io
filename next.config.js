/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'alexisdelacruz.dev',
      },
    ],
  },
};

module.exports = nextConfig;
