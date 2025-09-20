'use client';

import { useEffect, useRef } from 'react';
import { MapPin, Navigation, Thermometer, Droplets } from 'lucide-react';

export default function MapView({ floats, selectedFloat, onFloatSelect, fullHeight = false }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);

  useEffect(() => {
    // Dynamically import Leaflet to avoid SSR issues
    const initMap = async () => {
      const L = await import('leaflet');
      
      // Fix for default markers in Next.js
      delete L.Icon.Default.prototype._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
      });

      if (mapRef.current && !mapInstanceRef.current) {
        // Initialize map
        const map = L.map(mapRef.current).setView([15.0, 70.0], 6);
        mapInstanceRef.current = map;

        // Add tile layer
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap contributors'
        }).addTo(map);

        // Add floats as markers
        floats.forEach(float => {
          if (float.latitude && float.longitude) {
            const marker = L.marker([float.latitude, float.longitude])
              .addTo(map)
              .bindPopup(`
                <div class="p-2">
                  <h3 class="font-semibold text-ocean-900">Float ${float.float_id}</h3>
                  <p class="text-sm text-gray-600">WMO: ${float.wmo_id}</p>
                  <p class="text-sm text-gray-600">Region: ${float.ocean_region}</p>
                  <p class="text-sm text-gray-600">Status: ${float.status}</p>
                  <p class="text-sm text-gray-600">Profiles: ${float.total_profiles}</p>
                  <button 
                    onclick="window.selectFloat('${float.float_id}')"
                    class="mt-2 px-3 py-1 bg-ocean-600 text-white text-xs rounded hover:bg-ocean-700"
                  >
                    View Details
                  </button>
                </div>
              `);

            // Add click handler
            marker.on('click', () => {
              if (onFloatSelect) {
                onFloatSelect(float);
              }
            });
          }
        });

        // Fit map to show all markers
        if (floats.length > 0) {
          const group = new L.featureGroup(map._layers);
          if (Object.keys(group._layers).length > 0) {
            map.fitBounds(group.getBounds().pad(0.1));
          }
        }
      }
    };

    initMap();

    // Cleanup function
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [floats, onFloatSelect]);

  // Add global function for marker popup buttons
  useEffect(() => {
    window.selectFloat = (floatId) => {
      const float = floats.find(f => f.float_id === floatId);
      if (float && onFloatSelect) {
        onFloatSelect(float);
      }
    };

    return () => {
      delete window.selectFloat;
    };
  }, [floats, onFloatSelect]);

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl shadow-lg p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
            <MapPin className="h-5 w-5 text-ocean-600" />
            <span>ARGO Float Locations</span>
          </h3>
          <div className="text-sm text-gray-500">
            {floats.length} floats
          </div>
        </div>

        {/* Map Container */}
        <div 
          ref={mapRef} 
          className={`w-full bg-gray-100 rounded-lg ${fullHeight ? 'h-[600px]' : 'h-[400px]'}`}
        />

        {/* Map Legend */}
        <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-600">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-ocean-600 rounded-full"></div>
            <span>Active Floats</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
            <span>Inactive Floats</span>
          </div>
        </div>
      </div>

      {/* Selected Float Details */}
      {selectedFloat && (
        <div className="bg-white rounded-xl shadow-lg p-4">
          <h4 className="text-lg font-semibold text-gray-900 mb-3">
            Float {selectedFloat.float_id} Details
          </h4>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Navigation className="h-4 w-4 text-ocean-600" />
                <span className="text-sm text-gray-600">Location:</span>
              </div>
              <p className="text-sm font-medium">
                {selectedFloat.latitude?.toFixed(4)}°N, {selectedFloat.longitude?.toFixed(4)}°E
              </p>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Thermometer className="h-4 w-4 text-ocean-600" />
                <span className="text-sm text-gray-600">Status:</span>
              </div>
              <p className="text-sm font-medium capitalize">{selectedFloat.status}</p>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Droplets className="h-4 w-4 text-ocean-600" />
                <span className="text-sm text-gray-600">Profiles:</span>
              </div>
              <p className="text-sm font-medium">{selectedFloat.total_profiles}</p>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <MapPin className="h-4 w-4 text-ocean-600" />
                <span className="text-sm text-gray-600">Region:</span>
              </div>
              <p className="text-sm font-medium">{selectedFloat.ocean_region}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
