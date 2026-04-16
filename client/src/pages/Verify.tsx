import { useState, useEffect } from "react";
import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { SdgIcon } from "@/components/SdgIcon";
import { MapPin, Camera, CheckCircle, XCircle, Upload, Loader2 } from "lucide-react";
import { Link } from "wouter";

export default function Verify() {
  const { activityId } = useParams<{ activityId: string }>();
  const { user } = useAuth();
  const [geoLat, setGeoLat] = useState<number | null>(null);
  const [geoLng, setGeoLng] = useState<number | null>(null);
  const [geoError, setGeoError] = useState("");
  const [geoLoading, setGeoLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const { data: activity, isLoading } = useQuery({
    queryKey: ["/api/activities", activityId],
    queryFn: async () => {
      const res = await fetch(`/api/activities/${activityId}`);
      if (!res.ok) throw new Error("Activity not found");
      return res.json();
    },
  });

  // Request GPS
  const requestLocation = () => {
    setGeoLoading(true);
    setGeoError("");
    if (!navigator.geolocation) {
      setGeoError("Geolocation is not supported by your browser");
      setGeoLoading(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoLat(pos.coords.latitude);
        setGeoLng(pos.coords.longitude);
        setGeoLoading(false);
      },
      (err) => {
        setGeoError("Unable to get your location: " + err.message);
        setGeoLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  useEffect(() => {
    requestLocation();
  }, []);

  // Check if within radius
  const isWithinRadius = () => {
    if (!geoLat || !geoLng || !activity) return null;
    const R = 6371000;
    const dLat = ((Number(activity.lat) - geoLat) * Math.PI) / 180;
    const dLng = ((Number(activity.lng) - geoLng) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((geoLat * Math.PI) / 180) *
        Math.cos((Number(activity.lat) * Math.PI) / 180) *
        Math.sin(dLng / 2) ** 2;
    const distance = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return distance <= activity.radius;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const submitMutation = useMutation({
    mutationFn: async () => {
      const formData = new FormData();
      formData.append("activityId", activityId!);
      if (selectedFile) formData.append("image", selectedFile);
      if (geoLat) formData.append("geoLat", String(geoLat));
      if (geoLng) formData.append("geoLng", String(geoLng));

      const res = await fetch("/api/submissions", {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Submission failed");
      }
      return res.json();
    },
    onSuccess: () => {
      setSubmitted(true);
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!activity) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="text-center py-12">
            <XCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
            <h2 className="text-xl font-bold mb-2">Activity Not Found</h2>
            <p className="text-muted-foreground">This activity doesn't exist or has been removed.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="text-center py-12">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Submission Received!</h2>
            <p className="text-muted-foreground mb-6">
              Your proof has been submitted for review. You'll receive a certificate once approved.
            </p>
            {user ? (
              <Button asChild>
                <Link href="/">Go to Dashboard</Link>
              </Button>
            ) : (
              <Button asChild>
                <Link href="/login">Log in to track your submission</Link>
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="text-center py-12">
            <SdgIcon id={activity.sdgGoal} size="lg" />
            <h2 className="text-2xl font-bold mt-4 mb-2">{activity.title}</h2>
            <p className="text-muted-foreground mb-6">Please log in to submit your proof of participation.</p>
            <Button asChild className="w-full">
              <Link href="/login">Log In to Continue</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const withinRadius = isWithinRadius();

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="max-w-lg w-full shadow-xl">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4">
            <SdgIcon id={activity.sdgGoal} size="lg" />
          </div>
          <CardTitle className="text-2xl">{activity.title}</CardTitle>
          <CardDescription>{activity.description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* GPS Status */}
          <div className="rounded-xl border p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-sm font-medium">
                <MapPin className="w-4 h-4" />
                GPS Location
              </div>
              {geoLoading && <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />}
            </div>
            {geoError ? (
              <div className="text-sm text-destructive">{geoError}</div>
            ) : geoLat && geoLng ? (
              <div className="space-y-2">
                <div className="text-xs text-muted-foreground font-mono">
                  {geoLat.toFixed(6)}, {geoLng.toFixed(6)}
                </div>
                {withinRadius !== null && (
                  <div className={`flex items-center gap-2 text-sm ${withinRadius ? 'text-green-600' : 'text-amber-600'}`}>
                    {withinRadius ? (
                      <><CheckCircle className="w-4 h-4" /> You're within the activity zone</>
                    ) : (
                      <><XCircle className="w-4 h-4" /> You're outside the activity zone</>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <Button variant="outline" size="sm" onClick={requestLocation}>
                Enable Location
              </Button>
            )}
          </div>

          {/* Image Upload */}
          <div className="rounded-xl border p-4">
            <div className="flex items-center gap-2 text-sm font-medium mb-3">
              <Camera className="w-4 h-4" />
              Upload Proof Image
            </div>
            {preview ? (
              <div className="relative">
                <img src={preview} alt="Preview" className="w-full rounded-lg object-cover max-h-48" />
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute top-2 right-2"
                  onClick={() => { setSelectedFile(null); setPreview(null); }}
                >
                  ✕
                </Button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center border-2 border-dashed rounded-lg p-8 cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-colors">
                <Upload className="w-8 h-8 text-muted-foreground mb-2" />
                <span className="text-sm text-muted-foreground">Click to upload an image</span>
                <span className="text-xs text-muted-foreground mt-1">JPEG, PNG, WebP · Max 5MB</span>
                <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleFileChange} />
              </label>
            )}
          </div>

          {/* Submit */}
          <Button
            className="w-full h-12 text-base shadow-lg shadow-primary/20"
            disabled={!selectedFile || submitMutation.isPending}
            onClick={() => submitMutation.mutate()}
          >
            {submitMutation.isPending ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" /> Submitting...
              </span>
            ) : (
              "Submit Proof"
            )}
          </Button>

          {submitMutation.isError && (
            <div className="bg-destructive/10 text-destructive text-sm rounded-lg p-3">
              {(submitMutation.error as Error).message}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
