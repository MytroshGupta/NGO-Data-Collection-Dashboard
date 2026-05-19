const { GoogleGenAI } = require('@google/genai');
const Report = require('../models/Report');

// Initialize Gemini API client
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// @desc    Generate weekly summary using Gemini AI
// @route   POST /api/ai/summary
// @access  Private (Admin)
const generateSummary = async (req, res) => {
  try {
    // 1. Fetch all reports to summarize
    // For a real production app, we would filter by date (e.g., last 7 days)
    const reports = await Report.find().sort({ createdAt: -1 });

    if (reports.length === 0) {
      return res.status(400).json({ success: false, message: 'No reports found to summarize' });
    }

    // 2. Format the data to send to Gemini
    const reportSummaryData = reports.map(r => ({
      activity: r.activityType,
      region: r.village,
      beneficiaries: r.beneficiariesCount,
      issue: r.issue,
      description: r.description,
      date: r.createdAt
    }));

    // Convert to JSON string
    const dataString = JSON.stringify(reportSummaryData);

    // 3. Construct the prompt
    const prompt = `Analyze the following NGO field report data and generate:
    1. A short weekly summary
    2. Main issues reported
    3. Low engagement regions (if any)
    4. Suggestions for improvement

    Return the response as a valid JSON object with the following structure:
    {
      "summary": "...",
      "mainIssues": ["...", "..."],
      "lowEngagementRegions": ["...", "..."],
      "suggestions": ["...", "..."]
    }

    Do not include markdown blocks like \`\`\`json. Return strictly the JSON.

    Report Data:
    ${dataString}
    `;

    // 4. Call Gemini API
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    const aiResponseText = response.text;

    // 5. Parse the JSON response
    let parsedData;
    try {
      parsedData = JSON.parse(aiResponseText.trim());
    } catch (parseError) {
      // If AI didn't return perfect JSON, fallback
      parsedData = {
        summary: aiResponseText,
        mainIssues: ["Failed to parse specific issues"],
        lowEngagementRegions: [],
        suggestions: ["Ensure AI returns strict JSON"]
      };
    }

    res.status(200).json({
      success: true,
      data: parsedData
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Translate and extract structured data from voice transcript
// @route   POST /api/ai/translate-and-extract
// @access  Private
const translateAndExtract = async (req, res) => {
  try {
    const { transcript } = req.body;
    
    if (!transcript) {
      return res.status(400).json({ success: false, message: 'Transcript is required' });
    }

    const prompt = `Translate this NGO field report into English and extract the following details. If a detail is not mentioned, leave it as an empty string.
    The report may mention multiple beneficiaries. Extract ALL of them into a "beneficiaries" array.

    For each beneficiary, extract:
    1. Name
    2. Age (number)
    3. Gender (Male, Female, or Other)
    4. Phone number
    5. Bank Name
    6. Bank Account Number
    7. IFSC Code

    Also extract the overall report details:
    8. State
    9. District
    10. Village or Region
    11. Activity Type (e.g. Farmer Training, Medical Camp, Awareness Program, Food Distribution, Education Program)
    12. Beneficiary count (number)
    13. Main issue (e.g. Water shortage, Transport issue, Low attendance, Health issue, Other)
    14. Summary of the report

    Return the response strictly as a valid JSON object with the following structure:
    {
      "beneficiaries": [
        {
          "name": "...",
          "age": "...",
          "gender": "...",
          "phone": "...",
          "bankName": "...",
          "accountNumber": "...",
          "ifscCode": "..."
        }
      ],
      "state": "...",
      "district": "...",
      "village": "...",
      "activityType": "...",
      "beneficiaryCount": "...",
      "mainIssue": "...",
      "summary": "..."
    }
    
    If you cannot find a specific field, leave it as an empty string. If you find a number for the count or age, keep it as a string representation of the number.
    Do not include markdown blocks like \`\`\`json. Return strictly the JSON.

    Report Transcript:
    "${transcript}"
    `;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });
      const aiResponseText = response.text;
      
      let parsedData;
      try {
        parsedData = JSON.parse(aiResponseText.trim());
      } catch (parseError) {
        console.error("AI JSON Parse Error:", parseError, "AI Response:", aiResponseText);
        return res.status(500).json({ success: false, message: 'Failed to parse AI response' });
      }

      res.status(200).json({
        success: true,
        data: parsedData
      });
    } catch (apiError) {
      console.error("Gemini API Error:", apiError);
      res.status(500).json({ success: false, message: apiError.message || 'Gemini API Error' });
    }
  } catch (error) {
    console.error("Unexpected Error in translateAndExtract:", error);
    res.status(500).json({ success: false, message: error.message || 'Server error' });
  }
};

module.exports = {
  generateSummary,
  translateAndExtract
};
