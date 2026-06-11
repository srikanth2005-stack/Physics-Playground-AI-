import React, { useEffect, useRef, useState } from 'react'
import { voiceManager, VoiceSettings } from '../utils/voiceManager'

interface Message {
  role: 'user' | 'assistant'
  content: string
  timestamp?: string
}

const SUGGESTIONS_MAP: Record<string, string[]> = {
  friction: [
    'What is friction?',
    'Why is static friction larger than kinetic?',
    'How is normal force calculated?'
  ],
  gravity: [
    'Explain gravity.',
    'Explain acceleration due to gravity.',
    'Explain free fall.'
  ],
  'solar system': [
    'Explain Kepler\'s Third Law.',
    'Why do planets closer to the Sun move faster?',
    'What is orbital eccentricity?'
  ],
  solar: [
    'Explain Kepler\'s Third Law.',
    'Why do planets closer to the Sun move faster?',
    'What is orbital eccentricity?'
  ],
  planets: [
    'Explain planets.',
    'Compare planet sizes.',
    'Explain planetary atmospheres.'
  ],
  stars: [
    'Explain stellar classification.',
    'How does a star\'s mass affect its lifespan?',
    'What are pulsar jets?'
  ],
  blackholes: [
    'Explain event horizon.',
    'Explain singularity.',
    'Explain gravitational lensing.'
  ],
  'black holes': [
    'Explain event horizon.',
    'Explain singularity.',
    'Explain gravitational lensing.'
  ],
  satellites: [
    'What is a geostationary orbit?',
    'Calculate orbital period of the ISS.',
    'What is escape velocity?'
  ]
}

export default function AIChat({ topic, autoQuestion }: { topic: string; autoQuestion?: string }) {
  const [messages, setMessages] = useState<Message[]>([])
  const [inputValue, setInputValue] = useState('')
  const [loading, setLoading] = useState(false)
  const [ttsSupported] = useState(() => 'speechSynthesis' in window)
  
  // Voice Synthesis & Settings States
  const [showSettings, setShowSettings] = useState(false)
  const [settings, setSettings] = useState<VoiceSettings>(() => voiceManager.getSettings())
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  
  // Speech Recognition States
  const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
  const [recognitionSupported] = useState(() => !!SpeechRecognition)
  const [isListening, setIsListening] = useState(false)
  const recognitionRef = useRef<any>(null)
  
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Sync settings and voices list
  useEffect(() => {
    const unsubscribe = voiceManager.registerListener((s) => setSettings(s))
    setVoices(voiceManager.getVoices())
    
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const updateVoices = () => {
        setVoices(voiceManager.getVoices())
      }
      window.speechSynthesis.addEventListener('voiceschanged', updateVoices)
      return () => {
        unsubscribe()
        window.speechSynthesis.removeEventListener('voiceschanged', updateVoices)
      }
    }
    return () => unsubscribe()
  }, [])

  // Auto-speak new assistant responses
  useEffect(() => {
    if (messages.length > 0) {
      const lastMsg = messages[messages.length - 1]
      if (lastMsg.role === 'assistant') {
        voiceManager.speak(lastMsg.content)
      }
    }
  }, [messages])

  // Fetch initial message on topic change
  useEffect(() => {
    const initialMessage = {
      role: 'assistant' as const,
      content: `Hello! I'm your AI Tutor for ${topic}. Ask me anything about this topic, or select a suggested question below, and I'll help you learn!`
    }
    setMessages([initialMessage])
  }, [topic])

  // Speech Recognition Init
  useEffect(() => {
    if (recognitionSupported) {
      const rec = new SpeechRecognition()
      rec.continuous = false
      rec.interimResults = false
      rec.lang = 'en-US'

      rec.onstart = () => setIsListening(true)
      rec.onend = () => setIsListening(false)
      rec.onerror = () => setIsListening(false)
      rec.onresult = (e: any) => {
        const transcript = e.results[0][0].transcript
        if (transcript && transcript.trim()) {
          setInputValue(transcript)
          submitDirectMessage(transcript)
        }
      }
      recognitionRef.current = rec
    }
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort()
      }
    }
  }, [recognitionSupported, topic])

  // Trigger auto question from quiz
  useEffect(() => {
    if (autoQuestion && autoQuestion.trim()) {
      submitDirectMessage(autoQuestion)
    }
  }, [autoQuestion, topic])

  const submitDirectMessage = async (text: string) => {
    if (!text.trim()) return
    const userMessage: Message = {
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString()
    }
    setMessages((prev) => [...prev, userMessage])
    setInputValue('')
    setLoading(true)

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, topic })
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`AI response error ${response.status}: ${errorText}`)
      }

      const data = await response.json()

      const aiMessage: Message = {
        role: 'assistant',
        content: data.reply,
        timestamp: new Date().toLocaleTimeString()
      }
      setMessages((prev) => [...prev, aiMessage])
    } catch (err) {
      console.error('Chat error:', err)
      const errorMessage: Message = {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please check the backend server. See console for details.'
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setLoading(false)
    }
  }

  const handleSendMessage = () => {
    submitDirectMessage(inputValue)
  }

  const handleSuggestionClick = (suggestion: string) => {
    if (loading) return
    submitDirectMessage(suggestion)
  }

  const toggleListening = () => {
    if (!recognitionRef.current) return
    if (isListening) {
      recognitionRef.current.stop()
    } else {
      recognitionRef.current.start()
    }
  }

  const handleTextToSpeech = (text: string) => {
    if (!ttsSupported) return
    if (voiceManager.isSpeaking() && !voiceManager.isPaused()) {
      voiceManager.stop()
    } else {
      voiceManager.speak(text)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const getSuggestions = () => {
    const normalizedTopic = topic.toLowerCase()
    
    if (SUGGESTIONS_MAP[normalizedTopic]) {
      return SUGGESTIONS_MAP[normalizedTopic]
    }
    
    const planetList = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']
    if (planetList.includes(normalizedTopic)) {
      return [
        `Tell me about ${topic}'s atmosphere.`,
        `What is the gravity on ${topic}?`,
        `How far is ${topic} from the Sun?`
      ]
    }
    
    const starList = ['red_dwarf', 'yellow_dwarf', 'red_giant', 'blue_giant', 'supergiant', 'neutron_star']
    if (starList.includes(normalizedTopic)) {
      const prettyName = topic.replace('_', ' ')
      return [
        `Explain the core fusion of a ${prettyName}.`,
        `What is the lifespan of a ${prettyName}?`,
        `What classification is a ${prettyName}?`
      ]
    }
    
    return [
      `Tell me more about ${topic}.`,
      `What are the main formulas for ${topic}?`,
      `Explain the real-world applications of ${topic}.`
    ]
  }

  return (
    <aside className="ai-chat-panel">
      <div className="chat-header" style={{ flexDirection: 'column', gap: '8px', alignItems: 'stretch' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
          <h3>AI Tutor</h3>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <span className="topic-badge">{topic}</span>
            <button 
              className="lab-btn" 
              style={{ padding: '2px 8px', fontSize: '0.75rem' }}
              onClick={() => setShowSettings(!showSettings)}
            >
              ⚙️ Voice Settings
            </button>
          </div>
        </div>

        {showSettings && (
          <div 
            className="speech-settings-drawer"
            style={{ 
              padding: '12px', 
              background: 'rgba(0, 0, 0, 0.4)', 
              borderRadius: '12px', 
              border: '1px solid rgba(255, 255, 255, 0.1)',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              fontSize: '0.8rem',
              color: '#d1d5db',
              marginTop: '4px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label style={{ margin: 0, fontWeight: 'bold' }}>Mute Voice</label>
              <button 
                className="lab-btn" 
                style={{ padding: '2px 8px', fontSize: '0.75rem' }}
                onClick={() => voiceManager.updateSettings({ muted: !settings.muted })}
              >
                {settings.muted ? '🔇 Muted' : '🔊 Active'}
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <label style={{ margin: 0 }}>Volume</label>
                <span>{Math.round(settings.volume * 100)}%</span>
              </div>
              <input 
                type="range" 
                min={0} 
                max={1.0} 
                step={0.05} 
                value={settings.volume} 
                onChange={(e) => voiceManager.updateSettings({ volume: Number(e.target.value) })}
                style={{ width: '100%', cursor: 'pointer' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <label style={{ margin: 0 }}>Speaking Speed</label>
                <span>{settings.rate.toFixed(2)}x</span>
              </div>
              <input 
                type="range" 
                min={0.5} 
                max={2.0} 
                step={0.05} 
                value={settings.rate} 
                onChange={(e) => voiceManager.updateSettings({ rate: Number(e.target.value) })}
                style={{ width: '100%', cursor: 'pointer' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label style={{ margin: 0 }}>Voice Select</label>
              <select 
                value={settings.voiceName || voiceManager.getBestVoiceName()}
                onChange={(e) => voiceManager.updateSettings({ voiceName: e.target.value })}
                style={{ 
                  background: 'rgba(0,0,0,0.6)', 
                  color: 'white', 
                  border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: '6px',
                  padding: '4px 6px',
                  fontSize: '0.75rem',
                  cursor: 'pointer'
                }}
              >
                {voices.map((v, i) => (
                  <option key={i} value={v.name}>{v.name} ({v.lang})</option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255, 255, 255, 0.1)', paddingTop: '6px', marginTop: '2px' }}>
              <label style={{ margin: 0, fontWeight: 'bold' }}>Auto-Narration</label>
              <button 
                className="lab-btn" 
                style={{ padding: '2px 8px', fontSize: '0.75rem', background: settings.autoNarration ? '#10b981' : '#475569' }}
                onClick={() => voiceManager.updateSettings({ autoNarration: !settings.autoNarration })}
              >
                {settings.autoNarration ? 'ON' : 'OFF'}
              </button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label style={{ margin: 0, fontWeight: 'bold', color: '#f472b6' }}>Presentation Mode</label>
              <button 
                className="lab-btn" 
                style={{ padding: '2px 8px', fontSize: '0.75rem', background: settings.presentationMode ? '#ec4899' : '#475569' }}
                onClick={() => voiceManager.updateSettings({ presentationMode: !settings.presentationMode })}
              >
                {settings.presentationMode ? 'ON' : 'OFF'}
              </button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label style={{ margin: 0, fontWeight: 'bold', color: '#38bdf8' }}>Voice Quiz Mode</label>
              <button 
                className="lab-btn" 
                style={{ padding: '2px 8px', fontSize: '0.75rem', background: settings.voiceQuizMode ? '#0284c7' : '#475569' }}
                onClick={() => voiceManager.updateSettings({ voiceQuizMode: !settings.voiceQuizMode })}
              >
                {settings.voiceQuizMode ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="chat-messages">
        {messages.map((msg, idx) => (
          <div key={idx} className={`message message-${msg.role}`}>
            <div className="message-avatar">
              {msg.role === 'user' ? '👤' : '🤖'}
            </div>
            <div className="message-content">
              <p>{msg.content}</p>
              {msg.role === 'assistant' && (
                <button
                  className="tts-btn"
                  onClick={() => handleTextToSpeech(msg.content)}
                  title={voiceManager.isSpeaking() ? 'Stop' : 'Listen'}
                  disabled={!ttsSupported}
                >
                  {voiceManager.isSpeaking() ? '⏸' : '🔊'}
                </button>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="message message-assistant">
            <div className="message-avatar">🤖</div>
            <div className="message-content">
              <p className="typing-indicator">AI is thinking...</p>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="suggested-questions-container">
        {getSuggestions().map((suggestion, idx) => (
          <button
            key={idx}
            className="suggested-pill"
            onClick={() => handleSuggestionClick(suggestion)}
            disabled={loading}
          >
            {suggestion}
          </button>
        ))}
      </div>

      <div className="chat-input-area" style={{ gap: '10px' }}>
        <textarea
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Ask me a question..."
          className="chat-input"
          disabled={loading}
          rows={3}
        />
        <div style={{ display: 'flex', gap: '8px' }}>
          {recognitionSupported && (
            <button
              onClick={toggleListening}
              className="lab-btn"
              style={{
                flex: 1,
                background: isListening ? '#ef4444' : 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                color: 'white',
                fontWeight: 'bold',
                animation: isListening ? 'pulse 1.5s infinite' : 'none'
              }}
              title={isListening ? 'Stop Listening' : 'Speak Question'}
            >
              {isListening ? '🎙️ Listening...' : '🎤 Speak'}
            </button>
          )}
          <button
            onClick={handleSendMessage}
            disabled={loading || !inputValue.trim()}
            className="send-btn"
            style={{ flex: 1 }}
          >
            {loading ? '...' : 'Send'}
          </button>
        </div>
      </div>
    </aside>
  )
}
