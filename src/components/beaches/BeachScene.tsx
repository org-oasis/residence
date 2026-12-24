import type { BeachGlyph } from "@/data/beaches";

const SHORE = "M0 138C70 128 140 146 210 136S300 128 320 134";

/** What stands behind the water: a wreck, a cliff, hills. */
function Back({ glyph }: { glyph: BeachGlyph }) {
  switch (glyph) {
    case "wreck":
      return (
        <g className="scene__wreck" transform="translate(0 -16) rotate(-8 170 118)">
          <path className="ink" d="M150 112V84" />
          <path className="solid" d="M112 112H226L214 134H124Z" />
          <rect className="solid" x="184" y="92" width="26" height="20" rx="2" />
          <rect className="warm" x="190" y="97" width="6" height="5" />
          <rect className="warm" x="200" y="97" width="6" height="5" />
        </g>
      );
    case "cape":
      return (
        <>
          <path className="solid" d="M0 50C30 44 60 52 82 74C98 90 106 110 118 136L0 142Z" />
          <path className="light" d="M0 64C24 60 46 66 62 82C72 92 76 104 80 116L0 122Z" />
        </>
      );
    case "river":
      return <path className="light" d="M0 96C40 70 96 72 150 92C190 80 240 76 320 94V100H0Z" />;
    default:
      return null;
  }
}

/** What stands on the sand, in front of the water. */
function Front({ glyph }: { glyph: BeachGlyph }) {
  switch (glyph) {
    case "parasol":
      return (
        <>
          <ellipse className="shade" cx="112" cy="160" rx="34" ry="4" />
          <g className="scene__parasol sea-anim">
            <path className="ink" d="M104 94L98 160" />
            <path className="sun" d="M60 100Q104 56 148 100Z" />
            <path className="shell" d="M78 100Q90 72 104 64Q98 82 92 100Z" />
            <path className="shell" d="M116 100Q110 82 104 64Q126 70 134 100Z" />
          </g>
          <rect className="towel" x="152" y="148" width="50" height="16" rx="3" transform="rotate(-6 177 156)" />
        </>
      );
    case "pool":
      return (
        <>
          <rect className="pool" x="126" y="140" width="156" height="30" rx="12" />
          <ellipse className="scene__ripple sea-anim" cx="204" cy="155" rx="26" ry="5" />
          <ellipse className="scene__ripple scene__ripple--late sea-anim" cx="204" cy="155" rx="26" ry="5" />
          <path className="ink" d="M266 132V148M274 132V148M266 137H274M266 142H274" />
        </>
      );
    case "cape":
      return (
        <g className="scene__spray sea-anim">
          <circle cx="114" cy="130" r="6" />
          <circle cx="126" cy="126" r="4" />
          <circle cx="104" cy="134" r="5" />
        </g>
      );
    case "rocks":
      return (
        <>
          <path className="solid" d="M44 138Q54 116 76 122Q90 126 88 140Z" />
          <path className="solid" d="M226 132Q240 112 260 122Q270 130 262 138Z" />
          <path className="solid" d="M266 138Q272 126 284 130Q290 134 286 140Z" />
          <g className="scene__spray sea-anim">
            <circle cx="92" cy="134" r="4" />
            <circle cx="222" cy="130" r="5" />
            <circle cx="214" cy="134" r="3" />
          </g>
        </>
      );
    case "river":
      return (
        <>
          <path className="stream" d="M24 180C58 168 46 154 84 147C108 142 112 138 128 134" />
          <path className="scene__flow sea-anim" d="M24 180C58 168 46 154 84 147C108 142 112 138 128 134" />
          <path className="ink" d="M136 166V152M142 166V148M148 166V154M40 150V140M46 150V136" />
        </>
      );
    default:
      return null;
  }
}

/**
 * A beach drawn flat, in the logo's colours, for the places without a
 * photograph: sky, sun, the sea in two rolling layers, the sand, and the one
 * thing that tells this place apart (a parasol, a pool, a wreck, a cliff,
 * rocks, a river mouth).
 * The swell layers are composited and slide; the small loops run only while
 * the card is on screen. Three variants (the hour of the day, the side the
 * beach opens to) keep neighbours apart.
 */
export default function BeachScene({ glyph, variant = 0 }: { glyph: BeachGlyph; variant?: number }) {
  return (
    <div className="scene" data-sea data-glyph={glyph} data-variant={variant % 3} aria-hidden="true">
      <svg className="scene__back" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" focusable="false">
        <rect className="sky" width="320" height="96" />
        <circle className="scene__halo sea-anim" cx="252" cy="42" r="30" />
        <circle className="sun" cx="252" cy="42" r="17" />
        <path className="far" d="M0 92C50 82 92 90 140 86C200 80 250 88 320 84V96H0Z" />
        <rect className="sea" y="90" width="320" height="90" />
        <Back glyph={glyph} />
      </svg>
      <div className="scene__swell">
        <span className="swell swell--back sea-anim" />
        <span className="swell swell--front sea-anim" />
      </div>
      <svg className="scene__front" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" focusable="false">
        <path className="sand" d={`${SHORE}V180H0Z`} />
        <path className="scene__lap sea-anim" d={SHORE} />
        <Front glyph={glyph} />
      </svg>
    </div>
  );
}
