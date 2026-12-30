import { FormEvent, useEffect, useMemo, useRef, useState } from "react";

import { withContext } from "./cook";

export type ConnectionState = "offline" | "connecting" | "ready" | "error";
export type TranscriptEntry = { id: string; role: "chef" | "captain" | "system"; text: string };

type ServerEvent = {
  type?: string;
  text?: string;
  message?: string;
  agent_configured?: boolean;
  provider?: string;
  model?: string;
};

// Production builds must set VITE_COACH_WS_URL; only dev falls back to localhost.
const endpoint: string =
  import.meta.env.VITE_COACH_WS_URL?.trim() || (import.meta.env.DEV ? "ws://localhost:8000/ws/coach" : "");

/** False until a coaching service is configured. Screens must not promise live coaching then. */
export const coachAvailable = Boolean(endpoint);

export function useCoach() {
  const [connection, setConnection] = useState<ConnectionState>("offline");
  const [input, setInput] = useState("");
  const [entries, setEntries] = useState<TranscriptEntry[]>([]);
  const [streamingText, setStreamingText] = useState("");
  const [cameraActive, setCameraActive] = useState(false);
  const [speakReplies, setSpeakReplies] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [runtimeNote, setRuntimeNote] = useState("Connect to check the coaching runtime.");
  const socketRef = useRef<WebSocket | null>(null);
  const speakRef = useRef(speakReplies);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  const transcriptRef = useRef<HTMLDivElement | null>(null);
  // One entry per interrupt still waiting for its ack. True means a step change sent it.
  const interruptsRef = useRef<boolean[]>([]);
  // Where the chef is in the recipe. Added to typed and spoken questions, since the coach does not see the screen.
  const contextRef = useRef("");
  const moveRef = useRef<number | undefined>(undefined);
  const sessionId = useMemo(() => crypto.randomUUID(), []);

  speakRef.current = speakReplies;

  useEffect(() => {
    transcriptRef.current?.scrollTo({
      top: transcriptRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [entries, streamingText]);

  useEffect(() => {
    if (videoRef.current && cameraStreamRef.current) {
      videoRef.current.srcObject = cameraStreamRef.current;
    }
  }, [cameraActive]);

  useEffect(() => {
    return () => {
      socketRef.current?.close();
      cameraStreamRef.current?.getTracks().forEach((track) => track.stop());
      window.speechSynthesis?.cancel();
    };
  }, []);

  const addEntry = (role: TranscriptEntry["role"], text: string) => {
    setEntries((current) => [...current, { id: crypto.randomUUID(), role, text }]);
  };

  const connect = () => {
    if (socketRef.current?.readyState === WebSocket.OPEN || socketRef.current?.readyState === WebSocket.CONNECTING) {
      return;
    }
    if (!endpoint) {
      setConnection("offline");
      setRuntimeNote("Live coaching is not switched on for this site yet.");
      return;
    }
    setConnection("connecting");
    const socket = new WebSocket(`${endpoint}/${sessionId}`);
    socketRef.current = socket;
    interruptsRef.current = [];

    const isCurrent = () => socketRef.current === socket;
    socket.onclose = () => {
      if (!isCurrent()) return;
      setConnection("offline");
      setStreamingText("");
    };
    socket.onerror = () => {
      if (!isCurrent()) return;
      setConnection("error");
      setRuntimeNote("The coaching service could not be reached. Try again in a moment.");
    };
    socket.onmessage = (message) => {
      if (!isCurrent()) return;
      let event: ServerEvent;
      try {
        event = JSON.parse(message.data) as ServerEvent;
      } catch {
        return;
      }
      if (!event || typeof event !== "object") return;
      // Until the server confirms a step change, anything still arriving belongs to the old step.
      const stale = interruptsRef.current.includes(true);
      if (stale && (event.type === "text-delta" || event.type === "assistant-complete")) return;
      if (event.type === "ready") {
        setConnection("ready");
        setRuntimeNote(
          event.agent_configured
            ? `Coach online: ${event.provider ?? "unknown"} / ${event.model ?? "model unset"}.`
            : !import.meta.env.DEV
              ? "Cap is connected but not set up yet."
              : event.provider === "ollama"
                ? "Backend connected. OLLAMA_MODEL still needs an exact local model name."
                : "Backend connected. ANTHROPIC_API_KEY still needs to be set in backend/.env.",
        );
      } else if (event.type === "assistant-start") {
        setStreamingText("");
      } else if (event.type === "text-delta") {
        setStreamingText((current) => current + (event.text || ""));
      } else if (event.type === "assistant-complete") {
        const text = event.text || "";
        if (text) {
          addEntry("captain", text);
          if (speakRef.current && "speechSynthesis" in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utteranceRef.current = utterance;
            const finish = () => {
              if (utteranceRef.current === utterance) setSpeaking(false);
            };
            utterance.onstart = () => {
              if (utteranceRef.current === utterance) setSpeaking(true);
            };
            utterance.onend = finish;
            utterance.onerror = finish;
            window.speechSynthesis.speak(utterance);
          }
        }
        setStreamingText("");
      } else if (event.type === "interruption-ack") {
        setStreamingText("");
        if (!interruptsRef.current.shift()) addEntry("system", "Response stopped.");
      } else if (event.type === "camera-frame-ack") {
        addEntry("system", "Camera frame transported. It was not kept and it was not read as a safety or doneness check.");
      } else if (event.type === "error") {
        addEntry("system", event.message || "The coaching runtime returned an error.");
      }
    };
  };

  const sendText = (text: string) => {
    const clean = text.trim();
    if (!clean || socketRef.current?.readyState !== WebSocket.OPEN) return;
    window.clearTimeout(moveRef.current); // The question already says which step this is.
    addEntry("chef", clean);
    socketRef.current.send(JSON.stringify({ type: "text-input", text: withContext(clean, contextRef.current) }));
    setInput("");
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    sendText(input);
  };

  const sendInterrupt = (silent: boolean) => {
    window.speechSynthesis?.cancel();
    if (socketRef.current?.readyState !== WebSocket.OPEN) return;
    interruptsRef.current.push(silent);
    socketRef.current.send(JSON.stringify({ type: "interrupt-signal" }));
  };

  const interrupt = () => sendInterrupt(false);

  /** The chef changed steps: stop any reply still running, then say where we are. */
  const moveTo = (message: string) => {
    setStreamingText("");
    if (socketRef.current?.readyState !== WebSocket.OPEN) return;
    sendInterrupt(true);
    // Every message is a paid reply, so tapping through several steps sends only the last one.
    window.clearTimeout(moveRef.current);
    moveRef.current = window.setTimeout(() => {
      if (socketRef.current?.readyState !== WebSocket.OPEN) return;
      addEntry("chef", message);
      socketRef.current.send(JSON.stringify({ type: "text-input", text: message }));
    }, 700);
  };

  const enableCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      cameraStreamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setCameraActive(true);
    } catch {
      addEntry("system", "Camera permission was not granted.");
    }
  };

  const sendCameraFrame = () => {
    const video = videoRef.current;
    if (!video || !cameraActive || socketRef.current?.readyState !== WebSocket.OPEN) return;
    const canvas = document.createElement("canvas");
    canvas.width = Math.min(video.videoWidth, 1280);
    canvas.height = Math.round((canvas.width / video.videoWidth) * video.videoHeight);
    const context = canvas.getContext("2d");
    if (!context || !canvas.width || !canvas.height) return;
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    socketRef.current.send(
      JSON.stringify({ type: "camera-frame", data_url: canvas.toDataURL("image/jpeg", 0.78) }),
    );
  };

  return {
    connection,
    input,
    setInput,
    entries,
    streamingText,
    cameraActive,
    speakReplies,
    setSpeakReplies,
    speaking,
    runtimeNote,
    videoRef,
    transcriptRef,
    sessionId,
    connect,
    sendText,
    submit,
    interrupt,
    moveTo,
    contextRef,
    enableCamera,
    sendCameraFrame,
  };
}
