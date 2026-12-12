import { ImageResponse } from "next/og";

export const dynamic = "force-static";

/** Default 1200×630 share image used when a page has no image of its own. */
export function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#0D2F5B",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: 16,
              background: "#B86A3C",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 44,
              fontWeight: 800,
            }}
          >
            P
          </div>
          <div style={{ fontSize: 52, fontWeight: 800 }}>Plotzify</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 68, fontWeight: 800, lineHeight: 1.1 }}>Land for sale in Panvel, Khalapur-Khopoli &amp; Karjat</div>
          <div style={{ fontSize: 32, color: "#E7B08A" }}>Land-only budgets from ₹2.5 crore · Site visits arranged</div>
        </div>
        <div style={{ fontSize: 28, color: "rgba(255,255,255,0.7)" }}>www.plotzify.com · +91 81696 93894</div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
