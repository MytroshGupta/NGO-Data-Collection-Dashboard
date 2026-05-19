const { GoogleGenAI } = require('@google/genai');
require('dotenv').config({ path: './.env' });

async function test() {
  try {
    console.log("Using API Key:", process.env.GEMINI_API_KEY ? "Set" : "Not Set");
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    const prompt = `Translate this NGO field report into English and extract:
    1. Activity type
    2. Region
    3. Beneficiary count
    4. Main issue
    5. Summary

    Return the response strictly as a valid JSON object with the following structure:
    {
      "activityType": "...",
      "region": "...",
      "beneficiaryCount": "...",
      "mainIssue": "...",
      "summary": "..."
    }
    
    If you cannot find a specific field, leave it as an empty string. If you find a number for the count, keep it as a string representation of the number.
    Do not include markdown blocks like \`\`\`json. Return strictly the JSON.

    Report Transcript:
    "నెల్లూరులో రైతులకు శిక్షణ ఇచ్చాం."
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    console.log("Success:", response.text);
  } catch (err) {
    console.error("Error:", err);
  }
}

test();
