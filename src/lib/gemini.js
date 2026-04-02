const MODELS = [
  "gemini-2.5-flash",
  "gemini-2.0-flash",
  "gemini-2.0-flash-lite",
];

export const getGeminiResponse = async (prompt) => {
  const key = import.meta.env.VITE_GEMINI_API_KEY;
  if (!key) return "Error: Key not found in environment.";

  for (const model of MODELS) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      );

      const data = await res.json();

      if (res.ok) {
        console.log(`# Using model: ${model}`);
        return data.candidates?.[0]?.content?.parts?.[0]?.text ?? "No response";
      }

      console.warn(` ${model} failed (${res.status}), trying next...`);
    } catch (err) {
      console.warn(` ${model} error: ${err.message}, trying next...`);
    }
  }

  return "Error: All models failed. Please try again later.";
};