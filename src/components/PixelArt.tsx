import { type CSSProperties, useEffect, useImperativeHandle, useRef, forwardRef, useState } from 'react';

const INK = '#2e1f27';

// Reusable pixel-art tulip stamps so every bloom is razor sharp and symmetric
const HERO_TULIP_STAMP: string[] = [
  '.....o.....',
  '.o..opo..o.',
  'opo.oWo.opo',
  'ophoohpopho',
  'opWhpppphpo',
  'opphppprppo',
  '.opprprppo.',
  '..oprrppo..',
  '...ororo...',
  '....ooo....',
];

const SIDE_TULIP_STAMP: string[] = [
  '.o..o..o.',
  'opo.o.opo',
  'ophoWohpo',
  'opWhppppo',
  'opppprppo',
  '.oprrrpo.',
  '..orrro..',
  '...ooo...',
];

const BLOOM_PALETTES = {
  heroRose: { W: '#fff0f4', h: '#ffa6bc', p: '#f45b7a', r: '#cc2f54' },
  blush: { W: '#fff5f8', h: '#ffd6e2', p: '#ff8fae', r: '#dc5b81' },
  coral: { W: '#fff3ee', h: '#ffcab8', p: '#ff7a6b', r: '#d64545' },
  butter: { W: '#fffdf0', h: '#fff0a6', p: '#ffd166', r: '#e09f2d' },
  crimson: { W: '#ffeef2', h: '#ff9bb0', p: '#e63b5c', r: '#a81f3d' },
  berry: { W: '#fff0f5', h: '#ffb5cb', p: '#ee4f7a', r: '#bd2b56' },
};

const LEAF_COLORS = {
  l: '#93e58e',
  g: '#4cb35d',
  s: '#2d7d3f',
};

const PAPER_COLORS = {
  P: '#fff7ef',
  t: '#f2dac2',
  w: '#d9b99b',
  z: '#ba9472',
};

const RIBBON_COLORS = {
  R: '#ff85a8',
  B: '#e8436f',
  D: '#a82246',
};

// Warm, earthy 16-bit Stardew Valley orange tabby palette
const CAT_PALETTE: Record<string, string> = {
  o: '#5a2e16', // warm dark brownish-orange outline
  e: '#3d1e0e', // espresso eyes / closed sleep slits
  D: '#a3491c', // deep rust tabby stripe & tail tip
  T: '#cf6922', // terracotta tabby stripe
  O: '#eb8f34', // classic Stardew marmalade orange
  A: '#f5b656', // warm sunlit apricot highlight
  L: '#fff1cf', // cream underbelly, muzzle, and paw tips
  p: '#e88c7e', // earthy peach inner ear & tiny nose
  d: '#b83c48', // open meow mouth
};

function buildBouquetGrid(): Array<{ x: number; y: number; fill: string }> {
  const W = 33;
  const H = 35;
  const grid: Array<Array<string | null>> = Array.from({ length: H }, () =>
    Array.from({ length: W }, () => null)
  );

  const plot = (x: number, y: number, color: string) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix >= 0 && ix < W && iy >= 0 && iy < H) {
      grid[iy][ix] = color;
    }
  };

  const stamp = (
    ox: number,
    oy: number,
    sprite: string[],
    palette: Record<string, string>
  ) => {
    for (let y = 0; y < sprite.length; y++) {
      const row = sprite[y];
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === '.') continue;
        const fill = ch === 'o' ? INK : palette[ch];
        if (fill) plot(ox + x, oy + y, fill);
      }
    }
  };

  // 1. Back pleated cream-kraft paper collar behind the flowers
  for (let y = 12; y <= 21; y++) {
    const inset = Math.floor((y - 12) * 0.45);
    const x0 = 2 + inset;
    const x1 = W - 3 - inset;
    for (let x = x0; x <= x1; x++) {
      if (x === x0 || x === x1 || y === 12) {
        plot(x, y, INK);
      } else if (y <= 14) {
        plot(x, y, PAPER_COLORS.P);
      } else {
        plot(x, y, PAPER_COLORS.w);
      }
    }
  }
  grid[12][2] = null;
  grid[12][W - 3] = null;
  plot(3, 11, INK);
  plot(4, 11, INK);
  plot(28, 11, INK);
  plot(29, 11, INK);
  plot(2, 12, INK);
  plot(3, 12, PAPER_COLORS.P);
  plot(4, 12, PAPER_COLORS.P);
  plot(28, 12, PAPER_COLORS.P);
  plot(29, 12, PAPER_COLORS.P);
  plot(30, 12, INK);

  // 2. Back foliage fan
  const drawLeaf = (points: Array<[number, number, string]>) => {
    for (const [x, y, c] of points) plot(x, y, c);
  };

  drawLeaf([
    [1, 6, INK], [2, 6, INK],
    [0, 7, INK], [1, 7, LEAF_COLORS.l], [2, 7, LEAF_COLORS.g], [3, 7, INK],
    [0, 8, INK], [1, 8, LEAF_COLORS.g], [2, 8, LEAF_COLORS.g], [3, 8, LEAF_COLORS.s], [4, 8, INK],
    [1, 9, INK], [2, 9, LEAF_COLORS.g], [3, 9, LEAF_COLORS.s], [4, 9, INK],
    [2, 10, INK], [3, 10, LEAF_COLORS.s], [4, 10, INK],
  ]);

  drawLeaf([
    [30, 6, INK], [31, 6, INK],
    [29, 7, INK], [30, 7, LEAF_COLORS.g], [31, 7, LEAF_COLORS.l], [32, 7, INK],
    [28, 8, INK], [29, 8, LEAF_COLORS.s], [30, 8, LEAF_COLORS.g], [31, 8, LEAF_COLORS.g], [32, 8, INK],
    [28, 9, INK], [29, 9, LEAF_COLORS.s], [30, 9, LEAF_COLORS.g], [31, 9, INK],
    [28, 10, INK], [29, 10, LEAF_COLORS.s], [30, 10, INK],
  ]);

  drawLeaf([
    [10, 1, INK], [11, 2, INK], [9, 2, INK], [10, 2, LEAF_COLORS.l],
    [9, 3, INK], [10, 3, LEAF_COLORS.g], [11, 3, LEAF_COLORS.s],
    [22, 1, INK], [21, 2, INK], [22, 2, LEAF_COLORS.l], [23, 2, INK],
    [21, 3, LEAF_COLORS.s], [22, 3, LEAF_COLORS.g], [23, 3, INK],
  ]);

  // 3. Stems inside the collar
  for (let y = 9; y <= 19; y++) {
    plot(9, y, LEAF_COLORS.s);
    plot(10, y, LEAF_COLORS.g);
    plot(15, y, LEAF_COLORS.s);
    plot(16, y, LEAF_COLORS.g);
    plot(17, y, LEAF_COLORS.s);
    plot(22, y, LEAF_COLORS.g);
    plot(23, y, LEAF_COLORS.s);
  }

  // 4. Back row of tulips
  stamp(5, 3, SIDE_TULIP_STAMP, { ...BLOOM_PALETTES.butter });
  stamp(19, 3, SIDE_TULIP_STAMP, { ...BLOOM_PALETTES.coral });
  stamp(11, 0, HERO_TULIP_STAMP, { ...BLOOM_PALETTES.heroRose });

  // 5. Mid-bouquet greenery framing the front row
  for (let x = 7; x <= 25; x++) {
    const mound = x >= 11 && x <= 21 ? 15 : 16;
    for (let y = mound; y <= 19; y++) {
      if (y === mound) {
        plot(x, y, x % 3 === 0 ? LEAF_COLORS.l : LEAF_COLORS.g);
      } else {
        plot(x, y, (x + y) % 2 === 0 ? LEAF_COLORS.g : LEAF_COLORS.s);
      }
    }
  }
  plot(10, 10, INK); plot(11, 10, LEAF_COLORS.l); plot(12, 10, INK);
  plot(20, 10, INK); plot(21, 10, LEAF_COLORS.l); plot(22, 10, INK);

  // 6. Front row of tulips
  stamp(2, 9, SIDE_TULIP_STAMP, { ...BLOOM_PALETTES.blush });
  stamp(22, 9, SIDE_TULIP_STAMP, { ...BLOOM_PALETTES.crimson });
  stamp(12, 9, SIDE_TULIP_STAMP, { ...BLOOM_PALETTES.berry });

  for (let x = 4; x <= 28; x++) {
    if (grid[17][x] === null) {
      plot(x, 17, x % 2 === 0 ? LEAF_COLORS.g : LEAF_COLORS.s);
    }
  }
  drawLeaf([
    [5, 16, INK], [6, 16, LEAF_COLORS.l], [7, 16, LEAF_COLORS.g], [8, 16, INK],
    [13, 16, INK], [14, 16, LEAF_COLORS.l], [15, 16, LEAF_COLORS.g], [16, 16, LEAF_COLORS.l], [17, 16, LEAF_COLORS.g], [18, 16, LEAF_COLORS.l], [19, 16, INK],
    [24, 16, INK], [25, 16, LEAF_COLORS.g], [26, 16, LEAF_COLORS.l], [27, 16, INK],
    [4, 17, INK], [5, 17, LEAF_COLORS.g], [6, 17, LEAF_COLORS.g], [7, 17, LEAF_COLORS.s], [8, 17, LEAF_COLORS.g],
    [24, 17, LEAF_COLORS.g], [25, 17, LEAF_COLORS.s], [26, 17, LEAF_COLORS.g], [27, 17, LEAF_COLORS.g], [28, 17, INK],
  ]);

  // 7. Bottom green stem ends peeking below the paper cone
  for (let y = 30; y <= 33; y++) {
    plot(12, y, INK);
    plot(13, y, LEAF_COLORS.s);
    plot(14, y, LEAF_COLORS.g);
    plot(15, y, INK);
    plot(16, y, LEAF_COLORS.g);
    plot(17, y, LEAF_COLORS.s);
    plot(18, y, INK);
    plot(19, y, LEAF_COLORS.g);
    plot(20, y, INK);
  }
  grid[34][12] = null;
  grid[34][20] = null;
  for (let x = 13; x <= 19; x++) plot(x, 34, INK);

  // 8. Front folded wrapping paper cone
  for (let y = 17; y <= 30; y++) {
    let x0: number;
    let x1: number;
    if (y <= 24) {
      const t = (y - 17) / 7;
      x0 = Math.round(3 + t * 9);
      x1 = Math.round(29 - t * 9);
    } else {
      const t = (y - 24) / 6;
      x0 = Math.round(12 - t * 2);
      x1 = Math.round(20 + t * 2);
    }

    for (let x = x0; x <= x1; x++) {
      const isEdge = x === x0 || x === x1 || y === 30;
      const isTopLip = y === 17 || (y === 18 && (x < 9 || x > 23));
      if (isEdge || isTopLip) {
        plot(x, y, INK);
      } else {
        const diagFold = x - (y - 17) * 0.9;
        const isRightFlap = x > 16 + (24 - y) * 0.35;
        if (y === 18 || (y <= 20 && x <= x0 + 2)) {
          plot(x, y, PAPER_COLORS.P);
        } else if (y >= 24) {
          if (x <= x0 + 1 || x >= x1 - 1) {
            plot(x, y, PAPER_COLORS.w);
          } else if (x === 16 || x === 14 || x === 18) {
            plot(x, y, PAPER_COLORS.w);
          } else {
            plot(x, y, PAPER_COLORS.t);
          }
        } else if (Math.abs(diagFold - 10) < 1 && y < 24) {
          plot(x, y, PAPER_COLORS.z);
        } else if (isRightFlap) {
          plot(x, y, x >= x1 - 2 ? PAPER_COLORS.w : PAPER_COLORS.t);
        } else {
          plot(x, y, x <= x0 + 2 ? PAPER_COLORS.P : PAPER_COLORS.t);
        }
      }
    }
  }

  for (let i = 0; i < 6; i++) {
    plot(8 + i, 18 + i, INK);
    if (i < 5) plot(9 + i, 18 + i, PAPER_COLORS.P);
  }
  plot(14, 23, PAPER_COLORS.z);
  plot(22, 18, PAPER_COLORS.z);
  plot(21, 19, PAPER_COLORS.z);
  plot(20, 20, PAPER_COLORS.z);
  plot(19, 21, PAPER_COLORS.z);

  plot(10, 18, INK);
  plot(11, 18, INK);
  for (let x = 12; x <= 20; x++) plot(x, 18, PAPER_COLORS.P);
  plot(21, 18, INK);
  plot(22, 18, INK);

  // 9. Cute satin ribbon belt & plump bow
  for (let x = 11; x <= 21; x++) {
    plot(x, 23, INK);
    plot(x, 24, RIBBON_COLORS.B);
    plot(x, 25, INK);
  }
  const bowStamp: string[] = [
    '..oo...oo..',
    '.oRRo.oRRo.',
    'oRBBRoRBBRo',
    'oRBDBBBDBRo',
    '.oDDoBDoDo.',
    '..oRB.BRo..',
    '.oRBo.oBRo.',
    '.oDo...oDo.',
    '..o.....o..',
  ];
  stamp(11, 21, bowStamp, RIBBON_COLORS);

  const rects: Array<{ x: number; y: number; fill: string }> = [];
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const fill = grid[y][x];
      if (fill) {
        rects.push({ x, y, fill });
      }
    }
  }
  return rects;
}

const BOUQUET_RECTS = buildBouquetGrid();

// Cute 13x12 mini 3-tulip bouquet icon for title bar & desktop shortcut
const MINI_BOUQUET_GRID: string[] = [
  '.....ooo.....',
  '.oo.ohppo.oo.',
  'oyyooprpoccco',
  'oyyooooroccco',
  '.oo.ogggo.oo.',
  '..ogggggggo..',
  '.oPPgggggPPo.',
  '..oPtttttPo..',
  '...oRRRRRo...',
  '....oBDRo....',
  '....oowo.....',
  '.....ooo.....',
];

const MINI_PALETTE: Record<string, string> = {
  o: INK,
  h: '#ffa6bc',
  p: '#f45b7a',
  r: '#cc2f54',
  y: '#ffd166',
  c: '#ff7a6b',
  g: '#4cb35d',
  P: '#fff7ef',
  t: '#f2dac2',
  w: '#d9b99b',
  R: '#ff85a8',
  B: '#e8436f',
  D: '#a82246',
};

const HEART_GRID: string[] = [
  '.oo.oo.',
  'oWWoWWo',
  'oWppppO',
  'opppppo',
  '.opppr.',
  '..oro..',
  '...o...',
];

function renderGrid(grid: string[], palette: Record<string, string>) {
  const rects: Array<{ x: number; y: number; fill: string }> = [];
  for (let y = 0; y < grid.length; y++) {
    const row = grid[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      const fill = palette[ch];
      if (fill) {
        rects.push({ x, y, fill });
      }
    }
  }
  return rects;
}

const MINI_BOUQUET_RECTS = renderGrid(MINI_BOUQUET_GRID, MINI_PALETTE);
const HEART_RECTS = renderGrid(HEART_GRID, {
  o: INK,
  O: INK,
  W: '#ffd6e0',
  p: '#f45b7a',
  r: '#d6385b',
});

// ------------------------------------------------------------
// Left Cat: Stardew Valley Curled Sleeping Orange Tabby (22x15)
// ------------------------------------------------------------
const SLEEPING_CAT_BODY: string[] = [
  '......................',
  '......................',
  '.............oo..oo...',
  '............oApo.oApo.',
  '.....ooooo..oOOTooOOo.',
  '...ooAOOAToooOATOAToo.',
  '..oOOTAAOATOoOAOAAAOo.',
  '.oOOTOOTOOATOOeAOeAOo.',
  '.oODTOOTOOOOLOAApLLLo.',
  'oOODOTOOOTOOLLLLLLLOo.',
  'oODDDTTDDOOLLLLLLOOo..',
  '.oODDOTTDDOOOOOOOoo...',
  '..ooDDTTOOOLLLLLoo....',
  '....ooODTTOOOOOo......',
  '......ooooooooo.......',
];

const SLEEPING_CAT_EAR_TWITCH: string[] = [
  '......................',
  '.............o........',
  '............oAo.......',
  '............opo.......',
  '......................',
  '......................',
  '......................',
  '......................',
  '......................',
  '......................',
  '......................',
  '......................',
  '......................',
  '......................',
  '......................',
];

const SLEEPING_CAT_RECTS = renderGrid(SLEEPING_CAT_BODY, CAT_PALETTE);
const SLEEPING_EAR_RECTS = renderGrid(SLEEPING_CAT_EAR_TWITCH, CAT_PALETTE);

// Tiny pixel "Z" glyph (4x4)
const Z_GLYPH: string[] = [
  'oooo',
  '..o.',
  '.o..',
  'oooo',
];
const Z_RECTS = renderGrid(Z_GLYPH, { o: '#8c5a3c' });

// ------------------------------------------------------------
// Right Cat: Stardew Valley Standing & Meowing Orange Tabby (22x17)
// ------------------------------------------------------------
const STANDING_CAT_IDLE: string[] = [
  '......................',
  '..oo...oo.............',
  '.oApo.oApo............',
  '.oOAToOAOo............',
  'oAATOTAAOOo...........',
  'oOAeAAOeAOo...........',
  'oOALpLLLOOo...........',
  '.oLLLLLoooooooo.......',
  '..ooOOATOOATOOAo......',
  '...oOOTOOOTOOOTOOo....',
  '...oODTOODTOODTOOo....',
  '...oODLLLLLLLLODDo....',
  '...oOOoOOoooOOoOOo....',
  '...oTOoOOo.oTOoOOo....',
  '...oDOoTOo.oDOoTOo....',
  '...oLLoLLo.oLLoLLo....',
  '...ooo.ooo.ooo.ooo....',
];

const STANDING_CAT_MEOW: string[] = [
  '......................',
  '..oo...oo.............',
  '.oApo.oApo............',
  '.oOAToOAOo............',
  'oAATOTAAOOo...........',
  'oOAeAAOeAOo...........',
  'oOALdLLpOOo...........',
  '.oLLLLLoooooooo.......',
  '..ooOOATOOATOOAo......',
  '...oOOTOOOTOOOTOOo....',
  '...oODTOODTOODTOOo....',
  '...oODLLLLLLLLODDo....',
  '...oOOoOOoooOOoOOo....',
  '...oTOoOOo.oTOoOOo....',
  '...oDOoTOo.oDOoTOo....',
  '...oLLoLLo.oLLoLLo....',
  '...ooo.ooo.ooo.ooo....',
];

const STANDING_CAT_TAIL: string[] = [
  '......................',
  '.................oo...',
  '................oDDo..',
  '.................oTDo.',
  '..................oTOo',
  '..................oOOo',
  '.................oTOo.',
  '................oOOo..',
  '...............oTOo...',
  '...............oo.....',
  '......................',
  '......................',
  '......................',
  '......................',
  '......................',
  '......................',
  '......................',
];

const STANDING_IDLE_RECTS = renderGrid(STANDING_CAT_IDLE, CAT_PALETTE);
const STANDING_MEOW_RECTS = renderGrid(STANDING_CAT_MEOW, CAT_PALETTE);
const STANDING_TAIL_RECTS = renderGrid(STANDING_CAT_TAIL, CAT_PALETTE);

interface SleepingCatProps {
  happy: boolean;
  onTap: (x: number, y: number) => void;
}

export function SleepingTabbyCat({ happy, onTap }: SleepingCatProps) {
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const [snuggling, setSnuggling] = useState(false);

  const handleClick = () => {
    setSnuggling(false);
    // Retrigger stretch/snuggle animation cleanly
    requestAnimationFrame(() => setSnuggling(true));
    const rect = btnRef.current?.getBoundingClientRect();
    if (rect) {
      onTap(rect.left + rect.width / 2, rect.top + rect.height * 0.28);
    }
  };

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={handleClick}
      onAnimationEnd={() => setSnuggling(false)}
      aria-label="Tap the sleeping orange cat to make it snuggle"
      className="relative flex flex-col items-center justify-end min-w-[48px] min-h-[48px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2e1f27] group shrink-0"
      style={{
        touchAction: 'manipulation',
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      {/* Floating tiny pixel Zzz particles */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-5 left-7 sm:left-8 flex items-end"
      >
        <svg
          viewBox="0 0 4 4"
          shapeRendering="crispEdges"
          className="pixel-art animate-zzz-1 w-2.5 h-2.5 sm:w-3 sm:h-3"
        >
          {Z_RECTS.map((r, i) => (
            <rect key={i} x={r.x} y={r.y} width="1" height="1" fill={r.fill} />
          ))}
        </svg>
        <svg
          viewBox="0 0 4 4"
          shapeRendering="crispEdges"
          className="pixel-art animate-zzz-2 w-2 h-2 sm:w-2.5 sm:h-2.5 -ml-0.5 mb-2"
        >
          {Z_RECTS.map((r, i) => (
            <rect key={i} x={r.x} y={r.y} width="1" height="1" fill={r.fill} />
          ))}
        </svg>
      </div>

      {/* Tiny sleepy heart sparkle when tapped or celebrating */}
      {(happy || snuggling) && (
        <svg
          viewBox="0 0 7 7"
          shapeRendering="crispEdges"
          aria-hidden="true"
          className="pixel-art sparkle-2 pointer-events-none absolute -top-4 left-2 w-3.5 h-3.5"
        >
          {HEART_RECTS.map((r, i) => (
            <rect key={i} x={r.x} y={r.y} width="1" height="1" fill={r.fill} />
          ))}
        </svg>
      )}

      {/* Stardew Valley curled sleeping orange tabby sprite (22x15) */}
      <svg
        viewBox="0 0 22 15"
        shapeRendering="crispEdges"
        role="img"
        aria-label="Cute curled sleeping orange tabby pixel cat"
        className={`pixel-art overflow-visible w-[76px] h-[52px] sm:w-[84px] sm:h-[57px] select-none ${
          snuggling ? 'animate-cat-snuggle' : 'animate-cat-breathe'
        }`}
      >
        {SLEEPING_CAT_RECTS.map((r, i) => (
          <rect key={i} x={r.x} y={r.y} width="1" height="1" fill={r.fill} />
        ))}
        <g className="animate-cat-ear-twitch">
          {SLEEPING_EAR_RECTS.map((r, i) => (
            <rect key={i} x={r.x} y={r.y} width="1" height="1" fill={r.fill} />
          ))}
        </g>
      </svg>
    </button>
  );
}

interface StandingCatProps {
  happy: boolean;
  onTap: (x: number, y: number) => void;
}

export function StandingTabbyCat({ happy, onTap }: StandingCatProps) {
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const [meowing, setMeowing] = useState(false);
  const [hopping, setHopping] = useState(false);
  const [bubbleKey, setBubbleKey] = useState(0);
  const [bubbleText, setBubbleText] = useState<'meow!' | 'mew~' | '♥'>('meow!');
  const timeoutRef = useRef<number | null>(null);
  const meowCycleRef = useRef<number>(0);

  const triggerMeow = (label?: 'meow!' | 'mew~' | '♥') => {
    const seq: Array<'meow!' | 'mew~' | '♥'> = ['meow!', 'mew~', '♥'];
    const chosen = label ?? seq[meowCycleRef.current++ % seq.length];
    setBubbleText(chosen);
    setMeowing(true);
    setBubbleKey((k) => k + 1);
    setHopping(false);
    requestAnimationFrame(() => setHopping(true));
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = window.setTimeout(() => {
      setMeowing(false);
    }, 1300);
  };

  // Gentle periodic idle meow loop
  useEffect(() => {
    const interval = window.setInterval(() => {
      triggerMeow(happy ? '♥' : undefined);
    }, happy ? 3100 : 4400);
    return () => {
      window.clearInterval(interval);
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    };
  }, [happy]);

  const handleClick = () => {
    triggerMeow();
    const rect = btnRef.current?.getBoundingClientRect();
    if (rect) {
      onTap(rect.left + rect.width * 0.45, rect.top + rect.height * 0.25);
    }
  };

  const activeBody = meowing ? STANDING_MEOW_RECTS : STANDING_IDLE_RECTS;

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={handleClick}
      onAnimationEnd={() => setHopping(false)}
      aria-label="Tap the standing orange cat to hear it meow"
      className="relative flex flex-col items-center justify-end min-w-[48px] min-h-[48px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2e1f27] group shrink-0"
      style={{
        touchAction: 'manipulation',
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      {/* Cute pixel speech bubble popping during meow / tap */}
      {meowing && (
        <span
          key={bubbleKey}
          aria-hidden="true"
          className="animate-bubble-pop pointer-events-none absolute -top-7 left-0 flex items-center justify-center border-2 border-[#5a2e16] bg-[#fffaf0] px-1.5 py-0.5 leading-none shadow-[2px_2px_0_#5a2e16] z-20"
        >
          {bubbleText === '♥' ? (
            <svg
              viewBox="0 0 7 7"
              shapeRendering="crispEdges"
              className="pixel-art w-3 h-3"
            >
              {HEART_RECTS.map((r, i) => (
                <rect key={i} x={r.x} y={r.y} width="1" height="1" fill={r.fill} />
              ))}
            </svg>
          ) : (
            <span className="font-script text-[16px] text-[#5a2e16] leading-none whitespace-nowrap px-0.5">
              {bubbleText}
            </span>
          )}
          {/* Tiny pixel tail pointing down toward the cat */}
          <span className="absolute -bottom-[5px] left-2.5 h-1.5 w-1.5 rotate-45 border-r-2 border-b-2 border-[#5a2e16] bg-[#fffaf0]" />
        </span>
      )}

      {/* Stardew Valley standing orange tabby sprite (22x17) */}
      <svg
        viewBox="0 0 22 17"
        shapeRendering="crispEdges"
        role="img"
        aria-label="Cute standing orange tabby pixel cat facing the bouquet"
        className={`pixel-art overflow-visible w-[76px] h-[59px] sm:w-[84px] sm:h-[65px] select-none ${
          hopping ? 'animate-cat-meow-hop' : ''
        }`}
      >
        <g className="animate-cat-tail-wag">
          {STANDING_TAIL_RECTS.map((r, i) => (
            <rect key={i} x={r.x} y={r.y} width="1" height="1" fill={r.fill} />
          ))}
        </g>
        {activeBody.map((r, i) => (
          <rect key={i} x={r.x} y={r.y} width="1" height="1" fill={r.fill} />
        ))}
      </svg>
    </button>
  );
}

interface PixelTulipProps {
  happy: boolean;
  onTap: () => void;
}

export function PixelTulip({ happy, onTap }: PixelTulipProps) {
  return (
    <button
      type="button"
      onClick={onTap}
      aria-label="Tap the tulip bouquet"
      className="relative flex flex-col items-center justify-end focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2e1f27] rounded-none cursor-pointer group shrink-0"
      style={{
        touchAction: 'manipulation',
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      {/* Twinkling pixel sparkles when celebrating */}
      {happy && (
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <svg
            viewBox="0 0 5 5"
            className="pixel-art sparkle-1 absolute top-0 left-0 w-4 h-4 sm:w-5 sm:h-5"
            shapeRendering="crispEdges"
          >
            <rect x="2" y="0" width="1" height="5" fill="#ffd166" />
            <rect x="0" y="2" width="5" height="1" fill="#ffd166" />
            <rect x="2" y="2" width="1" height="1" fill="#fffaf0" />
          </svg>
          <svg
            viewBox="0 0 5 5"
            className="pixel-art sparkle-2 absolute top-5 right-0 w-3.5 h-3.5 sm:w-4 sm:h-4"
            shapeRendering="crispEdges"
          >
            <rect x="2" y="0" width="1" height="5" fill="#ff9eb5" />
            <rect x="0" y="2" width="5" height="1" fill="#ff9eb5" />
            <rect x="2" y="2" width="1" height="1" fill="#fff0f4" />
          </svg>
          <svg
            viewBox="0 0 7 7"
            className="pixel-art sparkle-3 absolute -top-2 right-7 w-5 h-5 sm:w-6 sm:h-6"
            shapeRendering="crispEdges"
          >
            {HEART_RECTS.map((r, i) => (
              <rect key={i} x={r.x} y={r.y} width="1" height="1" fill={r.fill} />
            ))}
          </svg>
        </div>
      )}

      {/* Lush 6-tulip pixel bouquet sprite */}
      <svg
        viewBox="0 0 33 35"
        className={`pixel-art overflow-visible w-[172px] h-[182px] sm:w-[192px] sm:h-[204px] select-none transition-transform duration-150 group-active:scale-95 ${
          happy ? 'animate-tulip-happy' : 'animate-tulip-idle'
        }`}
        shapeRendering="crispEdges"
        role="img"
        aria-label="A pixel-art bouquet of six blooming tulips in pink, red, coral, and yellow wrapped in cream paper with a rosy bow"
      >
        {BOUQUET_RECTS.map((rect, i) => (
          <rect
            key={i}
            x={rect.x}
            y={rect.y}
            width="1"
            height="1"
            fill={rect.fill}
          />
        ))}
      </svg>
    </button>
  );
}

export function MiniTulipIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 13 12"
      className={`pixel-art shrink-0 ${className}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {MINI_BOUQUET_RECTS.map((rect, i) => (
        <rect
          key={i}
          x={rect.x}
          y={rect.y}
          width="1"
          height="1"
          fill={rect.fill}
        />
      ))}
    </svg>
  );
}

export function PixelHeartInline({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 7 7"
      className={`pixel-art inline-block align-middle ${className}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {HEART_RECTS.map((rect, i) => (
        <rect
          key={i}
          x={rect.x}
          y={rect.y}
          width="1"
          height="1"
          fill={rect.fill}
        />
      ))}
    </svg>
  );
}

// 5x5 pixel heart bitmap for confetti canvas
const CONFETTI_HEART = [
  '01010',
  '11111',
  '11111',
  '01110',
  '00100',
];

const CONFETTI_COLORS = [
  '#f45b7a',
  '#ff85a2',
  '#ffa6bc',
  '#d6385b',
  '#ffd166',
  '#93e58e',
  '#ffffff',
];

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  kind: 'heart' | 'pixel';
  swayOffset: number;
  swaySpeed: number;
  rotation: number;
  vRot: number;
}

export interface HeartConfettiHandle {
  burst: (originX: number, originY: number, count?: number) => void;
}

export const HeartConfettiCanvas = forwardRef<HeartConfettiHandle>(
  function HeartConfettiCanvas(_props, ref) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const particlesRef = useRef<Particle[]>([]);
    const rafRef = useRef<number | null>(null);
    const lastTimeRef = useRef<number>(0);

    const drawLoop = (now: number) => {
      const canvas = canvasRef.current;
      if (!canvas) {
        rafRef.current = null;
        return;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        rafRef.current = null;
        return;
      }

      const dt = Math.min((now - lastTimeRef.current) / 1000, 0.05);
      lastTimeRef.current = now;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas.width / dpr;
      const height = canvas.height / dpr;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.imageSmoothingEnabled = false;

      const alive: Particle[] = [];
      for (const p of particlesRef.current) {
        p.life += dt;
        if (p.life >= p.maxLife) continue;

        p.vy += 320 * dt;
        p.vx *= 0.985;
        p.x += p.vx * dt + Math.sin(p.life * p.swaySpeed + p.swayOffset) * 18 * dt;
        p.y += p.vy * dt;
        p.rotation += p.vRot * dt;

        const progress = p.life / p.maxLife;
        const alpha = progress > 0.72 ? Math.max(0, 1 - (progress - 0.72) / 0.28) : 1;
        const popScale = progress < 0.12 ? 0.4 + (progress / 0.12) * 0.6 : 1;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(Math.round(p.x), Math.round(p.y));
        ctx.rotate(p.rotation);
        ctx.scale(popScale, popScale);

        if (p.kind === 'heart') {
          const unit = p.size;
          const offset = -(unit * 5) / 2;
          ctx.fillStyle = INK;
          for (let r = 0; r < 5; r++) {
            for (let c = 0; c < 5; c++) {
              if (CONFETTI_HEART[r][c] === '1') {
                ctx.fillRect(
                  Math.round(offset + c * unit + 1.5),
                  Math.round(offset + r * unit + 1.5),
                  Math.ceil(unit),
                  Math.ceil(unit)
                );
              }
            }
          }
          ctx.fillStyle = p.color;
          for (let r = 0; r < 5; r++) {
            for (let c = 0; c < 5; c++) {
              if (CONFETTI_HEART[r][c] === '1') {
                ctx.fillRect(
                  Math.round(offset + c * unit),
                  Math.round(offset + r * unit),
                  Math.ceil(unit),
                  Math.ceil(unit)
                );
              }
            }
          }
        } else {
          const s = Math.round(p.size * 2.2);
          ctx.fillStyle = INK;
          ctx.fillRect(-s / 2 + 1, -s / 2 + 1, s, s);
          ctx.fillStyle = p.color;
          ctx.fillRect(-s / 2, -s / 2, s, s);
        }

        ctx.restore();
        alive.push(p);
      }

      particlesRef.current = alive;

      if (alive.length > 0) {
        rafRef.current = requestAnimationFrame(drawLoop);
      } else {
        ctx.clearRect(0, 0, width, height);
        rafRef.current = null;
      }
    };

    useImperativeHandle(ref, () => ({
      burst(originX: number, originY: number, count = 44) {
        const prefersReduced =
          typeof window !== 'undefined' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const total = prefersReduced ? Math.min(count, 16) : count;

        for (let i = 0; i < total; i++) {
          const angle = -Math.PI + (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.45;
          const speed = 150 + Math.random() * 290;
          const isHeart = Math.random() < 0.72;
          particlesRef.current.push({
            x: originX + (Math.random() - 0.5) * 28,
            y: originY + (Math.random() - 0.5) * 20,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 130 - Math.random() * 90,
            size: isHeart ? 2.4 + Math.random() * 1.8 : 2.2 + Math.random() * 2,
            color:
              CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
            life: 0,
            maxLife: 1.5 + Math.random() * 0.9,
            kind: isHeart ? 'heart' : 'pixel',
            swayOffset: Math.random() * Math.PI * 2,
            swaySpeed: 3 + Math.random() * 3,
            rotation: (Math.random() - 0.5) * 0.5,
            vRot: (Math.random() - 0.5) * 2.2,
          });
        }

        if (rafRef.current === null) {
          lastTimeRef.current = performance.now();
          rafRef.current = requestAnimationFrame(drawLoop);
        }
      },
    }));

    useEffect(() => {
      const resize = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(window.innerWidth * dpr);
        canvas.height = Math.floor(window.innerHeight * dpr);
      };

      resize();
      window.addEventListener('resize', resize);
      return () => {
        window.removeEventListener('resize', resize);
        if (rafRef.current !== null) {
          cancelAnimationFrame(rafRef.current);
        }
      };
    }, []);

    return (
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-50 h-full w-full pixel-art"
      />
    );
  }
);

// ------------------------------------------------------------
// Falling pixel tulip raindrops for the cozy pastel background
// ------------------------------------------------------------
const RAIN_TULIP_GRID: string[] = [
  '.o.o.o.',
  'opopopo',
  'ohppppo',
  '.opppr.',
  '..ogo..',
  '.o.g.o.',
  '.ogggo.',
  '...o...',
];

const RAIN_PALETTES = [
  { o: '#7a4557', h: '#ffd6e2', p: '#ff8fab', r: '#e05a7e', g: '#5db868' }, // blush pink
  { o: '#7a3b48', h: '#ffb8c9', p: '#f45b7a', r: '#c93458', g: '#4da858' }, // rose strawberry
  { o: '#7d5a3b', h: '#fff4ba', p: '#ffd166', r: '#e6a635', g: '#63b868' }, // buttercream yellow
  { o: '#7a423e', h: '#ffd2c4', p: '#ff8a78', r: '#de5246', g: '#5db868' }, // warm coral
  { o: '#7a485e', h: '#ffe0ea', p: '#ffabc2', r: '#e67898', g: '#69c273' }, // soft petal pink
];

const RAIN_DROPS = [
  { left: 3, size: 22, dur: 9.2, delay: -1.4, sway: 18, opacity: 0.58, pal: 0 },
  { left: 10, size: 18, dur: 11.4, delay: -6.2, sway: -14, opacity: 0.45, pal: 2 },
  { left: 17, size: 24, dur: 8.6, delay: -3.5, sway: 22, opacity: 0.62, pal: 1 },
  { left: 24, size: 17, dur: 12.2, delay: -8.1, sway: -16, opacity: 0.42, pal: 4 },
  { left: 31, size: 20, dur: 9.8, delay: -2.0, sway: 14, opacity: 0.52, pal: 3 },
  { left: 38, size: 18, dur: 10.6, delay: -5.4, sway: -20, opacity: 0.44, pal: 0 },
  { left: 45, size: 21, dur: 8.9, delay: -7.3, sway: 16, opacity: 0.48, pal: 2 },
  { left: 52, size: 16, dur: 11.8, delay: -0.9, sway: -12, opacity: 0.4, pal: 4 },
  { left: 59, size: 23, dur: 9.4, delay: -4.2, sway: 20, opacity: 0.56, pal: 1 },
  { left: 66, size: 19, dur: 10.9, delay: -9.5, sway: -18, opacity: 0.46, pal: 3 },
  { left: 73, size: 22, dur: 8.4, delay: -2.8, sway: 16, opacity: 0.6, pal: 0 },
  { left: 80, size: 17, dur: 12.0, delay: -6.8, sway: -14, opacity: 0.44, pal: 2 },
  { left: 87, size: 24, dur: 9.1, delay: -3.9, sway: 22, opacity: 0.62, pal: 1 },
  { left: 93, size: 19, dur: 10.4, delay: -7.7, sway: -18, opacity: 0.5, pal: 4 },
  { left: 6, size: 16, dur: 12.6, delay: -5.0, sway: 12, opacity: 0.38, pal: 3 },
  { left: 28, size: 21, dur: 10.1, delay: -9.1, sway: -20, opacity: 0.5, pal: 1 },
  { left: 69, size: 17, dur: 11.5, delay: -1.7, sway: 14, opacity: 0.42, pal: 4 },
  { left: 96, size: 20, dur: 9.6, delay: -4.8, sway: -16, opacity: 0.48, pal: 0 },
];

const RAIN_RECTS_BY_PAL = RAIN_PALETTES.map((pal) => renderGrid(RAIN_TULIP_GRID, pal));

export function TulipRainBackdrop({ happy }: { happy: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {RAIN_DROPS.map((drop, i) => {
        const rects = RAIN_RECTS_BY_PAL[drop.pal];
        const speedMult = happy ? 0.72 : 1;
        const opacityBoost = happy ? Math.min(drop.opacity + 0.14, 0.78) : drop.opacity;
        return (
          <svg
            key={i}
            viewBox="0 0 7 8"
            shapeRendering="crispEdges"
            className="pixel-art animate-tulip-rain absolute top-0"
            style={
              {
                left: `${drop.left}%`,
                width: `${drop.size}px`,
                height: `${Math.round(drop.size * (8 / 7))}px`,
                '--drop-duration': `${(drop.dur * speedMult).toFixed(2)}s`,
                '--drop-delay': `${drop.delay}s`,
                '--drop-sway': `${drop.sway}px`,
                '--drop-opacity': `${opacityBoost}`,
              } as CSSProperties
            }
          >
            {rects.map((r, j) => (
              <rect key={j} x={r.x} y={r.y} width="1" height="1" fill={r.fill} />
            ))}
          </svg>
        );
      })}
    </div>
  );
}

