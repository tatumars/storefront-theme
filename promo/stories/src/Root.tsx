import React from "react";
import { AbsoluteFill, Audio, Composition, staticFile } from "remotion";
import { Reel, TL } from "./reel";

const Full: React.FC = () => (
  <AbsoluteFill>
    <Reel />
    <Audio src={staticFile("music.wav")} />
  </AbsoluteFill>
);

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Full" component={Full} width={1080} height={1920} fps={30} durationInFrames={TL.END} />
    <Composition id="Silent" component={Reel} width={1080} height={1920} fps={30} durationInFrames={TL.END} />
  </>
);
