import { initGenerativeModel, generateContent } from './gemini-api.js';

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'summarizePage') {
        (async () => {
            try {
                const result = await chrome.storage.sync.get(['geminiApiKey']);
                const apiKey = result.geminiApiKey;

                if (!apiKey) {
                    sendResponse({ error: 'Gemini API Key not set. Please set it in the extension popup.' });
                    return;
                }

                initGenerativeModel(apiKey);
                const prompt = `Summarize the following text:

${request.content}`;
                const summary = await generateContent(prompt);
                sendResponse({ summary: summary });
            } catch (error) {
                console.error('Gemini API error:', error);
                sendResponse({ error: error.message });
            }
        })();
        return true; // Indicates an asynchronous response
    } else if (request.action === 'analyzeContent') {
        (async () => {
            try {
                const result = await chrome.storage.sync.get(['geminiApiKey']);
                const apiKey = result.geminiApiKey;

                if (!apiKey) {
                    sendResponse({ error: 'Gemini API Key not set. Please set it in the extension popup.' });
                    return;
                }

                initGenerativeModel(apiKey);
                const prompt = `Analyze the following webpage content from an SEO perspective and also identify any potential issues or areas for improvement in terms of how an AI model might interpret or process this content. Provide a clear, concise list of issues and suggestions for improvement, formatted as bullet points.

Separate your response into two distinct sections using the headings "### SEO Recommendations:" and "### AI Model Interpretation & Issues:".

Content:
${request.content}`;
                const fullAnalysis = await generateContent(prompt);
                console.log('Gemini fullAnalysis response:', fullAnalysis);

                const seoMarker = "### SEO Recommendations:";
                const aiMarker = "### AI Model Interpretation & Issues:";

                let seoRecommendations = "";
                let aiRecommendations = "";

                if (fullAnalysis.includes(seoMarker) && fullAnalysis.includes(aiMarker)) {
                    const seoStartIndex = fullAnalysis.indexOf(seoMarker) + seoMarker.length;
                    const aiStartIndex = fullAnalysis.indexOf(aiMarker) + aiMarker.length;

                    if (seoStartIndex < aiStartIndex) {
                        seoRecommendations = fullAnalysis.substring(seoStartIndex, aiStartIndex).trim();
                        aiRecommendations = fullAnalysis.substring(aiStartIndex).trim();
                    } else {
                        // Handle cases where AI marker might come first or markers are malformed
                        seoRecommendations = fullAnalysis.substring(seoStartIndex).trim();
                        aiRecommendations = "Could not clearly separate AI recommendations.";
                    }
                } else if (fullAnalysis.includes(seoMarker)) {
                    seoRecommendations = fullAnalysis.substring(fullAnalysis.indexOf(seoMarker) + seoMarker.length).trim();
                    aiRecommendations = "Could not find distinct AI recommendations.";
                } else if (fullAnalysis.includes(aiMarker)) {
                    aiRecommendations = fullAnalysis.substring(fullAnalysis.indexOf(aiMarker) + aiMarker.length).trim();
                    seoRecommendations = "Could not find distinct SEO recommendations.";
                } else {
                    // If no markers are found, put everything in SEO or a default section
                    seoRecommendations = "Could not clearly separate recommendations. Full analysis: " + fullAnalysis;
                }
                console.log('Parsed SEO Recommendations:', seoRecommendations);
                console.log('Parsed AI Recommendations:', aiRecommendations);

                sendResponse({ seoRecommendations: seoRecommendations, aiRecommendations: aiRecommendations });
            } catch (error) {
                console.error('Gemini API error:', error);
                sendResponse({ error: error.message });
            }
        })();
        return true; // Indicates an asynchronous response
    } else if (request.action === 'analyzeUserPainPoints') {
        (async () => {
            try {
                const result = await chrome.storage.sync.get(['geminiApiKey']);
                const apiKey = result.geminiApiKey;

                if (!apiKey) {
                    sendResponse({ error: 'Gemini API Key not set. Please set it in the extension popup.' });
                    return;
                }

                initGenerativeModel(apiKey);
                const prompt = `Analyze the following webpage content and list down potential pain points a user might face when accessing this page, from a user experience (UX) perspective. Provide a clear, concise list of pain points, formatted as bullet points.

Content:
${request.content}`;
                const painPoints = await generateContent(prompt);
                sendResponse({ painPoints: painPoints });
            } catch (error) {
                console.error('Gemini API error:', error);
                sendResponse({ error: error.message });
            }
        })();
        return true; // Indicates an asynchronous response
    }
});
