import { useState, useRef, useEffect } from 'react';
import Webcam from 'react-webcam';
import Link from 'next/link';
import Layout from '@/components/Layout';
import { recognizeFace } from '@/services/api';
import { Search, Camera, User, AlertCircle, Loader2, RefreshCw, Server, UserPlus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Home() {
  const webcamRef = useRef(null);
  const [faces, setFaces] = useState([]);
  const [isDetecting, setIsDetecting] = useState(false);
  const [error, setError] = useState('');
  const [autoDetect, setAutoDetect] = useState(false);
  const [serverStatus, setServerStatus] = useState('unknown'); // 'online', 'offline', 'unknown'

  // Check backend health on mount
  useEffect(() => {
    const checkHealth = async () => {
      try {
        const response = await fetch('http://localhost:8000/');
        if (response.ok) setServerStatus('online');
        else setServerStatus('offline');
      } catch {
        setServerStatus('offline');
      }
    };
    checkHealth();
    // Re-check every 10 seconds
    const interval = setInterval(checkHealth, 10000);
    return () => clearInterval(interval);
  }, []);

  const captureAndRecognize = async () => {
    if (!webcamRef.current) return;
    
    setError('');
    setIsDetecting(true);
    const imageSrc = webcamRef.current.getScreenshot();
    
    if (!imageSrc) {
      setIsDetecting(false);
      return;
    }

    try {
      const res = await fetch(imageSrc);
      const blob = await res.blob();
      const file = new File([blob], "detect.jpg", { type: "image/jpeg" });
      
      const response = await recognizeFace(file);
      setFaces(response.data.faces);
      setServerStatus('online');
    } catch (err) {
      console.error(err);
      if (err.response) {
        if (err.response.status === 400) {
          setError(err.response.data.detail || 'Model not found. Please register and train first.');
        } else {
          setError(`Server Error: ${err.response.status}. Please check backend logs.`);
        }
      } else {
        setServerStatus('offline');
        setError('Network Error: Cannot connect to backend at localhost:8000');
      }
    } finally {
      setIsDetecting(false);
    }
  };

  useEffect(() => {
    let interval;
    if (autoDetect && serverStatus === 'online') {
      interval = setInterval(captureAndRecognize, 2000);
    }
    return () => clearInterval(interval);
  }, [autoDetect, serverStatus]);

  return (
    <Layout>
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">
          Real-Time <span className="title-gradient">Face Recognition</span>
        </h1>
        <p className="text-gray-400">Secure AI-powered identity verification system.</p>
        
        <div className="mt-4 flex justify-center">
          <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold border ${
            serverStatus === 'online' ? 'bg-green-500/10 border-green-500/30 text-green-400' : 
            serverStatus === 'offline' ? 'bg-red-500/10 border-red-500/30 text-red-400' : 
            'bg-gray-500/10 border-gray-500/30 text-gray-400'
          }`}>
            <Server size={12} />
            BACKEND: {serverStatus.toUpperCase()}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-12 items-center">
        <div className="relative glass p-4 group">
          <div className="relative rounded-2xl overflow-hidden shadow-2xl bg-black/20 aspect-video flex items-center justify-center">
            {serverStatus === 'offline' ? (
              <div className="text-center p-8">
                <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4 opacity-50" />
                <p className="text-red-400 font-medium">Backend Offline</p>
                <p className="text-xs text-gray-500 mt-2 italic">Run 'python backend/app.py' to start the server</p>
              </div>
            ) : (
              <Webcam
                audio={false}
                ref={webcamRef}
                screenshotFormat="image/jpeg"
                className="w-full h-auto transform group-hover:scale-[1.01] transition-transform duration-500"
                videoConstraints={{ facingMode: "user" }}
              />
            )}
            
            {/* Overlay indicators */}
            {serverStatus === 'online' && (
              <div className="absolute top-4 right-4 flex gap-2">
                <div className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-2 backdrop-blur-md border ${isDetecting ? 'bg-blue-500/20 border-blue-500/50 text-blue-400' : 'bg-black/40 border-white/20 text-gray-300'}`}>
                  {isDetecting && <Loader2 className="w-3 h-3 animate-spin" />}
                  {isDetecting ? 'ANALYZING' : 'IDLE'}
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-bold backdrop-blur-md border ${autoDetect ? 'bg-green-500/20 border-green-500/50 text-green-400' : 'bg-black/40 border-white/20 text-gray-300'}`}>
                  {autoDetect ? 'AUTO-ON' : 'AUTO-OFF'}
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-wrap gap-4 justify-center">
            <button
              onClick={captureAndRecognize}
              disabled={isDetecting || serverStatus === 'offline'}
              className="btn-primary flex items-center gap-2 px-8 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Search size={20} /> Manual Scan
            </button>
            <button
              onClick={() => setAutoDetect(!autoDetect)}
              disabled={serverStatus === 'offline'}
              className={`btn-secondary flex items-center gap-2 px-8 disabled:opacity-50 ${autoDetect ? 'ring-2 ring-white ring-offset-2 ring-offset-black' : ''}`}
            >
              <RefreshCw className={autoDetect ? 'animate-spin' : ''} size={20} /> 
              {autoDetect ? 'Stop Auto' : 'Start Auto'}
            </button>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass p-8 min-h-[300px]">
            <h3 className="text-xl font-semibold mb-6 flex items-center gap-3">
              <User className="text-blue-400" /> Recognition Results
            </h3>

            {error && (
              <div className={`p-4 rounded-xl border flex flex-col gap-3 mb-6 ${
                error.includes('Model not found') ? 'bg-yellow-500/10 border-yellow-500/30 text-yellow-500' : 'bg-red-500/20 border-red-500/50 text-red-400'
              }`}>
                <div className="flex items-start gap-3">
                  <AlertCircle className="mt-1 flex-shrink-0" />
                  <p className="text-sm font-medium">{error}</p>
                </div>
                {error.includes('Model not found') && (
                  <Link href="/register">
                    <button className="text-xs bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-500 px-3 py-2 rounded-lg border border-yellow-500/30 flex items-center gap-2 w-fit">
                      <UserPlus size={14} /> Go to Registration
                    </button>
                  </Link>
                )}
              </div>
            )}

            <div className="space-y-4">
              <AnimatePresence mode="popLayout">
                {faces.length > 0 ? (
                  faces.map((name, i) => (
                    <motion.div
                      key={`${name}-${i}`}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className={`p-4 rounded-xl border flex items-center justify-between ${name === 'Unknown' ? 'bg-yellow-500/10 border-yellow-500/30' : 'bg-green-500/10 border-green-500/30'}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${name === 'Unknown' ? 'bg-yellow-500/20' : 'bg-green-500/20'}`}>
                          <User className={name === 'Unknown' ? 'text-yellow-400' : 'text-green-400'} />
                        </div>
                        <div>
                          <p className="font-bold text-lg">{name}</p>
                          <p className="text-xs text-gray-400">Identity {name === 'Unknown' ? 'Unverified' : 'Confirmed'}</p>
                        </div>
                      </div>
                      <div className={`text-xs font-bold px-2 py-1 rounded uppercase tracking-wider ${name === 'Unknown' ? 'text-yellow-500' : 'text-green-500'}`}>
                        {name === 'Unknown' ? '???' : 'MATCH'}
                      </div>
                    </motion.div>
                  ))
                ) : (
                  !isDetecting && serverStatus === 'online' && (
                    <div className="text-center py-10 text-gray-600 border-2 border-dashed border-gray-800 rounded-2xl">
                      <Camera size={40} className="mx-auto mb-3 opacity-20" />
                      <p>No faces detected yet.<br/>Please capture a frame.</p>
                    </div>
                  )
                )}
              </AnimatePresence>

              {isDetecting && (
                <div className="flex flex-col items-center justify-center py-10 gap-3">
                  <div className="relative">
                    <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
                    <Search className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-blue-400 w-5 h-5" />
                  </div>
                  <p className="text-blue-400 animate-pulse text-sm font-medium">Scanning for faces...</p>
                </div>
              )}
            </div>
          </div>
          
          <div className="glass p-6 text-sm text-gray-400">
            <h4 className="font-semibold text-gray-200 mb-2">Instructions:</h4>
            <ul className="list-disc list-inside space-y-1">
              <li>Position face clearly within the camera frame.</li>
              <li>Ensure good lighting (avoid backlight).</li>
              <li>Use "Auto Scan" for continuous detection every 2s.</li>
              <li>Unknown? Go to "Register" to add your profile.</li>
            </ul>
          </div>
        </div>
      </div>
    </Layout>
  );
}
