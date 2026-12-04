import React from "react";
import { AbsoluteFill, Audio, Composition, staticFile } from "remotion";
import { END, Film } from "./film";

const Full: React.FC = () => (
  <AbsoluteFill>
    <Film />
    <Audio src={staticFile("track.wav")} />
  </AbsoluteFill>
);

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Full" component={Full} width={1080} height={1920} fps={30} durationInFrames={END} />
    <Composition id="Silent" component={Film} width={1080} height={1920} fps={30} durationInFrames={END} />
  </>
);
