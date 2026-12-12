import { ImageResponse } from "next/og";

export const alt = "SubHawk — subdomain takeover scanner";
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
          justifyContent: "center",
          padding: "72px",
          background: "#f5f0e2",
          color: "#111111",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              width: "56px",
              height: "56px",
              background: "#111111",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#ff4d00",
              fontSize: "26px",
              fontWeight: 700,
            }}
          >
            SH
          </div>
          <div
            style={{
              fontSize: "32px",
              fontWeight: 800,
              letterSpacing: "0.04em",
            }}
          >
            SUBHAWK
          </div>
          <div
            style={{
              marginLeft: "10px",
              padding: "6px 10px",
              background: "#d9ff52",
              border: "3px solid #111111",
              fontSize: "18px",
              fontWeight: 700,
              letterSpacing: "0.1em",
            }}
          >
            SUBDOMAIN TAKEOVER SCANNER
          </div>
        </div>

        <div
          style={{
            marginTop: "44px",
            display: "flex",
            flexWrap: "wrap",
            width: "980px",
            fontSize: "68px",
            fontWeight: 800,
            lineHeight: 1.02,
            letterSpacing: "-0.02em",
          }}
        >
          <span>Catch&nbsp;</span>
          <span style={{ background: "#ff4d00", color: "#f5f0e2", padding: "0 10px" }}>
            dangling
          </span>
          <span>&nbsp;subdomains before someone else does.</span>
        </div>

        <div
          style={{
            marginTop: "32px",
            fontSize: "26px",
            color: "#333333",
            display: "flex",
          }}
        >
          DNS-only · provider fingerprinting · permission required
        </div>

        <div
          style={{
            marginTop: "44px",
            display: "flex",
            gap: "10px",
            fontSize: "20px",
            fontWeight: 700,
            letterSpacing: "0.08em",
          }}
        >
          <span style={{ border: "3px solid #111111", padding: "6px 12px", background: "#ffffff" }}>
            FAST
          </span>
          <span style={{ border: "3px solid #111111", padding: "6px 12px", background: "#d9ff52" }}>
            OPEN SOURCE
          </span>
          <span style={{ border: "3px solid #111111", padding: "6px 12px", background: "#ffffff" }}>
            MIT
          </span>
        </div>
      </div>
    ),
    { ...size },
  );
}
