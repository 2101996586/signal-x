"use client";

import { useState, useEffect, useCallback } from "react";

export function useSpeech() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    const loadVoices = () => {
      const vs = window.speechSynthesis.getVoices();
      setVoices(vs);
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  // 监听播放状态
  useEffect(() => {
    const interval = setInterval(() => {
      setIsSpeaking(window.speechSynthesis.speaking);
    }, 100);
    return () => clearInterval(interval);
  }, []);

  const stop = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, []);

  const speak = useCallback((text: string) => {
    stop(); // 先停止之前的

    const utterance = new SpeechSynthesisUtterance(text);
    
    // 优先选择中文语音
    // 优先级：Google 普通话 > 微软普通话 > 任意中文 > 默认
    const zhVoice = voices.find(v => v.name.includes("Google") && v.lang.includes("zh")) ||
                    voices.find(v => v.name.includes("Microsoft") && v.lang.includes("zh")) ||
                    voices.find(v => v.lang.includes("zh"));
    
    if (zhVoice) {
      utterance.voice = zhVoice;
    }

    utterance.rate = 1.1; // 稍微快一点，更有极客感
    utterance.pitch = 1.0;

    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  }, [voices, stop]);

  return { speak, stop, isSpeaking };
}
