import { describe, it, expect } from 'vitest';
import {
  computeGhosts,
  dragLattice,
  findDropTarget,
  ghostSourceParams,
  nudgeTarget,
  otherLayoutNodes,
  sameCell,
  stationLayoutNodes,
  GHOST_SNAP_RADIUS,
  type WidthNode,
} from './stopGridDrag';
import { STOP_SIZE } from '../../geometry/orientation';
import type { RowCol } from '../../geometry/lattice';
import type { DotStyle, Line, Station } from '../../model/types';
import { makeLine, makeStation, makeStop } from '../../test/fixtures';

// A cell `px` world units along the row the stops share.
const at = (px: number): RowCol => ({ row: 0, col: px / STOP_SIZE });
const has = (ghosts: RowCol[], px: number) => ghosts.some((g) => sameCell(g, at(px)));

// United Tuna FLP: T and E are width-12 metro lines with 11.5 dots, packed 12
// apart. The airport line is 3 wide, but its stop here wears a dot pinned to
// the same 11.5. Stripe-to-stripe it would pack 7.5 from E, its dot 4 deep in
// E's; one E-sized slot further out is 19.5. Neither is the 12 the row is on.
const T = makeLine({ id: 't', width: 12, multiDotSize: 11.5 });
const E = makeLine({ id: 'e', width: 12, multiDotSize: 11.5 });
const AIR = makeLine({ id: 'air', width: 3, multiDotSize: 6 });
const lines: Record<string, Line> = { t: T, e: E, air: AIR };
const unitedTuna = (airDot?: Partial<{ dotSize: number; dotStyle: DotStyle }>): Station =>
  makeStation({
    id: 'tuna',
    stops: [
      makeStop('e', { col: 4 / STOP_SIZE }),
      makeStop('t', { col: -8 / STOP_SIZE }),
      makeStop('air', { col: 23.5 / STOP_SIZE, ...airDot }),
    ],
    label: { row: -2, col: 0, rotation: 0, offset: 0, align: 'auto', valign: 'auto-down' },
  });

const dragAir = (station: Station, cursor: RowCol) => {
  const source = { kind: 'stop', lineId: 'air' } as const;
  const { ghosts } = dragLattice({
    cursor,
    ...ghostSourceParams(source, lines, station),
    otherNodes: otherLayoutNodes(stationLayoutNodes(station, lines), source),
    basis: 'orthogonal',
    stationRotation: 0,
  });
  const over = findDropTarget(cursor, source, [], ghosts, {
    swapRadius: 0.6,
    snapRadius: GHOST_SNAP_RADIUS,
  });
  return { ghosts, over };
};

describe('a stop whose dot cannot pack stripe-to-stripe takes the anchor’s own slot', () => {
  const METRO: WidthNode = { row: 0, col: 0, w: 12, d: 11.5 };
  const common = {
    basis: 'orthogonal' as const,
    stationRotation: 0 as const,
    gridRadius: 2,
  };

  it('United Tuna FLP: the airport stop drops one metro slot from E, level with T', () => {
    const { ghosts, over } = dragAir(unitedTuna({ dotSize: 11.5 }), at(16.5));
    expect(over && sameCell(over, at(4 + 12))).toBe(true);
    // The slot that sank its dot into E's is not offered at all.
    expect(has(ghosts, 4 + 7.5)).toBe(false);
  });

  it('every ring is then the anchor’s grid, so an empty slot is still metro-sized', () => {
    const ghosts = computeGhosts({
      ...common,
      wSrc: 3,
      dSrc: 11.5,
      anchor: METRO,
      otherNodes: [METRO],
    });
    expect(has(ghosts, 12)).toBe(true);
    expect(has(ghosts, 24)).toBe(true);
    expect(has(ghosts, 7.5)).toBe(false);
    expect(has(ghosts, 19.5)).toBe(false);
  });

  it('an arrow press walks the same grid', () => {
    const station = unitedTuna({ dotSize: 11.5 });
    const source = { kind: 'stop', lineId: 'air' } as const;
    const target = nudgeTarget({
      source: at(23.5),
      ...ghostSourceParams(source, lines, station),
      otherNodes: otherLayoutNodes(stationLayoutNodes(station, lines), source),
      basis: 'orthogonal',
      stationRotation: 0,
      arrow: { row: 0, col: -1 },
    });
    expect(target && sameCell(target, at(4 + 12))).toBe(true);
  });

  it('any overlap counts: the line’s own 6 dot still reaches past E’s at 7.5', () => {
    // (6 + 11.5) / 2 = 8.75 of dot against 7.5 of stripe.
    const { over } = dragAir(unitedTuna(), at(16.5));
    expect(over && sameCell(over, at(4 + 12))).toBe(true);
  });

  it('a stop that paints no dot has nothing to collide: it packs by its stripe', () => {
    const blank: DotStyle = {
      shape: 'circle',
      fill: 'none',
      strokeWidth: 0,
      strokeColor: 'line',
      strokeAlign: 'center',
      showServiceCode: false,
    };
    const { ghosts } = dragAir(unitedTuna({ dotSize: 11.5, dotStyle: blank }), at(11));
    expect(has(ghosts, 4 + 7.5)).toBe(true);
  });

  it('dots that clear each other at stripe tangency keep the packed slot', () => {
    // A 6.5-wide, gap-2 LRT stop with an 8.75 dot against the metro anchor:
    // packed at 11.25, the dots need only (8.75 + 11.5) / 2 = 10.125.
    const ghosts = computeGhosts({
      ...common,
      wSrc: 6.5,
      gSrc: 2,
      dSrc: 8.75,
      anchor: METRO,
      otherNodes: [METRO],
    });
    expect(has(ghosts, 11.25)).toBe(true);
    expect(has(ghosts, 12)).toBe(false);
  });

  it('takes the anchor’s slot even where the dots still touch there', () => {
    // 12.5 dots on the 12 grid overlap their own metro neighbors by 0.5, by
    // design. That is no reason to send the airport stop back to 7.5, 5 deep.
    const fat: WidthNode = { row: 0, col: 0, w: 12, d: 12.5 };
    const ghosts = computeGhosts({
      ...common,
      wSrc: 3,
      dSrc: 12.5,
      anchor: fat,
      otherNodes: [fat],
    });
    expect(has(ghosts, 12)).toBe(true);
    expect(has(ghosts, 7.5)).toBe(false);
  });

  it('stays packed when the anchor’s own slot is no further out', () => {
    // Two LRT stops pack 8.5 apart under 8.75 dots, by design: the pitch they
    // overlap at IS the anchor's own, so there is no roomier slot to move to.
    const lrt: WidthNode = { row: 0, col: 0, w: 6.5, g: 2, d: 8.75 };
    const same = computeGhosts({
      ...common,
      wSrc: 6.5,
      gSrc: 2,
      dSrc: 8.75,
      anchor: lrt,
      otherNodes: [lrt],
    });
    expect(has(same, 8.5)).toBe(true);
    // E dragged against the airport stop: the airport line's own pitch is 3,
    // nearer than stripe tangency, so moving there would only sink E deeper.
    const air: WidthNode = { row: 0, col: 0, w: 3, d: 11.5 };
    const wide = computeGhosts({ ...common, wSrc: 12, dSrc: 11.5, anchor: air, otherNodes: [air] });
    expect(has(wide, 7.5)).toBe(true);
    expect(has(wide, 3)).toBe(false);
  });
});

describe('a layout node carries the dot its stop paints', () => {
  it('the pinned size wins over the line’s; the label has none', () => {
    const nodes = stationLayoutNodes(unitedTuna({ dotSize: 11.5 }), lines);
    expect(nodes.map((n) => n.d)).toEqual([11.5, 11.5, 11.5, undefined]);
    expect(stationLayoutNodes(unitedTuna(), lines)[2].d).toBe(6);
  });

  it('a tick or a blank style paints no dot', () => {
    const tick: DotStyle = {
      shape: 'dash',
      fill: 'line',
      strokeWidth: 0,
      strokeColor: 'line',
      strokeAlign: 'center',
      showServiceCode: false,
    };
    const station = unitedTuna({ dotSize: 11.5, dotStyle: tick });
    expect(stationLayoutNodes(station, lines)[2].d).toBe(0);
    expect(ghostSourceParams({ kind: 'stop', lineId: 'air' }, lines, station)).toEqual({
      wSrc: 3,
      gSrc: 0,
      dSrc: 0,
    });
  });
});
