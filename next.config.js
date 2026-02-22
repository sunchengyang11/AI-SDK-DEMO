/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    root: __dirname, // 明确指定项目根目录
  },
  reactStrictMode: true,
  swcMinify: true,
};

module.exports = nextConfig;