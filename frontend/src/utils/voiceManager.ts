export interface VoiceSettings {
  volume: number;
  rate: number;
  voiceName: string;
  muted: boolean;
  autoNarration: boolean;
  presentationMode: boolean;
  voiceQuizMode: boolean;
}

const DEFAULT_SETTINGS: VoiceSettings = {
  volume: 0.9,
  rate: 1.0,
  voiceName: '',
  muted: false,
  autoNarration: true,
  presentationMode: false,
  voiceQuizMode: true,
};

class VoiceManager {
  private settings: VoiceSettings = { ...DEFAULT_SETTINGS };
  private activeUtterance: SpeechSynthesisUtterance | null = null;
  private currentOnEnd: (() => void) | null = null;
  private settingsChangeListeners: Array<(s: VoiceSettings) => void> = [];

  constructor() {
    this.loadSettings();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = () => {
        if (!this.settings.voiceName) {
          const bestVoice = this.getBestVoiceName();
          if (bestVoice) {
            this.updateSettings({ voiceName: bestVoice });
          }
        }
      };
    }
    if (typeof document !== 'undefined') {
      document.addEventListener('fullscreenchange', () => {
        if (!document.fullscreenElement && this.settings.presentationMode) {
          this.updateSettings({ presentationMode: false });
        }
      });
    }
  }

  private loadSettings() {
    if (typeof window === 'undefined') return;
    try {
      const stored = localStorage.getItem('cosmic_voice_settings');
      if (stored) {
        this.settings = { ...DEFAULT_SETTINGS, ...JSON.parse(stored) };
      }
    } catch (e) {
      console.error('Failed to load voice settings:', e);
    }
  }

  public saveSettings() {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem('cosmic_voice_settings', JSON.stringify(this.settings));
      this.notifyListeners();
    } catch (e) {
      console.error('Failed to save voice settings:', e);
    }
  }

  public registerListener(listener: (s: VoiceSettings) => void) {
    this.settingsChangeListeners.push(listener);
    // call immediately with current settings
    listener(this.settings);
    return () => {
      this.settingsChangeListeners = this.settingsChangeListeners.filter(l => l !== listener);
    };
  }

  private notifyListeners() {
    this.settingsChangeListeners.forEach(l => l(this.settings));
  }

  public getSettings(): VoiceSettings {
    return this.settings;
  }

  public updateSettings(updates: Partial<VoiceSettings>) {
    const prevPresentation = this.settings.presentationMode;
    this.settings = { ...this.settings, ...updates };
    
    // If presentation mode turned on, force autoNarration ON and voiceQuizMode ON
    if (updates.presentationMode === true) {
      this.settings.autoNarration = true;
      this.settings.voiceQuizMode = true;
    }

    this.saveSettings();

    // Trigger HTML fullscreen or styling checks if presentationMode toggled
    if (updates.presentationMode !== undefined && updates.presentationMode !== prevPresentation) {
      this.applyPresentationModeDOM();
    }
  }

  public applyPresentationModeDOM() {
    if (typeof document === 'undefined') return;
    const root = document.querySelector('.app-root');
    if (root) {
      if (this.settings.presentationMode) {
        root.classList.add('presentation-mode');
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch((err) => {
            console.warn('Failed to enter fullscreen:', err);
          });
        }
      } else {
        root.classList.remove('presentation-mode');
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        }
      }
    }
  }

  public getVoices(): SpeechSynthesisVoice[] {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
    return window.speechSynthesis.getVoices();
  }

  public getBestVoiceName(): string {
    const voices = this.getVoices();
    // Prefer Google US English
    const googleUS = voices.find(v => v.name.includes('Google US English') && v.lang.startsWith('en'));
    if (googleUS) return googleUS.name;
    // Prefer Microsoft Zira / David
    const msZira = voices.find(v => v.name.includes('Zira') && v.lang.startsWith('en'));
    if (msZira) return msZira.name;
    // Any Google English voice
    const googleEn = voices.find(v => v.name.includes('Google') && v.lang.startsWith('en'));
    if (googleEn) return googleEn.name;
    // Any English voice
    const enVoice = voices.find(v => v.lang.startsWith('en'));
    if (enVoice) return enVoice.name;
    // First available voice
    if (voices.length > 0) return voices[0].name;
    return '';
  }

  public stop() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      if (this.currentOnEnd) {
        this.currentOnEnd();
        this.currentOnEnd = null;
      }
      this.activeUtterance = null;
    }
  }

  public pause() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.pause();
    }
  }

  public resume() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.resume();
    }
  }

  public isSpeaking(): boolean {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
    return window.speechSynthesis.speaking;
  }

  public isPaused(): boolean {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
    return window.speechSynthesis.paused;
  }

  public speak(
    text: string,
    onStart?: () => void,
    onEnd?: () => void,
    onError?: (err: any) => void
  ) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      if (onError) onError('Speech synthesis not supported');
      return;
    }

    this.stop(); // Stop any active speech

    if (this.settings.muted) {
      if (onStart) onStart();
      if (onEnd) onEnd();
      return;
    }

    // Clean text: strip markdown characters
    const cleanText = text
      .replace(/[\*\#\_]/g, '') // remove markdown symbols
      .replace(/\$\$?[^\$]+\$\$?/g, '') // remove math blocks
      .replace(/➔/g, 'launch')
      .replace(/☄️|🛷|🪂|🪐|🌍|☀️|🕳️|🛰️|🤖|🏆|👤|✓|✗|📄|💬|⏸|🔊/g, ''); // remove emojis

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.volume = this.settings.volume;
    utterance.rate = this.settings.rate;

    const voices = this.getVoices();
    let nameToUse = this.settings.voiceName;
    if (!nameToUse) {
      nameToUse = this.getBestVoiceName();
    }

    if (nameToUse) {
      const selectedVoice = voices.find(v => v.name === nameToUse);
      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }
    }

    this.currentOnEnd = onEnd || null;

    utterance.onstart = () => {
      if (onStart) onStart();
    };

    utterance.onend = () => {
      if (this.currentOnEnd === onEnd) {
        if (onEnd) onEnd();
        this.currentOnEnd = null;
      }
      this.activeUtterance = null;
    };

    utterance.onerror = (e) => {
      if (e.error !== 'interrupted') {
        if (onError) onError(e);
      }
      if (this.currentOnEnd === onEnd) {
        if (onEnd) onEnd();
        this.currentOnEnd = null;
      }
      this.activeUtterance = null;
    };

    this.activeUtterance = utterance;
    window.speechSynthesis.speak(utterance);
  }
}

export const voiceManager = new VoiceManager();
