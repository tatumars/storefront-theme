import React from "react";
import { AbsoluteFill, Audio, Composition, staticFile } from "remotion";
import { FEATURES_END, Features } from "./features";
import { BRAND_END, Brand } from "./brand";

/** Функционал сайта — трек «Mustard Beat» (public/track.wav) */
const FeaturesFull: React.FC = () => (
  <AbsoluteFill>
    <Features />
    <Audio src={staticFile("track.wav")} />
  </AbsoluteFill>
);
/** Имиджевый ролик — трек «Hazy After Hours» (public/track-brand.wav) */
const BrandFull: React.FC = () => (
  <AbsoluteFill>
    <Brand />
    <Audio src={staticFile("track-brand.wav")} />
  </AbsoluteFill>
);

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Features" component={FeaturesFull} width={1080} height={1920} fps={30} durationInFrames={FEATURES_END} />
    <Composition id="FeaturesSilent" component={Features} width={1080} height={1920} fps={30} durationInFrames={FEATURES_END} />
    <Composition id="Brand" component={BrandFull} width={1080} height={1920} fps={30} durationInFrames={BRAND_END} />
    <Composition id="BrandSilent" component={Brand} width={1080} height={1920} fps={30} durationInFrames={BRAND_END} />
  </>
);
