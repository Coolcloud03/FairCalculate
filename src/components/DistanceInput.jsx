import { useState } from 'react';
import MapSelector from './MapSelector';

const DistanceInput = ({ onDistanceChange, value }) => {
  const [inputMode, setInputMode] = useState('manual'); // 'manual' or 'map'
  const [manualDistance, setManualDistance] = useState(value || '');
  const [mapDistance, setMapDistance] = useState(0);

  const handleManualDistanceChange = (e) => {
    const distance = parseFloat(e.target.value) || 0;
    setManualDistance(e.target.value);
    onDistanceChange(distance);
  };

  const handleMapDistanceChange = (distance) => {
    setMapDistance(distance);
    // Only update parent if map mode is active
    if (inputMode === 'map') {
      onDistanceChange(distance);
    }
  };

  const handleModeChange = (mode) => {
    setInputMode(mode);
    if (mode === 'manual') {
      // Use manual distance when switching to manual mode
      const distance = parseFloat(manualDistance) || 0;
      onDistanceChange(distance);
    } else {
      // Use map distance when switching to map mode
      onDistanceChange(mapDistance);
    }
  };

  return (
    <div className="w-full">
      {/* Mode Toggle */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Distance Input Method
        </label>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => handleModeChange('manual')}
            className={`flex-1 px-4 py-3 rounded-lg font-medium transition-colors ${
              inputMode === 'manual'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Manual Input
          </button>
          <button
            type="button"
            onClick={() => handleModeChange('map')}
            className={`flex-1 px-4 py-3 rounded-lg font-medium transition-colors ${
              inputMode === 'map'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Map Selection
          </button>
        </div>
      </div>

      {/* Manual Input */}
      {inputMode === 'manual' && (
        <div>
          <label htmlFor="distance" className="block text-sm font-medium text-gray-700 mb-2">
            Distance (in kilometers)
          </label>
          <input
            type="number"
            id="distance"
            min="0"
            step="0.1"
            value={manualDistance}
            onChange={handleManualDistanceChange}
            placeholder="Enter distance in km"
            className="w-full px-4 py-3 text-lg border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
            required
          />
          <p className="mt-2 text-xs text-gray-500">
            Enter the distance of your trip in kilometers
          </p>
        </div>
      )}

      {/* Map Input */}
      {inputMode === 'map' && (
        <div>
          <MapSelector 
            onDistanceChange={handleMapDistanceChange}
            calculatedDistance={mapDistance}
          />
        </div>
      )}
    </div>
  );
};

export default DistanceInput;

