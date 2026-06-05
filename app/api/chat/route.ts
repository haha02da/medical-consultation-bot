import { NextRequest, NextResponse } from "next/server";
import { generateText, Output } from "ai";
import { createOpenAI } from "@ai-sdk/openai";
import { z } from "zod";
import { supabase } from "@/lib/supabase";
import { MEDICAL_SYSTEM_PROMPT } from "@/lib/prompts";
import { ConsultationRecord } from "@/types";

const openrouter = createOpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
});

const ResponseSchema = z.object({
  message: z.string(),
  classification: z.object({
    intent: z.enum(["symptom_inquiry", "hospital_info", "appointment", "emergency", "general"]),
    symptoms: z.array(z.string()),
    suspected_conditions: z.array(z.string()),
    recommended_department: z.string(),
    is_emergency: z.boolean(),
    urgency_level: z.enum(["즉시", "당일", "수일내", "일반"]),
  }),
});

interface ChatRequestBody {
  message: string;
  session_id: string;
  history: { role: "user" | "assistant"; content: string }[];
}

export async function POST(req: NextRequest) {
  try {
    const body: ChatRequestBody = await req.json();
    const { message, session_id, history } = body;

    if (!message?.trim() || !session_id) {
      return NextResponse.json({ error: "message와 session_id가 필요합니다." }, { status: 400 });
    }

    const { output } = await generateText({
      model: openrouter("openrouter/auto"),
      output: Output.object({ schema: ResponseSchema }),
      system: MEDICAL_SYSTEM_PROMPT,
      messages: [
        ...history.slice(-10).map((m) => ({ role: m.role as "user" | "assistant", content: m.content })),
        { role: "user" as const, content: message },
      ],
    });

    const { error: dbError } = await supabase.from("consultations").insert({
      session_id,
      patient_message: message,
      ai_response: output.message,
      classification: output.classification,
    });

    if (dbError) {
      console.error("Supabase insert error:", dbError);
    }

    return NextResponse.json(output);
  } catch (err) {
    console.error("Chat API error:", err);
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const session_id = req.nextUrl.searchParams.get("session_id");

  if (!session_id) {
    return NextResponse.json({ error: "session_id가 필요합니다." }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("consultations")
    .select("*")
    .eq("session_id", session_id)
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ records: data as ConsultationRecord[] });
}
