"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

const COLS = 15;
const ROWS = 15;
const CELL = 24;
const WALL = 3;

// Each cell stores which of its four walls are still standing.
type Cell = { top: boolean; right: boolean; bottom: boolean; left: boolean };

// Recursive backtracker: carve passages from the start cell with a random
// depth-first walk, so every cell is reachable by exactly one path.
function generateMaze(cols: number, rows: number): Cell[][] {
  const grid: Cell[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({
      top: true,
      right: true,
      bottom: true,
      left: true,
    })),
  );
  const visited = Array.from({ length: rows }, () =>
    Array<boolean>(cols).fill(false),
  );

  const stack: [number, number][] = [[0, 0]];
  visited[0][0] = true;

  while (stack.length > 0) {
    const [r, c] = stack[stack.length - 1];
    const neighbors: [number, number, keyof Cell, keyof Cell][] = [];
    if (r > 0 && !visited[r - 1][c]) neighbors.push([r - 1, c, "top", "bottom"]);
    if (c < cols - 1 && !visited[r][c + 1]) neighbors.push([r, c + 1, "right", "left"]);
    if (r < rows - 1 && !visited[r + 1][c]) neighbors.push([r + 1, c, "bottom", "top"]);
    if (c > 0 && !visited[r][c - 1]) neighbors.push([r, c - 1, "left", "right"]);

    if (neighbors.length === 0) {
      stack.pop();
      continue;
    }

    const [nr, nc, wall, opposite] =
      neighbors[Math.floor(Math.random() * neighbors.length)];
    grid[r][c][wall] = false;
    grid[nr][nc][opposite] = false;
    visited[nr][nc] = true;
    stack.push([nr, nc]);
  }

  // Open the exit in the bottom-right corner.
  grid[rows - 1][cols - 1].right = false;
  return grid;
}

function noopSubscribe() {
  return () => {};
}

export default function Maze() {
  // The maze is random, so build and draw it only in the browser. On the
  // server there's no maze, and during hydration nothing is drawn, so the
  // server's HTML and the browser's first render match.
  const [grid, setGrid] = useState(() =>
    typeof window === "undefined" ? null : generateMaze(COLS, ROWS),
  );
  const isClient = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
  const maze = isClient ? grid : null;
  // The circle's current cell.
  const [pos, setPos] = useState({ r: 0, c: 0 });

  // Move the circle with the arrow keys, but never through a wall.
  useEffect(() => {
    if (!grid) return;
    const moves: Record<string, [number, number, keyof Cell]> = {
      ArrowUp: [-1, 0, "top"],
      ArrowDown: [1, 0, "bottom"],
      ArrowLeft: [0, -1, "left"],
      ArrowRight: [0, 1, "right"],
    };
    function onKeyDown(e: KeyboardEvent) {
      const move = moves[e.key];
      if (!move) return;
      e.preventDefault(); // keep the arrow keys from scrolling the page
      const [dr, dc, wall] = move;
      setPos((p) => {
        const r = p.r + dr;
        const c = p.c + dc;
        if (grid![p.r][p.c][wall]) return p;
        if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return p;
        return { r, c };
      });
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [grid]);

  const width = COLS * CELL;
  const height = ROWS * CELL;
  const pad = WALL;
  // Room beside the maze for the "END" label. The same room is added on the
  // left so the maze stays centered on the page.
  const side = 80;
  const svgWidth = width + pad * 2 + side * 2;
  // The circle has reached the exit cell in the bottom-right corner.
  const won = maze !== null && pos.r === ROWS - 1 && pos.c === COLS - 1;

  return (
    <div className="flex flex-col items-center gap-3">
      <svg
        width={svgWidth}
        height={height + pad * 2}
        viewBox={`${-pad - side} ${-pad} ${svgWidth} ${height + pad * 2}`}
        role="img"
        aria-label="Randomly generated maze"
        className="max-w-full h-auto"
      >
        <rect x={0} y={0} width={width} height={height} fill="white" />
        {maze && (
          <text
            x={width + 8}
            y={height - CELL / 2}
            dominantBaseline="central"
            fontSize={28}
            fontWeight="bold"
            fill="#1d4ed8"
          >
            END
          </text>
        )}
        {maze && (
          <g stroke="#1e3a8a" strokeWidth={WALL} strokeLinecap="square">
            {maze.map((row, r) =>
              row.map((cell, c) => {
                const x = c * CELL;
                const y = r * CELL;
                return (
                  <g key={`${r}-${c}`}>
                    {cell.top && <line x1={x} y1={y} x2={x + CELL} y2={y} />}
                    {cell.right && (
                      <line x1={x + CELL} y1={y} x2={x + CELL} y2={y + CELL} />
                    )}
                    {cell.bottom && (
                      <line x1={x} y1={y + CELL} x2={x + CELL} y2={y + CELL} />
                    )}
                    {cell.left && <line x1={x} y1={y} x2={x} y2={y + CELL} />}
                  </g>
                );
              }),
            )}
          </g>
        )}
        {maze && (
          <circle
            cx={pos.c * CELL + CELL / 2}
            cy={pos.r * CELL + CELL / 2}
            r={CELL / 3}
            fill="#ef4444"
          />
        )}
        {won && (
          <text
            x={width / 2}
            y={height / 2}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={38}
            fontWeight="900"
            fill="#d4af37"
            stroke="#5c4300"
            strokeWidth={3}
            paintOrder="stroke"
          >
            CONGRATULATIONS
          </text>
        )}
      </svg>
      <button
        type="button"
        onClick={() => {
          setGrid(generateMaze(COLS, ROWS));
          setPos({ r: 0, c: 0 });
        }}
        className="rounded-md bg-blue-900 px-4 py-2 text-white hover:bg-blue-800"
      >
        New maze
      </button>
    </div>
  );
}
