import bountiesData from '../data/bounties.json';

export interface Bounty {
  id: string;
  program: string;
  platform: string;
  date: string;
  bountyUsd: number;
  fixBountyUsd?: number;
  cwe: string[];
  vulnType: { tr: string; en: string };
  status: 'disclosure_pending' | 'disclosed';
  note?: { tr: string; en: string };
  reportUrl?: string | null;
  title?: { tr: string; en: string } | null;
}

export function readBounties(): Bounty[] {
  return [...(bountiesData as Bounty[])].sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function totalBountyUsd(): number {
  return readBounties().reduce((sum, b) => sum + b.bountyUsd + (b.fixBountyUsd ?? 0), 0);
}
