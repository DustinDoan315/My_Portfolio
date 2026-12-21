import { ArrowDown } from 'lucide-react';
import type { ReactNode } from 'react';
import { Flow } from './Flow';

/**
 * Diagrams for the Remotion video pipeline post. Each one restates what the
 * post says about DustinDoan315/video-pipeline-skills at 6791bb9 (v0.4.0);
 * nothing here adds a claim.
 */

function Tag({ children }: { children: ReactNode }) {
  return (
    <em className="mb-1 block font-mono text-[0.68rem] not-italic uppercase tracking-wider text-accent">
      {children}
    </em>
  );
}

function Down() {
  return (
    <div className="flex justify-center py-1.5">
      <ArrowDown className="h-4 w-4 text-muted" aria-hidden />
    </div>
  );
}

/** From the JSON files to the mp4 that gets uploaded. */
export function RenderPipelineDiagram() {
  return (
    <Flow
      steps={[
        {
          tag: 'You + Claude Code',
          title: 'script.json + video.json',
          detail: 'takes, captions, visuals by caption index, every number',
        },
        {
          tag: 'node',
          title: 'npm run collect',
          detail: 'fails on a bad index, a missing file or a missing number',
          accent: true,
        },
        {
          tag: 'Remotion',
          title: 'remotion render',
          detail: 'one Series.Sequence per take, out/raw.mp4',
        },
        {
          tag: 'ffmpeg',
          title: 'finish-audio.sh',
          detail: 'loudness to -16 LUFS, picture copied as is',
        },
        {
          tag: 'Upload',
          title: 'out/video.mp4',
          detail: 'plus chapters from the same timing',
        },
      ]}
      edges={['', 'ok', 'raw.mp4', 'video.mp4']}
    />
  );
}

/** One take in text mode, as computeTakes lays it out at 30 fps. */
export function TakeTimingDiagram() {
  const parts = [
    { label: 'lead', frames: 15, muted: true },
    { label: 'caption 1 · 13 words', frames: 154 },
    { label: 'caption 2 · 8 words', frames: 104 },
    { label: 'caption 3 · 5 words', frames: 75 },
    { label: 'tail', frames: 24, muted: true },
  ];
  const total = parts.reduce((a, p) => a + p.frames, 0);
  return (
    <div className="dg space-y-3">
      <div className="flex h-14 overflow-hidden rounded-xl border border-line text-[0.72rem] font-medium">
        {parts.map((p, i) => (
          <div
            key={p.label}
            className={`flex flex-col items-center justify-center px-1 text-center leading-tight ${
              i < parts.length - 1 ? 'border-r border-line' : ''
            } ${p.muted ? 'text-muted' : ''}`}
            style={{
              width: `${(p.frames / total) * 100}%`,
              background: p.muted
                ? 'rgb(var(--surface-2))'
                : 'rgb(var(--accent) / 0.14)',
            }}
          >
            <span className="hidden sm:block">{p.muted ? '' : p.label}</span>
            <span className="font-mono">{p.frames}</span>
          </div>
        ))}
      </div>
      <p className="text-center text-[0.8rem] text-muted">
        Frames at 30 fps. Reading time is words ÷ 3 + 0.8 s, never under 2.5 s.
        Take 01-hook comes to{' '}
        <span className="font-mono text-fg">{total}</span> frames, 12.4 s.
      </p>
    </div>
  );
}

/** One timing function, three readers that must agree. */
export function SharedTimingDiagram() {
  const readers = [
    {
      tag: 'render',
      title: 'Root.tsx',
      detail: 'calculateMetadata sets the video’s length and each take’s frames',
    },
    {
      tag: 'check',
      title: 'qa-sheets.mjs',
      detail: 'one still 8 frames before each caption ends',
    },
    {
      tag: 'publish',
      title: 'chapters.mjs',
      detail: 'a m:ss line at the first take of each chapter',
    },
  ];
  return (
    <div className="dg">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="dg-node text-center">
          <Tag>text mode</Tag>
          <strong>Caption length</strong>
          <span>about 3 words a second</span>
        </div>
        <div className="dg-node text-center">
          <Tag>voice mode</Tag>
          <strong>public/vo/&lt;take&gt;.wav</strong>
          <span>its length, read with @remotion/media-parser or ffprobe</span>
        </div>
      </div>
      <Down />
      <div className="dg-node border-accent/50 bg-accent/5 text-center">
        <Tag>shared</Tag>
        <strong>src/timing-core.mjs · computeTakes()</strong>
        <span>frames per take and the start of every caption</span>
      </div>
      <div className="grid gap-x-4 sm:grid-cols-3">
        {readers.map((r) => (
          <div key={r.title}>
            <Down />
            <div className="dg-node h-[calc(100%-1.75rem)]">
              <Tag>{r.tag}</Tag>
              <strong>{r.title}</strong>
              <span>{r.detail}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** What happens when Claude Code tries to set a video's metadata. */
export function PrepublishHookDiagram() {
  return (
    <Flow
      steps={[
        {
          tag: 'Claude Code',
          title: 'vidiq_update_video',
          detail: 'title, description and tags for the upload',
        },
        {
          tag: 'PreToolUse hook',
          title: 'prepublish-check.mjs',
          detail: 'reads the call on stdin and publish.json from the folder',
          accent: true,
        },
        {
          tag: 'Exit 2 or 0',
          title: 'Blocked, or set',
          detail:
            'any placeholder, bad chapter, off-topic tag or missing credit blocks the call',
        },
      ]}
      edges={['before it runs', 'result']}
    />
  );
}
