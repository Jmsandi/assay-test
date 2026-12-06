import { useEffect, useRef, useState } from 'react';
import { Camera, RotateCcw, Check, Upload } from 'lucide-react';

interface CameraCaptureProps {
  title: string;
  subtitle: string;
  facingMode: 'environment' | 'user';
  aspectClass?: string;
  onCapture: (blob: Blob, previewUrl: string) => void;
}

export function CameraCapture({
  title,
  subtitle,
  facingMode,
  aspectClass = 'aspect-[16/10]',
  onCapture,
}: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [capturedBlob, setCapturedBlob] = useState<Blob | null>(null);

  useEffect(() => {
    let active = true;
    setCameraError(null);
    setCameraReady(false);

    async function startCamera() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError('Camera API unavailable. Use photo upload below.');
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: facingMode },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          setCameraReady(true);
        }
      } catch {
        if (active) {
          setCameraError(
            'Camera access was blocked or unavailable. You can upload or take a photo using the button below.'
          );
        }
      }
    }

    if (!previewUrl) {
      startCamera();
    }

    return () => {
      active = false;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, [facingMode, previewUrl]);

  const takePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const w = video.videoWidth || 1280;
    const h = video.videoHeight || 720;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (facingMode === 'user') {
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, w, h);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        setCapturedBlob(blob);
        setPreviewUrl(url);
        streamRef.current?.getTracks().forEach((t) => t.stop());
      },
      'image/jpeg',
      0.88
    );
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setCapturedBlob(file);
    setPreviewUrl(url);
    streamRef.current?.getTracks().forEach((t) => t.stop());
  };

  const handleRetake = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setCapturedBlob(null);
  };

  const handleConfirm = () => {
    if (capturedBlob && previewUrl) {
      onCapture(capturedBlob, previewUrl);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-white">{title}</h3>
        <p className="text-sm text-slate-400 mt-0.5">{subtitle}</p>
      </div>

      <div
        className={`relative w-full ${aspectClass} rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 flex items-center justify-center`}
      >
        {previewUrl ? (
          <img
            src={previewUrl}
            alt={title}
            className="w-full h-full object-cover"
          />
        ) : cameraError ? (
          <div className="p-6 text-center text-xs text-slate-400 max-w-xs">
            {cameraError}
          </div>
        ) : (
          <>
            <video
              ref={videoRef}
              playsInline
              muted
              className={`w-full h-full object-cover ${
                facingMode === 'user' ? '-scale-x-100' : ''
              }`}
            />
            <div className="pointer-events-none absolute inset-4 rounded-xl border-2 border-dashed border-emerald-400/60" />
          </>
        )}
        <canvas ref={canvasRef} className="hidden" />
      </div>

      {previewUrl ? (
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleRetake}
            className="flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-sm transition"
          >
            <RotateCcw className="w-4 h-4" />
            Retake
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition"
          >
            <Check className="w-4 h-4" />
            Use Photo
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {!cameraError && (
            <button
              type="button"
              disabled={!cameraReady}
              onClick={takePhoto}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-semibold text-sm transition"
            >
              <Camera className="w-4 h-4" />
              {cameraReady ? 'Capture Photo' : 'Starting camera...'}
            </button>
          )}
          <label className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 font-medium text-xs cursor-pointer transition">
            <Upload className="w-4 h-4" />
            Upload or take with native camera
            <input
              type="file"
              accept="image/*"
              capture={facingMode}
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        </div>
      )}
    </div>
  );
}
