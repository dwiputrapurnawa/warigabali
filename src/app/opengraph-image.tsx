import { SITE_AUTHOR, SITE_NAME, SOCIAL_IMAGE } from "@/lib/app";
import { ImageResponse } from "next/og";

export const alt = SOCIAL_IMAGE.alt;
export const size = { width: SOCIAL_IMAGE.width, height: SOCIAL_IMAGE.height };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{
      display: "flex", flexDirection: "column", justifyContent: "center",
      width: "100%", height: "100%", padding: 80,
      background: "#1C1A18", color: "#FAF7F2",
    }}>
      <svg width="460" height="460" viewBox="-230 -230 460 460" style={{ position: "absolute", right: 24, top: 85 }}>
        <circle r="204" stroke="#806B34" fill="none" />
        <circle r="176" stroke="#806B34" fill="none" />
        {Array.from({ length: 30 }, (_, index) => (
          <path key={index} transform={`rotate(${index * 12})`} d="M0 -218 L15 -167 L0 -99 L-15 -167 Z" fill="none" stroke="#A88A39" strokeWidth="2" />
        ))}
        <circle r="50" fill="none" stroke="#D4AF37" strokeWidth="10" />
        {Array.from({ length: 8 }, (_, index) => (
          <path key={index} transform={`rotate(${index * 45})`} d="M0 -72 V-93" stroke="#D4AF37" strokeWidth="10" />
        ))}
      </svg>
      <div style={{ display: "flex", color: "#D4AF37", fontSize: 28, letterSpacing: 5 }}>KALENDER BALI</div>
      <div style={{ display: "flex", fontSize: 106, marginBottom: 30 }}>{SITE_NAME}</div>
      <div style={{ display: "flex", fontSize: 38 }}>Pawukon · Saka · Rainan</div>
      <div style={{ display: "flex", fontSize: 38 }}>Dewasa Ayu · Otonan · Pewacakan</div>
      <div style={{ display: "flex", marginTop: 70, fontSize: 26, color: "#D4AF37" }}>{SITE_AUTHOR}</div>
    </div>,
    size,
  );
}
