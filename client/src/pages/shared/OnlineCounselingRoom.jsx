import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Loader, ArrowLeft, Video, MessageCircle } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import toast from 'react-hot-toast';

const OnlineCounselingRoom = () => {
  const { id: appointmentId } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(true);
  const jitsiContainerRef = useRef(null);

  useEffect(() => {
    if (!isAuthenticated) {
      toast.error('You must be logged in to join the counseling session');
      navigate('/login');
      return;
    }

    const loadJitsiApi = () => {
      if (window.JitsiMeetExternalAPI) {
        initJitsi();
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://8x8.vc/external_api.js';
      script.async = true;
      script.onload = initJitsi;
      script.onerror = () => {
        toast.error('Failed to load video conferencing system');
        setLoading(false);
      };
      document.body.appendChild(script);
    };

    const initJitsi = () => {
      setLoading(false);
      if (!jitsiContainerRef.current) return;

      const domain = '8x8.vc';
      // Using a unique room name based on the appointment ID
      const roomName = `vpaas-magic-cookie-05b63fc6e8fb474eba497e3a985a6764/muthumuni-counseling-${appointmentId}`;
      
      const options = {
        roomName,
        parentNode: jitsiContainerRef.current,
        userInfo: {
          displayName: user?.name || 'Patient'
        },
        configOverwrite: {
          startWithAudioMuted: false,
          startWithVideoMuted: false,
          prejoinPageEnabled: false,
        },
        interfaceConfigOverwrite: {
          TOOLBAR_BUTTONS: [
            'microphone', 'camera', 'closedcaptions', 'desktop', 'fullscreen',
            'fodeviceselection', 'hangup', 'profile', 'chat', 'recording',
            'livestreaming', 'etherpad', 'sharedvideo', 'settings', 'raisehand',
            'videoquality', 'filmstrip', 'invite', 'feedback', 'stats', 'shortcuts',
            'tileview', 'videobackgroundblur', 'download', 'help', 'mute-everyone', 'security'
          ],
        }
      };

      try {
        const api = new window.JitsiMeetExternalAPI(domain, options);
        return () => api.dispose();
      } catch (err) {
        console.error(err);
      }
    };

    loadJitsiApi();
  }, [appointmentId, isAuthenticated, user, navigate]);

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      {/* Header */}
      <header className="bg-slate-800 border-b border-slate-700 px-6 py-4 flex items-center justify-between z-10">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate(-1)}
            className="text-slate-300 hover:text-white p-2 rounded-full hover:bg-slate-700 transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-emerald-500/20 flex items-center justify-center border border-emerald-500/50">
              <Video className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-white font-semibold leading-tight">Online Counseling Session</h1>
              <p className="text-xs text-slate-400">ID: {appointmentId}</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-xs font-medium text-emerald-400">Connection Secure</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden relative">
        {loading && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-900">
            <Loader className="w-8 h-8 animate-spin text-emerald-500 mb-4" />
            <p className="text-slate-400">Initializing secure counseling room...</p>
          </div>
        )}
        
        {/* Jitsi Container */}
        <div 
          ref={jitsiContainerRef} 
          className="flex-1 h-full w-full bg-black relative z-0" 
        />
        
        {/* Placeholder for custom chat if Jitsi's chat is disabled. (We enabled Jitsi's chat in toolbar instead) */}
      </div>
    </div>
  );
};

export default OnlineCounselingRoom;