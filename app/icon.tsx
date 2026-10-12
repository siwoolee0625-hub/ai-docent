import { ImageResponse } from "next/og";
import { PwaIconMark } from "@/lib/pwa-icon";

export function generateImageMetadata() {
  return [
    {
      id: "192",
      contentType: "image/png",
      size: { width: 192, height: 192 },
    },
    {
      id: "512",
      contentType: "image/png",
      size: { width: 512, height: 512 },
    },
  ];
}

export default async function Icon({
  id,
}: {
  id: Promise<string | number>;
}) {
  const iconId = String(await id);
  const size = iconId === "512" ? 512 : 192;

  return new ImageResponse(<PwaIconMark size={size} />, {
    width: size,
    height: size,
  });
}
