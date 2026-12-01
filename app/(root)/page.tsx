
"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useState } from "react";

export default function Home() {
  const [input, setInput] = useState("");

  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/chat",
    }),
  });

  const isLoading = status === "submitted" || status === "streaming";

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const message = input.trim();
    if (!message || isLoading) return;

    setInput("");
    await sendMessage({ text: message });
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col p-6">
      <header className="border-b pb-4">
        <h1 className="text-2xl font-bold">Foodulogy website orders AI Analytics</h1>
        <p className="text-sm text-gray-500">
          Ask questions...
        </p>
      </header>

      <section className="flex-1 space-y-5 py-6">
        
        {/* {messages.length === 0 && (
          <div className="space-y-3 text-gray-600">
            <p className="font-medium">Try asking:</p>
            <ul className="list-inside list-disc space-y-2 text-sm">
              <li>How much revenue have we generated?</li>
              <li>Which campaign generated the most revenue?</li>
              <li>What are our top 5 products by revenue?</li>
              <li>Compare our traffic sources.</li>
            </ul>
          </div>
        )} */}

        {messages.map((message) => (
          <div
            key={message.id}
            className={`rounded-xl p-4 ${
              message.role === "user"
                ? "ml-10 bg-blue-50 text-gray-900"
                : "mr-10 bg-gray-100 text-gray-900"
            }`}
          >
            <p className="mb-2 text-xs font-semibold uppercase text-gray-500">
              {message.role === "user" ? "You" : "Foodulogy AI Assistant"}
            </p>

            {message.parts.map((part, index) =>
              part.type === "text" ? (
                <p key={index} className="whitespace-pre-wrap text-sm">
                  {part.text}
                </p>
              ) : null
            )}
          </div>
        ))}

        {isLoading && (
          <p className="text-sm text-gray-500">Assistant is thinking...</p>
        )}
      </section>

      <form onSubmit={handleSubmit} className="flex gap-2 border-t pt-4">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about your store analytics..."
          disabled={isLoading}
          className="flex-1 rounded-lg border px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
        />

        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-medium text-white disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </main>
  );
}
