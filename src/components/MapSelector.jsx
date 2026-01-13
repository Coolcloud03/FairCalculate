import { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';

// Fix for default marker icon in React-Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom component to handle map click events
function MapClickHandler({ onLocationSelect, selectedType }) {
  const map = useMap();

  useEffect(() => {
    const handleClick = (e) => {
      const { lat, lng } = e.latlng;
      onLocationSelect(lat, lng, selectedType);
    };

    map.on('click', handleClick);
    return () => {
      map.off('click', handleClick);
    };
  }, [map, onLocationSelect, selectedType]);

  return null;
}

// Component to calculate route distance
function RouteCalculator({ startPoint, endPoint, onDistanceCalculated }) {
  const map = useMap();
  const routeLayerRef = useRef(null);

  useEffect(() => {
    if (startPoint && endPoint) {
      // Calculate distance using Haversine formula
      const R = 6371; // Earth's radius in km
      const dLat = (endPoint.lat - startPoint.lat) * Math.PI / 180;
      const dLon = (endPoint.lng - startPoint.lng) * Math.PI / 180;
      const a = 
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(startPoint.lat * Math.PI / 180) * Math.cos(endPoint.lat * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const distance = R * c;

      // Draw route line
      if (routeLayerRef.current) {
        map.removeLayer(routeLayerRef.current);
      }

      const routeLine = L.polyline(
        [[startPoint.lat, startPoint.lng], [endPoint.lat, endPoint.lng]],
        { color: '#0ea5e9', weight: 4, opacity: 0.7 }
      );
      routeLine.addTo(map);
      routeLayerRef.current = routeLine;

      // Fit map to show both points
      const bounds = L.latLngBounds([startPoint, endPoint]);
      map.fitBounds(bounds, { padding: [50, 50] });

      // Notify parent component
      onDistanceCalculated(distance);
    } else {
      // Remove route line if points are cleared
      if (routeLayerRef.current) {
        map.removeLayer(routeLayerRef.current);
        routeLayerRef.current = null;
      }
    }
  }, [startPoint, endPoint, map, onDistanceCalculated]);

  return null;
}

const MapSelector = ({ onDistanceChange, calculatedDistance }) => {
  const [startPoint, setStartPoint] = useState(null);
  const [endPoint, setEndPoint] = useState(null);
  const [selectedType, setSelectedType] = useState(null); // 'start' or 'end'
  const [mapCenter] = useState([20.5937, 78.9629]); // Center of India

  const handleLocationSelect = (lat, lng, type) => {
    const point = { lat, lng };
    
    if (type === 'start') {
      setStartPoint(point);
      setSelectedType('end');
    } else if (type === 'end') {
      setEndPoint(point);
      setSelectedType(null);
    }
  };

  const handleDistanceCalculated = (distance) => {
    onDistanceChange(distance);
  };

  const clearPoints = () => {
    setStartPoint(null);
    setEndPoint(null);
    setSelectedType('start');
    onDistanceChange(0);
  };

  useEffect(() => {
    // Initialize with 'start' selection mode
    setSelectedType('start');
  }, []);

  return (
    <div className="w-full">
      <div className="mb-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <p className="text-sm text-gray-700 mb-2">
          <strong>Instructions:</strong>
        </p>
        <ul className="text-xs text-gray-600 space-y-1 list-disc list-inside">
          <li>Tap on map to set Start Point (SP)</li>
          <li>Then tap to set End Point (EP)</li>
          <li>Distance will be calculated automatically</li>
        </ul>
        {selectedType && (
          <p className="text-sm font-semibold text-blue-700 mt-2">
            {selectedType === 'start' ? '📍 Select Start Point' : '📍 Select End Point'}
          </p>
        )}
      </div>

      <div className="relative w-full" style={{ height: '400px' }}>
        <MapContainer
          center={mapCenter}
          zoom={5}
          style={{ height: '100%', width: '100%', borderRadius: '8px' }}
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          {startPoint && (
            <Marker position={[startPoint.lat, startPoint.lng]}>
              <L.Popup>Start Point</L.Popup>
            </Marker>
          )}
          
          {endPoint && (
            <Marker position={[endPoint.lat, endPoint.lng]}>
              <L.Popup>End Point</L.Popup>
            </Marker>
          )}

          <MapClickHandler 
            onLocationSelect={handleLocationSelect} 
            selectedType={selectedType}
          />
          
          {startPoint && endPoint && (
            <RouteCalculator
              startPoint={startPoint}
              endPoint={endPoint}
              onDistanceCalculated={handleDistanceCalculated}
            />
          )}
        </MapContainer>
      </div>

      {(startPoint || endPoint) && (
        <div className="mt-4 flex flex-col sm:flex-row gap-2">
          <button
            onClick={clearPoints}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 transition-colors"
          >
            Clear Points
          </button>
          {calculatedDistance > 0 && (
            <div className="px-4 py-2 bg-green-100 text-green-800 rounded-lg font-semibold">
              Calculated Distance: {calculatedDistance.toFixed(2)} km
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MapSelector;

