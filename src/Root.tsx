import React from "react";
import { Composition, Series } from "remotion";
import { GoldIntro } from "./GoldIntro";
import { GoldChart } from "./GoldChart";
import { GoldOutro } from "./GoldOutro";

export const GoldPriceVideo: React.FC = () => {
  return (
    <Series>
      <Series.Sequence durationInFrames={90}>
        <GoldIntro />
      </Series.Sequence>
      <Series.Sequence durationInFrames={360}>
        <GoldChart />
      </Series.Sequence>
      <Series.Sequence durationInFrames={90}>
        <GoldOutro />
      </Series.Sequence>
    </Series>
  );
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="GoldPriceVideo"
        component={GoldPriceVideo}
        durationInFrames={540}
        fps={30}
        width={1280}
        height={720}
        defaultProps={{}}
      />
    </>
  );
};
