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
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg, #F7F4EE 0%, #F7F4EE 55%, #EFE3D8 100%)", position: "relative" }}>
        <div style={{ position: "absolute", inset: 0, display: "flex", background: "radial-gradient(circle at 15% 15%, rgba(194,24,91,0.12), transparent 45%), radial-gradient(circle at 85% 85%, rgba(17,17,17,0.05), transparent 45%)" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 12, display: "flex", background: "#C2185B" }} />
        <img src={wordmark} width={760} height={215} alt="" style={{ objectFit: "contain" }} />
        <div style={{ display: "flex", marginTop: 22, fontSize: 24, letterSpacing: 9, textTransform: "uppercase", color: "#6F6A63" }}>Decoración & Eventos</div>
        <div style={{ display: "flex", marginTop: 34, fontSize: 30, color: "#7C3A20" }}>Regalos y decoración de eventos en Cuba</div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 12, display: "flex", background: "#C2185B" }} />
      </div>
    ),
    size
  );
}
