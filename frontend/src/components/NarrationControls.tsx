import React, { useState, useEffect } from 'react'
import { voiceManager, VoiceSettings } from '../utils/voiceManager'

interface NarrationControlsProps {
  text: string;
}

export default function NarrationControls({ text }: NarrationControlsProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [settings, setSettings] = useState<VoiceSettings>(() => voiceManager.getSettings());

  // Listen for voice setting changes
  useEffect(() => {
    const unsubscribe = voiceManager.registerListener((newSettings) => {
      setSettings(newSettings);
    });
    return () => unsubscribe();
  }, []);

  // When text changes or settings change, handle auto-play
  useEffect(() => {
    if (text) {
      if (settings.autoNarration && !settings.muted) {
        handlePlay();
      } else {
        setIsPlaying(false);
        setIsPaused(false);
        voiceManager.stop();
      }
    }
    return () => {
      voiceManager.stop();
    };
  }, [text, settings.autoNarration, settings.muted]);

  const handlePlay = () => {
    setIsPlaying(true);
    setIsPaused(false);
    voiceManager.speak(
      text,
      () => {
        setIsPlaying(true);
        setIsPaused(false);
      },
      () => {
        setIsPlaying(false);
        setIsPaused(false);
      },
      () => {
        setIsPlaying(false);
        setIsPaused(false);
      }
    );
  };

  const handlePauseResume = () => {
    if (isPaused) {
      voiceManager.resume();
      setIsPaused(false);
      setIsPlaying(true);
    } else {
      voiceManager.pause();
      setIsPaused(true);
      setIsPlaying(false);
    }
  };

  const handleReplay = () => {
    handlePlay();
  };

  const toggleMute = () => {
    voiceManager.updateSettings({ muted: !settings.muted });
  };

  return (
    <div 
      className="narration-controls" 
      style={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: '12px', 
        margin: '12px 0',
        padding: '8px 12px',
        background: 'rgba(255, 255, 255, 0.05)',
        borderRadius: '12px',
        border: '1px solid rgba(255, 255, 255, 0.08)'
      }}
    >
      <button 
        onClick={toggleMute}
        style={{ 
          background: 'transparent', 
          border: 'none', 
          fontSize: '1.4rem', 
          cursor: 'pointer',
          padding: 0,
          margin: 0,
          display: 'flex',
          alignItems: 'center'
        }}
        title={settings.muted ? "Unmute Narration" : "Mute Narration"}
      >
        {settings.muted ? '🔇' : '🔊'}
      </button>

      <div style={{ display: 'flex', gap: '8px' }}>
        <button
          onClick={handlePlay}
          className="lab-btn"
          style={{ padding: '6px 12px', fontSize: '0.8rem', minWidth: '70px', display: 'flex', alignItems: 'center', gap: '4px' }}
        >
          ▶️ Play
        </button>
        <button
          onClick={handlePauseResume}
          disabled={!isPlaying && !isPaused}
          className="lab-btn"
          style={{ padding: '6px 12px', fontSize: '0.8rem', minWidth: '80px' }}
        >
          {isPaused ? 'Resume' : 'Pause'}
        </button>
        <button
          onClick={handleReplay}
          className="lab-btn"
          style={{ padding: '6px 12px', fontSize: '0.8rem' }}
        >
          🔄 Replay
        </button>
      </div>
    </div>
  );
}
