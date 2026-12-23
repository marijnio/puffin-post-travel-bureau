import { NextResponse } from "next/server";
import { z } from "zod";
import {
  appendChatMessage,
  generateId,
  getBureauSettings,
  listChatMessages,
  updateBureauSettings,
} from "@/db/queries";
import { runCounterClerkTurn } from "@/lib/gemini/clerk";
import { MissingApiKeyError } from "@/lib/gemini/client";
import { PartnerKeySchema } from "@/lib/schemas";

export const dynamic = "force-dynamic";

const ChatBodySchema = z.object({
  message: z.string().min(1).max(4000),
  partnerKey: PartnerKeySchema.default("partner_a"),
  tripContextId: z.string().optional().nullable(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = ChatBodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a message for Pip.", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const settings = getBureauSettings();
    const result = await runCounterClerkTurn({
      message: parsed.data.message.trim(),
      partnerKey: parsed.data.partnerKey,
      threadId: settings.activeChatThreadId,
      tripContextId: parsed.data.tripContextId ?? null,
    });

    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof MissingApiKeyError) {
      return NextResponse.json(
        { error: err.message, code: "MISSING_API_KEY" },
        { status: 503 }
      );
    }
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Pip tripped over a ledger stack — please try again.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    const newThreadId = generateId("thread");
    const settings = updateBureauSettings({ activeChatThreadId: newThreadId });
    appendChatMessage({
      threadId: settings.activeChatThreadId,
      role: "assistant",
      content:
        "Fresh desk blotter rolled out! Your **Family Passport** and **Trip Board** are right where we left them. What shall we plot next?",
      mood: "welcoming",
      quickReplies: [
        "Brainstorm 3 calm lakeside regions",
        "Update our Family Passport",
        "Compare our saved trips",
      ],
    });
    return NextResponse.json({
      settings,
      chatMessages: listChatMessages(settings.activeChatThreadId),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to start new thread" },
      { status: 500 }
    );
  }
}
