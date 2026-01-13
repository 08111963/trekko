import { useRoute, Link } from "wouter";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, MapPin, Calendar, Mountain, Wallet, Bus, Users, Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { HiddenScore } from "@/components/hidden-score";
import type { Gem, Photo } from "@shared/schema";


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

  const { data: gems, isLoading } = useQuery<Gem[]>({
    queryKey: ["/api/gems"],
  });

  const { data: photos } = useQuery<Photo[]>({
    queryKey: ["/api/gems", gemId, "photos"],
    enabled: !!gemId,
  });

  const gem = gems?.find((g) => g.id === gemId);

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

  const queryClient = useQueryClient();

  const resolvePhotoSrc = (filename: string) => {
    if (!filename) return "";
    return filename.startsWith("http") ? filename : `/uploads/${filename}`;
  };

  const heroPhoto = photos?.[0];
  const heroSrc = heroPhoto ? resolvePhotoSrc(heroPhoto.filename) : "";

  const [photoUrl, setPhotoUrl] = useState("");
  const [photoSource, setPhotoSource] = useState("Wikimedia Commons");
  const [photoPageUrl, setPhotoPageUrl] = useState("");
  const [photoLicense, setPhotoLicense] = useState("");

  const addPhotoMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        filename: photoUrl.trim(),
        exif: {
          source: photoSource.trim() || "User",
          pageUrl: photoPageUrl.trim() || null,
          license: photoLicense.trim() || null,
        },
      };

      const resp = await fetch(`/api/gems/${gemId}/photos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}));
        throw new Error(err?.error || "Failed to add photo");
      }

      return resp.json();
    },
    onSuccess: () => {
      setPhotoUrl("");
      setPhotoPageUrl("");
      setPhotoLicense("");
      queryClient.invalidateQueries({ queryKey: ["/api/gems", gemId, "photos"] });
    },
  });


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
          {heroSrc ? (
            <img
              src={heroSrc}
              alt={gem.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="h-full w-full bg-muted flex items-center justify-center">
              <div className="text-center text-muted-foreground">
                <Camera className="h-10 w-10 mx-auto mb-2 opacity-70" />
                <div className="text-sm">Nessuna foto verificata ancora</div>
                <div className="text-xs opacity-80">Aggiungi una foto reale (URL) qui sotto</div>
              </div>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          <Badge
            className={`absolute top-4 left-4 ${typeColors[gem.type] || typeColors.Nature}`}
          >
            {gem.type}
          </Badge>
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

        {photos && photos.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Camera className="h-5 w-5" />
              Community Photos
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {photos.map((photo) => {
                const meta: any = photo.exif || {};
                return (
                  <div key={photo.id} className="aspect-square rounded-lg overflow-hidden relative">
                    <img
                      src={resolvePhotoSrc(photo.filename)}
                      alt="Photo"
                      className="h-full w-full object-cover"
                    />
                    {(meta?.source || meta?.license) && (
                      <div className="absolute bottom-0 left-0 right-0 bg-black/55 text-white p-2 text-[11px] leading-tight">
                        <div className="truncate">
                          {meta?.pageUrl ? (
                            <a href={meta.pageUrl} target="_blank" rel="noreferrer" className="underline">
                              {meta?.source || "Source"}
                            </a>
                          ) : (
                            <span>{meta?.source || "Source"}</span>
                          )}
                          {meta?.license ? <span className="opacity-90"> • {meta.license}</span> : null}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Add photo URL (MVP) */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-base">Aggiungi una foto reale (URL)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid gap-2">
              <label className="text-sm font-medium">URL immagine</label>
              <input
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                placeholder="Esempio: https://commons.wikimedia.org/wiki/Special:FilePath/..."
                className="h-10 rounded-md border bg-background px-3 text-sm"
                data-testid="input-photo-url"
              />
              <p className="text-xs text-muted-foreground">
                Consiglio: usa Wikimedia Commons (licenze libere) oppure una tua foto ospitata online.
                Niente foto stock.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-3">
              <div className="grid gap-2">
                <label className="text-sm font-medium">Fonte</label>
                <input
                  value={photoSource}
                  onChange={(e) => setPhotoSource(e.target.value)}
                  className="h-10 rounded-md border bg-background px-3 text-sm"
                  data-testid="input-photo-source"
                />
              </div>
              <div className="grid gap-2">
                <label className="text-sm font-medium">Pagina fonte (opzionale)</label>
                <input
                  value={photoPageUrl}
                  onChange={(e) => setPhotoPageUrl(e.target.value)}
                  placeholder="https://commons.wikimedia.org/wiki/File:..."
                  className="h-10 rounded-md border bg-background px-3 text-sm"
                  data-testid="input-photo-page"
                />
              </div>
              <div className="grid gap-2">
                <label className="text-sm font-medium">Licenza (opzionale)</label>
                <input
                  value={photoLicense}
                  onChange={(e) => setPhotoLicense(e.target.value)}
                  placeholder="CC BY-SA 4.0"
                  className="h-10 rounded-md border bg-background px-3 text-sm"
                  data-testid="input-photo-license"
                />
              </div>
            </div>

            <Button
              onClick={() => addPhotoMutation.mutate()}
              disabled={!photoUrl.trim() || addPhotoMutation.isPending}
              className="gap-2"
              data-testid="button-add-photo"
            >
              <Camera className="h-4 w-4" />
              {addPhotoMutation.isPending ? "Adding..." : "Add photo"}
            </Button>

            {addPhotoMutation.isError && (
              <p className="text-sm text-destructive">
                {(addPhotoMutation.error as Error)?.message || "Errore aggiunta foto"}
              </p>
            )}
          </CardContent>
        </Card>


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
