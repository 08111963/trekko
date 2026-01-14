import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet.markercluster";
import "leaflet.markercluster/dist/MarkerCluster.css";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { X, Calendar, DollarSign, Mountain, Navigation2 } from "lucide-react";
import { HiddenScore } from "@/components/hidden-score";
import { Link } from "wouter";
import type { Gem } from "@shared/schema";

interface GemMapProps {
  gems: Gem[];
  userLocation?: { lat: number; lng: number } | null;
  nearbyRadius?: number;
}

const LEGEND_ITEMS = [
  { color: "#10b981", label: "Ultra Hidden (4-5)", minScore: 4 },
  { color: "#f59e0b", label: "Hidden (3)", minScore: 3 },
  { color: "#3b82f6", label: "Accessible (1-2)", minScore: 1 },
];

const TYPE_COLORS: Record<string, string> = {
  Nature: "#22c55e",
  Cultural: "#a855f7",
  Beach: "#0ea5e9",
  Adventure: "#f97316",
  Urban: "#6b7280",
};

const getMarkerColor = (score: number): string => {
  if (score >= 4) return "#10b981";
  if (score >= 3) return "#f59e0b";
  return "#3b82f6";
};

export function GemMap({ gems, userLocation, nearbyRadius }: GemMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const clusterGroupRef = useRef<L.MarkerClusterGroup | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const radiusCircleRef = useRef<L.Circle | null>(null);
  const [selectedGem, setSelectedGem] = useState<Gem | null>(null);
  const [showLegend, setShowLegend] = useState(true);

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
    
    // Create marker cluster group with custom options
    clusterGroupRef.current = L.markerClusterGroup({
      maxClusterRadius: 60,
      spiderfyOnMaxZoom: true,
      showCoverageOnHover: false,
      zoomToBoundsOnClick: true,
      iconCreateFunction: (cluster) => {
        const count = cluster.getChildCount();
        let size = "small";
        let dim = 40;
        if (count > 10) { size = "medium"; dim = 50; }
        if (count > 25) { size = "large"; dim = 60; }
        
        return L.divIcon({
          html: `<div style="
            width: ${dim}px;
            height: ${dim}px;
            background: linear-gradient(135deg, #10b981 0%, #0d9488 100%);
            border: 3px solid white;
            border-radius: 50%;
            box-shadow: 0 2px 10px rgba(0,0,0,0.3);
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-weight: bold;
            font-size: ${dim > 50 ? 16 : 14}px;
          ">${count}</div>`,
          className: `marker-cluster marker-cluster-${size}`,
          iconSize: [dim, dim],
          iconAnchor: [dim/2, dim/2],
        });
      },
    });
    
    map.addLayer(clusterGroupRef.current);

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      clusterGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapInstanceRef.current || !clusterGroupRef.current) return;

    clusterGroupRef.current.clearLayers();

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

      const marker = L.marker([gem.lat, gem.lng], { icon });

      marker.on("click", () => {
        setSelectedGem(gem);
        mapInstanceRef.current?.setView([gem.lat, gem.lng], 10, { animate: true });
      });
      
      clusterGroupRef.current!.addLayer(marker);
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
      
      {/* Legend */}
      <div className="absolute top-4 right-4 z-[1000]">
        <Card className="shadow-lg">
          <CardContent className="p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Legenda</span>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-6 w-6"
                onClick={() => setShowLegend(!showLegend)}
                data-testid="button-toggle-legend"
              >
                {showLegend ? <X className="h-3 w-3" /> : <span className="text-xs">+</span>}
              </Button>
            </div>
            {showLegend && (
              <div className="space-y-2">
                <div className="text-xs text-muted-foreground mb-2">Hidden Score</div>
                {LEGEND_ITEMS.map((item) => (
                  <div key={item.minScore} className="flex items-center gap-2">
                    <div 
                      className="w-4 h-4 rounded-full border-2 border-white shadow-sm"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-xs">{item.label}</span>
                  </div>
                ))}
                <div className="border-t pt-2 mt-2">
                  <div className="text-xs text-muted-foreground mb-2">Tipo</div>
                  {Object.entries(TYPE_COLORS).map(([type, color]) => (
                    <div key={type} className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded"
                        style={{ backgroundColor: color }}
                      />
                      <span className="text-xs">{type}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t pt-2 mt-2">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold"
                      style={{ background: "linear-gradient(135deg, #10b981 0%, #0d9488 100%)" }}
                    >
                      5
                    </div>
                    <span className="text-xs">Cluster (5 gems)</span>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      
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
