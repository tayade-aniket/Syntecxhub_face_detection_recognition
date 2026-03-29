import { useState, useRef, useCallback, useEffect } from 'react';
import Webcam from 'react-webcam';
import Layout from '@/components/Layout';
import { registerPerson, trainModel } from '@/services/api';
import { Camera, UserPlus, RefreshCw, CheckCircle, AlertCircle, Info, Server } from 'lucide-react';

export default function Register() {
  const webcamRef = useRef(null);
  const [name, setName] = useState('');
  const [capturedImages, setCapturedImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [isTrained, setIsTrained] = useState(false);
  const [serverStatus, setServerStatus] = useState('unknown');

  // Check backend health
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
  }, []);

  const capture = useCallback(() => {
    if (capturedImages.length >= 20) return;
    const imageSrc = webcamRef.current.getScreenshot();
    
    if (!imageSrc) return;

    // Convert base64 to File object
    fetch(imageSrc)
      .then(res => res.blob())
      .then(blob => {
        const file = new File([blob], `capture_${capturedImages.length}.jpg`, { type: "image/jpeg" });
        setCapturedImages(prev => [...prev, file]);
      });
  }, [webcamRef, capturedImages]);

  const handleRegister = async () => {
    if (!name || capturedImages.length < 5) {
      setError("Please enter a name and capture at least 5 images.");
      return;
    }

    setError('');
    setLoading(true);
    setStatus('Uploading images...');
    try {
      await registerPerson(name, capturedImages);
      setStatus('Success! Training AI model...');
      await trainModel();
      setStatus('Registration and Training Complete!');
      setIsTrained(true);
      setCapturedImages([]);
      setName('');
    } catch (err) {
      console.error(err);
      const msg = err.response?.data?.detail || err.message || 'Failed to connect to server';
      setError('Registration Error: ' + msg);
      setStatus('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-2">User Registration</h1>
        <p className="text-gray-400 text-sm">Enroll new faces into the recognition database.</p>
        <div className="mt-2 flex justify-center">
          <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold border ${
            serverStatus === 'online' ? 'bg-green-500/10 border-green-500/30 text-green-400' : 
            'bg-red-500/10 border-red-500/30 text-red-400'
          }`}>
            <Server size={10} />
            BACKEND: {serverStatus.toUpperCase()}
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8 items-start">
        <div className="glass p-6">
          <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
            <UserPlus className="text-blue-400" /> Identity Details
          </h2>
          
          <div className="space-y-6">
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. John Doe"
                className="w-full bg-black/50 border border-gray-700 rounded-xl p-3 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              />
            </div>

            <div className="relative rounded-2xl overflow-hidden border border-gray-700 shadow-2xl bg-black/20">
              <Webcam
                audio={false}
                ref={webcamRef}
                screenshotFormat="image/jpeg"
                className="w-full h-auto"
                videoConstraints={{ facingMode: "user" }}
              />
              <div className="absolute bottom-4 left-0 right-0 flex justify-center">
                <button
                  onClick={capture}
                  disabled={capturedImages.length >= 20 || loading || serverStatus === 'offline'}
                  className="bg-white/10 hover:bg-white/20 p-5 rounded-full backdrop-blur-md transition-all border border-white/20 active:scale-90 disabled:opacity-50"
                >
                  <Camera className="w-8 h-8" />
                </button>
              </div>
              {capturedImages.length >= 20 && (
                <div className="absolute top-4 left-0 right-0 flex justify-center">
                  <span className="bg-yellow-500 text-black text-[10px] font-bold px-2 py-1 rounded">MAX IMAGES REACHED</span>
                </div>
              )}
            </div>

            <div className="flex justify-between items-center text-xs text-gray-500 font-medium">
              <span className={capturedImages.length < 5 ? 'text-yellow-500' : 'text-green-500'}>
                {capturedImages.length < 5 ? `Need ${5 - capturedImages.length} more photos` : `${capturedImages.length} photos ready`}
              </span>
              <button 
                onClick={() => setCapturedImages([])}
                className="text-red-400 hover:text-red-300 underline underline-offset-4"
              >
                Reset Captures
              </button>
            </div>

            <button
              onClick={handleRegister}
              disabled={loading || capturedImages.length < 5 || serverStatus === 'offline'}
              className="w-full btn-primary flex items-center justify-center gap-3 py-4 text-lg disabled:opacity-50"
            >
              {loading ? <RefreshCw className="animate-spin" /> : <UserPlus size={22} />}
              {loading ? 'Processing...' : 'Complete Registration'}
            </button>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl flex items-start gap-3 mt-4">
                <AlertCircle className="mt-1 flex-shrink-0" size={18} />
                <p className="text-sm">{error}</p>
              </div>
            )}

            {status && (
              <div className={`p-4 rounded-xl flex items-center gap-3 mt-4 ${status.includes('Error') ? 'bg-red-500/10 text-red-500 border border-red-500/30' : 'bg-green-500/10 text-green-400 border border-green-500/30'}`}>
                {status.includes('Complete') ? <CheckCircle size={20} /> : <div className="w-5 h-5 border-2 border-green-500/30 border-t-green-500 rounded-full animate-spin"></div>}
                <span className="text-sm font-medium">{status}</span>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass p-6 min-h-[400px]">
            <h3 className="text-lg font-medium mb-4 flex items-center gap-2">
              <Info className="text-blue-400" size={18} /> Capture Preview
            </h3>
            <div className="grid grid-cols-4 gap-3">
              {capturedImages.map((img, i) => (
                <div key={i} className="aspect-square rounded-xl overflow-hidden bg-white/5 border border-white/10 relative group">
                  <img src={URL.createObjectURL(img)} alt="captured" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <span className="text-[10px] font-bold text-white">#{i+1}</span>
                  </div>
                </div>
              ))}
              {capturedImages.length === 0 && (
                <div className="col-span-4 h-60 flex flex-col items-center justify-center text-gray-600 border-2 border-dashed border-gray-800 rounded-2xl">
                  <Camera size={40} className="mb-3 opacity-10" />
                  <p className="text-sm">Captures will appear here</p>
                </div>
              )}
            </div>
          </div>

          <div className="glass p-6 text-sm text-gray-400 leading-relaxed">
            <h4 className="font-bold text-gray-200 mb-3 flex items-center gap-2">
              <CheckCircle size={16} className="text-green-500" /> Effective Enrollment:
            </h4>
            <ul className="space-y-2">
              <li className="flex items-start gap-2">
                <span className="text-blue-400 mt-1">•</span>
                <span>Capture at least <strong>5 different angles</strong> of the face.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-400 mt-1">•</span>
                <span>The model will <strong>auto-train</strong> immediately after upload.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-400 mt-1">•</span>
                <span>Wait for the "Registration Complete" message before leaving.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </Layout>
  );
}
