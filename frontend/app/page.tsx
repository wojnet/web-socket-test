"use client";

import { useEffect, useRef, useState } from "react";
import { faker } from "@faker-js/faker";

export default function Home() {
  const wsRef = useRef<WebSocket | null>(null);

  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState<string[]>([]);
  const [textInputValue, setTextInputValue] = useState<string>("");
  const [randomName, setRandomName] = useState<string>("");

  useEffect(() => {
    const fakeName = faker.person.fullName();
    setRandomName(fakeName);

    const ws = new WebSocket(process.env.NEXT_PUBLIC_WS_URL!);

    wsRef.current = ws;

    ws.onopen = () => {
      console.log("✅ WS CONNECTED");
      setIsConnected(true);
    };

    ws.onmessage = (event) => {
      console.log("📩 SERVER:", event.data);

      const data = JSON.parse(event.data);
      setMessages(data);
    };

    ws.onerror = (error) => {
      console.error("❌ WS ERROR:", error);
    };

    ws.onclose = (event) => {
      console.log("🔌 WS CLOSED:", event.code, event.reason);
      setIsConnected(false);
    };

    return () => {
      ws.close();
      wsRef.current = null;
    };
  }, []);

  const sendMessage = () => {
    if (
      wsRef.current &&
      wsRef.current.readyState === WebSocket.OPEN &&
      textInputValue.trim()
    ) {
      const message = `${randomName}: ${textInputValue}`;
      wsRef.current.send(message);
      setTextInputValue("");
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center gap-5 p-10">
      <p className="text-3xl">
        {isConnected ? "connected" : "not connected"}
      </p>

      <section className="flex gap-5">
        <input
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              setTextInputValue("");
              sendMessage();
            }
          }}
          className="rounded-lg border px-2"
          value={textInputValue}
          onChange={(e) => setTextInputValue(e.target.value)}
          type="text"
        />

        <button
          className="rounded-lg border px-2"
          onClick={sendMessage}
        >
          send
        </button>
      </section>

      <ul className="w-100 flex flex-col gap-2">
        {messages.map((message, index) => (
          <li key={index}>{message}</li>
        ))}
      </ul>
    </main>
  );
}