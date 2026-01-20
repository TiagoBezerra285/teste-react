
import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Occurrence, OccurrenceStatus } from '../types';

interface MapViewProps {
  occurrences: Occurrence[];
  userLocation: [number, number] | null;
  onMarkerClick?: (occ: Occurrence) => void;
}

const MapView: React.FC<MapViewProps> = ({ occurrences, userLocation, onMarkerClick }) => {
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const initialPos: [number, number] = userLocation || [-23.5505, -46.6333];
    
    // Inicializa o mapa
    mapRef.current = L.map(containerRef.current, {
      zoomControl: false // Melhor para mobile
    }).setView(initialPos, 15);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap'
    }).addTo(mapRef.current);

    // Pequeno delay para garantir que o container DOM tenha dimensões finais
    setTimeout(() => {
      mapRef.current?.invalidateSize();
    }, 100);

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current) return;

    // Limpar marcadores anteriores
    mapRef.current.eachLayer((layer) => {
      if (layer instanceof L.Marker) {
        mapRef.current?.removeLayer(layer);
      }
    });

    // Adicionar ocorrências
    occurrences.forEach((occ) => {
      const color = occ.status === OccurrenceStatus.RESOLVED ? '#10b981' : 
                   occ.status === OccurrenceStatus.IN_PROGRESS ? '#f59e0b' : '#3b82f6';
      
      const icon = L.divIcon({
        className: 'custom-div-icon',
        html: `<div style="background-color: ${color}; width: 14px; height: 14px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 6px rgba(0,0,0,0.2);"></div>`,
        iconSize: [14, 14],
        iconAnchor: [7, 7]
      });

      L.marker([occ.location.lat, occ.location.lng], { icon })
        .addTo(mapRef.current!)
        .on('click', () => onMarkerClick?.(occ));
    });

    // Marcador do usuário
    if (userLocation && mapRef.current) {
      const userIcon = L.divIcon({
        className: 'user-icon',
        html: `<div class="relative"><div class="absolute -inset-2 bg-blue-500 rounded-full animate-ping opacity-25"></div><div class="relative bg-blue-600 w-4 h-4 rounded-full border-2 border-white shadow-md"></div></div>`,
        iconSize: [16, 16]
      });
      L.marker(userLocation, { icon: userIcon }).addTo(mapRef.current);
    }
  }, [occurrences, userLocation]);

  return <div ref={containerRef} className="w-full h-full" />;
};

export default MapView;
