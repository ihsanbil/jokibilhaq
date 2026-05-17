import { NextResponse } from "next/server";
import axios from "axios";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    
    // Forward request to local Python backend
    const response = await axios.post("http://127.0.0.1:8000/chat", body);
    
    return NextResponse.json(response.data);
  } catch (error: any) {
    console.error("Chatbot Proxy Error:", error.message);
    if (error.code === "ECONNREFUSED") {
        return NextResponse.json({ response: "Server sedang maintenance. Silakan WA admin!" }, { status: 503 });
    }
    return NextResponse.json({ error: "Failed to connect to chatbot" }, { status: 500 });
  }
}
