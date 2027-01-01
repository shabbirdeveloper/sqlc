/**
 * The academy name set large across the bottom of the footer, fading out towards the edge.
 * Decorative only: the name is already in the copyright line, so screen readers skip it.
 */
// The Latin brand font, also on Urdu, Arabic and Farsi pages where headings use Naskh.
const wordmarkFont = "var(--font-manrope), sans-serif";

export function FooterWordmark({ name }: { name: string }) {
  const [firstLine, secondLine] = splitName(name);

  return (
    <div aria-hidden="true" dir="ltr" className="pointer-events-none mt-10 select-none text-sidebar-foreground sm:mt-14">
      {/* One line from small tablets up. */}
      <svg viewBox="0 0 1000 74" className="hidden w-full sm:block" role="presentation">
        <WordmarkFade id="footer-wordmark-fade-wide" />
        <text
          x="0"
          y="66"
          textLength="1000"
          lengthAdjust="spacingAndGlyphs"
          fill="url(#footer-wordmark-fade-wide)"
          style={{ fontFamily: wordmarkFont, fontSize: 81, fontWeight: 800, letterSpacing: "-0.045em" }}
        >
          {name}
        </text>
      </svg>

      {/* Two lines on phones, where one line would be too small to read. */}
      <svg viewBox="0 0 1000 262" className="w-full sm:hidden" role="presentation">
        <WordmarkFade id="footer-wordmark-fade-narrow" />
        <text
          x="0"
          y="110"
          fill="url(#footer-wordmark-fade-narrow)"
          style={{ fontFamily: wordmarkFont, fontSize: 138, fontWeight: 800, letterSpacing: "-0.045em" }}
        >
          <tspan x="0" y="110">{firstLine}</tspan>
          <tspan x="0" y="246" textLength="1000" lengthAdjust="spacingAndGlyphs">{secondLine}</tspan>
        </text>
      </svg>
    </div>
  );
}

function WordmarkFade({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="currentColor" stopOpacity="0.2" />
        <stop offset="100%" stopColor="currentColor" stopOpacity="0.02" />
      </linearGradient>
    </defs>
  );
}

/** "Shia Quran Learning Center" becomes "Shia Quran" and "Learning Center". */
function splitName(name: string): [string, string] {
  const words = name.split(" ");
  const middle = Math.ceil(words.length / 2);
  return [words.slice(0, middle).join(" "), words.slice(middle).join(" ")];
}
