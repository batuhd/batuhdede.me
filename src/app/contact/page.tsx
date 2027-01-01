import { ContactContent } from "@/components/contact/contact-content";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Contact",
  description: "Get in touch with Batuhan Dede.",
  path: "/contact",
});

export default function ContactPage() {
  return <ContactContent />;
}
