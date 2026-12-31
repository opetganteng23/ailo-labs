/** Address of a smaller copy of an uploaded image. SVG, GIF and images from elsewhere are used as they are. `w` must be a Next.js image size. */
export const thumb = (src: string, w: 128 | 256 | 384 | 640) =>
  src.startsWith("/") && !/\.(svg|gif)$/i.test(src) ? `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=75` : src;
