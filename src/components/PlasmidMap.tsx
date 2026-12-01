import { useState, useMemo } from 'react';
import type { Feature } from '@/lib/genbank';

export interface PlasmidCut {
  position: number;       // 0-based
  enzymeName: string;
  isSingleCutter?: boolean;
  recognitionSite?: string;
}

interface PlasmidMapProps {
  name: string;
  length: number;
  circular: boolean;
  cuts?: PlasmidCut[];
  features?: Feature[];
  selectedEnzymeNames?: string[];
  activeCutPosition?: number | null;
  onSelectCut?: (position: number, enzymeName: string) => void;
  size?: number;          // Default viewBox width/height
  compact?: boolean;
}

// Visual colors for GenBank feature ribbons
const FEATURE_COLORS: Record<string, { fill: string; stroke: string; label: string }> = {
  CDS: { fill: 'var(--feature-dark)', stroke: 'var(--feature-dark)', label: 'Coding Sequence' },
  gene: { fill: 'var(--feature-mid)', stroke: 'var(--feature-mid)', label: 'Gene' },
  rep_origin: { fill: 'var(--feature-light)', stroke: 'var(--feature-light)', label: 'Replication Origin' },
  promoter: { fill: 'var(--feature-mid)', stroke: 'var(--feature-mid)', label: 'Promoter' },
  repeat_region: { fill: 'var(--feature-dark)', stroke: 'var(--feature-dark)', label: 'Repeat Region' },
  misc_feature: { fill: 'var(--feature-light)', stroke: 'var(--feature-light)', label: 'Feature' },
  source: { fill: 'var(--feature-light)', stroke: 'var(--feature-light)', label: 'Source' },
};

function polarToCartesian(centerX: number, centerY: number, radius: number, angleInDegrees: number) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
  return {
    x: centerX + radius * Math.cos(angleInRadians),
    y: centerY + radius * Math.sin(angleInRadians),
  };
}

function describeArc(x: number, y: number, radius: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(x, y, radius, endAngle);
  const end = polarToCartesian(x, y, radius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return ['M', start.x, start.y, 'A', radius, radius, 0, largeArcFlag, 0, end.x, end.y].join(' ');
}

export default function PlasmidMap({
  name,
  length,
  circular = true,
  cuts = [],
  features = [],
  activeCutPosition = null,
  onSelectCut,
  size = 560,
  compact = false,
}: PlasmidMapProps) {
  const [hoveredCut, setHoveredCut] = useState<PlasmidCut | null>(null);
  const [hoveredFeature, setHoveredFeature] = useState<Feature | null>(null);
  const [showFeatures, setShowFeatures] = useState(true);
  const [showRuler, setShowRuler] = useState(true);

  const center = size / 2;
  const radius = compact ? center - 50 : center - 85;
  const backboneWidth = compact ? 5 : 8;

  // Filter significant features to avoid cluttering small plasmids
  const displayFeatures = useMemo(() => {
    if (!showFeatures || length === 0) return [];
    // Prioritize CDS, rep_origin, promoter, and non-overlapping genes
    return features
      .filter((f) => f.type !== 'source' && f.end - f.start > 15)
      .slice(0, 24);
  }, [features, showFeatures, length]);

  // Major and minor tick marks for the circular coordinate ruler
  const ticks = useMemo(() => {
    if (length <= 0) return [];
    let interval = 1000;
    if (length <= 2000) interval = 200;
    else if (length <= 5000) interval = 500;
    else if (length >= 20000) interval = 5000;

    const count = Math.floor(length / interval);
    const tickList: { bp: number; angle: number; isMajor: boolean }[] = [];

    for (let i = 0; i <= count; i++) {
      const bp = i * interval;
      if (bp >= length) break;
      const angle = (bp / length) * 360;
      tickList.push({ bp, angle, isMajor: i % 2 === 0 || count <= 10 });
    }
    return tickList;
  }, [length]);

  if (length === 0) {
    return (
      <div className="plasmid-map-empty">
        <div className="plasmid-map-empty-icon">
          <svg width="64" height="64" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="38" fill="none" stroke="var(--line)" stroke-width="4" stroke-dasharray="4 4" />
          </svg>
        </div>
        <p className="plasmid-map-empty-title">Awaiting DNA Sequence</p>
        <p className="plasmid-map-empty-desc">Load a sequence or sample plasmid to generate the vector map.</p>
      </div>
    );
  }

  // Linear Topology Visualizer fallback
  if (!circular) {
    return (
      <div className="linear-map-wrapper">
        <div className="linear-map-header">
          <div>
            <span className="linear-badge">Linear Topology</span>
            <span className="linear-title">{name || 'Linear DNA Fragment'}</span>
            <span className="linear-len font-mono">{length.toLocaleString()} bp</span>
          </div>
          <div className="linear-cuts-summary font-mono">
            {cuts.length} active cleavage site{cuts.length === 1 ? '' : 's'}
          </div>
        </div>

        <div className="linear-track-container">
          <svg width="100%" height="160" viewBox="0 0 800 160" preserveAspectRatio="none">
            {/* 5' and 3' annotations */}
            <text x="15" y="75" font-family="var(--font-interface)" font-size="12" font-weight="700" fill="var(--muted)">5&apos;</text>
            <text x="775" y="75" font-family="var(--font-interface)" font-size="12" font-weight="700" fill="var(--muted)">3&apos;</text>

            {/* Backbone track */}
            <line x1="35" y1="70" x2="765" y2="70" stroke="var(--line)" stroke-width="8" stroke-linecap="round" />
            <line x1="35" y1="70" x2="765" y2="70" stroke="var(--text)" stroke-width="4" stroke-linecap="round" />

            {/* Ruler ticks */}
            {ticks.map((t) => {
              const x = 35 + (t.bp / length) * 730;
              return (
                <g key={t.bp}>
                  <line x1={x} y1="76" x2={x} y2={t.isMajor ? '88' : '82'} stroke="var(--muted)" stroke-width="1.5" />
                  {t.isMajor && (
                    <text x={x} y="104" font-family="var(--font-mono)" font-size="10" fill="var(--muted)" text-anchor="middle">
                      {t.bp.toLocaleString()}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Cut Sites */}
            {cuts.map((c) => {
              const x = 35 + (c.position / length) * 730;
              const isSelected = activeCutPosition === c.position;
              return (
                <g
                  key={`${c.enzymeName}-${c.position}`}
                  className="linear-cut-needle"
                  onClick={() => onSelectCut?.(c.position, c.enzymeName)}
                  style={{ cursor: 'pointer' }}
                >
                  <line
                    x1={x}
                    y1="34"
                    x2={x}
                    y2="66"
                    stroke="var(--text)"
                    stroke-width={isSelected ? '2.5' : '1.5'}
                  />
                  <circle
                    cx={x}
                    cy="32"
                    r={isSelected ? '4' : '3'}
                    fill="var(--text)"
                  />
                  <text
                    x={x}
                    y="22"
                    font-family="var(--font-mono)"
                    font-size="10"
                    font-weight="600"
                    fill="var(--text)"
                    text-anchor="middle"
                  >
                    {c.enzymeName}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    );
  }

  // Circular Plasmid Map (SVG)
  return (
    <div className={`plasmid-map-container ${compact ? 'plasmid-map-compact' : ''}`}>
      {!compact && (
        <div className="plasmid-map-toolbar">
          <div className="map-meta-tags">
            <span className="map-tag font-mono">0-BASED COORD</span>
            <span className="map-tag font-mono">CLOCKWISE (5&apos; &rarr; 3&apos;)</span>
          </div>
          <div className="map-controls">
            <button
              type="button"
              className={`map-ctrl-btn ${showFeatures ? 'active' : ''}`}
              onClick={() => setShowFeatures((prev) => !prev)}
              title="Toggle GenBank Feature Ribbons"
            >
              Features {features.length > 0 && `(${features.length})`}
            </button>
            <button
              type="button"
              className={`map-ctrl-btn ${showRuler ? 'active' : ''}`}
              onClick={() => setShowRuler((prev) => !prev)}
              title="Toggle Base-Pair Ruler"
            >
              Ruler
            </button>
          </div>
        </div>
      )}

      <div className="plasmid-svg-viewport">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="plasmid-svg-graphic"
          aria-label={`Circular Plasmid Map of ${name}`}
        >


          {/* Coordinate Ruler Circle & Ticks */}
          {showRuler && (
            <g className="ruler-group" opacity="0.8">
              <circle cx={center} cy={center} r={radius + 18} fill="none" stroke="var(--line)" stroke-width="1" />
              {ticks.map((t) => {
                const ptInner = polarToCartesian(center, center, radius + 14, t.angle);
                const ptOuter = polarToCartesian(center, center, radius + (t.isMajor ? 24 : 19), t.angle);
                const textPos = polarToCartesian(center, center, radius + 36, t.angle);

                return (
                  <g key={t.bp}>
                    <line
                      x1={ptInner.x}
                      y1={ptInner.y}
                      x2={ptOuter.x}
                      y2={ptOuter.y}
                      stroke={t.isMajor ? "var(--control-line)" : "var(--line)"}
                      stroke-width={t.isMajor ? '1.5' : '1'}
                    />
                    {t.isMajor && !compact && (
                      <text
                        x={textPos.x}
                        y={textPos.y + 3.5}
                        font-family="var(--font-mono)"
                        font-size="9"
                        fill="var(--muted)"
                        text-anchor="middle"
                      >
                        {t.bp}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          )}

          {/* Plasmid Base Backbone (Outer & Inner concentric borders) */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="var(--line)"
            stroke-width={backboneWidth + 4}
          />
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="var(--text)"
            stroke-width={backboneWidth}
            opacity="0.85"
          />

          {/* Origin Arrow & 0 bp mark (12 o'clock) */}
          <g className="origin-marker">
            <line
              x1={center}
              y1={center - radius - 12}
              x2={center}
              y2={center - radius + 12}
              stroke="var(--text)"
              stroke-width="2.5"
            />
            <polygon
              points={`${center - 4},${center - radius - 8} ${center + 4},${center - radius - 8} ${center},${center - radius - 15}`}
              fill="var(--text)"
            />
            <text
              x={center}
              y={center - radius - 20}
              font-family="var(--font-mono)"
              font-size="10"
              font-weight="700"
              fill="var(--text)"
              text-anchor="middle"
            >
              0 / {length.toLocaleString()} bp
            </text>
          </g>

          {/* GenBank Feature Ribbons */}
          {showFeatures &&
            displayFeatures.map((f, i) => {
              const startAngle = (f.start / length) * 360;
              const endAngle = (f.end / length) * 360;
              const arcSweep = endAngle >= startAngle ? endAngle - startAngle : 360 - startAngle + endAngle;
              if (arcSweep < 0.5) return null;

              const style = FEATURE_COLORS[f.type] || FEATURE_COLORS.misc_feature;
              const d = describeArc(center, center, radius, startAngle, endAngle);

              return (
                <path
                  key={`${f.label}-${f.start}-${i}`}
                  d={d}
                  fill="none"
                  stroke={style.fill}
                  stroke-width={backboneWidth + 2}
                  stroke-linecap="butt"
                  opacity={hoveredFeature === f ? '1' : '0.85'}
                  onMouseEnter={() => setHoveredFeature(f)}
                  onMouseLeave={() => setHoveredFeature(null)}
                  style={{ cursor: 'pointer', transition: 'stroke-width 0.15s' }}
                />
              );
            })}

          {/* Restriction Cleavage Needles & Callouts */}
          {cuts.map((c) => {
            const angle = (c.position / length) * 360;
            const ptBackbone = polarToCartesian(center, center, radius, angle);
            const ptNeedle = polarToCartesian(center, center, radius + (compact ? 22 : 36), angle);
            const ptLabel = polarToCartesian(center, center, radius + (compact ? 32 : 50), angle);

            const isHovered = hoveredCut?.position === c.position;
            const isSelected = activeCutPosition === c.position;
            const isSingle = Boolean(c.isSingleCutter);

            const cutColor = 'var(--text)';
            const cutBg = isSingle ? 'var(--text)' : 'var(--panel)';

            return (
              <g
                key={`${c.enzymeName}-${c.position}`}
                className="cut-needle-group"
                onClick={() => onSelectCut?.(c.position, c.enzymeName)}
                onMouseEnter={() => setHoveredCut(c)}
                onMouseLeave={() => setHoveredCut(null)}
                style={{ cursor: 'pointer' }}
              >
                {/* Needle stroke */}
                <line
                  x1={ptBackbone.x}
                  y1={ptBackbone.y}
                  x2={ptNeedle.x}
                  y2={ptNeedle.y}
                  stroke={cutColor}
                  stroke-width={isSelected || isHovered ? '2.5' : '1.5'}
                />

                {/* Point at cleavage site */}
                <circle
                  cx={ptBackbone.x}
                  cy={ptBackbone.y}
                  r={isSelected || isHovered ? '4' : '2.5'}
                  fill={cutColor}
                />

                {/* Pin head on outer ring */}
                <circle
                  cx={ptNeedle.x}
                  cy={ptNeedle.y}
                  r={isSelected || isHovered ? '4.5' : '3'}
                  fill={cutColor}
                />

                {/* Callout Label Tag */}
                {!compact && (
                  <g transform={`translate(${ptLabel.x}, ${ptLabel.y})`}>
                    <rect
                      x="-26"
                      y="-9"
                      width="52"
                      height="17"
                      rx="3"
                      fill={isHovered || isSingle ? cutColor : cutBg}
                      stroke={cutColor}
                      stroke-width="1"
                    />
                    <text
                      x="0"
                      y="3.5"
                      font-family="var(--font-mono)"
                      font-size="8.5"
                      font-weight="700"
                      fill={isHovered || isSingle ? 'var(--bg)' : cutColor}
                      text-anchor="middle"
                    >
                      {c.enzymeName}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Central Editorial Hub */}
          <circle
            cx={center}
            cy={center}
            r={radius - (compact ? 28 : 42)}
            fill="var(--panel)"
            stroke="var(--line)"
            stroke-width="1.5"
          />

          <g className="plasmid-center-info" text-anchor="middle">
            <text
              x={center}
              y={center - 24}
              font-family="var(--font-interface)"
              font-size={compact ? '13' : '17'}
              font-weight="700"
              fill="var(--text)"
              letter-spacing="-0.02em"
            >
              {name || 'Plasmid Vector'}
            </text>
            <text
              x={center}
              y={center - 3}
              font-family="var(--font-mono)"
              font-size={compact ? '12' : '14'}
              font-weight="600"
              fill="var(--text)"
            >
              {length.toLocaleString()} bp
            </text>
            <text
              x={center}
              y={center + 16}
              font-family="var(--font-interface)"
              font-size="10.5"
              font-weight="600"
              text-transform="uppercase"
              letter-spacing="0.05em"
              fill="var(--muted)"
            >
              {circular ? 'Circular DNA' : 'Linear Fragment'}
            </text>
            <text
              x={center}
              y={center + 32}
              font-family="var(--font-mono)"
              font-size="10"
              fill="var(--muted)"
            >
              {cuts.length} Cleavage Site{cuts.length === 1 ? '' : 's'}
            </text>
          </g>
        </svg>
      </div>

      {/* Floating Inspector Tooltip */}
      {(hoveredCut || hoveredFeature) && (
        <div className="plasmid-tooltip-card">
          {hoveredCut && (
            <div>
              <div className="tooltip-header">
                <span className="tooltip-badge font-mono" style={{ color: "var(--text)" }}>
                  {hoveredCut.isSingleCutter ? 'Single Cutter (Unique)' : 'Cleavage Site'}
                </span>
                <strong className="tooltip-name">{hoveredCut.enzymeName}</strong>
              </div>
              <div className="tooltip-meta font-mono">
                Cut Position: <strong>{hoveredCut.position.toLocaleString()}</strong> (0-based)
              </div>
              {hoveredCut.recognitionSite && (
                <div className="tooltip-meta font-mono">
                  Site: <code>{hoveredCut.recognitionSite}</code>
                </div>
              )}
            </div>
          )}

          {hoveredFeature && !hoveredCut && (
            <div>
              <div className="tooltip-header">
                <span className="tooltip-badge font-mono" style={{ color: "var(--text)" }}>
                  {hoveredFeature.type}
                </span>
                <strong className="tooltip-name">{hoveredFeature.label}</strong>
              </div>
              <div className="tooltip-meta font-mono">
                Span: [{hoveredFeature.start.toLocaleString()} &rarr; {hoveredFeature.end.toLocaleString()}] bp
              </div>
              <div className="tooltip-meta">
                Strand: {hoveredFeature.strand === 1 ? '+ Forward' : '- Reverse Complement'}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
