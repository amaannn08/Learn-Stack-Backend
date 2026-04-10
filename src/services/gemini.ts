type ImageResult = {
  image_url: string;
  provider: "gemini";
  mocked?: boolean;
};

type VideoResult = {
  video_url: string;
  provider: "gemini";
  mocked: boolean;
};

/** Image models that support native image output via generateContent (see https://ai.google.dev/gemini-api/docs/image-generation). */
const DEFAULT_IMAGE_MODEL = "gemini-2.5-flash-image";

export async function generateImageFromPrompt(imagePrompt: string): Promise<ImageResult> {
  const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  if (!apiKey) {
    throw new Error("GOOGLE_GENERATIVE_AI_API_KEY is not set");
  }

  const model =
    process.env.GEMINI_IMAGE_MODEL?.trim() || DEFAULT_IMAGE_MODEL;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: imagePrompt }] }],
        generationConfig: { responseModalities: ["TEXT", "IMAGE"] },
      }),
    }
  );

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Gemini image generation failed: ${err}`);
  }

  const data = await response.json();
  const parts = data?.candidates?.[0]?.content?.parts ?? [];
  const imagePart = parts.find((p: { inlineData?: { mimeType?: string; data?: string }; inline_data?: { mime_type?: string; data?: string } }) => {
    if (p.inlineData?.data) return true;
    if (p.inline_data?.data) return true;
    return false;
  });
  const inline = imagePart?.inlineData ?? imagePart?.inline_data;
  const mimeType = inline?.mimeType ?? (inline as { mime_type?: string })?.mime_type;
  const imageData = inline?.data;

  if (!imageData || !mimeType) {
    throw new Error("Gemini image generation returned no image bytes");
  }

  return {
    image_url: `data:${mimeType};base64,${imageData}`,
    provider: "gemini",
  };
}

export async function generateVideoFromPrompt(): Promise<VideoResult> {
  // Gemini video generation APIs are long-running and model/account dependent.
  // Return a stable placeholder to keep the pipeline functional until provider wiring is finalized.
  return {
    video_url: "https://samplelib.com/lib/preview/mp4/sample-5s.mp4",
    provider: "gemini",
    mocked: true,
  };
}
