import { ImageResponse } from "next/og";

export const alt = "Wariga Bali · Kalender Bali, Pawukon, dan Saka";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{
      display: "flex", flexDirection: "column", justifyContent: "center",
      gap: 28, width: "100%", height: "100%", padding: 80,
      background: "#1C1917", color: "#FAF7F2",
    }}>
      <div style={{ display: "flex", color: "#D4AF37", fontSize: 34 }}>Kalender Bali</div>
      <div style={{ display: "flex", fontSize: 104 }}>Wariga Bali</div>
      <div style={{ display: "flex", fontSize: 40 }}>Pawukon · Saka · Rainan · Otonan</div>
    </div>,
    size,
  );
}
