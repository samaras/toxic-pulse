/**
 * aiAnalysis.ts
 *
 * Calls the Google Gemini API to get sentiment + toxicity in one shot.
 * Uses the generateContent endpoint with response_mime_type: application/json
 * for clean structured output without markdown fences.
 */

// ------------------------------------------------------------------
// Types
// ------------------------------------------------------------------

export interface AnalysisResult {
  sentiment: number;       // 0.0 – 1.0  (1 = very positive)
  sentimentLabel: "positive" | "neutral" | "negative";
  toxicity: number;        // 0.0 – 1.0  (1 = very toxic)
  toxic: boolean;
  summary: string;         // one-line human-readable summary
}

// ------------------------------------------------------------------
// Prompt
// ------------------------------------------------------------------

const SYSTEM_INSTRUCTION = `
You are a community health analyzer for Reddit moderators.
Given a post title and body, return ONLY a JSON object — no markdown, no preamble.

Schema:
{
  "sentiment": <float 0.0-1.0>,
  "sentimentLabel": "positive" | "neutral" | "negative",
  "toxicity": <float 0.0-1.0>,
  "toxic": <boolean>,
  "summary": "<one sentence description of the content>"
}

Rules:
- sentiment 0.0 = very negative, 1.0 = very positive
- toxicity 0.0 = completely civil, 1.0 = extremely toxic/hateful
- toxic = true when toxicity > 0.4
- summary must be 15 words or fewer
`.trim();

// ------------------------------------------------------------------
// Main function
// ------------------------------------------------------------------

const GEMINI_MODEL = "gemini-2.0-flash";

/**
 * Analyzes a Reddit post's text via Gemini.
 *
 * Uses the Gemini generateContent REST endpoint directly — Devvit
 * supports fetch() inside triggers. API key is retrieved from
 * Devvit settings (configured in main.ts via Devvit.addSettings).
 */
export async function analyzePost(
  title: string,
  body: string,
  apiKey: string
): Promise<AnalysisResult> {
  const userMessage = `Post title: ${title}\n\nPost body: ${body || "(no body)"}`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      system_instruction: {
        parts: [{ text: SYSTEM_INSTRUCTION }],
      },
      contents: [
        {
          role: "user",
          parts: [{ text: userMessage }],
        },
      ],
      generationConfig: {
        // Ask Gemini to return JSON directly — no markdown fences needed
        response_mime_type: "application/json",
        maxOutputTokens: 256,
        temperature: 0.1, // low temperature = more consistent structured output
      },
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Gemini API error ${response.status}: ${err}`);
  }

  const data = await response.json();

  // Gemini response shape:
  // data.candidates[0].content.parts[0].text
  const raw: string = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "{}";

  // Strip markdown fences defensively (shouldn't be needed with response_mime_type set)
  const clean = raw.replace(/```json|```/g, "").trim();

  const parsed: AnalysisResult = JSON.parse(clean);
  return parsed;
}
