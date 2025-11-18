import { HfInference } from '@huggingface/inference';

const hf = new HfInference(process.env.HF_ACCESS_TOKEN);

export default async function handler(req, res) {
  if (req.method === 'POST') {
    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    try {
      const imageBlob = await hf.textToImage({
        model: 'stabilityai/stable-diffusion-xl-base-1.0',
        inputs: prompt,
        parameters: {
          negative_prompt: 'blurry, low quality, distorted',
          num_inference_steps: 20
        }
      });

      const buffer = Buffer.from(await imageBlob.arrayBuffer());
      const base64Image = `data:image/png;base64,${buffer.toString('base64')}`;

      res.status(200).json({ 
        image: base64Image,
        success: true 
      });
    } catch (error) {
      console.error('Error generating image:', error);
      res.status(500).json({ 
        error: 'Failed to generate image',
        details: error.message 
      });
    }
  } else {
    res.setHeader('Allow', ['POST']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}