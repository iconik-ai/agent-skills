# Technical SEO: Images

Part of `seo-technical/README.md`.

| Check | Good | Fix |
|---|---|---|
| Alt text | Says what the image shows, about 10–125 characters; `alt=""` for decorative images | Write it from the image, include the topic only where natural |
| File name | `blue-running-shoes.webp`, not `IMG_1234.jpg` | Rename before upload |
| Format | AVIF or WebP, JPEG fallback for photos, SVG for icons and logos | Convert; use `<picture>` for fallbacks |
| Size (rule of thumb) | Thumbnails under about 50 KB, content images under about 100 KB, hero images under about 200 KB | Resize to display size, compress |
| Dimensions | `width` and `height` on every `<img>` | Add them to stop layout shift |
| Responsive | `srcset` and `sizes` for large images | Serve smaller files to phones |
| Lazy loading | `loading="lazy"` below the fold only; never on the LCP image | Remove lazy loading from the hero, add `fetchpriority="high"` |

Judge the format actually served, not the file extension: many CDNs serve WebP from a `.jpg` URL. Check the response `Content-Type` before recommending a conversion. Original images (screenshots, diagrams, real photos) help readers and image search more than stock photos. An image sitemap is useful mainly when images are loaded in ways crawlers can't find.
