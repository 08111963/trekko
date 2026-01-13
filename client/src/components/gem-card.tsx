import { Link } from "wouter";
import { MapPin, Calendar, Mountain, Wallet } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { HiddenScore } from "@/components/hidden-score";
import type { Gem } from "@shared/schema";

interface GemCardProps {
  gem: Gem;
}

const typeColors: Record<string, string> = {
  Beach: "bg-blue-500/90 text-white",
  Nature: "bg-green-500/90 text-white",
  Cultural: "bg-purple-500/90 text-white",
  Adventure: "bg-orange-500/90 text-white",
  Urban: "bg-gray-500/90 text-white",
};

const placeholderImages: Record<string, string> = {
  Beach: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=300&fit=crop",
  Nature: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=300&fit=crop",
  Cultural: "https://images.unsplash.com/photo-1539650116574-8efeb43e2750?w=400&h=300&fit=crop",
  Adventure: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=400&h=300&fit=crop",
  Urban: "https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=400&h=300&fit=crop",
};

export function GemCard({ gem }: GemCardProps) {
  const imageUrl = placeholderImages[gem.type] || placeholderImages.Nature;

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
          
          <Badge
            className={`absolute top-3 left-3 ${typeColors[gem.type] || typeColors.Nature}`}
            data-testid={`badge-type-${gem.id}`}
          >
            {gem.type}
          </Badge>
          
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
