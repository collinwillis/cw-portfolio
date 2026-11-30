import { networkInterfaces } from 'node:os';
import type { NextConfig } from 'next';

/**
 * This Mac's own addresses on the local network, the "Network" URL `next dev` prints. A phone opening that URL is
 * otherwise a cross-origin client to the dev server: Next blocks its live-reload connection, and after a dozen
 * failed tries the page reloads itself every 45 seconds or so. Read at startup, so a new address from the router
 * just needs a restart. Development only: production builds ignore it.
 */
const lanAddresses = Object.values(networkInterfaces())
  .flat()
  .filter(net => net && !net.internal && net.family === 'IPv4')
  .map(net => net!.address);

const nextConfig: NextConfig = {
  // next dev writes an AGENTS.md when it detects an AI agent; this project's agent notes live in CLAUDE.md.
  agentRules: false,
  allowedDevOrigins: lanAddresses,
};

export default nextConfig;
