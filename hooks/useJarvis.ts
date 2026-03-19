import { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality, FunctionDeclaration, Type } from '@google/genai';
import { ConnectionState, LogEntry, MessageSource, NewsArticle } from '../types';
import { SYSTEM_INSTRUCTION, MUSIC_LIBRARY } from '../constants';
import { base64ToUint8Array, decodeAudioData, createPcmBlob } from '../lib/audioUtils';
import { logActivity } from '../lib/userService';
import { auth } from '../lib/firebase';

// Define tools
const playMusicDeclaration: FunctionDeclaration = {
  name: 'playMusic',
  description: 'Plays a song from the music library. Available songs: "crab", "pirate", "shape".',
  parameters: {
    type: Type.OBJECT,
    properties: {
      songName: { type: Type.STRING, description: 'The name or keyword of the song to play.' }
    },
    required: ['songName']
  }
};

const openWebsiteDeclaration: FunctionDeclaration = {
  name: 'openWebsite',
  description: 'Opens a website URL in a new tab.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      url: { type: Type.STRING, description: 'The URL to open.' }
    },
    required: ['url']
  }
};

const fetchNewsDeclaration: FunctionDeclaration = {
  name: 'fetchNews',
  description: 'Fetches the latest space and technology news headlines.',
  parameters: {
    type: Type.OBJECT,
    properties: {},
  }
};

const getNewsDetailsDeclaration: FunctionDeclaration = {
  name: 'getNewsDetails',
  description: 'Fetches details for a specific news article. Use this when the user wants to know more about a specific headline.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      articleId: { type: Type.NUMBER, description: 'The ID of the article.' }
    },
    required: ['articleId']
  }
};

export const useJarvis = (apiKey: string) => {
  const [connectionState, setConnectionState] = useState<ConnectionState>(ConnectionState.DISCONNECTED);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isTalking, setIsTalking] = useState(false);
  const [userVolume, setUserVolume] = useState(0);
  const [newsArticles, setNewsArticles] = useState<NewsArticle[]>([]);

  // Audio Refs
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const inputSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const outputNodeRef = useRef<GainNode | null>(null);
  const audioSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef<number>(0);
  const sessionRef = useRef<any>(null);
  const analyzerRef = useRef<AnalyserNode | null>(null);

  const addLog = (text: string, source: MessageSource) => {
    setLogs(prev => [...prev, {
      id: Math.random().toString(36).substring(7),
      timestamp: new Date(),
      source,
      text
    }]);
  };

  const disconnect = useCallback(async () => {
    if (sessionRef.current) {
      try {
        // Close session if method exists
        if (sessionRef.current.close) {
          await sessionRef.current.close();
        }
      } catch (e) {
        console.log("Error closing session", e);
      }
    }

    if (inputAudioContextRef.current) {
      try { await inputAudioContextRef.current.close(); } catch { }
    }
    if (outputAudioContextRef.current) {
      try { await outputAudioContextRef.current.close(); } catch { }
    }

    inputAudioContextRef.current = null;
    outputAudioContextRef.current = null;
    scriptProcessorRef.current = null;
    inputSourceRef.current = null;
    sessionRef.current = null;
    analyzerRef.current = null;

    // Clear logs and provide a clean slate message
    setLogs([{
      id: Math.random().toString(36).substring(7),
      timestamp: new Date(),
      source: MessageSource.SYSTEM,
      text: "System Offline. Logs cleared."
    }]);

    setConnectionState(ConnectionState.DISCONNECTED);
    setIsTalking(false);

    // Log disconnection
    if (auth?.currentUser) {
      logActivity(auth.currentUser.uid, 'jarvis_disconnect');
    }
    setUserVolume(0);
    setNewsArticles([]);
  }, []);

  const connect = async () => {
    if (!apiKey || apiKey.trim() === "") {
      addLog("API Key missing. Please set usage key.", MessageSource.SYSTEM);
      setConnectionState(ConnectionState.ERROR);
      return;
    }

    try {
      setConnectionState(ConnectionState.CONNECTING);
      // Log connection attempt
      if (auth?.currentUser) {
        logActivity(auth.currentUser.uid, 'jarvis_connect_attempt');
      }
      // Ensure logs are cleared at start of connection as well for a fresh start
      setLogs([{
        id: Math.random().toString(36).substring(7),
        timestamp: new Date(),
        source: MessageSource.SYSTEM,
        text: "Initializing J.A.R.V.I.S. protocols..."
      }]);

      // 1. Setup Audio
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      outputNodeRef.current = outputAudioContextRef.current.createGain();
      outputNodeRef.current.connect(outputAudioContextRef.current.destination);

      // 2. Initialize Gemini Client
      const ai = new GoogleGenAI({ apiKey: apiKey.trim() });

      // 3. Connect Session
      // We await the connection here. This ensures we catch connection errors (like Network Error)
      // inside the try/catch block immediately.
      const session = await ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } }
          },
          systemInstruction: SYSTEM_INSTRUCTION,
          tools: [
            { functionDeclarations: [playMusicDeclaration, openWebsiteDeclaration, fetchNewsDeclaration, getNewsDetailsDeclaration] }
          ],
          inputAudioTranscription: {},
        },
        callbacks: {
          onopen: () => {
            setConnectionState(ConnectionState.CONNECTED);
            addLog("System Online.", MessageSource.SYSTEM);
          },
          onmessage: async (msg: LiveServerMessage) => {
            // Handle Audio
            const audioData = msg.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (audioData && outputAudioContextRef.current && outputNodeRef.current) {
              setIsTalking(true);
              const ctx = outputAudioContextRef.current;
              const buffer = await decodeAudioData(base64ToUint8Array(audioData), ctx, 24000, 1);

              const source = ctx.createBufferSource();
              source.buffer = buffer;
              source.connect(outputNodeRef.current);

              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;

              audioSourcesRef.current.add(source);
              source.onended = () => {
                audioSourcesRef.current.delete(source);
                if (audioSourcesRef.current.size === 0) setIsTalking(false);
              };
            }

            // Handle Transcripts
            if (msg.serverContent?.turnComplete && msg.serverContent?.inputTranscription?.text) {
              const text = msg.serverContent.inputTranscription.text;
              addLog(text, MessageSource.USER);

              // Check for disconnect command
              if (text.toLowerCase().includes('disconnect')) {
                addLog("Disconnect command recognized. Terminating...", MessageSource.SYSTEM);
                setTimeout(() => {
                  disconnect();
                }, 500);
              }
            }

            // Handle Function Calls
            if (msg.toolCall?.functionCalls) {
              for (const fc of msg.toolCall.functionCalls) {
                let result: any = { status: 'ok' };

                if (fc.name === 'playMusic') {
                  const songKey = (fc.args as any).songName.toLowerCase();
                  addLog(`Executing: Play ${songKey}`, MessageSource.JARVIS);

                  let foundUrl = MUSIC_LIBRARY[songKey];
                  if (!foundUrl) {
                    const key = Object.keys(MUSIC_LIBRARY).find(k => k.includes(songKey));
                    if (key) foundUrl = MUSIC_LIBRARY[key];
                  }

                  if (foundUrl) {
                    window.open(foundUrl, '_blank');
                    result = { result: `Playing ${songKey}` };
                  } else {
                    result = { error: 'Song not found in library' };
                  }
                }

                if (fc.name === 'openWebsite') {
                  let url = (fc.args as any).url;

                  // Normalize URL
                  if (!/^https?:\/\//i.test(url)) {
                    url = `https://${url}`;
                  }

                  addLog(`Executing: Open ${url}`, MessageSource.JARVIS);

                  try {
                    const win = window.open(url, '_blank');
                    if (win) {
                      result = { result: `Opened ${url}` };
                    } else {
                      result = { result: `Popup blocked for ${url}` };
                      // Include URL in log so the UI renders it as a clickable link
                      addLog(`System Alert: Popup blocked. Click here: ${url}`, MessageSource.SYSTEM);
                    }
                  } catch (e) {
                    console.error(e);
                    result = { error: 'Failed to open URL' };
                  }
                }

                if (fc.name === 'fetchNews') {
                  addLog("Accessing Satellite Feeds...", MessageSource.JARVIS);
                  try {
                    const response = await fetch('https://api.spaceflightnewsapi.net/v4/articles/?limit=5');
                    if (!response.ok) throw new Error(`HTTP ${response.status}`);
                    const data = await response.json();

                    if (data && data.results) {
                      setNewsArticles(data.results);
                      result = {
                        articles: data.results.map((a: NewsArticle) => ({
                          id: a.id,
                          title: a.title,
                          summary: a.summary,
                          published: a.published_at,
                          source: a.news_site
                        }))
                      };
                      addLog(`Retrieved ${data.results.length} headlines.`, MessageSource.SYSTEM);
                    } else {
                      result = { error: 'No news found' };
                    }
                  } catch (error) {
                    console.error('News fetch error:', error);
                    // Fallback mock data
                    const mockArticles = [
                      { id: 991, title: "SpaceX Starship orbital flight test scheduled", summary: "SpaceX is targeting next week for the launch of its giant rocket.", published_at: new Date().toISOString(), news_site: "SpaceNews" },
                      { id: 992, title: "NASA's James Webb captures new nebula image", summary: "The telescope reveals intricate details of the Orion Nebula.", published_at: new Date().toISOString(), news_site: "NASA" },
                      { id: 993, title: "Astronomers discover earth-sized exoplanet", summary: "A new planet in the habitable zone has been identified.", published_at: new Date().toISOString(), news_site: "ScienceDaily" }
                    ];
                    setNewsArticles(mockArticles as any);
                    result = { articles: mockArticles };
                    addLog("Connection unstable. Displaying cached/simulated feeds.", MessageSource.SYSTEM);
                  }
                }

                if (fc.name === 'getNewsDetails') {
                  const id = (fc.args as any).articleId;
                  addLog(`Retrieving databank entry #${id}...`, MessageSource.JARVIS);
                  try {
                    const response = await fetch(`https://api.spaceflightnewsapi.net/v4/articles/${id}/`);
                    if (!response.ok) throw new Error(`HTTP ${response.status}`);
                    const article = await response.json();

                    // Display summary in terminal as requested
                    addLog(`TITLE: ${article.title}`, MessageSource.JARVIS);
                    addLog(`ABSTRACT: ${article.summary}`, MessageSource.JARVIS);
                    addLog(`SOURCE_LINK: ${article.url}`, MessageSource.JARVIS);

                    result = {
                      title: article.title,
                      summary: article.summary,
                      url: article.url,
                      site: article.news_site
                    };
                  } catch (error) {
                    console.error('Article details fetch error:', error);
                    // Fallback for details
                    result = {
                      title: "Data Unavailable",
                      summary: "Could not retrieve detailed content due to network restrictions.",
                      url: "#",
                      site: "Offline"
                    };
                    addLog("Error accessing article database (Network Blocked).", MessageSource.SYSTEM);
                  }
                }

                // Send tool response
                session.sendToolResponse({
                  functionResponses: {
                    id: fc.id,
                    name: fc.name,
                    response: result
                  }
                });
              }
            }
          },
          onclose: () => {
            // Only set disconnected if we aren't in error state
            setConnectionState(prev => prev === ConnectionState.ERROR ? prev : ConnectionState.DISCONNECTED);
            addLog("System Offline.", MessageSource.SYSTEM);
          },
          onerror: (err) => {
            console.error(err);
            setConnectionState(ConnectionState.ERROR);
            addLog("System Critical Failure: Network/Protocol Error", MessageSource.SYSTEM);
          }
        }
      });

      sessionRef.current = session;

      // Start streaming mic input using the confirmed session
      if (inputAudioContextRef.current && stream) {
        const ctx = inputAudioContextRef.current;
        inputSourceRef.current = ctx.createMediaStreamSource(stream);
        analyzerRef.current = ctx.createAnalyser();
        analyzerRef.current.fftSize = 256;

        scriptProcessorRef.current = ctx.createScriptProcessor(4096, 1, 1);

        let lastVolumeUpdate = 0;

        scriptProcessorRef.current.onaudioprocess = (e) => {
          if (!sessionRef.current) return; // Guard clause
          const inputData = e.inputBuffer.getChannelData(0);
          const pcmBlob = createPcmBlob(inputData);
          sessionRef.current.sendRealtimeInput({ media: pcmBlob });

          // Calculate volume for visualization
          const now = Date.now();
          if (now - lastVolumeUpdate > 50) { // Update every 50ms
            let sum = 0;
            for (let i = 0; i < inputData.length; i++) {
              sum += inputData[i] * inputData[i];
            }
            const rms = Math.sqrt(sum / inputData.length);
            // Normalize a bit (mic input is usually low)
            setUserVolume(Math.min(1, rms * 5));
            lastVolumeUpdate = now;
          }
        };

        // Chain: Source -> Analyzer -> ScriptProcessor -> Muted Destination
        inputSourceRef.current.connect(analyzerRef.current);
        analyzerRef.current.connect(scriptProcessorRef.current);

        // Mute script processor output to prevent feedback loop
        const silence = ctx.createGain();
        silence.gain.value = 0;
        scriptProcessorRef.current.connect(silence);
        silence.connect(ctx.destination);
      }

    } catch (e: any) {
      console.error(e);
      // Clean up audio if connection failed
      if (inputAudioContextRef.current) inputAudioContextRef.current.close();
      if (outputAudioContextRef.current) outputAudioContextRef.current.close();
      inputAudioContextRef.current = null;
      outputAudioContextRef.current = null;

      setConnectionState(ConnectionState.ERROR);
      const errorMessage = e.message || e.toString() || "Network Error";
      addLog(`Initialization Error: ${errorMessage}`, MessageSource.SYSTEM);
    }
  };

  const sendTextMessage = async (text: string, mode: 'fast' | 'thinking' | 'search') => {
    if (!apiKey) {
      addLog("API Key missing. Unable to send message.", MessageSource.SYSTEM);
      return;
    }

    addLog(text, MessageSource.USER);

    // Log the action
    if (auth?.currentUser) {
      logActivity(auth.currentUser.uid, 'send_message', { text, mode });
    }

    try {
      // Create fresh instance as per recommended pattern
      const ai = new GoogleGenAI({ apiKey: apiKey.trim() });

      let modelName = '';
      let config: any = {
        systemInstruction: SYSTEM_INSTRUCTION
      };

      // Determine model and config based on mode
      if (mode === 'fast') {
        modelName = 'gemini-2.5-flash-lite';
      } else if (mode === 'thinking') {
        modelName = 'gemini-3-pro-preview';
        config.thinkingConfig = { thinkingBudget: 32768 };
      } else if (mode === 'search') {
        modelName = 'gemini-3-flash-preview';
        config.tools = [{ googleSearch: {} }];
      }

      addLog(`Processing via ${mode.toUpperCase()} protocol...`, MessageSource.SYSTEM);

      const response = await ai.models.generateContent({
        model: modelName,
        contents: text,
        config: config
      });

      const responseText = response.text;
      if (responseText) {
        addLog(responseText, MessageSource.JARVIS);
      }

      // Handle Search Grounding Data
      if (mode === 'search' && response.candidates?.[0]?.groundingMetadata?.groundingChunks) {
        const chunks = response.candidates[0].groundingMetadata.groundingChunks;
        const links = chunks
          .map((c: any) => c.web?.uri)
          .filter((uri: string) => uri)
          .map((uri: string) => `SOURCE: ${uri}`);

        if (links.length > 0) {
          // Deduplicate links
          const uniqueLinks = Array.from(new Set(links));
          addLog(uniqueLinks.join('\n'), MessageSource.SYSTEM);
        }
      }

    } catch (error: any) {
      console.error(error);
      addLog(`Error processing request: ${error.message}`, MessageSource.SYSTEM);
    }
  };

  return {
    connect,
    disconnect,
    sendTextMessage,
    connectionState,
    logs,
    isTalking,
    userVolume,
    newsArticles
  };
};
