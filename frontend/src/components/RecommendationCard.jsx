export default function RecommendationCard({ recommendation, index }) {
  const { component, adjustment, current, recommended, diff, direction, priority, reason, tools, location, instructions, warning } = recommendation;

  const getPriorityConfig = (priority) => {
    switch (priority) {
      case 'high':
        return {
          bg: 'bg-red-50',
          border: 'border-red-200',
          badge: 'bg-red-100 text-red-800',
          icon: '🔴',
        };
      case 'medium':
        return {
          bg: 'bg-yellow-50',
          border: 'border-yellow-200',
          badge: 'bg-yellow-100 text-yellow-800',
          icon: '🟡',
        };
      case 'low':
        return {
          bg: 'bg-green-50',
          border: 'border-green-200',
          badge: 'bg-green-100 text-green-800',
          icon: '🟢',
        };
      default:
        return {
          bg: 'bg-gray-50',
          border: 'border-gray-200',
          badge: 'bg-gray-100 text-gray-800',
          icon: '⚪',
        };
    }
  };

  const config = getPriorityConfig(priority);

  const getDirectionIcon = (direction) => {
    switch (direction) {
      case 'up':
      case 'higher':
        return '↑';
      case 'down':
      case 'lower':
        return '↓';
      case 'back':
      case 'backward':
        return '←';
      case 'forward':
      case 'front':
        return '→';
      case 'longer':
        return '→→';
      case 'shorter':
        return '←←';
      default:
        return '•';
    }
  };

  const getUnit = () => {
    if (component === 'Stem') return 'mm';
    if (adjustment === 'Tilt') return '°';
    if (adjustment === 'Float') return '°';
    return 'cm';
  };

  return (
    <div className={`rounded-xl border ${config.bg} ${config.border} overflow-hidden`}>
      <div className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{config.icon}</span>
            <div>
              <h4 className="font-bold text-gray-800 text-lg">{component}</h4>
              <p className="text-sm text-gray-600">{adjustment}</p>
            </div>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-bold ${config.badge}`}>
            {priority.toUpperCase()}
          </span>
        </div>

        {/* Values */}
        <div className="flex items-center gap-4 mb-4 p-3 bg-white rounded-lg">
          <div className="flex-1 text-center">
            <p className="text-sm text-gray-500">Saat Ini</p>
            <p className="text-2xl font-bold text-gray-800">{current} {getUnit()}</p>
          </div>
          <div className="text-3xl text-gray-400">
            {getDirectionIcon(direction)}
          </div>
          <div className="flex-1 text-center">
            <p className="text-sm text-gray-500">Target</p>
            <p className="text-2xl font-bold text-blue-600">{recommended} {getUnit()}</p>
          </div>
          <div className="text-center">
            <p className="text-sm text-gray-500">Selisih</p>
            <p className={`text-xl font-bold ${diff > 0 ? 'text-green-600' : 'text-orange-600'}`}>
              {diff > 0 ? '+' : ''}{diff} {getUnit()}
            </p>
          </div>
        </div>

        {/* Reason */}
        <div className="mb-3">
          <p className="text-sm text-gray-700">
            <span className="font-semibold">Alasan:</span> {reason}
          </p>
        </div>

        {/* Instructions */}
        <div className="mb-3 p-3 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-800">
            <span className="font-semibold">🔧 Cara Adjustment:</span> {instructions}
          </p>
        </div>

        {/* Tools & Location */}
        <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
          <span>
            <span className="font-semibold">🔧 Tools:</span> {tools}
          </span>
          <span>
            <span className="font-semibold">📍 Lokasi:</span> {location}
          </span>
        </div>

        {/* Warning */}
        {warning && (
          <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
            <p className="text-sm text-orange-800">
              <span className="font-semibold">⚠️ Peringatan:</span> {warning}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
