import React from "react";
import { Composition, Folder } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { Bonus, Find, Intro, Looks, Mobile, Outro, Pay } from "./scenes";

const W = 1080, H = 1920, FPS = 30;
export const SCENES = [
  { id: "S1-Intro", C: Intro, d: 180 },
  { id: "S2-Mobile", C: Mobile, d: 210 },
  { id: "S3-Looks", C: Looks, d: 210 },
  { id: "S4-Pay", C: Pay, d: 210 },
  { id: "S5-Find", C: Find, d: 210 },
  { id: "S6-Bonus", C: Bonus, d: 210 },
  { id: "S7-Outro", C: Outro, d: 180 },
];
const T = 14; // длительность перехода

const Full: React.FC = () => (
  <TransitionSeries>
    {SCENES.map(({ id, C, d }, i) => (
      <React.Fragment key={id}>
        {i > 0 ? (
          <TransitionSeries.Transition
            presentation={i % 2 ? slide({ direction: "from-bottom" }) : fade()}
            timing={linearTiming({ durationInFrames: T })}
          />
        ) : null}
        <TransitionSeries.Sequence name={id} durationInFrames={d}>
          <C />
        </TransitionSeries.Sequence>
      </React.Fragment>
    ))}
  </TransitionSeries>
);

export const RemotionRoot: React.FC = () => (
  <>
    <Folder name="Stories">
      {SCENES.map(({ id, C, d }) => (
        <Composition key={id} id={id} component={C} width={W} height={H} fps={FPS} durationInFrames={d} />
      ))}
    </Folder>
    <Composition id="Full" component={Full} width={W} height={H} fps={FPS} durationInFrames={SCENES.reduce((a, s) => a + s.d, 0) - T * (SCENES.length - 1)} />
  </>
);
