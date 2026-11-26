import { ImageResponse } from "next/og";
import { profile, proof } from "@/lib/content";

export const alt = "Raghav Sharma — cloud & full stack engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Social card. Without this, sharing the link on LinkedIn or WhatsApp renders a
 * bare text card — the most visible professionalism gap a portfolio can have,
 * because it is seen before anyone reaches the site.
 *
 * Satori constraints: no `z-index`, and every element with more than one child
 * needs an explicit `display`. Layering is done with source order instead.
 * System fonts only — fetching a webfont would make this route depend on the
 * network at build time for no visual gain at this size.
 */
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
          background: "#0a0a0a",
          backgroundImage:
            "radial-gradient(900px 500px at 12% 0%, rgba(247,147,30,0.22), transparent 60%), radial-gradient(700px 420px at 100% 100%, rgba(232,85,0,0.18), transparent 65%)",
          padding: "72px 80px",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              fontSize: 22,
              letterSpacing: 4,
              textTransform: "uppercase",
              color: "#f7931e",
              fontWeight: 700,
            }}
          >
            <div
              style={{
                display: "flex",
                width: 44,
                height: 3,
                marginRight: 16,
                background: "#f7931e",
              }}
            />
            {profile.role}
          </div>

          <div
            style={{
              display: "flex",
              marginTop: 26,
              fontSize: 104,
              lineHeight: 1,
              fontWeight: 800,
              color: "#ffffff",
              letterSpacing: -3,
            }}
          >
            {profile.first} {profile.last}
          </div>

          <div
            style={{
              display: "flex",
              marginTop: 22,
              fontSize: 36,
              lineHeight: 1.25,
              color: "rgba(255,255,255,0.72)",
              maxWidth: 900,
            }}
          >
            {profile.headline}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.16)",
            paddingTop: 26,
            fontSize: 24,
            color: "rgba(255,255,255,0.55)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            <div
              style={{
                display: "flex",
                width: 10,
                height: 10,
                marginRight: 12,
                borderRadius: 5,
                background: "#22c55e",
              }}
            />
            Shipped: {proof.project}
          </div>
          <div style={{ display: "flex" }}>AWS · Docker · React · Python · AI/ML</div>
        </div>
      </div>
    ),
    size,
  );
}
