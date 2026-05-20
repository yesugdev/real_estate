'use client';

// Isometric 3D apartment building — pure SVG, no dependencies

const CX = 205, CY = 268, S = 1.12;

function iso(x: number, y: number, z: number): [number, number] {
  return [
    parseFloat((CX + (x - z) * 0.866 * S).toFixed(2)),
    parseFloat((CY - y * S + (x + z) * 0.5 * S).toFixed(2)),
  ];
}

function pts(...coords: [number, number][]) {
  return coords.map(([x, y]) => `${x},${y}`).join(' ');
}

function mid(a: [number, number], b: [number, number]): [number, number] {
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
}

export function ApartmentSketch() {
  // Building: 100 wide (x), 150 tall (y), 42 deep (z)
  const W = 100, H = 150, D = 42;
  const nFloors = 4;
  const fH = H / nFloors;

  const BFL = iso(0, 0, 0);
  const BFR = iso(W, 0, 0);
  const BBR = iso(W, 0, D);
  const BBL = iso(0, 0, D);
  const TFL = iso(0, H, 0);
  const TFR = iso(W, H, 0);
  const TBR = iso(W, H, D);
  const TBL = iso(0, H, D);

  // Floor divider lines y-values
  const floorYs = Array.from({ length: nFloors - 1 }, (_, i) => (i + 1) * fH);

  // Windows per floor: [yBot, yTop]
  const winY = Array.from({ length: nFloors }, (_, i) => [i * fH + 6, (i + 1) * fH - 8] as [number, number]);

  // Front face: 3 window columns
  const fWinX: [number, number][] = [[8, 29], [39, 61], [71, 92]];
  // Side face: 2 window columns
  const sWinZ: [number, number][] = [[6, 18], [26, 38]];

  // Balconies at floor 1 and floor 3 tops
  const balFloors = [1, 3];

  // Roof box
  const rX1 = 30, rX2 = 70, rZ1 = 6, rZ2 = 32, rRise = 18;

  return (
    <svg
      viewBox="95 75 265 295"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ width: '100%', height: '100%' }}
      aria-label="Apartment building illustration"
    >
      <defs>
        <style>{`
          @keyframes apt-float {
            0%, 100% { transform: translateY(0px); }
            50%       { transform: translateY(-8px); }
          }
          .apt-root { animation: apt-float 5s ease-in-out infinite; transform-origin: 50% 60%; }
        `}</style>

        <linearGradient id="gFront" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f6f2ec" />
          <stop offset="100%" stopColor="#ebe4d8" />
        </linearGradient>
        <linearGradient id="gSide" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#d8d0c4" />
          <stop offset="100%" stopColor="#ccc3b5" />
        </linearGradient>
        <linearGradient id="gTop" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e5e0d8" />
          <stop offset="100%" stopColor="#d9d3c8" />
        </linearGradient>
        <linearGradient id="gWinFront" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d8ecf8" />
          <stop offset="100%" stopColor="#b2d4ee" />
        </linearGradient>
        <linearGradient id="gWinSide" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#b8d8ef" />
          <stop offset="100%" stopColor="#9ac8e8" />
        </linearGradient>
      </defs>

      {/* Ground shadow */}
      <ellipse
        cx={(BFL[0] + BFR[0] + BBR[0] + BBL[0]) / 4}
        cy={Math.max(BFL[1], BFR[1], BBR[1], BBL[1]) + 8}
        rx="88" ry="13"
        fill="#0d0d20" opacity="0.12"
      />

      <g className="apt-root">
        {/* ── Right / side face ── */}
        <polygon points={pts(BFR, BBR, TBR, TFR)} fill="url(#gSide)" stroke="#1e2030" strokeWidth="1.3" strokeLinejoin="round" />

        {/* ── Front face ── */}
        <polygon points={pts(BFL, BFR, TFR, TFL)} fill="url(#gFront)" stroke="#1e2030" strokeWidth="1.3" strokeLinejoin="round" />

        {/* ── Top / roof face ── */}
        <polygon points={pts(TFL, TFR, TBR, TBL)} fill="url(#gTop)" stroke="#1e2030" strokeWidth="1.3" strokeLinejoin="round" />

        {/* ── Horizontal floor lines — front ── */}
        {floorYs.map((fy, i) => {
          const L = iso(0, fy, 0), R = iso(W, fy, 0);
          return <line key={`ff${i}`} x1={L[0]} y1={L[1]} x2={R[0]} y2={R[1]} stroke="#1e2030" strokeWidth="0.45" opacity="0.2" />;
        })}

        {/* ── Horizontal floor lines — side ── */}
        {floorYs.map((fy, i) => {
          const F = iso(W, fy, 0), B = iso(W, fy, D);
          return <line key={`sf${i}`} x1={F[0]} y1={F[1]} x2={B[0]} y2={B[1]} stroke="#1e2030" strokeWidth="0.45" opacity="0.2" />;
        })}

        {/* ── Front windows ── */}
        {winY.map(([yB, yT], fi) =>
          fWinX.map(([x1, x2], wi) => {
            const TL = iso(x1, yT, 0), TR = iso(x2, yT, 0);
            const BR = iso(x2, yB, 0), BL = iso(x1, yB, 0);
            const mTop = mid(TL, TR), mBot = mid(BL, BR);
            const mL = mid(TL, BL), mR = mid(TR, BR);
            return (
              <g key={`fw${fi}-${wi}`}>
                <polygon points={pts(BL, BR, TR, TL)} fill="url(#gWinFront)" stroke="#5a8fb5" strokeWidth="0.9" />
                {/* Cross frame */}
                <line x1={mTop[0]} y1={mTop[1]} x2={mBot[0]} y2={mBot[1]} stroke="#5a8fb5" strokeWidth="0.5" opacity="0.55" />
                <line x1={mL[0]}   y1={mL[1]}   x2={mR[0]}   y2={mR[1]}   stroke="#5a8fb5" strokeWidth="0.5" opacity="0.55" />
              </g>
            );
          })
        )}

        {/* ── Side windows ── */}
        {winY.map(([yB, yT], fi) =>
          sWinZ.map(([z1, z2], wi) => {
            const TL = iso(W, yT, z1), TR = iso(W, yT, z2);
            const BR = iso(W, yB, z2), BL = iso(W, yB, z1);
            return (
              <polygon key={`sw${fi}-${wi}`} points={pts(BL, BR, TR, TL)} fill="url(#gWinSide)" stroke="#5a8fb5" strokeWidth="0.9" />
            );
          })
        )}

        {/* ── Balconies ── */}
        {balFloors.map((floorIdx) => {
          const fy = floorIdx * fH;
          const BL  = iso(10,      fy, 0);
          const BR  = iso(W - 10,  fy, 0);
          const FBL = iso(10,      fy, -11);
          const FBR = iso(W - 10,  fy, -11);
          // top edge = same as BL/BR (flush with floor line)
          // balcony slab
          const slabPoints = pts(FBL, FBR, BR, BL);
          // railing posts
          const posts: [number, number][][] = [
            [FBL, iso(10,     fy + 10, -11)],
            [FBR, iso(W - 10, fy + 10, -11)],
          ];
          // railing top rail (front edge)
          const RT_L = iso(10,     fy + 10, -11);
          const RT_R = iso(W - 10, fy + 10, -11);
          return (
            <g key={`bal${floorIdx}`}>
              <polygon points={slabPoints} fill="#ddd7cb" stroke="#3d4460" strokeWidth="0.9" />
              {/* front face of slab */}
              <polygon
                points={pts(FBL, FBR, iso(W - 10, fy - 4, -11), iso(10, fy - 4, -11))}
                fill="#c8c1b4" stroke="#3d4460" strokeWidth="0.8"
              />
              {/* railing posts */}
              {posts.map(([bot, top], pi) => (
                <line key={pi} x1={bot[0]} y1={bot[1]} x2={top[0]} y2={top[1]} stroke="#3d4460" strokeWidth="1" opacity="0.7" />
              ))}
              {/* railing top rail */}
              <line x1={RT_L[0]} y1={RT_L[1]} x2={RT_R[0]} y2={RT_R[1]} stroke="#3d4460" strokeWidth="1" opacity="0.7" />
              {/* intermediate balusters */}
              {[0.25, 0.5, 0.75].map((t, bi) => {
                const bx = 10 + t * (W - 20);
                const bot = iso(bx, fy, -11);
                const top = iso(bx, fy + 10, -11);
                return <line key={bi} x1={bot[0]} y1={bot[1]} x2={top[0]} y2={top[1]} stroke="#3d4460" strokeWidth="0.6" opacity="0.5" />;
              })}
            </g>
          );
        })}

        {/* ── Entry door ── */}
        {(() => {
          const dx1 = 42, dx2 = 58, dh = 26;
          const DL = iso(dx1, 0, 0), DR = iso(dx2, 0, 0);
          const DTL = iso(dx1, dh, 0), DTR = iso(dx2, dh, 0);
          const mD = mid(DTL, DTR);
          return (
            <g>
              <polygon points={pts(DL, DR, DTR, DTL)} fill="#7d6b52" stroke="#1e2030" strokeWidth="0.9" />
              <line x1={mD[0]} y1={mD[1]} x2={mid(DL, DR)[0]} y2={mid(DL, DR)[1]} stroke="#1e2030" strokeWidth="0.5" opacity="0.45" />
              {/* door handle */}
              <circle cx={(DTL[0] * 0.3 + DTR[0] * 0.7)} cy={(DTL[1] * 0.3 + DTR[1] * 0.7 + (DL[1] * 0.5 + DTL[1] * 0.5))/2} r="1.2" fill="#c8a96e" />
            </g>
          );
        })()}

        {/* ── Roof top structure ── */}
        {(() => {
          const p1 = iso(rX1, H, rZ1), p2 = iso(rX2, H, rZ1);
          const p3 = iso(rX2, H, rZ2), p4 = iso(rX1, H, rZ2);
          const p5 = iso(rX1, H + rRise, rZ1), p6 = iso(rX2, H + rRise, rZ1);
          const p7 = iso(rX2, H + rRise, rZ2), p8 = iso(rX1, H + rRise, rZ2);
          return (
            <g>
              {/* right face */}
              <polygon points={pts(p2, p3, p7, p6)} fill="#ccc5b8" stroke="#1e2030" strokeWidth="0.9" />
              {/* front face */}
              <polygon points={pts(p1, p2, p6, p5)} fill="#dbd4c8" stroke="#1e2030" strokeWidth="0.9" />
              {/* top face */}
              <polygon points={pts(p5, p6, p7, p8)} fill="#e2ddd5" stroke="#1e2030" strokeWidth="0.9" />
            </g>
          );
        })()}
      </g>
    </svg>
  );
}
