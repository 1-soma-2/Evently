// Location.tsx
import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-routing-machine/dist/leaflet-routing-machine.css';
import 'leaflet-routing-machine';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { MapPin, Search } from 'lucide-react';

interface LocationPickerProps {
  onLocationSelect: (location: {
    address: string;
    latitude: number;
    longitude: number;
  }) => void;
  initialLocation?: string;
}

const LocationPicker = ({ onLocationSelect, initialLocation = '' }: LocationPickerProps) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const [searchValue, setSearchValue] = useState(initialLocation);

  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return;

    mapInstance.current = L.map(mapRef.current).setView([20.5937, 78.9629], 5); // Default India

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(mapInstance.current);

    mapInstance.current.on('click', (e: L.LeafletMouseEvent) => {
      updateMarker(e.latlng.lat, e.latlng.lng);
    });
  }, []);

  const updateMarker = async (lat: number, lng: number) => {
    if (!mapInstance.current) return;

    if (markerRef.current) {
      mapInstance.current.removeLayer(markerRef.current);
    }

    const marker = L.marker([lat, lng], { draggable: true }).addTo(mapInstance.current);
    markerRef.current = marker;

    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`
    );
    const data = await res.json();
    const address = data.display_name;

    setSearchValue(address);
    onLocationSelect({ address, latitude: lat, longitude: lng });

    marker.on('dragend', async () => {
      const pos = marker.getLatLng();
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${pos.lat}&lon=${pos.lng}&format=json`
      );
      const data = await res.json();
      const address = data.display_name;

      setSearchValue(address);
      onLocationSelect({ address, latitude: pos.lat, longitude: pos.lng });
    });
  };

  const handleSearch = async () => {
    if (!searchValue.trim() || !mapInstance.current) return;

    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchValue)}`
    );
    const results = await res.json();
    if (results.length > 0) {
      const { lat, lon, display_name } = results[0];
      mapInstance.current.setView([lat, lon], 15);
      updateMarker(parseFloat(lat), parseFloat(lon));
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="location-search">Search Location</Label>
        <div className="flex gap-2">
          <Input
            id="location-search"
            placeholder="Enter address or click on map"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
          <Button type="button" onClick={handleSearch} size="sm">
            <Search className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <div className="relative">
        <div ref={mapRef} className="h-64 w-full rounded-lg border border-gray-200" />
        <div className="absolute top-2 left-2 bg-white px-2 py-1 rounded shadow text-xs text-gray-600">
          <MapPin className="h-3 w-3 inline mr-1" />
          Click on map to select location
        </div>
      </div>
    </div>
  );
};

export default LocationPicker;
