import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [new URL("https://placehold.co/**")],
  },
  // 첫 화면은 식단입니다. 나중에 바꿀 수 있도록 브라우저가 기억하지 않는 임시 이동을 씁니다.
  async redirects() {
    return [{ source: "/", destination: "/meals", permanent: false }];
  },
  cacheComponents: true,
  partialPrefetching: true,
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
