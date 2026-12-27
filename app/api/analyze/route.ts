import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("image") as File | null;
    const mode = formData.get("mode") as string | null;

    if (!file) {
      return Response.json({ error: "No image uploaded" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const base64Image = Buffer.from(bytes).toString("base64");

    const prompt =
      mode === "recipe"
        ? "Look at the ingredients in this photo. Give me one realistic, tasty 5-minute recipe I can make right now with what you see. Include a catchy title, short ingredients list, and 3-4 quick steps."
        : "Roast whatever is in this photo like a ruthless food critic (or if it's a desk/room, roast the setup). Give it a brutal score out of 10 at the top, followed by 3 short, funny sentences.";

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: [
        prompt,
        {
          inlineData: {
            data: base64Image,
            mimeType: file.type,
          },
        },
      ],
    });

    return Response.json({ result: response.text });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Something went wrong";
    return Response.json({ error: message }, { status: 500 });
  }
}