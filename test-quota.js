const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');

const envFile = fs.readFileSync('.env.local', 'utf8');
const apiKey = envFile.split('\n').find(line => line.startsWith('GEMINI_API_KEY')).split('=')[1].trim();

const genAI = new GoogleGenerativeAI(apiKey);

const modelsToTest = [
  "gemini-2.5-flash",
  "gemini-2.5-pro",
  "gemini-2.0-flash",
  "gemini-3.1-pro-preview",
  "gemini-3-flash-preview"
];

async function testAll() {
  for (const modelStr of modelsToTest) {
    try {
      const model = genAI.getGenerativeModel({ model: modelStr });
      await model.generateContent("hello");
      console.log(`✅ ${modelStr} - SUCCESS (Has Quota)`);
    } catch (e) {
      console.log(`❌ ${modelStr} - FAILED: ${e.message.split('\n')[0]}`);
    }
  }
}

testAll();
