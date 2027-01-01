import { siteConfig } from "@/config/site";
import { OG_SIZE, ogImage } from "@/lib/og";

export const alt = siteConfig.name;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return ogImage(siteConfig.name, siteConfig.description);
}
