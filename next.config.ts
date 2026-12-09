import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@electric-sql/pglite", "bcryptjs", "nodemailer"],
};

export default nextConfig;
