import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  agentRules: false,
  outputFileTracingIncludes: {
    "/**": ["./sql/schema.sql"],
  },
};

export default nextConfig;
