import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET() {
  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    console.error("[API] GET messages error:", JSON.stringify(error));
    return NextResponse.json(
      { error: error.message, details: error },
      { status: 500 }
    );
  }

  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { nickname, content } = body;

  if (!content || content.trim().length === 0) {
    return NextResponse.json({ error: "留言内容不能为空" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("messages")
    .insert({
      nickname: (nickname || "路人").trim().slice(0, 20) || "路人",
      content: content.trim().slice(0, 500),
    })
    .select()
    .single();

  if (error) {
    console.error("[API] POST message error:", JSON.stringify(error));
    return NextResponse.json(
      { error: error.message, details: error },
      { status: 500 }
    );
  }

  return NextResponse.json(data, { status: 201 });
}