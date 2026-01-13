import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { X, MapPin, Calendar, DollarSign, Mountain, Navigation2 } from "lucide-react";
import { HiddenScore } from "@/components/hidden-score";
import { Link } from "wouter";
import type { Gem } from "@shared/schema";

interface GemMapProps {
  gems: Gem[];
  userLocation?: { lat: number; lng: number } | null;
  nearbyRadius?: number;
}

const getMarkerColor = (score: number): string => {
  if (score >= 4) return "#10b981";
  if (score >= 3) return "#f59e0b";
  return "#3b82f6";
};

export function GemMap({ gems, userLocation, nearbyRadius }: GemMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.LayerGroup | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const radiusCircleRef = useRef<L.Circle | null>(null);
  const [selectedGem, setSelectedGem] = useState<Gem | null>(null);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const map = L.map(mapRef.current, {
      center: [45.0, 10.0],
      zoom: 4,
      scrollWheelZoom: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    mapInstanceRef.current = map;
    markersRef.current = L.layerGroup().addTo(map);

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapInstanceRef.current || !markersRef.current) return;

    markersRef.current.clearLayers();

    gems.forEach((gem) => {
      const markerColor = getMarkerColor(gem.hiddenScore);
      
      const icon = L.divIcon({
        html: `<div style="
          width: 32px;
          height: 32px;
          background: ${markerColor};
          border: 3px solid white;
          border-radius: 50%;
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: bold;
          font-size: 14px;
        ">${gem.hiddenScore}</div>`,
        className: "gem-marker",
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      const marker = L.marker([gem.lat, gem.lng], { icon })
        .addTo(markersRef.current!);

      marker.on("click", () => {
        setSelectedGem(gem);
        mapInstanceRef.current?.setView([gem.lat, gem.lng], 10, { animate: true });
      });
    });

    if (gems.length > 0 && !userLocation) {
      const bounds = L.latLngBounds(gems.map(g => [g.lat, g.lng]));
      mapInstanceRef.current.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [gems, userLocation]);

  useEffect(() => {
    if (!mapInstanceRef.current) return;

    if (userMarkerRef.current) {
      mapInstanceRef.current.removeLayer(userMarkerRef.current);
      userMarkerRef.current = null;
    }
    if (radiusCircleRef.current) {
      mapInstanceRef.current.removeLayer(radiusCircleRef.current);
      radiusCircleRef.current = null;
    }

    if (userLocation) {
      const userIcon = L.divIcon({
        html: `<div style="
          width: 20px;
          height: 20px;
          background: #3b82f6;
          border: 4px solid white;
          border-radius: 50%;
          box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.3), 0 2px 8px rgba(0,0,0,0.3);
        "></div>`,
        className: "user-marker",
        iconSize: [20, 20],
        iconAnchor: [10, 10],
      });

      userMarkerRef.current = L.marker([userLocation.lat, userLocation.lng], { icon: userIcon })
        .addTo(mapInstanceRef.current);

      if (nearbyRadius) {
        radiusCircleRef.current = L.circle([userLocation.lat, userLocation.lng], {
          radius: nearbyRadius * 1000,
          color: "#3b82f6",
          fillColor: "#3b82f6",
          fillOpacity: 0.1,
          weight: 2,
        }).addTo(mapInstanceRef.current);

        mapInstanceRef.current.fitBounds(radiusCircleRef.current.getBounds(), { padding: [50, 50] });
      } else {
        mapInstanceRef.current.setView([userLocation.lat, userLocation.lng], 8);
      }
    }
  }, [userLocation, nearbyRadius]);

  return (
    <div className="relative w-full h-[600px] rounded-lg overflow-hidden border">
      <div ref={mapRef} className="w-full h-full" data-testid="gem-map" />
      
      {selectedGem && (
        <Card className="absolute bottom-4 left-4 right-4 md:left-4 md:right-auto md:w-80 z-[1000] shadow-xl">
          <CardContent className="p-4">
            <div className="flex justify-between items-start mb-3">
              <div>
                <h3 className="font-semibold text-lg">{selectedGem.name}</h3>
                <p className="text-sm text-muted-foreground">
                  {selectedGem.region}, {selectedGem.country}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSelectedGem(null)}
                data-testid="button-close-gem-panel"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex items-center gap-2 mb-3">
              <HiddenScore score={selectedGem.hiddenScore} />
              <Badge variant="secondary">{selectedGem.type}</Badge>
            </div>

            <div className="space-y-2 text-sm mb-4">
              {selectedGem.bestSeason && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>{selectedGem.bestSeason}</span>
                </div>
              )}
              {selectedGem.difficulty && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Mountain className="h-4 w-4" />
                  <span>{selectedGem.difficulty}</span>
                </div>
              )}
              {selectedGem.budget && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <DollarSign className="h-4 w-4" />
                  <span>{selectedGem.budget}</span>
                </div>
              )}
              {selectedGem.transport && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Navigation2 className="h-4 w-4" />
                  <span>{selectedGem.transport.from} - {selectedGem.transport.costLocal}</span>
                </div>
              )}
            </div>

            {selectedGem.description && (
              <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                {selectedGem.description}
              </p>
            )}

            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                by {selectedGem.contributor}
              </span>
              <Link href={`/gem/${selectedGem.id}`}>
                <Button size="sm" data-testid="button-view-gem-details">
                  View Details
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
