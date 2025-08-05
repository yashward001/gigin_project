/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config, { isServer }) => {
    // Fix for Tesseract.js and PDF.js workers
    config.resolve.alias = {
      ...config.resolve.alias,
      canvas: false,
      encoding: false,
    };

    return config;
  },
  // Remove deprecated options - Next.js 15 has app directory by default
  // Remove api config - handled differently in app router
};

module.exports = nextConfig;