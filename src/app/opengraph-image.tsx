import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Yahi@rte Decoración & Eventos";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#FAF7F2", position: "relative" }}>
        <div style={{ position: "absolute", inset: 0, display: "flex", background: "radial-gradient(circle at 20% 20%, rgba(176,141,87,0.22), transparent 55%), radial-gradient(circle at 85% 80%, rgba(217,184,196,0.35), transparent 55%)" }} />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 140, height: 140, borderRadius: 70, border: "2px solid #B08D57", color: "#B08D57", fontSize: 70, fontFamily: "serif" }}>Y</div>
        <div style={{ display: "flex", marginTop: 28, fontSize: 86, color: "#111111", fontFamily: "serif" }}>Yahi@rte</div>
        <div style={{ display: "flex", marginTop: 12, fontSize: 28, letterSpacing: 8, textTransform: "uppercase", color: "#6B6B6B" }}>Decoración & Eventos</div>
        <div style={{ display: "flex", marginTop: 36, fontSize: 30, color: "#B08D57" }}>Regalos y decoración de eventos en Cuba</div>
      </div>
    ),
    size
  );
}
