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

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_WIDTH = 1920;
const MAX_HEIGHT = 1080;
const JPEG_QUALITY = 0.85;

async function compressImage(file: File): Promise<{ blob: Blob; dataUrl: string }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    img.onload = () => {
      let width = img.width;
      let height = img.height;

      // Scale down if larger than max dimensions
      if (width > MAX_WIDTH || height > MAX_HEIGHT) {
        const ratio = Math.min(MAX_WIDTH / width, MAX_HEIGHT / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }

      canvas.width = width;
      canvas.height = height;

      if (ctx) {
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (blob) {
              const dataUrl = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
              resolve({ blob, dataUrl });
            } else {
              reject(new Error("Failed to compress image"));
            }
          },
          "image/jpeg",
          JPEG_QUALITY
        );
      } else {
        reject(new Error("Canvas context not available"));
      }
    };

    img.onerror = () => reject(new Error("Failed to load image"));
    img.src = URL.createObjectURL(file);
  });
}

export function PhotoUpload({ gemId, gemLat, gemLng, onUploadComplete }: PhotoUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [compressedBlob, setCompressedBlob] = useState<Blob | null>(null);
  const [exifData, setExifData] = useState<ExifData | null>(null);
  const [originalSize, setOriginalSize] = useState<number>(0);
  const [compressedSize, setCompressedSize] = useState<number>(0);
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

  const formatSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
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

    if (file.size > MAX_FILE_SIZE) {
      toast({
        title: "File too large",
        description: `Maximum file size is ${formatSize(MAX_FILE_SIZE)}. Your file is ${formatSize(file.size)}.`,
        variant: "destructive",
      });
      return;
    }

    setOriginalSize(file.size);

    // Extract EXIF before compression (compression may strip EXIF)
    const exif = await extractExif(file);
    setExifData(exif);

    try {
      const { blob, dataUrl } = await compressImage(file);
      setCompressedBlob(blob);
      setCompressedSize(blob.size);
      setPreview(dataUrl);
    } catch (error) {
      // Fallback to original if compression fails
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
      setCompressedSize(file.size);
    }
  };

  const handleUpload = async () => {
    if (!preview) return;

    setIsUploading(true);

    try {
      const filename = `${gemId}_${Date.now()}.jpg`;

      const response = await apiRequest("POST", `/api/gems/${gemId}/photos`, {
        filename,
        imageData: preview,
        photoLat: exifData?.latitude,
        photoLng: exifData?.longitude,
        takenAt: exifData?.takenAt,
        gemLat,
        gemLng,
        exif: exifData,
      });

      const uploadedPhoto = await response.json();

      toast({
        title: uploadedPhoto.verified ? "Foto verificata" : "Foto caricata",
        description: uploadedPhoto.verificationReason || "Photo added to this gem",
      });

      queryClient.invalidateQueries({ queryKey: ["/api/gems", gemId, "photos"] });
      clearPreview();
      onUploadComplete?.();
    } catch (error) {
      toast({
        title: "Caricamento fallito",
        description: "Impossibile caricare la foto. Riprova.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const clearPreview = () => {
    setPreview(null);
    setCompressedBlob(null);
    setExifData(null);
    setOriginalSize(0);
    setCompressedSize(0);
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
                Scattata: {new Date(exifData.takenAt).toLocaleDateString()}
              </p>
            )}

            {originalSize > 0 && compressedSize > 0 && compressedSize < originalSize && (
              <p className="text-xs text-muted-foreground">
                Compressa: {formatSize(originalSize)} → {formatSize(compressedSize)} 
                ({Math.round((1 - compressedSize / originalSize) * 100)}% risparmiato)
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
