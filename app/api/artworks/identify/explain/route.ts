import { postNoMatchExplanation } from "@/lib/ai-explain-http.server";

export const maxDuration = 60;

export function POST(request: Request) {
  return postNoMatchExplanation(request, "demo");
}
