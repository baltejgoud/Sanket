import { Fragment, type CSSProperties, type ReactNode } from 'react';
import type { Lang } from '../i18n';
import type { StoryChapter } from './guideCopy';
import { sceneCopy } from './sceneCopy';
import { briefs } from './SolutionBrief';
import { cardDetails } from './cardDetails';
import { beats, plateCopy, READOUT_FIGURES, type Glyph } from './plateCopy';

export const vars = (v: Record<string, string | number>) => v as CSSProperties;

/** A big figure whose characters rise in turn; assistive tech reads the plain value. */
export function Figure({ value }: { value: string }) {
  return <span className="fig"><span className="sr-only">{value}</span><span className="fig-chars" aria-hidden="true">{[...value].map((c, k) => <span key={k} style={vars({ '--k': k })}>{c}</span>)}</span></span>;
}

/**
 * Rack codes become chips in the rack's own colour (A2 orange, A3 mint, A4 amber, as tagged in the
 * model) and figures are set bright, so the numbers a reader needs stand out in any language.
 */
const TOKEN = /(?<![A-Za-z])(A[1-4])(?!\d)|([−-]?\d[\d,]*(?:\.\d+)?%?)/g;
export function emphasize(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(TOKEN)) {
    const at = m.index ?? 0;
    if (at > last) out.push(text.slice(last, at));
    out.push(m[1] ? <b key={at} className="rack-code" data-code={+m[1][1] - 1}>{m[1]}</b> : <b key={at} className="num">{m[2]}</b>);
    last = at + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

const split = (rack: string) => rack.split(' · ') as [string, string];

/** One signature element per scene: a flow, a legend, a countdown, a comparison, a readout or a route. */
export function Signature({ chapter, index, lang }: { chapter: StoryChapter; index: number; lang: Lang }) {
  const [kind] = beats[chapter][index];
  const p = plateCopy[lang], s = sceneCopy[lang], b = briefs[lang];
  switch (kind) {
    case 'flow':
      return <div className="plate-sig sig-flow"><ol>{p.flow.map((t, k) => <li key={k}><i aria-hidden="true" />{t}</li>)}</ol><span className="flow-carton" aria-hidden="true" /></div>;
    case 'legend':
      return <ul className="plate-sig sig-legend">{[1, 2, 3].map((r, k) => {
        const [code, label] = split(s.racks[r][0]);
        return <li key={r} style={vars({ '--k': k })}><b className="rack-code" data-code={r}>{code}</b><span>{label}</span><small>{s.racks[r][1]}</small></li>;
      })}</ul>;
    case 'duel':
      return <div className="plate-sig sig-duel">
        <p className="duel-a"><Figure value="9" /><span className="fig-unit">{p.duel[0]}</span></p>
        <p className="duel-b"><Figure value="14" /><span className="fig-unit">{p.duel[1]}</span></p>
        <span className="duel-days" aria-hidden="true">{Array.from({ length: 14 }, (_, k) => <i key={k} data-gap={k >= 9} style={vars({ '--k': k })} />)}</span>
        <p className="duel-axis" aria-hidden="true"><span>{s.gap.today}</span><span>{s.gap.delivery}</span></p>
        <p className="duel-gap">{emphasize(s.gap.empty)}</p>
      </div>;
    case 'out':
      return <div className="plate-sig sig-out"><p><Figure value="0" /><span className="fig-unit">{p.onHand}</span></p><p className="sig-status"><i aria-hidden="true" />{s.out.stamp}</p></div>;
    case 'versus':
      return <div className="plate-sig sig-versus">{([[1, '0'], [3, '120']] as const).map(([r, value]) => {
        const [code, label] = split(s.racks[r][0]);
        return <div key={r} className="vs-col" data-code={r}>
          <p className="vs-head"><b className="rack-code" data-code={r}>{code}</b>{label}</p>
          <p className="vs-figure"><Figure value={value} /><span className="fig-unit">{s.slow.days}</span></p>
          <span className="vs-gauge" aria-hidden="true"><i /></span>
        </div>;
      })}</div>;
    case 'signal':
      return <div className="plate-sig sig-signal">
        <ul>{s.sources.map((t, k) => <li key={k} style={vars({ '--k': k })}>{t}</li>)}</ul>
        <svg className="signal-lines" viewBox="0 0 100 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 15C55 15 45 45 100 45" /><path d="M0 45H100" /><path d="M0 75C55 75 45 45 100 45" /></svg>
        <p className="signal-hub"><b>SANKET</b><small>{b.names[0]}</small></p>
      </div>;
    case 'readout': {
      const k = index - 1;
      return <div className="plate-sig sig-readout">
        <p className="ro-label">{emphasize(b.names[index])}</p>
        <p className="ro-figure"><Figure value={READOUT_FIGURES[k]} /><span className="fig-unit">{p.units[k]}</span></p>
        <p className="ro-note">{b.notes[index]}</p>
      </div>;
    }
    case 'process': {
      const parts = cardDetails[lang].facts.decide[index].split('→').map(t => t.trim());
      return <p className="plate-sig sig-route">{parts.map((t, k) => <Fragment key={k}>{k > 0 && <i><span className="sr-only">→</span></i>}<span>{t}</span></Fragment>)}</p>;
    }
  }
}

/** Legend glyphs drawn like the markers in the model: outlines, wireframes, trails and routes. */
const glyphs: Record<Glyph, ReactNode> = {
  site: <><path d="M2.5 9.5 12 4.5l9.5 5v8L12 22.5l-9.5-5z" /><path d="M2.5 9.5 12 14.5l9.5-5M12 14.5v8" /><path className="g-soft" d="M15.5 16.6v3M18.5 15v3" /></>,
  racks: <><path d="M4 3.5v17M9 3.5v17M15 3.5v17M20 3.5v17M4 9h5M4 14.5h5M15 9h5M15 14.5h5" /><circle className="g-a2" cx="6.5" cy="6.3" r="1.5" /><circle className="g-a3" cx="17.5" cy="11.8" r="1.5" /><circle className="g-a4" cx="17.5" cy="17.6" r="1.5" /></>,
  outline: <><rect className="g-march" x="3.5" y="3.5" width="17" height="17" rx="1" /><rect className="g-fill" x="8" y="8" width="8" height="8" rx=".5" /></>,
  empty: <><path d="M4 3.5v17M20 3.5v17M4 12h16M4 20.5h16" /><circle className="g-blink" cx="12" cy="7.8" r="1.7" /></>,
  full: <><rect className="g-fill" x="4" y="13" width="7" height="7" /><rect className="g-fill" x="13" y="13" width="7" height="7" /><rect className="g-fill" x="4" y="4.5" width="7" height="7" /><rect className="g-fill" x="13" y="4.5" width="7" height="7" /></>,
  trail: <><path className="g-march" d="M2.5 18c5 0 6-11 11-11 3.5 0 4.6 3 8 3" /><circle className="g-dot" cx="21.3" cy="10" r="1.6" /></>,
  wire: <><path className="g-march" d="M12 3.5 20 8v8l-8 4.5L4 16V8z" /><path className="g-march" d="M4 8l8 4.5L20 8M12 12.5v8" /></>,
  solid: <><path className="g-fill" d="M12 3.5 20 8v8l-8 4.5L4 16V8z" /><path d="M4 8l8 4.5L20 8M12 12.5v8" /></>,
  path: <><path className="g-march" d="M3.5 19.5h6l5-14h6" /><path d="M17.5 3l3 2.5-3 2.5" /></>,
  tag: <><path className="g-swing" d="M3.5 12.5 11 5h8.5v8.5L12 21z" /><circle cx="15.8" cy="8.7" r="1.4" /></>,
  pallet: <><rect className="g-fill" x="6" y="5" width="12" height="10" rx=".5" /><path d="M4 18h16M5 18v2.5M12 18v2.5M19 18v2.5" /></>,
  forklift: <><path d="M3.5 18.5V9.5h6l3 5v4" /><path d="M15.5 4v14.5h5" /><circle cx="6" cy="19" r="1.8" /><circle cx="11.5" cy="19" r="1.8" /><path className="g-march" d="M1 22.5h22" /></>,
  truck: <><rect className="g-fill" x="4.5" y="9" width="5" height="5" /><path d="M2.5 6.5h11v11h-11z" /><path d="M13.5 10h4.5l3.5 3.5v4h-8" /><circle cx="6.5" cy="18.5" r="1.8" /><circle cx="17" cy="18.5" r="1.8" /></>,
  route: <><path className="g-march" d="M3 19.5c4-1 3-7 8-8s4-4.5 7-5.5" /><path d="M18.5 2.5a2.7 2.7 0 0 1 2.7 2.7c0 2-2.7 4.3-2.7 4.3s-2.7-2.3-2.7-4.3a2.7 2.7 0 0 1 2.7-2.7z" /></>,
  depart: <><path d="M6.5 6.5h10v10h-10z" /><path d="M16.5 9.5h3.2l2.8 3v4h-6" /><circle cx="10" cy="17.5" r="1.7" /><circle cx="19" cy="17.5" r="1.7" /><path className="g-march" d="M1 9h3.5M1 12.5h3.5M2 16h2.5" /></>,
};

export const GlyphIcon = ({ name }: { name: Glyph }) => <svg className="cue-glyph" data-glyph={name} viewBox="0 0 24 24" aria-hidden="true">{glyphs[name]}</svg>;
