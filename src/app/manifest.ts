import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Stock Cafetería",
    short_name: "Stock Cafetería",
    description: "Control de stock de la cafetería",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF6F0",
    theme_color: "#8B5E3C",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
