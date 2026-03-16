import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import {
  goldData,
  minPrice,
  maxPrice,
  priceRange,
  startPrice,
  endPrice,
  totalChange,
} from "./goldData";

const CHART_MARGIN = { top: 80, right: 80, bottom: 100, left: 120 };

const GOLD_COLOR = "#FFD700";
const GOLD_LIGHT = "#FFF0A0";
const GOLD_DARK = "#B8860B";
const BG_DARK = "#0A0A14";
const BG_CARD = "#12121E";
const GRID_COLOR = "#1E2040";
const TEXT_COLOR = "#E8E8F0";
const TEXT_DIM = "#6870A0";

export const GoldChart: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();

  const chartWidth = width - CHART_MARGIN.left - CHART_MARGIN.right;
  const chartHeight = height - CHART_MARGIN.top - CHART_MARGIN.bottom;

  // Phase 1: Intro (0-60 frames)
  // Phase 2: Draw chart (60-180 frames)
  // Phase 3: Animate data points (180-240 frames)
  // Phase 4: Show stats (240-300 frames)
  // Phase 5: Outro (300-360 frames)

  const introOpacity = interpolate(frame, [0, 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const titleScale = spring({ frame, fps, from: 0.5, to: 1, config: { damping: 12 } });
  const titleOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });

  // Chart reveal progress (frames 60-200)
  const chartProgress = interpolate(frame, [60, 200], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Number of visible data points
  const visiblePoints = Math.floor(chartProgress * goldData.length);
  const partialProgress = (chartProgress * goldData.length) % 1;

  // Stats fade in (frames 220-280)
  const statsOpacity = interpolate(frame, [220, 260], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Current highlighted price (animates along chart)
  const currentIdx = Math.min(visiblePoints, goldData.length - 1);
  const currentPrice = goldData[currentIdx]?.price ?? startPrice;

  // Build SVG path for chart line
  const getX = (index: number) =>
    CHART_MARGIN.left + (index / (goldData.length - 1)) * chartWidth;

  const getY = (price: number) =>
    CHART_MARGIN.top +
    chartHeight -
    ((price - minPrice) / priceRange) * chartHeight;

  // Build line path up to visible progress
  let pathD = "";
  let areaPath = "";

  for (let i = 0; i <= Math.min(visiblePoints, goldData.length - 1); i++) {
    const x = getX(i);
    const y = getY(goldData[i].price);
    if (i === 0) {
      pathD += `M ${x} ${y}`;
      areaPath += `M ${x} ${getY(minPrice - priceRange * 0.05)}`;
      areaPath += ` L ${x} ${y}`;
    } else {
      // Smooth bezier curve
      const prevX = getX(i - 1);
      const prevY = getY(goldData[i - 1].price);
      const cpX = (prevX + x) / 2;
      pathD += ` C ${cpX} ${prevY}, ${cpX} ${y}, ${x} ${y}`;
      areaPath += ` C ${cpX} ${prevY}, ${cpX} ${y}, ${x} ${y}`;
    }
  }

  // Close area path
  if (visiblePoints > 0) {
    const lastIdx = Math.min(visiblePoints, goldData.length - 1);
    areaPath += ` L ${getX(lastIdx)} ${getY(minPrice - priceRange * 0.05)}`;
    areaPath += " Z";
  }

  // Y-axis labels
  const ySteps = 5;
  const yLabels = Array.from({ length: ySteps + 1 }, (_, i) => {
    const price = minPrice + (priceRange / ySteps) * i;
    const y = getY(price);
    return { price, y };
  });

  const isPositive = endPrice > startPrice;
  const changeColor = isPositive ? "#00C853" : "#FF1744";
  const changeSign = isPositive ? "+" : "";

  return (
    <div
      style={{
        width,
        height,
        background: `linear-gradient(135deg, ${BG_DARK} 0%, #0D0D20 50%, #080814 100%)`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'Segoe UI', system-ui, sans-serif",
        overflow: "hidden",
        position: "relative",
      }}
    >
      {/* Background decorative elements */}
      <div
        style={{
          position: "absolute",
          top: -200,
          right: -200,
          width: 600,
          height: 600,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${GOLD_COLOR}08 0%, transparent 70%)`,
          opacity: introOpacity,
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: -150,
          left: -150,
          width: 400,
          height: 400,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${GOLD_COLOR}06 0%, transparent 70%)`,
          opacity: introOpacity,
        }}
      />

      {/* Header */}
      <div
        style={{
          position: "absolute",
          top: 30,
          left: 0,
          right: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          paddingLeft: 60,
          paddingRight: 60,
          opacity: titleOpacity,
          transform: `scale(${titleScale})`,
          transformOrigin: "top center",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: "50%",
              background: `radial-gradient(circle, ${GOLD_LIGHT}, ${GOLD_COLOR})`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 24,
              boxShadow: `0 0 20px ${GOLD_COLOR}60`,
            }}
          >
            ⚜
          </div>
          <div>
            <div
              style={{
                fontSize: 32,
                fontWeight: 800,
                color: TEXT_COLOR,
                letterSpacing: 1,
              }}
            >
              KURS ZŁOTA
            </div>
            <div style={{ fontSize: 14, color: TEXT_DIM, letterSpacing: 2 }}>
              XAU/USD · 17 Luty – 16 Marzec 2026
            </div>
          </div>
        </div>

        {/* Current price badge */}
        <div
          style={{
            background: BG_CARD,
            border: `1px solid ${GOLD_COLOR}40`,
            borderRadius: 12,
            padding: "12px 24px",
            textAlign: "right",
          }}
        >
          <div style={{ fontSize: 12, color: TEXT_DIM, letterSpacing: 2, marginBottom: 4 }}>
            CENA AKTUALNA
          </div>
          <div
            style={{
              fontSize: 28,
              fontWeight: 700,
              color: GOLD_COLOR,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            ${currentPrice.toFixed(2)}
          </div>
        </div>
      </div>

      {/* Chart SVG */}
      <svg
        width={width}
        height={height - 140}
        style={{ position: "absolute", top: 100, opacity: introOpacity }}
      >
        <defs>
          <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={GOLD_DARK} />
            <stop offset="50%" stopColor={GOLD_COLOR} />
            <stop offset="100%" stopColor={GOLD_LIGHT} />
          </linearGradient>
          <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={GOLD_COLOR} stopOpacity="0.3" />
            <stop offset="100%" stopColor={GOLD_COLOR} stopOpacity="0.02" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Grid lines */}
        {yLabels.map(({ price, y }, i) => (
          <g key={i}>
            <line
              x1={CHART_MARGIN.left}
              y1={y}
              x2={CHART_MARGIN.left + chartWidth}
              y2={y}
              stroke={GRID_COLOR}
              strokeWidth={1}
              strokeDasharray="4 8"
            />
            <text
              x={CHART_MARGIN.left - 12}
              y={y + 5}
              textAnchor="end"
              fill={TEXT_DIM}
              fontSize={12}
              fontFamily="monospace"
            >
              ${price.toFixed(0)}
            </text>
          </g>
        ))}

        {/* X-axis date labels */}
        {goldData.map((d, i) => {
          if (i % 4 !== 0 && i !== goldData.length - 1) return null;
          const x = getX(i);
          const opacity = i <= visiblePoints ? 1 : 0;
          return (
            <text
              key={i}
              x={x}
              y={CHART_MARGIN.top + chartHeight + 25}
              textAnchor="middle"
              fill={TEXT_DIM}
              fontSize={11}
              opacity={opacity}
            >
              {d.date}
            </text>
          );
        })}

        {/* Area fill */}
        {areaPath && (
          <path d={areaPath} fill="url(#areaGradient)" />
        )}

        {/* Chart line */}
        {pathD && (
          <path
            d={pathD}
            fill="none"
            stroke="url(#lineGradient)"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#glow)"
          />
        )}

        {/* Data points */}
        {goldData.slice(0, visiblePoints + 1).map((d, i) => {
          const x = getX(i);
          const y = getY(d.price);
          const isLast = i === Math.min(visiblePoints, goldData.length - 1);
          const dotRadius = isLast ? 6 : 3;
          const isNeg = d.change < 0;

          return (
            <g key={i}>
              {isLast && (
                <circle
                  cx={x}
                  cy={y}
                  r={12}
                  fill={GOLD_COLOR}
                  opacity={0.15}
                />
              )}
              <circle
                cx={x}
                cy={y}
                r={dotRadius}
                fill={isNeg ? "#FF1744" : GOLD_COLOR}
                stroke={BG_DARK}
                strokeWidth={isLast ? 2 : 1}
              />
            </g>
          );
        })}

        {/* Axes */}
        <line
          x1={CHART_MARGIN.left}
          y1={CHART_MARGIN.top}
          x2={CHART_MARGIN.left}
          y2={CHART_MARGIN.top + chartHeight}
          stroke={GRID_COLOR}
          strokeWidth={2}
        />
        <line
          x1={CHART_MARGIN.left}
          y1={CHART_MARGIN.top + chartHeight}
          x2={CHART_MARGIN.left + chartWidth}
          y2={CHART_MARGIN.top + chartHeight}
          stroke={GRID_COLOR}
          strokeWidth={2}
        />
      </svg>

      {/* Stats bar at bottom */}
      <div
        style={{
          position: "absolute",
          bottom: 20,
          left: 60,
          right: 60,
          display: "flex",
          gap: 16,
          opacity: statsOpacity,
        }}
      >
        {[
          { label: "POCZĄTEK OKRESU", value: `$${startPrice.toFixed(2)}`, color: TEXT_COLOR },
          { label: "SZCZYT (10 Mar)", value: `$${(5234.0).toFixed(2)}`, color: GOLD_COLOR },
          { label: "KONIEC OKRESU", value: `$${endPrice.toFixed(2)}`, color: TEXT_COLOR },
          {
            label: "ZMIANA (1M)",
            value: `${changeSign}${totalChange.toFixed(2)}%`,
            color: changeColor,
          },
          { label: "ROK DO ROKU", value: "+68.18%", color: "#00C853" },
        ].map((stat, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              background: BG_CARD,
              border: `1px solid ${GRID_COLOR}`,
              borderRadius: 10,
              padding: "10px 16px",
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: 10, color: TEXT_DIM, letterSpacing: 1.5, marginBottom: 4 }}>
              {stat.label}
            </div>
            <div
              style={{
                fontSize: 18,
                fontWeight: 700,
                color: stat.color,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {stat.value}
            </div>
          </div>
        ))}
      </div>

      {/* Watermark */}
      <div
        style={{
          position: "absolute",
          top: 35,
          right: 420,
          fontSize: 10,
          color: TEXT_DIM,
          opacity: 0.4,
          letterSpacing: 2,
        }}
      >
        Źródła: Investing.com · TradingEconomics
      </div>
    </div>
  );
};
