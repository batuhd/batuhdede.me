import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Credits",
  description: "Tech stack, assets, and acknowledgements",
  path: "/credits",
});

export default function CreditsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
