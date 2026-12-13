import { GoogleGenAI } from '@google/genai';
import { HfInference } from '@huggingface/inference';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }

  const { prompt } = req.body || {};

  if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
    return res.status(400).json({ error: 'Prompt is required' });
  }

  const cleanPrompt = prompt.trim();

  // Try Netlify AI Gateway (Gemini image generation)
  const gatewayKey = process.env.NETLIFY_AI_GATEWAY_KEY || process.env.GEMINI_API_KEY;
  const gatewayUrl = (process.env.NETLIFY_AI_GATEWAY_URL || process.env.GOOGLE_GEMINI_BASE_URL || '').replace(/\/$/, '');

  if (gatewayKey || gatewayUrl) {
    try {
      const options = {};
      if (gatewayKey) options.apiKey = gatewayKey;
      if (gatewayUrl) options.httpOptions = { baseUrl: gatewayUrl };

      const ai = new GoogleGenAI(options);
      const response = await ai.models.generateContent({
        model: 'gemini-nano-banana-3',
        contents: cleanPrompt,
      });

      const parts = response.candidates?.[0]?.content?.parts ?? [];
      const imagePart = parts.find((part) => part.inlineData);
      const imageBase64 = imagePart?.inlineData?.data;

      if (imageBase64) {
        const mimeType = imagePart?.inlineData?.mimeType || 'image/png';
        return res.status(200).json({
          image: `data:${mimeType};base64,${imageBase64}`,
          success: true,
        });
      }
    } catch (aiError) {
      console.error('Netlify AI Gateway error:', aiError);
      // Fall through to Hugging Face if HF token is present
      if (!process.env.HF_ACCESS_TOKEN) {
        return res.status(500).json({
          error: 'Failed to generate image',
          details: aiError.message,
        });
      }
    }
  }

  // Fallback to Hugging Face if HF_ACCESS_TOKEN is configured
  if (process.env.HF_ACCESS_TOKEN) {
    try {
      const hf = new HfInference(process.env.HF_ACCESS_TOKEN);
      const imageBlob = await hf.textToImage({
        model: 'stabilityai/stable-diffusion-xl-base-1.0',
        inputs: cleanPrompt,
        parameters: {
          negative_prompt: 'blurry, low quality, distorted',
          num_inference_steps: 20,
        },
      });

      const buffer = Buffer.from(await imageBlob.arrayBuffer());
      const base64Image = `data:image/png;base64,${buffer.toString('base64')}`;

      return res.status(200).json({
        image: base64Image,
        success: true,
      });
    } catch (hfError) {
      console.error('Hugging Face error:', hfError);
      return res.status(500).json({
        error: 'Failed to generate image',
        details: hfError.message,
      });
    }
  }

  return res.status(500).json({
    error: 'Image generation service is not available. Please verify Netlify AI Gateway or Hugging Face configuration.',
  });
}
