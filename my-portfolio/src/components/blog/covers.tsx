import { Clapperboard } from 'lucide-react';
import type { ComponentType } from 'react';

/**
 * Hand-built covers for posts whose subject has no app icon or screenshots.
 * Keyed by post slug. Like the generated covers, each is flat solid colour
 * only, sized in container units (cqw) so it works as a thumbnail and a header.
 */

/**
 * The Remotion template's own palette (src/ui.tsx `C` in
 * DustinDoan315/video-pipeline-skills), so the cover looks like the videos.
 */
const C = {
  bg: '#141414',
  panel: '#1f1f1f',
  line: '#2b2b2b',
  text: '#e6e6e6',
  dim: '#8b8b8b',
  blue: '#0078d4',
  amber: '#f5a524',
  mint: '#3ddc97',
  red: '#f14c4c',
};

type Clip = { from: number; dur: number; label: string };

/**
 * The template's example video, laid out by its own timing rule
 * (computeTakes in text mode, 30 fps): three takes, 1,135 frames in all.
 * Visuals last until the next visual; memes last one caption.
 */
const TOTAL = 1135;
const TAKES: Clip[] = [
  { from: 0, dur: 372, label: '01-hook' },
  { from: 372, dur: 401, label: '02-brief' },
  { from: 773, dur: 362, label: '03-check' },
];
const VISUALS: Clip[] = [
  { from: 15, dur: 258, label: 'title' },
  { from: 273, dur: 99, label: 'steps' },
  { from: 387, dur: 238, label: 'code' },
  { from: 625, dur: 148, label: 'bars' },
  { from: 788, dur: 124, label: 'terminal' },
  { from: 912, dur: 223, label: 'curve' },
];
const MEMES: Clip[] = [
  { from: 169, dur: 104, label: 'expect' },
  { from: 511, dur: 114, label: 'nobody' },
  { from: 1036, dur: 75, label: 'subscribe' },
];
const PLAYHEAD = 520;

const pct = (frames: number) => `${(frames / TOTAL) * 100}%`;

/** Width of the clip area in cqw: panel 54, padding 2 × 2, names 5.5, gap 1.2. */
const LANE_CQW = 54 - 4 - 5.5 - 1.2;
/** Show a clip's name only where it fits (mono at 1cqw is about 0.6cqw a character). */
const fits = (c: Clip) =>
  c.label.length * 0.6 + 1.2 <= (c.dur / TOTAL) * LANE_CQW;

function Track({
  name,
  clips,
  fill,
  ink,
}: {
  name: string;
  clips: Clip[];
  fill: string;
  ink: string;
}) {
  return (
    <div className="flex items-center gap-[1.2cqw]">
      <span
        className="w-[5.5cqw] shrink-0 font-mono text-[1.1cqw]"
        style={{ color: C.dim }}
      >
        {name}
      </span>
      <div
        className="relative h-[3.6cqw] flex-1 rounded-[0.5cqw]"
        style={{ background: C.bg }}
      >
        {clips.map((c) => (
          <div
            key={`${c.label}-${c.from}`}
            className="absolute inset-y-[0.35cqw] flex items-center overflow-hidden rounded-[0.4cqw] px-[0.6cqw] font-mono text-[1cqw] font-medium"
            style={{
              left: pct(c.from),
              width: `calc(${pct(c.dur)} - 0.25cqw)`,
              background: fill,
              color: ink,
            }}
          >
            {fits(c) && <span className="whitespace-nowrap">{c.label}</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Remotion video pipeline post: the plugin's name, and its example video as a timeline. */
function RemotionPipelineCover() {
  return (
    <div className="absolute inset-0" style={{ background: C.bg }}>
      <div className="absolute left-[7cqw] top-1/2 flex w-[30cqw] -translate-y-1/2 flex-col gap-[2.4cqw]">
        <div
          className="flex aspect-square w-[13cqw] items-center justify-center rounded-[22.37%]"
          style={{ background: C.blue }}
        >
          <Clapperboard
            className="h-[52%] w-[52%] text-white"
            strokeWidth={1.75}
          />
        </div>
        <div style={{ color: C.text }}>
          <p className="text-[3.6cqw] font-bold leading-[1.05] tracking-tight">
            video-pipeline-skills
          </p>
          <p
            className="mt-[1.2cqw] text-[2.1cqw] leading-tight"
            style={{ color: C.dim }}
          >
            YouTube videos from two JSON files, with Remotion and Claude Code.
          </p>
        </div>
      </div>

      <div
        className="absolute right-[5cqw] top-1/2 w-[54cqw] -translate-y-1/2 overflow-hidden rounded-[2cqw]"
        style={{ background: C.panel, boxShadow: `inset 0 0 0 1px ${C.line}` }}
      >
        <div
          className="flex items-center justify-between px-[2cqw] py-[1.4cqw] font-mono text-[1.2cqw]"
          style={{ color: C.dim, borderBottom: `1px solid ${C.line}` }}
        >
          <span style={{ color: C.text }}>Video</span>
          <span>1920×1080 · 30 fps · {TOTAL} frames</span>
        </div>
        <div className="relative space-y-[1cqw] px-[2cqw] py-[2cqw]">
          <Track name="takes" clips={TAKES} fill={C.blue} ink="#ffffff" />
          <Track name="visuals" clips={VISUALS} fill={C.mint} ink={C.bg} />
          <Track name="memes" clips={MEMES} fill={C.amber} ink={C.bg} />
          {/* Playhead, inside the clip area (after the 5.5cqw names and 1.2cqw gap). */}
          <div className="pointer-events-none absolute inset-y-[1cqw] left-[8.7cqw] right-[2cqw]">
            <div
              className="absolute inset-y-0 w-[0.25cqw]"
              style={{ left: pct(PLAYHEAD), background: C.red }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export const customCovers: Record<string, ComponentType> = {
  'remotion-video-pipeline': RemotionPipelineCover,
};
