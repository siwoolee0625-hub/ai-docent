import { postSimilarArtworks } from "@/lib/ai-similar-http.server";

export const maxDuration = 60;

export function POST(request: Request) {
  return postSimilarArtworks(request, "demo");
}
