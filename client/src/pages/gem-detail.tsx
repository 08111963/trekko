import { useRoute, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, MapPin, Calendar, Mountain, Wallet, Bus, Users, Camera, WifiOff, CheckCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { HiddenScore } from "@/components/hidden-score";
import { PhotoUpload } from "@/components/photo-upload";
import { useOfflineGemById } from "@/hooks/use-offline-query";
import { useOffline } from "@/lib/offline-provider";
import type { Photo } from "@shared/schema";

const fallbackImages: Record<string, string[]> = {
  Beach: [
    "/gem_images/tropical_beach_turqu_acddb802.jpg",
    "/gem_images/tropical_beach_turqu_f4491a37.jpg",
  ],
  Nature: [
    "/gem_images/lake_forest_nature_l_aadd6ddd.jpg",
    "/gem_images/lake_forest_nature_l_6e148820.jpg",
    "/gem_images/lake_forest_nature_l_d94108a8.jpg",
  ],
  Cultural: [
    "/gem_images/ancient_temple_monas_4a199d14.jpg",
    "/gem_images/ancient_temple_monas_9cba4267.jpg",
    "/gem_images/ancient_temple_monas_ce897e80.jpg",
  ],
  Adventure: [
    "/gem_images/mountain_hiking_adve_a36c5275.jpg",
    "/gem_images/mountain_hiking_adve_549ee0f1.jpg",
    "/gem_images/mountain_hiking_adve_bc423f60.jpg",
  ],
  Relax: [
    "/gem_images/spa_wellness_relaxat_d352b287.jpg",
    "/gem_images/spa_wellness_relaxat_b6895744.jpg",
  ],
  Urban: [
    "/gem_images/ancient_temple_monas_4a199d14.jpg",
  ],
};

function getImageForGem(gem: { id: string; type: string; image?: string | null }): string {
  if (gem.image) return gem.image;
  const images = fallbackImages[gem.type] || fallbackImages.Nature;
  const hash = gem.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return images[hash % images.length];
}

const typeColors: Record<string, string> = {
  Beach: "bg-blue-500/90 text-white",
  Nature: "bg-green-500/90 text-white",
  Cultural: "bg-purple-500/90 text-white",
  Adventure: "bg-orange-500/90 text-white",
  Urban: "bg-gray-500/90 text-white",
};

export default function GemDetail() {
  const [match, params] = useRoute("/gem/:id");
  const gemId = params?.id;
  const { isOnline } = useOffline();

  const { gem, isLoading, isOfflineData } = useOfflineGemById(gemId);

  const { data: photos } = useQuery<Photo[]>({
    queryKey: ["/api/gems", gemId, "photos"],
    enabled: !!gemId && isOnline,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="mx-auto max-w-4xl px-4 md:px-6 py-8">
          <Skeleton className="h-8 w-32 mb-6" />
          <Skeleton className="aspect-[16/9] rounded-lg mb-6" />
          <Skeleton className="h-10 w-3/4 mb-4" />
          <Skeleton className="h-6 w-1/2 mb-8" />
          <div className="grid md:grid-cols-2 gap-6">
            <Skeleton className="h-48" />
            <Skeleton className="h-48" />
          </div>
        </div>
      </div>
    );
  }

  if (!gem) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="p-8 text-center max-w-md">
          <h2 className="text-2xl font-bold mb-2">Gem Not Found</h2>
          <p className="text-muted-foreground mb-4">
            This hidden gem may have moved or doesn't exist.
          </p>
          <Link href="/discover">
            <Button className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Discover
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  const baseImageUrl = getImageForGem(gem);
  const imageUrl = baseImageUrl.startsWith('http') ? baseImageUrl : `${baseImageUrl}?v=7`;

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-4xl px-4 md:px-6 py-8">
        <Link href="/discover">
          <Button variant="ghost" className="gap-2 mb-6" data-testid="button-back">
            <ArrowLeft className="h-4 w-4" />
            Back to Discover
          </Button>
        </Link>

        <div className="relative aspect-[16/9] rounded-lg overflow-hidden mb-6">
          <img
            src={imageUrl}
            alt={gem.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          <div className="absolute top-4 left-4 flex gap-2">
            <Badge
              className={typeColors[gem.type] || typeColors.Nature}
            >
              {gem.type}
            </Badge>
            {isOfflineData && (
              <Badge variant="secondary" className="gap-1 text-amber-600 dark:text-amber-400">
                <WifiOff className="h-3 w-3" />
                Offline
              </Badge>
            )}
          </div>
          <div className="absolute bottom-4 left-4 right-4">
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">{gem.name}</h1>
            <div className="flex items-center gap-2 text-white/90">
              <MapPin className="h-4 w-4" />
              <span>{gem.region}, {gem.country}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 mb-8 p-4 bg-card rounded-lg">
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground text-sm">Hidden Score:</span>
            <HiddenScore score={gem.hiddenScore} size="md" showLabel />
          </div>
          {gem.bestSeason && (
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">{gem.bestSeason}</span>
            </div>
          )}
          {gem.difficulty && (
            <div className="flex items-center gap-2">
              <Mountain className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">{gem.difficulty}</span>
            </div>
          )}
          {gem.budget && (
            <div className="flex items-center gap-2">
              <Wallet className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">{gem.budget}</span>
            </div>
          )}
        </div>

        {gem.description && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-3">About This Gem</h2>
            <p className="text-muted-foreground leading-relaxed">{gem.description}</p>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {gem.transport && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Bus className="h-5 w-5 text-primary" />
                  Getting There
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {gem.transport.from && (
                  <div>
                    <span className="text-sm text-muted-foreground">From:</span>
                    <p className="font-medium">{gem.transport.from}</p>
                  </div>
                )}
                {gem.transport.costLocal && (
                  <div>
                    <span className="text-sm text-muted-foreground">Cost:</span>
                    <p className="font-medium">{gem.transport.costLocal}</p>
                  </div>
                )}
                {gem.transport.departures && gem.transport.departures.length > 0 && (
                  <div>
                    <span className="text-sm text-muted-foreground">Departures:</span>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {gem.transport.departures.map((time, i) => (
                        <Badge key={i} variant="outline">{time}</Badge>
                      ))}
                    </div>
                  </div>
                )}
                {gem.transport.notes && (
                  <p className="text-sm text-muted-foreground italic border-t pt-3 mt-3">
                    {gem.transport.notes}
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Users className="h-5 w-5 text-primary" />
                Contributor
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-medium">{gem.contributor}</p>
              <p className="text-sm text-muted-foreground mt-1">
                Shared this hidden gem with the community
              </p>
              {gem.accessibility && (
                <div className="mt-4 pt-4 border-t">
                  <span className="text-sm text-muted-foreground">Accessibility:</span>
                  <p className="font-medium">{gem.accessibility}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Camera className="h-5 w-5" />
            Community Photos
          </h2>
          
          {photos && photos.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
              {photos.map((photo) => (
                <div key={photo.id} className="relative aspect-square rounded-lg overflow-hidden group">
                  <img
                    src={photo.url || photo.filename}
                    alt="Community photo"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute top-2 right-2">
                    {photo.verified ? (
                      <Badge className="gap-1 bg-green-500/90 text-white">
                        <CheckCircle className="h-3 w-3" />
                        Verified
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="gap-1">
                        <AlertCircle className="h-3 w-3" />
                        Unverified
                      </Badge>
                    )}
                  </div>
                  {photo.verificationReason && (
                    <div className="absolute bottom-0 left-0 right-0 bg-black/70 text-white text-xs p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {photo.verificationReason}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {isOnline && (
            <PhotoUpload 
              gemId={gem.id} 
              gemLat={gem.lat} 
              gemLng={gem.lng}
            />
          )}
        </div>

        <div className="flex gap-4">
          <Link href={`/quests?region=${encodeURIComponent(gem.region)}`}>
            <Button variant="outline" className="gap-2">
              <Users className="h-4 w-4" />
              Find Travel Buddies
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
