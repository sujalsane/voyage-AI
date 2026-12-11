import React, { useState, useEffect, useRef } from "react";
import { Mic, MicOff, Volume2, VolumeX, X, HelpCircle, ArrowRight, Loader, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { User } from "../types";

// Setup SpeechRecognition interface for TypeScript
declare global {
  interface Window {
    SpeechRecognition?: any;
    webkitSpeechRecognition?: any;
  }
}

interface VoiceAssistantProps {
  user: User | null;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  setSearchType: (type: "flights" | "hotels" | "packages") => void;
  setSearchQuery: (query: string) => void;
}

export default function VoiceAssistant({ user, activeTab, setActiveTab, setSearchType, setSearchQuery }: VoiceAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [language, setLanguage] = useState("en-US"); // default is English, support Hindi (hi-IN) and Gujarati (gu-IN)
  
  const [transcript, setTranscript] = useState("");
  const [chatLog, setChatLog] = useState<{ sender: "user" | "assistant"; text: string }[]>([
    { sender: "assistant", text: "Namaste! Welcome to Voyage AI. I can guide you through premium flights, stays, or itineraries in English, Hindi, or Gujarati. How can I assist your journey today?" }
  ]);
  const [loading, setLoading] = useState(false);

  const recognitionRef = useRef<any>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const speakingUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Auto-scroll to end of chat logs
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatLog, loading]);

  // Clean up synthesis on unmount
  useEffect(() => {
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = language;

      recognition.onstart = () => {
        setIsListening(true);
        setTranscript("");
        // Cancel any active TTS speech so we don't listen to ourselves or have overlaps
        if (window.speechSynthesis) {
          window.speechSynthesis.cancel();
          setIsSpeaking(false);
        }
      };

      recognition.onresult = (event: any) => {
        const text = event.results[0][0].transcript;
        if (text) {
          handleUserVoiceInput(text);
        }
      };

      recognition.onerror = (event: any) => {
        console.error("Speech Recognition Error:", event.error);
        setIsListening(false);
        if (event.error === "not-allowed") {
          setChatLog((prev) => [
            ...prev,
            {
              sender: "assistant",
              text: "🎤 Microphone access is restricted or blocked. To use voice commands:\n\n1. Click the 'Open in New Tab' button in the top-right of the preview window to bypass secure iframe restrictions.\n2. Ensure your browser is allowed to access the microphone.\n\nIn the meantime, feel free to type your requests in the chat box below!"
            }
          ]);
        } else {
          setChatLog((prev) => [
            ...prev,
            {
              sender: "assistant",
              text: `I couldn't hear that clearly (Speech error: ${event.error}). Please try again or type your query below.`
            }
          ]);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, [language]);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Voice speech recognition is not supported in this browser. Please try Chrome, Safari, or Edge.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      try {
        // Ensure language is synced before starting
        recognitionRef.current.lang = language;
        recognitionRef.current.start();
      } catch (err) {
        console.error("Failed to start voice recognition:", err);
      }
    }
  };

  // Convert Text to Speech (TTS)
  const speakText = (text: string) => {
    if (!ttsEnabled || !window.speechSynthesis) return;

    // Cancel current speech
    window.speechSynthesis.cancel();

    // Clean text of markdown/asterisks for clean speech
    const cleanText = text.replace(/[*#_~`\[\]()]/g, "");

    const utterance = new SpeechSynthesisUtterance(cleanText);
    
    // Choose voice based on selected language
    if (language.startsWith("hi")) {
      utterance.lang = "hi-IN";
    } else if (language.startsWith("gu")) {
      utterance.lang = "gu-IN";
    } else {
      utterance.lang = "en-US";
    }

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    speakingUtteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  // Process user text input
  const handleUserVoiceInput = async (userInput: string) => {
    if (!userInput.trim()) return;

    // Add user input to log
    setChatLog((prev) => [...prev, { sender: "user", text: userInput }]);
    setLoading(true);

    try {
      // Build conversation session memory from chat log
      const historySummary = chatLog.slice(-6).map(log => ({
        role: log.sender === "user" ? "user" : "model",
        parts: [{ text: log.text }]
      }));

      const response = await fetch("/api/voice-assistant/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userInput,
          history: historySummary,
          currentTab: activeTab,
          userProfile: user ? { name: user.name, email: user.email } : null
        }),
      });

      if (!response.ok) {
        try {
          const errData = await response.json();
          if (errData && errData.response) {
            setChatLog((prev) => [...prev, { sender: "assistant", text: errData.response }]);
            speakText(errData.response);
            return;
          }
        } catch (_) {}
        throw new Error("Voice synthesis failure");
      }

      const data = await response.json();
      const botResponse = data.response || "No response received.";

      // Add to chat log
      setChatLog((prev) => [...prev, { sender: "assistant", text: botResponse }]);
      
      // Speak the response aloud
      speakText(botResponse);

      // Handle structural navigation or search actions
      if (data.action && data.action.type !== "none") {
        const { type, target, query } = data.action;

        if (type === "navigate") {
          if (target === "flights") {
            setSearchType("flights");
            setActiveTab("search-flights");
          } else if (target === "hotels") {
            setSearchType("hotels");
            setActiveTab("search-hotels");
          } else if (target === "packages") {
            setSearchType("packages");
            setActiveTab("search-packages");
          } else if (target === "planner") {
            setActiveTab("planner");
          } else if (target === "dashboard") {
            setActiveTab("dashboard");
          } else if (target === "home") {
            setActiveTab("landing");
          }
        } else if (type === "search") {
          const searchTab = target === "flights" ? "flights" : target === "hotels" ? "hotels" : "packages";
          setSearchType(searchTab);
          if (query) {
            setSearchQuery(query);
          }
          setActiveTab(`search-${searchTab}`);
        }
      }

    } catch (err) {
      console.error(err);
      const errText = "I encountered an issue processing your travel inquiry. Please verify network settings.";
      setChatLog((prev) => [...prev, { sender: "assistant", text: errText }]);
      speakText(errText);
    } finally {
      setLoading(false);
    }
  };

  const clearSession = () => {
    setChatLog([
      { sender: "assistant", text: "Session reset. I'm ready to plan your next elite getaway. Try speaking to me in Hindi, Gujarati, or English!" }
    ]);
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end" id="voice-assistant-hub">
      
      {/* 1. Expandable Conversation Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            className="w-[90vw] sm:w-[420px] h-[520px] rounded-2xl border border-stone-200 bg-white shadow-2xl flex flex-col overflow-hidden mb-4"
            id="voice-assistant-card"
          >
            {/* Header */}
            <div className="bg-stone-900 text-stone-50 px-5 py-4 flex items-center justify-between border-b border-stone-800 shrink-0">
              <div className="flex items-center space-x-2.5">
                <span className={`h-2.5 w-2.5 rounded-full ${isSpeaking ? "bg-teal-400 animate-ping" : isListening ? "bg-red-500 animate-pulse" : "bg-teal-500"}`} />
                <div>
                  <h4 className="font-serif text-sm font-bold tracking-wide flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-teal-400" />
                    Voyage AI Voice Companion
                  </h4>
                  <p className="text-[10px] text-stone-400 font-semibold">Bespoke Travel Concierge</p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                {/* Clear chat button */}
                <button
                  onClick={clearSession}
                  className="p-1 text-stone-400 hover:text-stone-200 text-[10px] uppercase tracking-wider font-bold"
                  title="Reset conversation"
                >
                  Reset
                </button>
                {/* TTS speaker toggle */}
                <button
                  onClick={() => {
                    setTtsEnabled(!ttsEnabled);
                    if (isSpeaking) {
                      window.speechSynthesis.cancel();
                      setIsSpeaking(false);
                    }
                  }}
                  className="p-1.5 rounded-lg hover:bg-stone-800 text-stone-400 hover:text-stone-200 cursor-pointer"
                  title={ttsEnabled ? "Mute Voice Output" : "Unmute Voice Output"}
                >
                  {ttsEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                </button>
                {/* Close Button */}
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-stone-800 text-stone-400 hover:text-stone-200 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Conversation Log Feed */}
            <div className="flex-1 overflow-y-auto p-4 bg-stone-50/50 space-y-4" id="voice-chat-feed">
              {chatLog.map((log, idx) => (
                <div
                  key={idx}
                  className={`flex ${log.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                      log.sender === "user"
                        ? "bg-stone-900 text-stone-50 rounded-br-none"
                        : "bg-white text-stone-800 border border-stone-200 rounded-bl-none shadow-xs"
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{log.text}</p>
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex justify-start">
                  <div className="bg-white border border-stone-200 rounded-2xl rounded-bl-none px-4 py-3 text-xs text-stone-400 flex items-center space-x-2 shadow-xs">
                    <Loader className="h-3 w-3 animate-spin text-teal-700" />
                    <span>Curation in progress...</span>
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Visualizer & Quick Guidelines */}
            <div className="p-4 bg-white border-t border-stone-100 shrink-0">
              {/* Language Selector */}
              <div className="flex items-center justify-between text-[11px] mb-3">
                <span className="text-stone-400 font-bold uppercase tracking-wider">Interaction Language</span>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="rounded-lg border border-stone-200 bg-stone-50 p-1 text-[11px] text-stone-700 font-semibold focus:outline-none cursor-pointer"
                  id="assistant-lang-selector"
                >
                  <option value="en-US">English (Global)</option>
                  <option value="hi-IN">Hindi (हिन्दी)</option>
                  <option value="gu-IN">Gujarati (ગુજરાતી)</option>
                </select>
              </div>

              {/* Speech Input Box */}
              <div className="flex items-center space-x-2">
                <button
                  onClick={toggleListening}
                  className={`flex items-center justify-center rounded-xl py-3 px-4 text-xs font-semibold flex-1 transition-all cursor-pointer ${
                    isListening
                      ? "bg-red-50 text-red-700 border border-red-200 animate-pulse"
                      : "bg-teal-50 text-teal-900 border border-teal-100 hover:bg-teal-100"
                  }`}
                  id="assistant-push-to-talk"
                >
                  <Mic className={`h-4 w-4 mr-2 ${isListening ? "text-red-600" : "text-teal-700"}`} />
                  <span>{isListening ? "Listening... Speak Now" : "Speak to Assistant"}</span>
                </button>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const form = e.target as HTMLFormElement;
                    const input = form.elements.namedItem("text-input") as HTMLInputElement;
                    if (input.value.trim()) {
                      handleUserVoiceInput(input.value);
                      input.value = "";
                    }
                  }}
                  className="flex space-x-1 items-center"
                >
                  <input
                    name="text-input"
                    type="text"
                    placeholder="Type..."
                    className="w-24 rounded-xl border border-stone-200 px-2.5 py-2 text-xs focus:outline-none focus:border-stone-400 focus:w-48 transition-all"
                  />
                  <button
                    type="submit"
                    className="p-2 rounded-xl bg-stone-900 text-white hover:bg-stone-800 cursor-pointer"
                    aria-label="Send text"
                  >
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </form>
              </div>

              {/* Soundwaves visualizer ring */}
              {isSpeaking && (
                <div className="flex justify-center items-center space-x-1 mt-3 py-1" id="audio-wavebars">
                  {[1, 2, 3, 4, 5, 6, 7].map((bar) => (
                    <span
                      key={bar}
                      className="w-1 bg-teal-600 rounded-full animate-bounce"
                      style={{
                        height: `${Math.floor(Math.random() * 12) + 8}px`,
                        animationDelay: `${bar * 0.15}s`,
                        animationDuration: "0.8s"
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Round floating action button with logo styling */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="h-14 w-14 rounded-full bg-stone-950 text-white shadow-2xl flex items-center justify-center border-2 border-teal-500 relative cursor-pointer group"
        aria-label="Toggle Voice Assistant"
        id="btn-voice-assistant-logo"
      >
        {/* Pulsing glow if active or speech is processing */}
        {isListening || isSpeaking ? (
          <span className="absolute inset-0 rounded-full bg-teal-400/30 animate-ping" />
        ) : (
          <span className="absolute inset-0 rounded-full bg-teal-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        )}

        {isListening ? (
          <Mic className="h-6 w-6 text-red-500" />
        ) : isSpeaking ? (
          <Volume2 className="h-6 w-6 text-teal-400 animate-pulse" />
        ) : (
          <Sparkles className="h-6 w-6 text-teal-400" />
        )}

        {/* Small badge to denote multilingual */}
        <span className="absolute -top-1 -left-1 text-[8px] font-bold bg-teal-500 text-white rounded px-1.5 py-0.5 shadow-md">
          AI VOICE
        </span>
      </motion.button>

    </div>
  );
}
