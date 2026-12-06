import { ImageResponse } from "next/og";
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Yahi@rte Decoración & Eventos";

const wordmark = `data:image/png;base64,${readFileSync(join(process.cwd(), "public/logo-wordmark-cream.png")).toString("base64")}`;
const mark = `data:image/png;base64,${readFileSync(join(process.cwd(), "public/logo-mark.png")).toString("base64")}`;

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#2B1A33", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, display: "flex", background: "radial-gradient(circle at 16% 18%, rgba(201,166,107,0.18), transparent 38%), radial-gradient(circle at 84% 82%, rgba(168,50,109,0.28), transparent 42%)" }} />
        <img src={mark} width={260} height={260} alt="" style={{ position: "absolute", left: -54, bottom: -54, opacity: 0.09, objectFit: "contain" }} />
        <img src={mark} width={220} height={220} alt="" style={{ position: "absolute", right: -34, top: -42, opacity: 0.08, objectFit: "contain" }} />
        <div style={{ position: "absolute", inset: 26, border: "1px solid rgba(201,166,107,0.35)", borderRadius: 18 }} />
        <img src={wordmark} width={760} height={215} alt="" style={{ objectFit: "contain" }} />
        <div style={{ display: "flex", marginTop: 18, fontSize: 21, letterSpacing: 8, textTransform: "uppercase", color: "#C9A66B" }}>Decoración & Eventos</div>
        <div style={{ display: "flex", marginTop: 30, fontSize: 30, color: "#FFF9F5" }}>Regalos y decoración de eventos en Cuba</div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 10, display: "flex", background: "#A8326D" }} />
      </div>
    ),
    size
  );
}
