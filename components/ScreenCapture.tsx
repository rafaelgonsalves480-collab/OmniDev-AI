import React, { useRef, useEffect, forwardRef, useImperativeHandle } from 'react';
import { Icons } from './Icon';

interface ScreenCaptureProps {
  isActive: boolean;
  onStreamStart: (stream: MediaStream) => void;
  onStreamStop: () => void;
  onError: (msg: string) => void;
}

export interface ScreenCaptureHandle {
  captureFrame: () => string | null;
}

const ScreenCapture = forwardRef<ScreenCaptureHandle, ScreenCaptureProps>(({ isActive, onStreamStart, onStreamStop, onError }, ref) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useImperativeHandle(ref, () => ({
    captureFrame: () => {
      if (!videoRef.current || !canvasRef.current || !isActive) return null;
      
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      if (video.videoWidth === 0 || video.videoHeight === 0) return null;

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;

      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      // Returns a base64 string
      return canvas.toDataURL('image/jpeg', 0.8);
    }
  }));

  const startDemoMode = () => {
    // Fallback for environments where screen capture is blocked
    const canvas = document.createElement('canvas');
    canvas.width = 1280;
    canvas.height = 720;
    const ctx = canvas.getContext('2d');
    
    if (ctx) {
        // Draw a simulated desktop environment
        ctx.fillStyle = '#0f172a'; // Dark background
        ctx.fillRect(0, 0, 1280, 720);
        
        // Window bar
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(100, 50, 800, 500);
        ctx.fillStyle = '#334155';
        ctx.fillRect(100, 50, 800, 40);
        
        // Text
        ctx.fillStyle = '#94a3b8';
        ctx.font = '20px sans-serif';
        ctx.fillText('Simulated VS Code Environment (Demo Mode)', 120, 80);
        
        // Code lines
        ctx.font = '16px monospace';
        ctx.fillStyle = '#c084fc';
        ctx.fillText('function calculateTotal(items) {', 120, 130);
        ctx.fillStyle = '#60a5fa';
        ctx.fillText('  return items.reduce((acc, item) => acc + item.price, 0);', 120, 160);
        ctx.fillStyle = '#c084fc';
        ctx.fillText('}', 120, 190);
        
        ctx.fillStyle = '#ef4444';
        ctx.fillText('// Error: "price" is undefined', 120, 220);
    }

    // Create a stream from this canvas
    const stream = canvas.captureStream(30);
    if (videoRef.current) {
        videoRef.current.srcObject = stream;
    }
    
    onStreamStart(stream);
    onError("Screen sharing API unavailable. Switched to Simulation Mode for demonstration.");
  };

  const startCapture = async () => {
    // Robust check for API availability
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
        startDemoMode();
        return;
    }

    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { cursor: "always" } as any,
        audio: false
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      
      // Handle user clicking "Stop Sharing" in browser UI
      stream.getTracks()[0].onended = () => {
        stopCapture();
      };

      onStreamStart(stream);
    } catch (err: any) {
      console.error("Error starting screen capture:", err);
      // If user denied permission or other error
      if (err.name === 'NotAllowedError') {
          onError("Permission denied. Please allow screen access.");
      } else {
          onError("Failed to access screen. Using Demo Mode.");
          startDemoMode();
      }
    }
  };

  const stopCapture = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    onStreamStop();
  };

  // Effect to trigger start/stop based on prop
  useEffect(() => {
    if (isActive && (!videoRef.current || !videoRef.current.srcObject)) {
       startCapture();
    } else if (!isActive) {
        stopCapture();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive]);


  return (
    <div className="relative w-full h-full bg-black rounded-xl overflow-hidden border border-slate-700 shadow-2xl group">
      {!isActive ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 bg-omni-900/50 backdrop-blur-sm">
          <Icons.Monitor size={64} className="mb-4 opacity-50" />
          <p className="text-lg font-medium">Waiting for Screen Input...</p>
          <p className="text-sm">Click "Start Session" to connect AI vision</p>
        </div>
      ) : (
        <>
            <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                muted 
                className="w-full h-full object-contain bg-black"
            />
            <div className="absolute top-2 left-2 bg-red-500/90 text-white text-xs px-2 py-1 rounded-md flex items-center animate-pulse">
                <div className="w-2 h-2 bg-white rounded-full mr-2"></div>
                LIVE FEED
            </div>
        </>
      )}
      {/* Hidden canvas for processing snapshots */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
});

export default ScreenCapture;