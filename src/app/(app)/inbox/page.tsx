"use client";

import { useEffect } from "react";
import { Topbar } from "@/components/shell/topbar";
import { ChatList } from "@/components/inbox/chat-list";
import { ChatWindow } from "@/components/inbox/chat-window";
import { ContactPanel } from "@/components/inbox/contact-panel";
import { useStore } from "@/lib/store";

export default function InboxPage() {
  const activeChatId = useStore((s) => s.activeChatId);
  const setActiveChat = useStore((s) => s.setActiveChat);
  const chat = useStore((s) =>
    s.activeChatId ? s.chats.find((c) => c.id === s.activeChatId) ?? null : null
  );
  const chats = useStore((s) => s.chats);

  useEffect(() => {
    if (!activeChatId && chats.length > 0 && typeof window !== "undefined" && window.innerWidth >= 768) {
      setActiveChat(chats[0].id);
    }
  }, [activeChatId, chats, setActiveChat]);

  return (
    <>
      <Topbar
        title="Inbox"
        subtitle="Shared WhatsApp inbox for your team"
      />
      <div className="flex min-h-0 flex-1">
        <div className={activeChatId ? "hidden md:flex" : "flex flex-1 md:flex-none"}>
          <ChatList activeChatId={activeChatId} onSelect={setActiveChat} />
        </div>
        <div className={!activeChatId ? "hidden md:flex md:flex-1" : "flex flex-1"}>
          <ChatWindow chat={chat} onBack={() => setActiveChat(null)} />
        </div>
        <ContactPanel chat={chat} onClose={() => undefined} />
      </div>
    </>
  );
}
