import { ImageResponse } from "next/og";
import { profile } from "@/content/site";

export const alt = `${profile.name} — ${profile.title}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#e0dfd5",
          color: "#1e0e0a",
        }}
      >
        <div style={{ fontSize: 26, letterSpacing: 4, textTransform: "uppercase", color: "#5a3a2c" }}>
          {`${profile.title} · ${profile.location}`}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 96, lineHeight: 1, letterSpacing: -2 }}>{profile.name}</div>
          <div style={{ fontSize: 40, marginTop: 24, color: "#5a3a2c", maxWidth: 950 }}>{profile.headline}</div>
        </div>
        <div style={{ width: 120, height: 8, background: "#f07800" }} />
      </div>
    ),
    size,
  );
}
