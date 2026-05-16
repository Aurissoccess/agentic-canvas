const fs = require('fs');
const envFile = fs.readFileSync('.env.local', 'utf8');
const apiKey = envFile.split('\n').find(line => line.startsWith('GEMINI_API_KEY')).split('=')[1].trim();

async function listModelsRest() {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
  const data = await res.json();
  if (data.models) {
    console.log(JSON.stringify(data.models.map(m => m.name), null, 2));
  } else {
    console.log("Error:", data);
  }
}

listModelsRest();
