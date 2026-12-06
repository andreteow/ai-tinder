import { after } from "next/server";
import { bad, readJson, requirePair, str } from "@/lib/api";
import { claimOpener, needsReturnOpener, streamCharacterMessage } from "@/lib/chat";
import { updateMemoryAfterUserMessage } from "@/lib/memory";
import { getModel } from "@/lib/model";
import { looksLikeSelfHarm } from "@/lib/safety";
import type { Fact } from "@/lib/types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const STREAM_HEADERS = {
  "Content-Type": "text/plain; charset=utf-8",
  "Cache-Control": "no-store, no-transform",
  "X-Accel-Buffering": "no",
};

/**
 * POST { userId, timeZone, text }            -> saves her message, streams his reply
 * POST { userId, timeZone, mode: "opener" }  -> his first text after the match
 * POST { userId, timeZone, mode: "return" }  -> callback after she was away
 */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await readJson(req);
  const pair = await requirePair(body.userId, id);
  if ("error" in pair) return pair.error;
  const { store, user, character } = pair;
  // Independent reads in parallel: every round trip here delays his first word.
  const [match, last] = await Promise.all([store.getMatch(user.id, character.id), store.lastMessage(user.id, character.id)]);
  if (!match) return bad("Not matched", 403);

  const model = getModel();
  const timeZone = str(body.timeZone, 64) || undefined;
  const base = { store, model, character, userId: user.id, userFirstName: user.firstName, timeZone };

  const text = str(body.text, 2000).trim();
  if (text) {
    const previousCharacterMessage = last?.sender === "character" ? last.content : undefined;
    // Saved while the reply context is being read (the stream awaits it), not before.
    const userMessage = store.addMessage({ userId: user.id, characterId: character.id, sender: "user", content: text });
    after(() =>
      store
        .logEvent({ userId: user.id, type: "message_sent", characterId: character.id, data: { length: text.length } })
        .catch((e) => console.error("[events]", e)),
    );

    const memoryArgs = { ...base, userMessage: text, previousCharacterMessage };
    let newFacts: Fact[] | undefined;
    if (model.mode === "mock") {
      // Instant and local: run first so the canned reply can react to what she said.
      await userMessage;
      newFacts = await updateMemoryAfterUserMessage(memoryArgs);
    } else {
      // Real model: extract in the background, after the response is sent.
      after(() =>
        userMessage
          .then(() => updateMemoryAfterUserMessage(memoryArgs))
          .catch((e) => console.error("[memory]", e)),
      );
    }

    const stream = streamCharacterMessage({
      ...base,
      mode: "reply",
      previousMessageAt: last?.createdAt ?? null,
      safetyFlag: looksLikeSelfHarm(text),
      newFacts,
      userMessage,
    });
    return new Response(stream, { headers: STREAM_HEADERS });
  }

  const mode = body.mode === "opener" ? "opener" : body.mode === "return" ? "return" : null;
  if (!mode) return bad("text or mode required");
  const due = mode === "opener" ? !last : needsReturnOpener(last);
  if (!due) return new Response(null, { status: 204 });
  const release = claimOpener(user.id, character.id);
  if (!release) return new Response(null, { status: 204 });

  const stream = streamCharacterMessage({ ...base, mode, previousMessageAt: last?.createdAt ?? null, onDone: release });
  return new Response(stream, { headers: STREAM_HEADERS });
}
