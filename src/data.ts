export interface CardItem {
  key: string;
  title: string;
  short: string;
  line: string;
  lineName: string;
  day: number;
  total: number;
  chapter: number;
  h1: string;
  quote: string;
  action: string;
  points: string[];
  stamp: string;
}
import raw from '../data/cards.json';
export const cards = raw as unknown as { updatedAt: string; total: number; collections: Collection[]; cards: CardItem[] };
export { COLLECTIONS, LINE_NAME } from '../data/collections';
import { COLLECTIONS } from '../data/collections';
export interface Collection { key: string; title: string; short: string; line: string; lineName: string; date: string; count: number; }
export const BOOK_HREF = (key: string) => `https://deepdive-press.github.io/handbooks/${encodeURIComponent(
  (COLLECTIONS.find((c) => c.key === key)?.title ?? '').replace(/\s+/g, ''),
)}.html`;
export const randCard = () => cards.cards[Math.floor(Math.random() * cards.cards.length)];
