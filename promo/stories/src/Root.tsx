import React from "react";
import { AbsoluteFill, Audio, Composition, Folder, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Bonus, Find, Intro, Looks, Mobile, Outro, Pay } from "./scenes";
import { Flash, Leak, SceneFX, STARTS, TIMELINE, TOTAL, beatPulse } from "./fx";

const W = 1080, H = 1920, FPS = 30;
const C: Record<string, React.FC> = { Intro, Mobile, Looks, Pay, Find, Bonus, Outro };
const CUTS = STARTS.slice(1);
const DROP = 180, DRUMS_END = 1440;

const Full: React.FC = () => {
  const f = useCurrentFrame();
  const pulse = beatPulse(f, DROP, DRUMS_END);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ scale: `${1 + 0.01 * pulse}` }}>
        {TIMELINE.map(({ id, d }, i) => {
          const S = C[id];
          return (
            <Sequence key={id} name={id} from={STARTS[i]} durationInFrames={d}>
              {i === 0 ? <S /> : (
                <SceneFX d={d}>
                  <S />
                </SceneFX>
              )}
            </Sequence>
          );
        })}
      </AbsoluteFill>
      {/* световой блик на каждой склейке */}
      {CUTS.map((c) => (
        <Sequence key={c} from={c - 4} durationInFrames={22} layout="none">
          <Leak opacity={0.55} seed={c} />
        </Sequence>
      ))}
      <Flash at={[60, DROP, ...CUTS, DRUMS_END]} />
      <Audio src={staticFile("music.wav")} />
    </AbsoluteFill>
  );
};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Full" component={Full} width={W} height={H} fps={FPS} durationInFrames={TOTAL} />
    <Folder name="Scenes">
      {TIMELINE.map(({ id, d }) => (
        <Composition key={id} id={id} component={C[id]} width={W} height={H} fps={FPS} durationInFrames={d} />
      ))}
    </Folder>
  </>
);
