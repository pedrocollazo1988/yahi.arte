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
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg, #FFF1F7 0%, #FAF7F2 45%, #E8FFF9 100%)", position: "relative" }}>
        <div style={{ position: "absolute", inset: 0, display: "flex", background: "radial-gradient(circle at 15% 15%, rgba(244,63,142,0.22), transparent 45%), radial-gradient(circle at 85% 85%, rgba(45,212,191,0.22), transparent 45%), radial-gradient(circle at 80% 20%, rgba(139,92,246,0.14), transparent 40%)" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 12, display: "flex", background: "linear-gradient(90deg, #F43F8E, #FFC145, #2DD4BF)" }} />
        <img src={wordmark} width={760} height={215} alt="" style={{ objectFit: "contain" }} />
        <div style={{ display: "flex", marginTop: 22, fontSize: 24, letterSpacing: 9, textTransform: "uppercase", color: "#6B6B6B" }}>Decoración & Eventos</div>
        <div style={{ display: "flex", marginTop: 34, fontSize: 30, color: "#C0266E" }}>Regalos y decoración de eventos en Cuba</div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 12, display: "flex", background: "linear-gradient(90deg, #2DD4BF, #FFC145, #F43F8E)" }} />
      </div>
    ),
    size
  );
}
