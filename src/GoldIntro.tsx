import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";

const GOLD_COLOR = "#FFD700";
const GOLD_LIGHT = "#FFF0A0";
const BG_DARK = "#0A0A14";

export const GoldIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleOpacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateRight: "clamp",
  });

  const titleY = interpolate(frame, [0, 30], [40, 0], {
    extrapolateRight: "clamp",
  });

  const subtitleOpacity = interpolate(frame, [20, 45], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const subtitleY = interpolate(frame, [20, 50], [30, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const iconScale = spring({ frame, fps, from: 0, to: 1, config: { damping: 10, stiffness: 80 } });
  const lineWidth = interpolate(frame, [30, 70], [0, 400], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const exitOpacity = interpolate(frame, [80, 90], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: `radial-gradient(ellipse at center, #12121E 0%, ${BG_DARK} 70%)`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'Segoe UI', system-ui, sans-serif",
        opacity: exitOpacity,
        gap: 20,
      }}
    >
      {/* Gold icon */}
      <div
        style={{
          fontSize: 80,
          transform: `scale(${iconScale})`,
          filter: `drop-shadow(0 0 30px ${GOLD_COLOR}80)`,
        }}
      >
        ⚜️
      </div>

      {/* Title */}
      <div
        style={{
          opacity: titleOpacity,
          transform: `translateY(${titleY}px)`,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontSize: 64,
            fontWeight: 900,
            background: `linear-gradient(135deg, ${GOLD_LIGHT}, ${GOLD_COLOR}, #B8860B)`,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            letterSpacing: 4,
          }}
        >
          KURS ZŁOTA
        </div>
      </div>

      {/* Decorative line */}
      <div
        style={{
          width: lineWidth,
          height: 2,
          background: `linear-gradient(90deg, transparent, ${GOLD_COLOR}, transparent)`,
        }}
      />

      {/* Subtitle */}
      <div
        style={{
          opacity: subtitleOpacity,
          transform: `translateY(${subtitleY}px)`,
          textAlign: "center",
        }}
      >
        <div style={{ fontSize: 22, color: "#A0A0C0", letterSpacing: 3 }}>
          ANALIZA OSTATNIEGO MIESIĄCA
        </div>
        <div style={{ fontSize: 16, color: "#505080", letterSpacing: 2, marginTop: 8 }}>
          17 LUTY – 16 MARZEC 2026 · XAU/USD
        </div>
      </div>
    </div>
  );
};
