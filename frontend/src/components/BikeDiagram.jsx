export default function BikeDiagram({ recommendations, summary }) {
  if (!recommendations || recommendations.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
          <span className="text-3xl">🚲</span> Diagram Sepeda
        </h2>
        <div className="text-center py-8 text-gray-500">
          <span className="text-4xl block mb-2">✅</span>
          <p>Tidak ada penyesuaian yang diperlukan</p>
        </div>
      </div>
    );
  }

  const getAdjustmentColor = (priority) => {
    switch (priority) {
      case 'high':
        return { stroke: '#ef4444', fill: '#fef2f2', text: 'text-red-600' };
      case 'medium':
        return { stroke: '#f59e0b', fill: '#fffbeb', text: 'text-yellow-600' };
      case 'low':
        return { stroke: '#22c55e', fill: '#f0fdf4', text: 'text-green-600' };
      default:
        return { stroke: '#6b7280', fill: '#f9fafb', text: 'text-gray-600' };
    }
  };

  const getArrowPath = (direction, x, y) => {
    const size = 15;
    switch (direction) {
      case 'up':
        return `M ${x} ${y + size} L ${x} ${y - size} M ${x - 5} ${y - size + 5} L ${x} ${y - size} L ${x + 5} ${y - size + 5}`;
      case 'down':
        return `M ${x} ${y - size} L ${x} ${y + size} M ${x - 5} ${y + size - 5} L ${x} ${y + size} L ${x + 5} ${y + size - 5}`;
      case 'back':
        return `M ${x + size} ${y} L ${x - size} ${y} M ${x - size + 5} ${y - 5} L ${x - size} ${y} L ${x - size + 5} ${y + 5}`;
      case 'forward':
        return `M ${x - size} ${y} L ${x + size} ${y} M ${x + size - 5} ${y - 5} L ${x + size} ${y} L ${x + size - 5} ${y + 5}`;
      case 'longer':
        return `M ${x + size} ${y} L ${x + size * 1.5} ${y} M ${x + size * 1.5 - 5} ${y - 5} L ${x + size * 1.5} ${y} L ${x + size * 1.5 - 5} ${y + 5}`;
      case 'shorter':
        return `M ${x + size * 1.5} ${y} L ${x + size} ${y} M ${x + size - 5} ${y - 5} L ${x + size} ${y} L ${x + size - 5} ${y + 5}`;
      default:
        return '';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <span className="text-3xl">🚲</span> Diagram Sepeda
      </h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* SVG Diagram */}
        <div className="bg-gray-50 rounded-xl p-4">
          <svg viewBox="0 0 400 300" className="w-full h-auto">
            {/* Grid */}
            <defs>
              <pattern id="bikeGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e5e7eb" strokeWidth="0.5"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#bikeGrid)" />

            {/* Frame */}
            <line x1="200" y1="80" x2="120" y2="200" stroke="#374151" strokeWidth="4" />
            <line x1="200" y1="80" x2="280" y2="200" stroke="#374151" strokeWidth="4" />
            <line x1="120" y1="200" x2="280" y2="200" stroke="#374151" strokeWidth="4" />
            <line x1="160" y1="140" x2="200" y2="80" stroke="#374151" strokeWidth="4" />
            <line x1="200" y1="80" x2="240" y2="100" stroke="#374151" strokeWidth="3" />

            {/* Wheels */}
            <circle cx="100" cy="220" r="45" fill="none" stroke="#6b7280" strokeWidth="3" />
            <circle cx="300" cy="220" r="45" fill="none" stroke="#6b7280" strokeWidth="3" />

            {/* Saddle */}
            <ellipse cx="140" cy="130" rx="30" ry="8" fill="#4b5563" />
            
            {/* Handlebar */}
            <path d="M 240,90 Q 270,90 270,110" fill="none" stroke="#374151" strokeWidth="3" />

            {/* Pedals */}
            <circle cx="200" cy="200" r="12" fill="none" stroke="#374151" strokeWidth="2" />
            <circle cx="200" cy="200" r="3" fill="#374151" />

            {/* Adjustment arrows */}
            {recommendations.map((rec, index) => {
              const colors = getAdjustmentColor(rec.priority);
              let arrowX, arrowY, label;
              
              switch (rec.component) {
                case 'Saddle':
                  if (rec.adjustment === 'Height') {
                    arrowX = 140;
                    arrowY = 110;
                    label = `${rec.diff > 0 ? '+' : ''}${rec.diff}cm`;
                  } else if (rec.adjustment === 'Setback') {
                    arrowX = 140;
                    arrowY = 140;
                    label = `${rec.diff > 0 ? '+' : ''}${rec.diff}cm`;
                  } else if (rec.adjustment === 'Tilt') {
                    arrowX = 140;
                    arrowY = 120;
                    label = `${rec.diff > 0 ? '+' : ''}${rec.diff}°`;
                  }
                  break;
                case 'Stem':
                  arrowX = 240;
                  arrowY = 90;
                  label = `${rec.diff > 0 ? '+' : ''}${rec.diff}mm`;
                  break;
                case 'Handlebar':
                  arrowX = 270;
                  arrowY = 100;
                  label = `${rec.diff > 0 ? '+' : ''}${rec.diff}cm`;
                  break;
                default:
                  return null;
              }

              return (
                <g key={index}>
                  <path
                    d={getArrowPath(rec.direction, arrowX, arrowY)}
                    stroke={colors.stroke}
                    strokeWidth="2"
                    fill="none"
                  />
                  <rect
                    x={arrowX - 25}
                    y={arrowY - 20}
                    width="50"
                    height="16"
                    rx="3"
                    fill={colors.fill}
                    stroke={colors.stroke}
                    strokeWidth="1"
                  />
                  <text
                    x={arrowX}
                    y={arrowY - 10}
                    textAnchor="middle"
                    className={colors.text}
                    fontSize="10"
                    fontWeight="bold"
                  >
                    {label}
                  </text>
                </g>
              );
            })}

            {/* Component labels */}
            <text x="140" y="160" textAnchor="middle" className="text-xs" fill="#6b7280">
              SADDLE
            </text>
            <text x="250" y="80" textAnchor="middle" className="text-xs" fill="#6b7280">
              STEM
            </text>
            <text x="280" y="120" textAnchor="middle" className="text-xs" fill="#6b7280">
              HANDLEBAR
            </text>
          </svg>
        </div>

        {/* Adjustment List */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-700">📋 Daftar Penyesuaian</h3>
          
          {recommendations.map((rec, index) => {
            const colors = getAdjustmentColor(rec.priority);
            return (
              <div
                key={index}
                className={`p-4 rounded-xl border ${colors.text}`}
                style={{ backgroundColor: colors.fill, borderColor: colors.stroke }}
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <span className="font-bold">{rec.component}</span>
                    <span className="ml-2 text-gray-600">•</span>
                    <span className="ml-2">{rec.adjustment}</span>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-bold ${
                    rec.priority === 'high' ? 'bg-red-200 text-red-800' :
                    rec.priority === 'medium' ? 'bg-yellow-200 text-yellow-800' :
                    'bg-green-200 text-green-800'
                  }`}>
                    {rec.priority.toUpperCase()}
                  </span>
                </div>

                <div className="flex items-center gap-4 mb-2">
                  <div className="text-sm">
                    <span className="text-gray-500">Saat ini:</span>
                    <span className="ml-1 font-semibold">{rec.current} {rec.component === 'Stem' ? 'mm' : rec.component === 'Saddle' && rec.adjustment === 'Tilt' ? '°' : 'cm'}</span>
                  </div>
                  <div className="text-gray-400">→</div>
                  <div className="text-sm">
                    <span className="text-gray-500">Target:</span>
                    <span className="ml-1 font-semibold">{rec.recommended} {rec.component === 'Stem' ? 'mm' : rec.component === 'Saddle' && rec.adjustment === 'Tilt' ? '°' : 'cm'}</span>
                  </div>
                </div>

                <p className="text-sm text-gray-600 mb-2">{rec.reason}</p>

                <div className="text-xs text-gray-500">
                  <div className="flex items-center gap-2">
                    <span>🔧 {rec.tools}</span>
                    <span>•</span>
                    <span>📍 {rec.location}</span>
                  </div>
                </div>

                {rec.warning && (
                  <div className="mt-2 text-xs text-orange-600 bg-orange-50 p-2 rounded">
                    ⚠️ {rec.warning}
                  </div>
                )}
              </div>
            );
          })}

          {/* Summary */}
          {summary && (
            <div className="mt-6 p-4 bg-blue-50 rounded-xl">
              <h4 className="font-semibold text-blue-800 mb-3">📊 Ringkasan Target</h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-gray-600">Saddle Height:</span>
                  <span className="ml-2 font-semibold">{summary.saddleHeight?.value} cm</span>
                </div>
                <div>
                  <span className="text-gray-600">Setback:</span>
                  <span className="ml-2 font-semibold">{summary.saddleSetback?.value} cm</span>
                </div>
                <div>
                  <span className="text-gray-600">Drop:</span>
                  <span className="ml-2 font-semibold">{summary.handlebarDrop?.value} cm</span>
                </div>
                <div>
                  <span className="text-gray-600">Stem:</span>
                  <span className="ml-2 font-semibold">{summary.stemLength?.value} mm</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
