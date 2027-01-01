import { feedResponse } from "@/lib/rss";

export const revalidate = 3600;

export const GET = () => feedResponse("tr");
