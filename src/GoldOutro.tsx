import React from "react";
import { useCurrentFrame, interpolate } from "remotion";

const GOLD_COLOR = "#FFD700";
const GOLD_LIGHT = "#FFF0A0";
const BG_DARK = "#0A0A14";

export const GoldOutro: React.FC = () => {
  const frame = useCurrentFrame();

  const opacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateRight: "clamp",
  });

  const fadeOut = interpolate(frame, [50, 70], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const contentY = interpolate(frame, [0, 25], [30, 0], {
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
        opacity: opacity * fadeOut,
        gap: 24,
      }}
    >
      <div style={{ transform: `translateY(${contentY}px)`, textAlign: "center" }}>
        {/* Key stats summary */}
        <div
          style={{
            fontSize: 18,
            color: "#6870A0",
            letterSpacing: 3,
            marginBottom: 16,
          }}
        >
          PODSUMOWANIE
        </div>

        <div
          style={{
            fontSize: 48,
            fontWeight: 900,
            background: `linear-gradient(135deg, ${GOLD_LIGHT}, ${GOLD_COLOR})`,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          +3.17%
        </div>
        <div style={{ fontSize: 16, color: "#6870A0", letterSpacing: 2, marginTop: 8 }}>
          ZMIANA W CIĄGU MIESIĄCA
        </div>

        <div
          style={{
            width: 300,
            height: 1,
            background: `linear-gradient(90deg, transparent, ${GOLD_COLOR}60, transparent)`,
            margin: "24px auto",
          }}
        />

        <div style={{ fontSize: 14, color: "#404070", letterSpacing: 2, lineHeight: 1.8 }}>
          Szczyt: $5,234.00 (10 Marzec 2026)
          <br />
          JPMorgan Target 2026: $6,300 / oz
          <br />
          <br />
          <span style={{ fontSize: 11, opacity: 0.6 }}>
            Dane: Investing.com · TradingEconomics
          </span>
        </div>
      </div>
    </div>
  );
};
