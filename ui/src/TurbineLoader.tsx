// The wind turbine loader, from the "Loading" artboard of the ClimateAnimation design
// canvas: the SVG is copied as drawn, minus the artboard's full-screen sky (the road scene
// is already behind the card). Its classes carry a loader- prefix because the scene's
// stylesheet has its own .rotor and .sway. The status line under it is announced as it
// changes, so the waiting messages reach screen readers too.

export default function TurbineLoader(props: { status: string }) {
  return (
    <div class="loader">
      <svg class="loader-turbine" viewBox="-20 -40 280 340" aria-hidden="true">
        <ellipse cx="120" cy="292" rx="112" ry="22" fill="#6CB85C" />
        <ellipse cx="120" cy="288" rx="96" ry="14" fill="#7FC96B" />
        <g class="loader-sway">
          <path d="M60 290 Q62 276 58 266 Q66 276 66 290 Z" fill="#4E9F45" />
        </g>
        <g class="loader-sway" style={{ "animation-delay": "-1s" }}>
          <path d="M176 290 Q180 274 186 268 Q184 280 182 290 Z" fill="#4E9F45" />
        </g>
        <path
          d="M108 286 L114 112 L126 112 L132 286 Z"
          fill="#F4F6F2"
          stroke="#BFC5C9"
          stroke-width="1.5"
          stroke-linejoin="round"
        />
        <rect x="104" y="98" width="42" height="18" rx="8" fill="#F4F6F2" stroke="#BFC5C9" stroke-width="1.5" />
        <g transform="translate(120 107)">
          <g class="loader-rotor">
            <circle r="142" fill="none" />
            {[0, 120, 240].map((angle) => (
              <>
                <path
                  d="M-9 -12 Q-12 -74 -2.5 -138 Q0 -141.5 2.5 -138 Q12 -74 9 -12 Z"
                  fill="#FFFFFF"
                  stroke="#BFC5C9"
                  stroke-width="1.5"
                  stroke-linejoin="round"
                  transform={`rotate(${angle})`}
                />
                <path
                  d="M9.2 -16 C9 -70 6 -96 -6.4 -106"
                  fill="none"
                  stroke="#BFC5C9"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  transform={`rotate(${angle})`}
                />
              </>
            ))}
            <circle r="16" fill="#E3E7EA" stroke="#BFC5C9" stroke-width="1.5" />
            <g>
              <path
                d="M0.00 0.00 L0.26 0.04 L0.50 0.18 L0.70 0.39 L0.84 0.66 L0.89 0.99 L0.86 1.35 L0.72 1.72 L0.49 2.08 L0.15 2.40 L-0.28 2.65 L-0.79 2.83 L-1.36 2.90 L-1.98 2.85 L-2.61 2.67 L-3.24 2.35 L-3.82 1.90 L-4.34 1.31 L-4.76 0.60 L-5.06 -0.21 L-5.22 -1.11 L-5.21 -2.06 L-5.02 -3.04 L-4.64 -4.01 L-4.08 -4.93 L-3.33 -5.77 L-2.42 -6.50 L-1.35 -7.07 L-0.16 -7.47 L1.13 -7.65 L2.47 -7.61 L3.83 -7.33 L5.16 -6.80 L6.41 -6.02 L7.55 -5.02 L8.53 -3.80 L9.30 -2.39 L9.83 -0.83 L10.10 0.85 L10.07 2.59 L9.74 4.34 L9.11 6.05 L8.16 7.67 L6.93 9.13 L5.44 10.40 L3.71 11.41 L1.79 12.14 L-0.26 12.53 L-2.40 12.57 L-4.55 12.25 L-6.67 11.55 L-8.67 10.48 L-10.50 9.06 L-12.09 7.32 L-13.39 5.30 L-14.35 3.05 L-14.92 0.63 L-15.08 -1.91 L-14.81 -4.47 L-14.09 -7.00 L-12.94 -9.40"
                fill="none"
                stroke="#BFC5C9"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <path
                d="M-0.00 0.00 L-0.26 -0.04 L-0.50 -0.18 L-0.70 -0.39 L-0.84 -0.66 L-0.89 -0.99 L-0.86 -1.35 L-0.72 -1.72 L-0.49 -2.08 L-0.15 -2.40 L0.28 -2.65 L0.79 -2.83 L1.36 -2.90 L1.98 -2.85 L2.61 -2.67 L3.24 -2.35 L3.82 -1.90 L4.34 -1.31 L4.76 -0.60 L5.06 0.21 L5.22 1.11 L5.21 2.06 L5.02 3.04 L4.64 4.01 L4.08 4.93 L3.33 5.77 L2.42 6.50 L1.35 7.07 L0.16 7.47 L-1.13 7.65 L-2.47 7.61 L-3.83 7.33 L-5.16 6.80 L-6.41 6.02 L-7.55 5.02 L-8.53 3.80 L-9.30 2.39 L-9.83 0.83 L-10.10 -0.85 L-10.07 -2.59 L-9.74 -4.34 L-9.11 -6.05 L-8.16 -7.67 L-6.93 -9.13 L-5.44 -10.40 L-3.71 -11.41 L-1.79 -12.14 L0.26 -12.53 L2.40 -12.57 L4.55 -12.25 L6.67 -11.55 L8.67 -10.48 L10.50 -9.06 L12.09 -7.32 L13.39 -5.30 L14.35 -3.05 L14.92 -0.63 L15.08 1.91 L14.81 4.47 L14.09 7.00 L12.94 9.40"
                fill="none"
                stroke="#BFC5C9"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </g>
          </g>
        </g>
      </svg>
      <p class="loader-status" role="status">
        {props.status}
      </p>
    </div>
  );
}
