import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';

export async function POST(req: Request) {
  let userPrompt = '';
  try {
    const { prompt, model, apiKeys } = await req.json();
    userPrompt = prompt;

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    const systemInstruction = `You are an expert prompt engineer. Your job is to take a short description (usually in Uzbek or Russian or English) and convert it into a highly detailed, professional, English text-to-image prompt. Focus on lighting, style, camera angle, and atmosphere. Keep it concise but descriptive. DO NOT return any conversational text, ONLY return the final English prompt.`;

    let enhancedPrompt = '';

    // Route to selected model
    if (model?.startsWith('gpt') || model?.startsWith('o1')) {
      const apiKey = apiKeys?.openaiKey || process.env.OPENAI_API_KEY;
      if (!apiKey) throw new Error('OPENAI_API_KEY is missing');
      
      const openai = new OpenAI({ apiKey });
      
      let messages: any[] = [];
      if (model?.startsWith('o1')) {
        // o1 models do not support the "system" role yet, push everything to user
        messages = [{ role: 'user', content: `${systemInstruction}\n\nHere is my request: ${prompt}` }];
      } else {
        messages = [
          { role: 'system', content: systemInstruction },
          { role: 'user', content: prompt }
        ];
      }

      const completion = await openai.chat.completions.create({
        messages: messages,
        model: model, // e.g., 'gpt-4o', 'o1-preview'
      });
      enhancedPrompt = completion.choices[0].message.content || '';

    } else if (model?.startsWith('claude')) {
      const apiKey = apiKeys?.anthropicKey || process.env.ANTHROPIC_API_KEY;
      if (!apiKey) throw new Error('ANTHROPIC_API_KEY is missing');

      const anthropic = new Anthropic({ apiKey });
      const msg = await anthropic.messages.create({
        model: model, // e.g., 'claude-3-5-sonnet-20240620'
        max_tokens: 1000,
        system: systemInstruction,
        messages: [
          { role: 'user', content: prompt }
        ],
      });
      // @ts-ignore
      enhancedPrompt = msg.content[0].text;

    } else {
      // Default to Gemini
      const apiKey = apiKeys?.geminiKey || process.env.GEMINI_API_KEY;
      if (!apiKey) {
        // Fallback mock if no API key is set for Gemini
        return NextResponse.json({ 
          enhancedPrompt: `[MOCK - ${model}] A highly detailed, cinematic, 8k resolution, photorealistic image of: ${prompt}. Cinematic lighting, intricate details, unreal engine 5 render, hyperrealistic.`,
          message: 'Mock Mode (No API Key found)'
        });
      }

      const genAI = new GoogleGenerativeAI(apiKey);
      const geminiModelStr = model || 'gemini-3-flash-preview'; 
      const geminiModel = genAI.getGenerativeModel({ model: geminiModelStr });
      const result = await geminiModel.generateContent(`${systemInstruction}\n\nUser Input: ${prompt}`);
      enhancedPrompt = (await result.response).text();
    }

    return NextResponse.json({ enhancedPrompt: enhancedPrompt.trim() });
  } catch (error: any) {
    console.error('LLM API Error:', error);
    
    // Return actual error as JSON to be handled gracefully by UI
    return NextResponse.json({ 
      error: `API Error: ${error.message}` 
    }, { status: 500 }); 
  }
}
