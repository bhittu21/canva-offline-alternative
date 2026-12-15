import type { ParsedSvg } from '@renderer/library/svgImport'

/** Draws a parsed SVG with plain paths; raw file markup is never injected. */
export function SvgPreview({ parsed }: { parsed: ParsedSvg }) {
  return (
    <svg viewBox={`0 0 ${parsed.width} ${parsed.height}`} width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      {parsed.parts.map((part, i) => (
        <path key={i} d={part.d} fill={part.fill ?? 'none'} stroke={part.stroke ?? 'none'} strokeWidth={part.strokeWidth || undefined} vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  )
}
