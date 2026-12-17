import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  agentRules: false, // adding those agent rules so it does not affect my agent setup
  experimental: {
    agentUpgrade: false,
  },
};

export default nextConfig;
