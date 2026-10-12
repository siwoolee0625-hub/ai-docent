import { postDocentChat } from "@/lib/ai-docent-http.server";

export const maxDuration = 30;

export function POST(request: Request) {
  return postDocentChat(request, "demo");
}
