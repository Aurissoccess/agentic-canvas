import { NextResponse } from 'next/server';
import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';

export async function POST(req: Request) {
  try {
    const { prompt, model, apiKeys, aspectRatio, quality } = await req.json();

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    // 1. OpenAI DALL-E models
    if (model?.startsWith('dall-e')) {
      const apiKey = apiKeys?.openaiKey || process.env.OPENAI_API_KEY;
      if (!apiKey) throw new Error('OPENAI_API_KEY is missing');
      
      const openai = new OpenAI({ apiKey });
      
      // Map aspect ratio to DALL-E 3 supported sizes
      let size: "1024x1024" | "1792x1024" | "1024x1792" = "1024x1024";
      if (aspectRatio === '16:9') size = "1792x1024";
      if (aspectRatio === '9:16') size = "1024x1792";
      
      // DALL-E 3 supports quality: 'standard' | 'hd'
      const imageQuality = quality === 'hd' ? 'hd' : 'standard';

      const response = await openai.images.generate({
        model: model, // 'dall-e-3' or 'dall-e-2'
        prompt: prompt,
        n: 1,
        size: size,
        quality: imageQuality
      });

      return NextResponse.json({ imageUrl: response.data[0].url });
    }
    if (model?.startsWith('imagen')) {
      const apiKey = apiKeys?.geminiKey || process.env.GEMINI_API_KEY;
      if (!apiKey) throw new Error('GEMINI_API_KEY is missing');

      // The standard GoogleGenerativeAI sdk doesn't officially expose Imagen 3/4 easily without vertex AI,
      // but if the user has access via their specific key, we can try using the standard fetch.
      // For now, we will fallback to mock for Imagen if it fails, but let's try calling it.
      try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:predict?key=${apiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            instances: [{ prompt }],
            parameters: { sampleCount: 1 }
          })
        });
        
        const data = await response.json();
        if (data.predictions && data.predictions[0]) {
          const base64Image = data.predictions[0].bytesBase64Encoded;
          if (base64Image) {
            return NextResponse.json({ imageUrl: `data:image/jpeg;base64,${base64Image}` });
          }
        }
        throw new Error('Imagen returned unexpected format');
      } catch (err: any) {
        console.error('Imagen failed, falling back to mock:', err);
      }
    }

    // 3. Fallback / Mock
    await new Promise(resolve => setTimeout(resolve, 2000));
    // Use an image based on hash of the prompt so it's consistent for the same prompt
    const hash = prompt.split('').reduce((a: number, b: string) => { a = ((a << 5) - a) + b.charCodeAt(0); return a & a }, 0);
    const mockImageUrl = `https://picsum.photos/seed/${Math.abs(hash)}/512/512`;

    return NextResponse.json({ 
      imageUrl: mockImageUrl, 
      message: `Generated using mock (Model: ${model})` 
    });

  } catch (error: any) {
    console.error('Image Gen Error:', error);
    return NextResponse.json({ error: error.message || 'Something went wrong' }, { status: 500 });
  }
}
