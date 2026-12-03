import type { Lang } from '../i18n';
import type { StoryChapter } from './guideCopy';

/**
 * How each scene of the walkthrough presents itself. Every chapter has its own composition
 * (plates.css): the overview reads like an editorial page, the problem like an alert file, the
 * SANKET chapter like the product's own instrument, and "How it works" as a process rail.
 * Each scene adds one signature element and a legend glyph that mirrors the marker in the model.
 */
export type Kind = 'flow' | 'legend' | 'duel' | 'out' | 'versus' | 'signal' | 'readout' | 'process';
export type Glyph = 'site' | 'racks' | 'outline' | 'empty' | 'full' | 'trail' | 'wire' | 'solid' | 'path' | 'tag' | 'pallet' | 'forklift' | 'truck' | 'route' | 'depart';
export type Tone = 'bone' | 'signal' | 'mint' | 'amber';
type Beat = [kind: Kind, glyph: Glyph, tone: Tone];

export const beats: Record<StoryChapter, Beat[]> = {
  warehouse: [['flow', 'site', 'bone'], ['legend', 'racks', 'bone']],
  problems: [['duel', 'outline', 'signal'], ['out', 'empty', 'signal'], ['versus', 'full', 'amber']],
  forecast: [['signal', 'trail', 'mint'], ['readout', 'wire', 'mint'], ['readout', 'solid', 'mint'], ['readout', 'path', 'mint'], ['readout', 'tag', 'amber']],
  decide: [['process', 'pallet', 'signal'], ['process', 'forklift', 'signal'], ['process', 'truck', 'signal'], ['process', 'route', 'signal'], ['process', 'depart', 'signal']],
};

/** Big figures of the illustrative case (A2: 1,200 forecast, order 800; A3: transfer 360; A4: −12%). */
export const READOUT_FIGURES = ['1,200', '800', '360', '−12%'];

type PlateCopy = {
  /** Goods in, held, goods out: the warehouse in three words. */
  flow: [string, string, string];
  /** Days of stock left against days until the next delivery. */
  duel: [stock: string, delivery: string];
  onHand: string;
  /** Units beside each readout figure (forecast, order, transfer, markdown). */
  units: [string, string, string, string];
};

export const plateCopy: Record<Lang, PlateCopy> = {
  en: {
    flow: ['Arrive', 'Store', 'Dispatch'],
    duel: ['days of stock left', 'days until delivery'],
    onHand: 'units of A2 on hand',
    units: ['units', 'units', 'units', 'price'],
  },
  hi: {
    flow: ['आवक', 'भंडारण', 'डिस्पैच'],
    duel: ['दिन का स्टॉक बचा', 'दिन में डिलीवरी'],
    onHand: 'A2 की इकाइयाँ उपलब्ध',
    units: ['इकाइयाँ', 'इकाइयाँ', 'इकाइयाँ', 'कीमत'],
  },
  te: {
    flow: ['రాక', 'నిల్వ', 'డిస్పాచ్'],
    duel: ['రోజుల స్టాక్ మిగిలింది', 'రోజుల్లో సరఫరా'],
    onHand: 'A2 యూనిట్లు అందుబాటులో',
    units: ['యూనిట్లు', 'యూనిట్లు', 'యూనిట్లు', 'ధర'],
  },
};

/** Eyebrows carry their own numbering ("01 / THE WARNING", "SANKET / 02 · FORECAST"); the plate index already shows it. */
export const eyebrowLabel = (eyebrow: string) => eyebrow.replace(/^SANKET\s*\/\s*\d+\s*·\s*/, '').replace(/^\d+\s*\/\s*/, '').replace(/\s*\/\s*\d+$/, '');
