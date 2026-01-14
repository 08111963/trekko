import { Link } from "wouter";
import { MapPin, Calendar, Mountain, Wallet, CheckCircle2, Download } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { HiddenScore } from "@/components/hidden-score";
import type { Gem } from "@shared/schema";

interface GemCardProps {
  gem: Gem;
  isVerified?: boolean;
  isSavedOffline?: boolean;
}

const typeColors: Record<string, string> = {
  Beach: "bg-blue-500/90 text-white",
  Nature: "bg-green-500/90 text-white",
  Cultural: "bg-purple-500/90 text-white",
  Adventure: "bg-orange-500/90 text-white",
  Urban: "bg-gray-500/90 text-white",
};

const DEFAULT_IMAGE = "/gem_images/gem_101.jpg";

function getImageForGem(gem: Gem): string {
  if (gem.image) return gem.image;
  // Fallback to gem ID-based image
  return `/gem_images/${gem.id}.jpg`;
}

export function GemCard({ gem, isVerified = true, isSavedOffline = false }: GemCardProps) {
  const baseImageUrl = getImageForGem(gem);
  const imageUrl = baseImageUrl.startsWith('http') ? baseImageUrl : `${baseImageUrl}?v=13`;

  return (
    <Link href={`/gem/${gem.id}`}>
      <Card 
        className="group overflow-visible cursor-pointer hover-elevate active-elevate-2 transition-transform duration-200"
        data-testid={`card-gem-${gem.id}`}
      >
        <div className="relative aspect-[4/3] overflow-hidden rounded-t-md">
          <img
            src={imageUrl}
            alt={gem.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          
          <div className="absolute top-3 left-3 flex items-center gap-2">
            <Badge
              className={typeColors[gem.type] || typeColors.Nature}
              data-testid={`badge-type-${gem.id}`}
            >
              {gem.type}
            </Badge>
            {isVerified && (
              <Badge 
                className="bg-emerald-500/90 text-white flex items-center gap-1"
                data-testid={`badge-verified-${gem.id}`}
              >
                <CheckCircle2 className="h-3 w-3" />
                <span className="text-xs">Verificata</span>
              </Badge>
            )}
            {isSavedOffline && (
              <Badge 
                className="bg-amber-500/90 text-white flex items-center gap-1"
                data-testid={`badge-offline-${gem.id}`}
              >
                <Download className="h-3 w-3" />
                <span className="text-xs">Saved</span>
              </Badge>
            )}
          </div>
          
          <div className="absolute top-3 right-3">
            <div className="rounded-md bg-black/60 px-2 py-1 backdrop-blur-sm">
              <HiddenScore score={gem.hiddenScore} size="sm" />
            </div>
          </div>

          <div className="absolute bottom-3 left-3 right-3">
            <div className="flex items-center gap-1 text-white/90 text-sm">
              <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
              <span className="truncate">{gem.region}, {gem.country}</span>
            </div>
          </div>
        </div>

        <CardContent className="p-4">
          <h3 className="font-semibold text-lg leading-tight mb-2 group-hover:text-primary transition-colors">
            {gem.name}
          </h3>
          
          {gem.description && (
            <p className="text-muted-foreground text-sm line-clamp-2 mb-3">
              {gem.description}
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            {gem.bestSeason && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Calendar className="h-3 w-3" />
                <span>{gem.bestSeason}</span>
              </div>
            )}
            {gem.difficulty && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Mountain className="h-3 w-3" />
                <span>{gem.difficulty}</span>
              </div>
            )}
            {gem.budget && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Wallet className="h-3 w-3" />
                <span>{gem.budget}</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
