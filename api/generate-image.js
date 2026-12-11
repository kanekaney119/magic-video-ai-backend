
module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Use POST" });
  }

  try {
    const prompt = req.body?.prompt;

    if (!prompt || typeof prompt !== "string") {
      return res.status(400).json({ error: "Prompt is required" });
    }

    if (!process.env.HF_TOKEN) {
      return res.status(500).json({ error: "HF_TOKEN is missing" });
    }

    const { InferenceClient } = await import("@huggingface/inference");

    const client = new InferenceClient(process.env.HF_TOKEN);

    const image = await client.textToImage({
      provider: "fal-ai",
      model: "black-forest-labs/FLUX.1-schnell",
      inputs: prompt,
      parameters: { num_inference_steps: 5 }
    });

    const buffer = Buffer.from(await image.arrayBuffer());

    res.setHeader("Content-Type", image.type || "image/png");
    return res.status(200).send(buffer);

  } catch (error) {
    console.error("Image generation error:", error);
    return res.status(500).json({
      error: error.message || "Image generation failed"
    });
  }
};
