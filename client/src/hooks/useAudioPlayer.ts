import { useState, useEffect, useRef, useCallback } from 'react';
import { ParsedSentence } from '@/lib/sentenceParser';
import { apiRequest } from '@/lib/queryClient';

export interface AudioPlayerState {
  isPlaying: boolean;
  currentSentenceId: string | null;
  availableVoices: SpeechSynthesisVoice[];
  selectedVoice: SpeechSynthesisVoice | null;
  selectedVoiceModelId: string | null;
  playbackSpeed: number;
  progress: number;
}

export interface AudioPlayerActions {
  play: (sentences: ParsedSentence[]) => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  seek: (sentenceId: string) => void;
  setSpeed: (speed: number) => void;
  setVoice: (voiceName: string) => void;
  setVoiceModel: (voiceId: string | null) => void;
}

export interface UseAudioPlayerOptions {
  onSentenceChange?: (sentenceId: string | null) => void;
  onEnd?: () => void;
  onError?: (error: Error) => void;
  onTTSFallback?: (reason: string) => void;
}

export function useAudioPlayer(options: UseAudioPlayerOptions = {}) {
  const { onSentenceChange, onEnd, onError, onTTSFallback } = options;

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSentenceId, setCurrentSentenceId] = useState<string | null>(null);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [selectedVoiceModelId, setSelectedVoiceModelId] = useState<string | null>(null);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [progress, setProgress] = useState(0);

  const sentencesRef = useRef<ParsedSentence[]>([]);
  const currentIndexRef = useRef<number>(0);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);
  const isPausedRef = useRef(false);
  const playbackIdRef = useRef(0);

  useEffect(() => {
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      setAvailableVoices(voices);
      
      if (voices.length > 0 && !selectedVoice) {
        const defaultVoice = voices.find(v => v.lang.startsWith('en')) || voices[0];
        setSelectedVoice(defaultVoice);
      }
    };

    loadVoices();
    
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    return () => {
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, [selectedVoice]);

  const updateCurrentSentence = useCallback((sentenceId: string | null) => {
    setCurrentSentenceId(sentenceId);
    if (onSentenceChange) {
      onSentenceChange(sentenceId);
    }
  }, [onSentenceChange]);

  const updateProgress = useCallback(() => {
    if (sentencesRef.current.length === 0) {
      setProgress(0);
      return;
    }
    
    const progressValue = (currentIndexRef.current / sentencesRef.current.length) * 100;
    setProgress(Math.min(100, Math.max(0, progressValue)));
  }, []);

  const speakSentenceBrowser = useCallback((sentence: ParsedSentence, index: number) => {
    const utterance = new SpeechSynthesisUtterance(sentence.text);

    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }
    utterance.rate = playbackSpeed;

    const currentPlaybackId = playbackIdRef.current;

    utterance.onstart = () => {
      setIsPlaying(true);
      updateCurrentSentence(sentence.id);
      updateProgress();
    };

    utterance.onend = () => {
      if (currentPlaybackId !== playbackIdRef.current) {
        return;
      }
      
      if (!isPausedRef.current) {
        currentIndexRef.current = index + 1;
        updateProgress();
        speakSentence(index + 1);
      }
    };

    utterance.onerror = (event) => {
      if (currentPlaybackId !== playbackIdRef.current) {
        return;
      }
      
      console.error('Speech synthesis error:', event);
      setIsPlaying(false);
      if (onError) {
        onError(new Error(event.error));
      }
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, [selectedVoice, playbackSpeed, updateCurrentSentence, updateProgress, onError]);

  const speakSentenceCustom = useCallback(async (sentence: ParsedSentence, index: number, voiceModelId: string) => {
    try {
      setIsPlaying(true);
      updateCurrentSentence(sentence.id);
      updateProgress();

      const currentPlaybackId = playbackIdRef.current;

      const response = await apiRequest('POST', '/api/tts-generate', {
        text: sentence.text,
        voiceId: voiceModelId,
      });

      if (currentPlaybackId !== playbackIdRef.current) {
        return;
      }

      const data = await response.json();

      if (data.method === 'browser' || !data.audioUrl) {
        console.log('TTS service unavailable, falling back to browser TTS');
        if (onTTSFallback) {
          onTTSFallback('TTS service unavailable');
        }
        speakSentenceBrowser(sentence, index);
        return;
      }

      if (data.method === 'custom' && data.audioUrl) {
        const audio = new Audio(data.audioUrl);
        audioElementRef.current = audio;

        audio.onended = () => {
          if (currentPlaybackId !== playbackIdRef.current) {
            return;
          }
          
          if (!isPausedRef.current) {
            currentIndexRef.current = index + 1;
            updateProgress();
            speakSentence(index + 1);
          }
        };

        audio.onerror = (event) => {
          if (currentPlaybackId !== playbackIdRef.current) {
            return;
          }
          
          console.error('Audio playback error, falling back to browser TTS:', event);
          if (onTTSFallback) {
            onTTSFallback('Audio playback failed');
          }
          speakSentenceBrowser(sentence, index);
        };

        await audio.play();
      }
    } catch (error) {
      console.error('Custom TTS error, falling back to browser TTS:', error);
      if (onTTSFallback) {
        onTTSFallback('Custom TTS service error');
      }
      speakSentenceBrowser(sentence, index);
    }
  }, [updateCurrentSentence, updateProgress, speakSentenceBrowser, onTTSFallback]);

  const speakSentence = useCallback((index: number) => {
    if (index >= sentencesRef.current.length) {
      setIsPlaying(false);
      updateCurrentSentence(null);
      setProgress(100);
      if (onEnd) {
        onEnd();
      }
      return;
    }

    const sentence = sentencesRef.current[index];

    if (selectedVoiceModelId) {
      speakSentenceCustom(sentence, index, selectedVoiceModelId);
    } else {
      speakSentenceBrowser(sentence, index);
    }
  }, [selectedVoiceModelId, speakSentenceBrowser, speakSentenceCustom, updateCurrentSentence, onEnd]);

  const play = useCallback((sentences: ParsedSentence[]) => {
    if (!sentences || sentences.length === 0) {
      return;
    }

    if (utteranceRef.current) {
      utteranceRef.current.onend = null;
      utteranceRef.current.onerror = null;
    }

    if (audioElementRef.current) {
      audioElementRef.current.pause();
      audioElementRef.current = null;
    }

    playbackIdRef.current++;
    window.speechSynthesis.cancel();
    utteranceRef.current = null;

    sentencesRef.current = sentences;
    currentIndexRef.current = 0;
    isPausedRef.current = false;
    setProgress(0);

    speakSentence(0);
  }, [speakSentence]);

  const pause = useCallback(() => {
    if (audioElementRef.current) {
      audioElementRef.current.pause();
    }

    if (window.speechSynthesis.speaking) {
      if (utteranceRef.current) {
        utteranceRef.current.onend = null;
        utteranceRef.current.onerror = null;
      }
      
      isPausedRef.current = true;
      playbackIdRef.current++;
      window.speechSynthesis.cancel();
      utteranceRef.current = null;
      setIsPlaying(false);
    }
  }, []);

  const resume = useCallback(() => {
    if (isPausedRef.current && sentencesRef.current.length > 0) {
      isPausedRef.current = false;
      speakSentence(currentIndexRef.current);
    }
  }, [speakSentence]);

  const stop = useCallback(() => {
    if (utteranceRef.current) {
      utteranceRef.current.onend = null;
      utteranceRef.current.onerror = null;
    }

    if (audioElementRef.current) {
      audioElementRef.current.pause();
      audioElementRef.current = null;
    }
    
    playbackIdRef.current++;
    window.speechSynthesis.cancel();
    
    setIsPlaying(false);
    updateCurrentSentence(null);
    currentIndexRef.current = 0;
    isPausedRef.current = false;
    setProgress(0);
    utteranceRef.current = null;
  }, [updateCurrentSentence]);

  const seek = useCallback((sentenceId: string) => {
    const index = sentencesRef.current.findIndex(s => s.id === sentenceId);
    
    if (index === -1) {
      console.warn(`Sentence with id "${sentenceId}" not found`);
      return;
    }

    if (utteranceRef.current) {
      utteranceRef.current.onend = null;
      utteranceRef.current.onerror = null;
    }

    if (audioElementRef.current) {
      audioElementRef.current.pause();
      audioElementRef.current = null;
    }
    
    playbackIdRef.current++;
    window.speechSynthesis.cancel();
    utteranceRef.current = null;
    
    currentIndexRef.current = index;
    isPausedRef.current = false;
    
    speakSentence(index);
  }, [speakSentence]);

  const setSpeed = useCallback((speed: number) => {
    const clampedSpeed = Math.min(2.0, Math.max(0.5, speed));
    setPlaybackSpeed(clampedSpeed);
    
    if (window.speechSynthesis.speaking && !isPausedRef.current) {
      const currentIndex = currentIndexRef.current;
      
      if (utteranceRef.current) {
        utteranceRef.current.onend = null;
        utteranceRef.current.onerror = null;
      }
      
      playbackIdRef.current++;
      window.speechSynthesis.cancel();
      utteranceRef.current = null;
      
      speakSentence(currentIndex);
    }
  }, [speakSentence]);

  const setVoice = useCallback((voiceName: string) => {
    const voice = availableVoices.find(v => v.name === voiceName);
    
    if (voice) {
      setSelectedVoice(voice);
      
      if (window.speechSynthesis.speaking && !isPausedRef.current) {
        const currentIndex = currentIndexRef.current;
        
        if (utteranceRef.current) {
          utteranceRef.current.onend = null;
          utteranceRef.current.onerror = null;
        }
        
        playbackIdRef.current++;
        window.speechSynthesis.cancel();
        utteranceRef.current = null;
        
        speakSentence(currentIndex);
      }
    } else {
      console.warn(`Voice "${voiceName}" not found`);
    }
  }, [availableVoices, speakSentence]);

  const setVoiceModel = useCallback((voiceId: string | null) => {
    setSelectedVoiceModelId(voiceId);
    
    if (isPlaying && !isPausedRef.current) {
      const currentIndex = currentIndexRef.current;
      
      if (utteranceRef.current) {
        utteranceRef.current.onend = null;
        utteranceRef.current.onerror = null;
      }

      if (audioElementRef.current) {
        audioElementRef.current.pause();
        audioElementRef.current = null;
      }
      
      playbackIdRef.current++;
      window.speechSynthesis.cancel();
      utteranceRef.current = null;
      
      speakSentence(currentIndex);
    }
  }, [isPlaying, speakSentence]);

  useEffect(() => {
    return () => {
      if (utteranceRef.current) {
        utteranceRef.current.onend = null;
        utteranceRef.current.onerror = null;
      }

      if (audioElementRef.current) {
        audioElementRef.current.pause();
        audioElementRef.current = null;
      }
      
      playbackIdRef.current++;
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      setCurrentSentenceId(null);
      currentIndexRef.current = 0;
      isPausedRef.current = false;
      setProgress(0);
      utteranceRef.current = null;
    };
  }, []);

  const state: AudioPlayerState = {
    isPlaying,
    currentSentenceId,
    availableVoices,
    selectedVoice,
    selectedVoiceModelId,
    playbackSpeed,
    progress,
  };

  const actions: AudioPlayerActions = {
    play,
    pause,
    resume,
    stop,
    seek,
    setSpeed,
    setVoice,
    setVoiceModel,
  };

  return {
    ...state,
    ...actions,
  };
}
