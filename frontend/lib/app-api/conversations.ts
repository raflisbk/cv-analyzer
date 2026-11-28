import { apiFetch, ApiError } from "@/lib/api";
import { USE_APP_MOCKS } from "./mode";
import {
  conversationFixtures,
  messageFixtures,
  mockReply,
} from "./fixtures/conversations";
import type {
  ChatMessage,
  ConversationPatch,
  ConversationSummary,
  DeletedConversation,
} from "./conversations.types";
import { postConversationMessage } from "./conversations-stream";
import { rawRequest } from "./raw-request";
import { responseError } from "./response-error";

const trashedFixtures = new Map<string, ConversationSummary>();

export function listConversations(): Promise<ConversationSummary[]> {
  return USE_APP_MOCKS
    ? Promise.resolve(conversationFixtures)
    : apiFetch<ConversationSummary[]>("/conversations");
}

export function createConversation(
  jobId?: string,
): Promise<ConversationSummary> {
  if (!USE_APP_MOCKS) {
    return apiFetch<ConversationSummary>("/conversations", {
      method: "POST",
      body: JSON.stringify(jobId ? { jobId } : {}),
    });
  }
  const conversation: ConversationSummary = {
    id: crypto.randomUUID(),
    title: "New chat",
    scope: jobId
      ? { type: "cv", jobId, fileName: "Your CV" }
      : { type: "general" },
    updatedAt: new Date().toISOString(),
  };
  conversationFixtures.unshift(conversation);
  messageFixtures[conversation.id] = [];
  return Promise.resolve(conversation);
}

export async function listMessages(id: string): Promise<ChatMessage[]> {
  if (USE_APP_MOCKS) {
    return messageFixtures[id] ?? [];
  }
  const response = await rawRequest(
    `/api/v1/conversations/${encodeURIComponent(id)}/messages`,
  );
  if (!response.ok) {
    throw await responseError(response, "Could not load messages.");
  }
  const payload: unknown = await response.json();
  if (!Array.isArray(payload)) {
    throw new ApiError("PARSE_ERROR", "Unexpected messages response.");
  }
  return payload as ChatMessage[];
}

export async function sendMessage(
  id: string,
  text: string,
  onUpdate?: (text: string) => void,
): Promise<ChatMessage> {
  if (USE_APP_MOCKS) {
    const messages = messageFixtures[id] ?? (messageFixtures[id] = []);
    messages.push({ id: crypto.randomUUID(), role: "user", text });
    const reply = mockReply(text);
    onUpdate?.(reply.text);
    messages.push(reply);
    const summary = conversationFixtures.find((item) => item.id === id);
    if (summary) {
      summary.title = text.slice(0, 60);
      summary.updatedAt = new Date().toISOString();
    }
    return reply;
  }
  return postConversationMessage(id, text, onUpdate);
}

function mockConversation(id: string): ConversationSummary {
  const found = conversationFixtures.find((item) => item.id === id);
  if (!found) {
    throw new ApiError("NOT_FOUND", "Conversation not found.");
  }
  return found;
}

export function searchConversations(
  query: string,
): Promise<ConversationSummary[]> {
  const text = query.trim().slice(0, 80);
  if (!text) {
    return listConversations();
  }
  if (!USE_APP_MOCKS) {
    return apiFetch<ConversationSummary[]>(
      `/conversations?q=${encodeURIComponent(text)}`,
    );
  }
  const needle = text.toLowerCase();
  return Promise.resolve(
    conversationFixtures.filter((item) =>
      item.title.toLowerCase().includes(needle),
    ),
  );
}

export async function patchConversation(
  id: string,
  patch: ConversationPatch,
): Promise<ConversationSummary> {
  if (!USE_APP_MOCKS) {
    return apiFetch<ConversationSummary>(
      `/conversations/${encodeURIComponent(id)}`,
      { method: "PATCH", body: JSON.stringify(patch) },
    );
  }
  const target = mockConversation(id);
  if (patch.title !== undefined) {
    target.title = patch.title;
  }
  if (patch.pinned !== undefined) {
    target.pinned = patch.pinned;
    target.pinnedAt = patch.pinned ? new Date().toISOString() : null;
  }
  return { ...target };
}

export const renameConversation = (id: string, title: string) =>
  patchConversation(id, { title });

export const pinConversation = (id: string, pinned: boolean) =>
  patchConversation(id, { pinned });

export async function deleteConversation(
  id: string,
): Promise<DeletedConversation> {
  if (!USE_APP_MOCKS) {
    return apiFetch<DeletedConversation>(
      `/conversations/${encodeURIComponent(id)}`,
      { method: "DELETE" },
    );
  }
  const index = conversationFixtures.indexOf(mockConversation(id));
  const [removed] = conversationFixtures.splice(index, 1);
  trashedFixtures.set(id, removed);
  const now = Date.now();
  return {
    id,
    deletedAt: new Date(now).toISOString(),
    restoreUntil: new Date(now + 86400000).toISOString(),
  };
}

export async function restoreConversation(
  id: string,
): Promise<ConversationSummary> {
  if (!USE_APP_MOCKS) {
    return apiFetch<ConversationSummary>(
      `/conversations/${encodeURIComponent(id)}/restore`,
      { method: "POST" },
    );
  }
  const restored = trashedFixtures.get(id);
  if (!restored) {
    throw new ApiError("NOT_FOUND", "Conversation not found.");
  }
  trashedFixtures.delete(id);
  conversationFixtures.push(restored);
  return { ...restored };
}
