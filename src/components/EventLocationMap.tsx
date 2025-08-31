import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-routing-machine/dist/leaflet-routing-machine.css';
import 'leaflet-routing-machine';
import { Event } from '@/hooks/useEvents';
import { MapPin } from 'lucide-react';

interface EventLocationMapProps {
  event: Event;
  height?: string;
}

const EventLocationMap = ({ event, height = '400px' }: EventLocationMapProps) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const [summary, setSummary] = useState<string | null>(null);

  useEffect(() => {
    if (!mapRef.current || event.location_type?.toLowerCase() === 'virtual') return;

    const container = mapRef.current;
    container.innerHTML = ''; // Clear existing map

    const getLatLngFromAddress = async (address: string) => {
      const tryAddress = async (query: string) => {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`);
        const data = await res.json();
        return data?.length > 0 ? data : null;
      };

      const variations = [
        address,
        address.replace(/india/i, ''),
        address.replace(/odisha/i, ''),
        address.replace(/kiit campus 6/i, 'kiit university'),
        'patia, bhubaneswar',
        'bhubaneswar, odisha',
        'bhubaneswar',
      ];

      for (const variant of variations) {
        const data = await tryAddress(variant.trim());
        if (data) {
          return {
            lat: parseFloat(data[0].lat),
            lng: parseFloat(data[0].lon),
          };
        }
      }

      console.warn('Could not geocode any variation of:', address);
      return null;
    };

    const initializeMap = async () => {
      let coords = null;

      if (typeof event.latitude === 'number' && typeof event.longitude === 'number') {
        coords = { lat: event.latitude, lng: event.longitude };
      } else {
        coords = await getLatLngFromAddress(event.location);
      }

      if (!coords) return;

      const { lat: finalLat, lng: finalLng } = coords;

      const map = L.map(container, {
        center: [finalLat, finalLng],
        zoom: 13,
        zoomControl: true,
      });

      leafletMapRef.current = map;

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
      }).addTo(map);

      setTimeout(() => {
        map.invalidateSize();
      }, 300); // fix for modal visibility

      const eventLatLng = L.latLng(finalLat, finalLng);

      L.marker(eventLatLng)
        .addTo(map)
        .bindPopup(`<strong>${event.title}</strong><br>${event.location}<br>${new Date(event.date).toLocaleDateString()} at ${event.time}`)
        .openPopup();

      const drawRoute = (userLat: number, userLng: number) => {
        const userLatLng = L.latLng(userLat, userLng);
        L.marker(userLatLng, {
          icon: L.icon({
            iconUrl: 'https://cdn-icons-png.flaticon.com/512/25/25694.png',
            iconSize: [30, 30],
            iconAnchor: [15, 30],
          }),
        }).addTo(map).bindPopup('Your current location');

        const bounds = L.latLngBounds([eventLatLng, userLatLng]);
        map.fitBounds(bounds, { padding: [50, 50] });

        (L as any).Routing.control({
          waypoints: [userLatLng, eventLatLng],
          routeWhileDragging: false,
          lineOptions: { styles: [{ color: '#00A8FF', weight: 5 }] },
          createMarker: () => null,
          addWaypoints: false,
          draggableWaypoints: false,
          show: false,
        }).addTo(map).on('routesfound', (e: any) => {
          const { totalDistance, totalTime } = e.routes[0].summary;
          setSummary(`Distance: ${(totalDistance / 1000).toFixed(2)} km | Estimated time: ${Math.ceil(totalTime / 60)} mins`);
        });
      };

      const cached = sessionStorage.getItem('user_coords');
      if (cached) {
        const { lat, lng } = JSON.parse(cached);
        drawRoute(lat, lng);
      } else if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const lat = pos.coords.latitude;
            const lng = pos.coords.longitude;
            sessionStorage.setItem('user_coords', JSON.stringify({ lat, lng }));
            drawRoute(lat, lng);
          },
          () => {
            map.setView(eventLatLng, 13);
          },
          { enableHighAccuracy: true, timeout: 10000 }
        );
      } else {
        map.setView(eventLatLng, 13);
      }
    };

    requestAnimationFrame(() => initializeMap());

    return () => {
      leafletMapRef.current?.remove();
      leafletMapRef.current = null;
    };
  }, [event]);

  if (event.location_type?.toLowerCase() === 'virtual') {
    return (
      <div className="flex items-center justify-center p-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
        <div className="text-center">
          <MapPin className="h-8 w-8 mx-auto mb-2 text-gray-400" />
          <p className="text-sm text-gray-600">This is a virtual event</p>
          <p className="text-xs text-gray-500">{event.location}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative space-y-4">
      <div
        ref={mapRef}
        style={{ height, width: '100%', minHeight: '300px', touchAction: 'none', cursor: 'grab' }}
        className="rounded-lg overflow-hidden border border-gray-200 shadow-sm"
      />
      {summary && (
        <div className="text-sm text-gray-800 bg-white border border-gray-300 p-3 rounded shadow-sm">
          <strong>Route Summary:</strong> {summary}
        </div>
      )}
    </div>
  );
};

export default EventLocationMap;
