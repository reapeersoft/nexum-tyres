import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface VehicleData {
  id: string;
  license: string;
  driver: string;
  location: { lat: number; lng: number };
  tires: {
    position: string;
    pressure: number;
    temperature: number;
    status: "operational" | "low-pressure" | "critical" | "spare";
  }[];
}

interface FleetMapProps {
  vehicles: VehicleData[];
}

export const FleetMap = ({ vehicles }: FleetMapProps) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [mapboxToken, setMapboxToken] = useState('');
  const [showTokenInput, setShowTokenInput] = useState(true);

  const initializeMap = (token: string) => {
    if (!mapContainer.current) return;

    mapboxgl.accessToken = token;
    
    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/dark-v11',
      center: [-58.3816, -34.6037], // Buenos Aires
      zoom: 12,
    });

    // Add markers for vehicles
    vehicles.forEach((vehicle) => {
      const criticalCount = vehicle.tires.filter(t => t.status === 'critical').length;
      const lowPressureCount = vehicle.tires.filter(t => t.status === 'low-pressure').length;
      
      let markerColor = '#10b981'; // Green (operational)
      if (criticalCount > 0) {
        markerColor = '#ef4444'; // Red (critical)
      } else if (lowPressureCount > 0) {
        markerColor = '#f59e0b'; // Yellow (low pressure)
      }

      const marker = new mapboxgl.Marker({ color: markerColor })
        .setLngLat([vehicle.location.lng, vehicle.location.lat])
        .setPopup(
          new mapboxgl.Popup({ offset: 25 })
            .setHTML(`
              <div class="text-sm">
                <strong>${vehicle.license}</strong><br/>
                Conductor: ${vehicle.driver}<br/>
                Alertas: ${criticalCount} críticas, ${lowPressureCount} presión baja
              </div>
            `)
        )
        .addTo(map.current!);
    });

    setShowTokenInput(false);
    toast.success("Mapa cargado correctamente");
  };

  const handleTokenSubmit = () => {
    if (!mapboxToken.trim()) {
      toast.error("Por favor ingresa tu token de Mapbox");
      return;
    }
    initializeMap(mapboxToken);
  };

  useEffect(() => {
    return () => {
      map.current?.remove();
    };
  }, []);

  if (showTokenInput) {
    return (
      <div className="h-full flex items-center justify-center p-6">
        <div className="text-center space-y-4 max-w-md">
          <h3 className="text-lg font-semibold text-foreground">Configurar Mapbox</h3>
          <p className="text-sm text-muted-foreground">
            Para mostrar el mapa de la flota, necesitas un token público de Mapbox.
            Obtén uno gratis en{" "}
            <a 
              href="https://mapbox.com/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              mapbox.com
            </a>
          </p>
          <div className="space-y-3">
            <Input
              type="text"
              placeholder="Ingresa tu token público de Mapbox"
              value={mapboxToken}
              onChange={(e) => setMapboxToken(e.target.value)}
              className="w-full"
            />
            <Button onClick={handleTokenSubmit} className="w-full">
              Cargar Mapa
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full">
      <div ref={mapContainer} className="absolute inset-0 rounded-lg" />
    </div>
  );
};