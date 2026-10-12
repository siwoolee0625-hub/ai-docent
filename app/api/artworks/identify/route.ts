import { postArtworkIdentify } from "@/lib/ai-identify-http.server";

export const maxDuration = 60;

export function POST(request: Request) {
  return postArtworkIdentify(request, "demo");
}
