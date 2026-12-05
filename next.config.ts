<<<<<<< HEAD
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // this folder sits beside the studio's own app; keep Turbopack from treating the parent as the root
  turbopack: { root: __dirname },
  images: {
    // WebP only: AVIF is encoded on demand and the first visit waits on it (measured on the studio site)
    formats: ["image/webp"],
    qualities: [75, 90],
    localPatterns: [{ pathname: "/images/**", search: "" }],
  },
};

export default nextConfig;
=======
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
};

export default nextConfig;
>>>>>>> cef3ef6b7ec38e05c987a622da5f971e4e6dc161
