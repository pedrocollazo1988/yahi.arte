import { ImageResponse } from "next/og";
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Yahi@rte Decoración & Eventos";

const wordmark = `data:image/png;base64,${readFileSync(join(process.cwd(), "public/logo-wordmark.png")).toString("base64")}`;

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#FAF7F2", position: "relative" }}>
        <div style={{ position: "absolute", inset: 0, display: "flex", background: "radial-gradient(circle at 20% 20%, rgba(176,141,87,0.22), transparent 55%), radial-gradient(circle at 85% 80%, rgba(217,184,196,0.35), transparent 55%)" }} />
        <img src={wordmark} width={760} height={215} alt="" style={{ objectFit: "contain" }} />
        <div style={{ display: "flex", marginTop: 22, fontSize: 24, letterSpacing: 9, textTransform: "uppercase", color: "#6B6B6B" }}>Decoración & Eventos</div>
        <div style={{ display: "flex", marginTop: 34, fontSize: 30, color: "#B08D57" }}>Regalos y decoración de eventos en Cuba</div>
      </div>
    ),
    size
  );
}
