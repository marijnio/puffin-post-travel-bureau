"use client";

import type { PipMood } from "@/lib/schemas";

interface PipMascotProps {
  mood: PipMood;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_MAP = {
  sm: 52,
  md: 96,
  lg: 132,
};

/**
 * Original custom SVG illustration of Pip the Puffin — coastal-teal clerk vest,
 * brass spectacles, vintage travel-desk cap — with 5 distinct animated moods.
 */
export function PipMascot({ mood, size = "md", className = "" }: PipMascotProps) {
  const px = SIZE_MAP[size];
  const bodyAnim =
    mood === "thinking"
      ? "pip-think"
      : mood === "excited"
        ? "pip-excited"
        : mood === "scouting"
          ? "pip-bob"
          : "pip-bob";

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
      style={{ width: px, height: px }}
      role="img"
      aria-label={`Pip the Puffin (${mood.replace("_", " ")})`}
    >
      <svg
        viewBox="0 0 160 160"
        width={px}
        height={px}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Soft coastal medallion background */}
        <circle
          cx="80"
          cy="84"
          r="66"
          fill={
            mood === "excited"
              ? "#FBF1DA"
              : mood === "stamp_approved"
                ? "#E8F1EA"
                : mood === "scouting"
                  ? "#FCECE7"
                  : "#E3F1EF"
          }
          stroke="#2C2623"
          strokeWidth="3.2"
        />
        {/* Decorative inner postage ring */}
        <circle
          cx="80"
          cy="84"
          r="59"
          stroke="#2C2623"
          strokeWidth="1.4"
          strokeDasharray="4 4"
          opacity="0.28"
        />

        {/* Sparkles for excited mood */}
        {mood === "excited" && (
          <g fill="#E8B44C" stroke="#2C2623" strokeWidth="1.4">
            <path d="M26 44 L29 36 L32 44 L40 47 L32 50 L29 58 L26 50 L18 47 Z" />
            <path d="M132 42 L134 36 L136 42 L142 44 L136 46 L134 52 L132 46 L126 44 Z" />
            <circle cx="136" cy="70" r="3" fill="#E46A4B" />
          </g>
        )}

        {/* Thinking dots */}
        {mood === "thinking" && (
          <g>
            <circle cx="122" cy="48" r="5" fill="#FFFDF7" stroke="#2C2623" strokeWidth="2.2" />
            <circle cx="132" cy="36" r="7.5" fill="#FFFDF7" stroke="#2C2623" strokeWidth="2.2" />
            <circle cx="132" cy="36" r="2.2" fill="#1F7A7A" />
          </g>
        )}

        <g className={bodyAnim}>
          {/* Little puffin feet peeking at bottom */}
          <ellipse cx="64" cy="136" rx="11" ry="5.5" fill="#E46A4B" stroke="#2C2623" strokeWidth="2.4" />
          <ellipse cx="96" cy="136" rx="11" ry="5.5" fill="#E46A4B" stroke="#2C2623" strokeWidth="2.4" />

          {/* Plump dark puffin body */}
          <path
            d="M42 128 C40 94, 48 64, 80 62 C112 64, 120 94, 118 128 C108 136, 52 136, 42 128 Z"
            fill="#2C2623"
            stroke="#2C2623"
            strokeWidth="3"
          />

          {/* Cream chest */}
          <path
            d="M55 128 C54 102, 62 78, 80 76 C98 78, 106 102, 105 128 Z"
            fill="#FFFDF7"
          />

          {/* Coastal-teal clerk waistcoat */}
          <path
            d="M50 128 C49 102, 56 84, 68 82 L80 99 L92 82 C104 84, 111 102, 110 128 C98 133, 62 133, 50 128 Z"
            fill="#1F7A7A"
            stroke="#2C2623"
            strokeWidth="2.4"
          />
          {/* Cream shirt triangle & mustard bow tie */}
          <path d="M68 82 L80 99 L92 82 Z" fill="#FFFDF7" stroke="#2C2623" strokeWidth="1.8" />
          <path d="M73 86 L80 90 L73 94 Z" fill="#E46A4B" stroke="#2C2623" strokeWidth="1.5" />
          <path d="M87 86 L80 90 L87 94 Z" fill="#E46A4B" stroke="#2C2623" strokeWidth="1.5" />
          <circle cx="80" cy="90" r="2.8" fill="#E8B44C" stroke="#2C2623" strokeWidth="1.4" />
          {/* Waistcoat brass buttons */}
          <circle cx="80" cy="108" r="2.7" fill="#E8B44C" stroke="#2C2623" strokeWidth="1.5" />
          <circle cx="80" cy="119" r="2.7" fill="#E8B44C" stroke="#2C2623" strokeWidth="1.5" />
          {/* Tiny pocket handkerchief */}
          <path d="M93 107 L102 107 L99 101 L96 105 L93 102 Z" fill="#E8B44C" stroke="#2C2623" strokeWidth="1.2" />

          {/* Left wing */}
          <path
            d={
              mood === "welcoming" || mood === "excited"
                ? "M44 96 C27 88, 22 72, 32 67 C41 64, 48 80, 50 96 Z"
                : "M46 92 C34 100, 34 120, 46 124 C51 118, 53 104, 52 92 Z"
            }
            fill="#2C2623"
            stroke="#2C2623"
            strokeWidth="2.4"
          />

          {/* Right wing */}
          <path
            d={
              mood === "excited"
                ? "M116 96 C133 88, 138 72, 128 67 C119 64, 112 80, 110 96 Z"
                : mood === "stamp_approved"
                  ? "M112 96 C125 90, 133 96, 131 110 C123 114, 114 110, 110 104 Z"
                  : "M114 92 C126 100, 126 120, 114 124 C109 118, 107 104, 108 92 Z"
            }
            fill="#2C2623"
            stroke="#2C2623"
            strokeWidth="2.4"
          />

          {/* Head */}
          <ellipse cx="80" cy="60" rx="34" ry="29" fill="#2C2623" stroke="#2C2623" strokeWidth="3" />
          {/* Iconic puffin pale face mask */}
          <path
            d="M52 60 C52 44, 65 40, 80 44 C95 40, 108 44, 108 60 C108 75, 96 84, 80 84 C64 84, 52 75, 52 60 Z"
            fill="#FFFDF7"
          />
          {/* Subtle rosy cheeks */}
          <ellipse cx="61" cy="69" rx="5.5" ry="3.2" fill="#E46A4B" opacity="0.28" />
          <ellipse cx="99" cy="69" rx="5.5" ry="3.2" fill="#E46A4B" opacity="0.28" />

          {/* Eyes varying by mood */}
          {mood === "excited" || mood === "stamp_approved" ? (
            <g stroke="#2C2623" strokeWidth="2.8" strokeLinecap="round" fill="none">
              <path d="M62 60 Q67 54 72 60" />
              <path d="M88 60 Q93 54 98 60" />
            </g>
          ) : (
            <g>
              <circle cx="67" cy="59" r="4.2" fill="#2C2623" />
              <circle cx="93" cy="59" r="4.2" fill="#2C2623" />
              <circle cx="68.5" cy="57.4" r="1.4" fill="#FFFDF7" />
              <circle cx="94.5" cy="57.4" r="1.4" fill="#FFFDF7" />
              {/* Expressive tiny eye corners */}
              <path
                d={mood === "thinking" ? "M61 52 L72 54" : "M62 53 Q67 51 72 53"}
                stroke="#E46A4B"
                strokeWidth="1.8"
                strokeLinecap="round"
                opacity="0.75"
              />
              <path
                d={mood === "thinking" ? "M88 53 L99 50" : "M88 53 Q93 51 98 53"}
                stroke="#E46A4B"
                strokeWidth="1.8"
                strokeLinecap="round"
                opacity="0.75"
              />
            </g>
          )}

          {/* Small round brass spectacles */}
          <g stroke="#C6912E" strokeWidth="2.6" fill="rgba(255,253,247,0.16)">
            <circle cx="67" cy="59" r="10.5" />
            <circle cx="93" cy="59" r="10.5" />
            <line x1="77.5" y1="59" x2="82.5" y2="59" />
            <line x1="56.5" y1="58" x2="50" y2="55" />
            <line x1="103.5" y1="58" x2="110" y2="55" />
          </g>

          {/* Iconic striped puffin beak */}
          <g transform={mood === "excited" ? "translate(0, 1)" : ""}>
            <path
              d="M68 68 C73 64, 87 64, 92 68 L83 83 C81 85, 79 85, 77 83 Z"
              fill="#E46A4B"
              stroke="#2C2623"
              strokeWidth="2.3"
              strokeLinejoin="round"
            />
            {/* Yellow base band */}
            <path
              d="M70 67 C74 64.5, 86 64.5, 90 67 L88 72 C84 70.5, 76 70.5, 72 72 Z"
              fill="#E8B44C"
            />
            {/* Cream ridge stripe */}
            <path d="M74 75 Q80 73 86 75" stroke="#FFFDF7" strokeWidth="2" strokeLinecap="round" />
          </g>

          {/* Vintage coastal-teal travel-desk cap */}
          <g transform="rotate(-7 80 34)">
            <path
              d="M52 38 C52 24, 65 18, 80 18 C95 18, 108 24, 108 38 Z"
              fill="#1F7A7A"
              stroke="#2C2623"
              strokeWidth="2.6"
            />
            {/* Cap brim */}
            <path
              d="M46 38 Q80 45 114 38 Q112 33 80 35 Q48 33 46 38 Z"
              fill="#155959"
              stroke="#2C2623"
              strokeWidth="2.3"
            />
            {/* Mustard band */}
            <path
              d="M53 33 Q80 37 107 33"
              stroke="#E8B44C"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            {/* Tiny brass postage crest on cap */}
            <circle cx="80" cy="27" r="4.5" fill="#E8B44C" stroke="#2C2623" strokeWidth="1.6" />
          </g>

          {/* Props for Scouting mood: folded map + magnifying glass */}
          {mood === "scouting" && (
            <g>
              {/* Folded map tucked under left wing */}
              <g transform="translate(22 96) rotate(-14)">
                <path
                  d="M0 4 L12 0 L24 5 L34 1 L34 26 L24 30 L12 25 L0 29 Z"
                  fill="#FBF1DA"
                  stroke="#2C2623"
                  strokeWidth="2.2"
                />
                <line x1="12" y1="0" x2="12" y2="25" stroke="#2C2623" strokeWidth="1.4" opacity="0.4" />
                <line x1="24" y1="5" x2="24" y2="30" stroke="#2C2623" strokeWidth="1.4" opacity="0.4" />
                <path d="M5 17 Q14 9 20 18 T30 13" stroke="#E46A4B" strokeWidth="1.8" strokeDasharray="3 2" fill="none" />
              </g>
              {/* Animated magnifying glass */}
              <g className="pip-scout-glass">
                <line x1="116" y1="108" x2="131" y2="125" stroke="#7A4E2D" strokeWidth="6" strokeLinecap="round" />
                <line x1="116" y1="108" x2="131" y2="125" stroke="#2C2623" strokeWidth="1.5" strokeLinecap="round" />
                <circle cx="107" cy="96" r="15" fill="rgba(227, 241, 239, 0.72)" stroke="#C6912E" strokeWidth="4.2" />
                <circle cx="107" cy="96" r="15" stroke="#2C2623" strokeWidth="1.8" fill="none" />
                <path d="M99 90 Q103 86 109 87" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
              </g>
            </g>
          )}

          {/* Props for Stamp Approved mood: wooden rubber stamp & coral check badge */}
          {mood === "stamp_approved" && (
            <g>
              <g transform="translate(115 92) rotate(12)">
                <rect x="6" y="0" width="12" height="12" rx="4" fill="#9E5A3C" stroke="#2C2623" strokeWidth="2" />
                <rect x="2" y="12" width="20" height="8" rx="2" fill="#E8B44C" stroke="#2C2623" strokeWidth="2" />
                <rect x="0" y="20" width="24" height="5" rx="1.5" fill="#E46A4B" stroke="#2C2623" strokeWidth="2" />
              </g>
              <g transform="translate(22 30)">
                <circle cx="14" cy="14" r="13" fill="#7FA68A" stroke="#2C2623" strokeWidth="2.2" />
                <path d="M8 14.5 L12.2 18.8 L20.5 10" stroke="#FFFDF7" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            </g>
          )}
        </g>
      </svg>
    </div>
  );
}

export const PIP_MOOD_LABELS: Record<PipMood, string> = {
  welcoming: "Ready at the Counter",
  thinking: "Checking the Ledger…",
  scouting: "Scouting in Back Office",
  excited: "Spotted Something Lovely!",
  stamp_approved: "Stamped & Filed!",
};
