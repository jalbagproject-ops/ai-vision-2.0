
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  const API_KEY = process.env.MAGIC_HOUR_API_KEY;

  if (!API_KEY) {
    return res.status(500).json({
      error: "Magic Hour API key is missing"
    });
  }

  try {
    const { prompt, duration = 5 } = req.body || {};

    if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
      return res.status(400).json({
        error: "Please enter a valid prompt"
      });
    }

    const seconds = Number(duration);

    if (![5, 10].includes(seconds)) {
      return res.status(400).json({
        error: "Unsupported duration"
      });
    }

    const response = await fetch(
      "https://api.magichour.ai/v1/text-to-video",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          end_seconds: seconds,
          style: {
            prompt: prompt.trim()
          },
          aspect_ratio: "16:9",
          model: "ltx-2.5",
          resolution: "480p",
          audio: false,
          name: "AI Vision 2.0 Generation"
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.message || data.error || "Generation failed",
        details: data
      });
    }

    return res.status(200).json({
      success: true,
      projectId: data.id,
      creditsCharged: data.credits_charged,
      message: "Video generation started"
    });

  } catch (error) {
    return res.status(500).json({
      error: "Server error",
      details: error.message
    });
  }
}

