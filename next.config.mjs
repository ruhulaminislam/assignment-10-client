/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
    images: {
  remotePatterns: [
    {
      protocol: 'https',
      hostname: '**',
      port: '',
      pathname: '**',
    },
  ],
},
  cacheComponents: false,
  partialPrefetching: false,
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
