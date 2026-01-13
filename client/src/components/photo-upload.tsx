import { useState, useRef } from "react";
import exifr from "exifr";
import { Camera, Upload, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface PhotoUploadProps {
  gemId: string;
  gemLat: number;
  gemLng: number;
  onUploadComplete?: () => void;
}

interface ExifData {
  latitude: number | null;
  longitude: number | null;
  takenAt: string | null;
}

export function PhotoUpload({ gemId, gemLat, gemLng, onUploadComplete }: PhotoUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [exifData, setExifData] = useState<ExifData | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const extractExif = async (file: File): Promise<ExifData> => {
    try {
      const exif = await exifr.parse(file, {
        gps: true,
        exif: true,
      });

      if (!exif) {
        return { latitude: null, longitude: null, takenAt: null };
      }

      const latitude = exif.latitude ?? null;
      const longitude = exif.longitude ?? null;
      const takenAt = exif.DateTimeOriginal
        ? new Date(exif.DateTimeOriginal).toISOString()
        : null;

      return { latitude, longitude, takenAt };
    } catch (error) {
      console.error("EXIF extraction error:", error);
      return { latitude: null, longitude: null, takenAt: null };
    }
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast({
        title: "Invalid file",
        description: "Please select an image file",
        variant: "destructive",
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    const exif = await extractExif(file);
    setExifData(exif);
  };

  const handleUpload = async () => {
    if (!preview || !fileInputRef.current?.files?.[0]) return;

    setIsUploading(true);

    try {
      const file = fileInputRef.current.files[0];
      const filename = `${gemId}_${Date.now()}_${file.name}`;

      const response = await apiRequest("POST", `/api/gems/${gemId}/photos`, {
        filename,
        url: preview,
        photoLat: exifData?.latitude,
        photoLng: exifData?.longitude,
        takenAt: exifData?.takenAt,
        gemLat,
        gemLng,
        exif: exifData,
      });

      const uploadedPhoto = await response.json();

      toast({
        title: uploadedPhoto.verified ? "Photo verified" : "Photo uploaded",
        description: uploadedPhoto.verificationReason || "Photo added to this gem",
      });

      queryClient.invalidateQueries({ queryKey: ["/api/gems", gemId, "photos"] });
      setPreview(null);
      setExifData(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      onUploadComplete?.();
    } catch (error) {
      toast({
        title: "Upload failed",
        description: "Could not upload photo. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const clearPreview = () => {
    setPreview(null);
    setExifData(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <Card className="border-dashed">
      <CardContent className="p-4">
        {!preview ? (
          <div className="flex flex-col items-center gap-4">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Camera className="h-5 w-5" />
              <span>Add your photo of this gem</span>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
              data-testid="input-photo-file"
            />
            <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              className="gap-2"
              data-testid="button-select-photo"
            >
              <Upload className="h-4 w-4" />
              Select Photo
            </Button>
            <p className="text-xs text-muted-foreground text-center">
              Photos with GPS data will be verified automatically
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="relative aspect-video rounded-lg overflow-hidden">
              <img
                src={preview}
                alt="Preview"
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex items-center gap-2 text-sm">
              {exifData?.latitude && exifData?.longitude ? (
                <>
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-green-600 dark:text-green-400">
                    GPS data found - photo will be verified
                  </span>
                </>
              ) : (
                <>
                  <AlertCircle className="h-4 w-4 text-amber-500" />
                  <span className="text-amber-600 dark:text-amber-400">
                    No GPS data - photo will be unverified
                  </span>
                </>
              )}
            </div>

            {exifData?.takenAt && (
              <p className="text-xs text-muted-foreground">
                Taken: {new Date(exifData.takenAt).toLocaleDateString()}
              </p>
            )}

            <div className="flex gap-2">
              <Button
                onClick={handleUpload}
                disabled={isUploading}
                className="flex-1 gap-2"
                data-testid="button-upload-photo"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4" />
                    Upload Photo
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                onClick={clearPreview}
                disabled={isUploading}
                data-testid="button-cancel-upload"
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
