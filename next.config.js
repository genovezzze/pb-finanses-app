/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // Allow up to 11 MB request body for file uploads (10 MB file + form fields overhead)
    serverActions: {
      bodySizeLimit: '11mb',
    },
  },
};

module.exports = nextConfig;
