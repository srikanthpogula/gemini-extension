document.addEventListener('DOMContentLoaded', () => {
    const summarizeButton = document.getElementById('summarize-button');
    const summaryOutput = document.getElementById('summary-output');
    const analyzeButton = document.getElementById('analyze-button');
    const analysisOutput = document.getElementById('analysis-output'); // This div now contains the sub-sections
    const analysisStatusMessageDiv = document.getElementById('analysis-status-message'); // New status div
    const seoRecommendationsDiv = document.getElementById('seo-recommendations');
    const aiRecommendationsDiv = document.getElementById('ai-recommendations');
    const painPointsButton = document.getElementById('pain-points-button'); // New button
    const painPointsOutput = document.getElementById('pain-points-output'); // New output div
    const apiKeySection = document.getElementById('api-key-section'); // Get the section
    const apiKeyInput = document.getElementById('api-key-input');
    const saveApiKeyButton = document.getElementById('save-api-key-button');

    // Get references to collapsible headers
    const summaryHeader = document.getElementById('summary-header');
    const analysisHeader = document.getElementById('analysis-header');
    const painPointsHeader = document.getElementById('pain-points-header');

    // Helper function to render bullet points
    function renderBulletPoints(targetDiv, text) {
        targetDiv.innerHTML = ''; // Clear existing content
        if (!text) return;

        const ul = document.createElement('ul');
        const points = text.split(/\*\s|\n- /).filter(point => point.trim() !== ''); // Split by * or - followed by space

        points.forEach(point => {
            const li = document.createElement('li');
            li.textContent = point.trim();
            ul.appendChild(li);
        });
        targetDiv.appendChild(ul);
    }

    // Function to toggle API key section visibility
    function toggleApiKeySection(show) {
        apiKeySection.style.display = show ? 'block' : 'none';
    }

    // Function to toggle collapsible content
    function toggleCollapsible(header, content) {
        header.classList.toggle('active');
        if (content.style.maxHeight) {
            content.style.maxHeight = null;
        } else {
            content.style.maxHeight = content.scrollHeight + "px";
        }
    }

    // Add event listeners for collapsible headers
    summaryHeader.addEventListener('click', () => toggleCollapsible(summaryHeader, summaryOutput));
    analysisHeader.addEventListener('click', () => toggleCollapsible(analysisHeader, analysisOutput));
    painPointsHeader.addEventListener('click', () => toggleCollapsible(painPointsHeader, painPointsOutput));

    // Load API key when popup opens
    chrome.storage.sync.get(['geminiApiKey'], (result) => {
        if (result.geminiApiKey) {
            apiKeyInput.value = result.geminiApiKey;
            toggleApiKeySection(false); // Hide if key is stored
        } else {
            toggleApiKeySection(true); // Show if no key is stored
        }
    });

    // Save API key
    saveApiKeyButton.addEventListener('click', () => {
        const apiKey = apiKeyInput.value;
        chrome.storage.sync.set({ geminiApiKey: apiKey }, () => {
            console.log('Gemini API Key saved.');
            alert('API Key saved successfully!');
            toggleApiKeySection(false); // Hide after saving
        });
    });

    summarizeButton.addEventListener('click', async () => {
        summaryOutput.textContent = 'Summarizing...';
        try {
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            if (!tab || !tab.id) {
                throw new Error("No active tab found.");
            }

            // Inject content script and get page content
            await chrome.scripting.executeScript({
                target: { tabId: tab.id },
                files: ['content.js'],
            });

            // After injection, send a message to content.js to extract content
            const pageContentResponse = await chrome.tabs.sendMessage(tab.id, { action: 'getPageContent' });
            const pageContent = pageContentResponse.content;

            if (!pageContent) {
                summaryOutput.textContent = 'Could not extract content from the page.';
                return;
            }

            // Send content to background script for summarization
            const summaryResponse = await chrome.runtime.sendMessage({ action: 'summarizePage', content: pageContent });
            if (summaryResponse.error) {
                summaryOutput.textContent = 'Error: ' + summaryResponse.error;
            } else {
                summaryOutput.textContent = summaryResponse.summary;
            }
        } catch (error) {
            console.error('Error:', error);
            summaryOutput.textContent = 'Error: ' + error.message;
        }
    });

    analyzeButton.addEventListener('click', async () => {
        // Clear previous analysis content and status message
        seoRecommendationsDiv.textContent = '';
        aiRecommendationsDiv.textContent = '';
        analysisStatusMessageDiv.textContent = 'Analyzing...'; // Show status in the new div

        try {
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            if (!tab || !tab.id) {
                throw new Error("No active tab found.");
            }

            // Inject content script and get page content
            await chrome.scripting.executeScript({
                target: { tabId: tab.id },
                files: ['content.js'],
            });

            // After injection, send a message to content.js to extract content
            const pageContentResponse = await chrome.tabs.sendMessage(tab.id, { action: 'getPageContent' });
            const pageContent = pageContentResponse.content;

            if (!pageContent) {
                analysisStatusMessageDiv.textContent = 'Could not extract content from the page.';
                return;
            }

            // Send content to background script for analysis
            const analysisResponse = await chrome.runtime.sendMessage({ action: 'analyzeContent', content: pageContent });
            console.log('Received analysisResponse from background:', analysisResponse);

            // Clear status message before displaying specific outputs
            analysisStatusMessageDiv.textContent = '';

            if (analysisResponse.error) {
                analysisStatusMessageDiv.textContent = 'Error: ' + analysisResponse.error;
            } else {
                console.log('Setting SEO Recommendations:', analysisResponse.seoRecommendations);
                renderBulletPoints(seoRecommendationsDiv, analysisResponse.seoRecommendations);
                console.log('Setting AI Recommendations:', analysisResponse.aiRecommendations);
                renderBulletPoints(aiRecommendationsDiv, analysisResponse.aiRecommendations);
            }
        } catch (error) {
            console.error('Error:', error);
            analysisStatusMessageDiv.textContent = 'Error: ' + error.message;
        }
    });

    painPointsButton.addEventListener('click', async () => {
        painPointsOutput.textContent = 'Analyzing user pain points...';
        try {
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            if (!tab || !tab.id) {
                throw new Error("No active tab found.");
            }

            await chrome.scripting.executeScript({
                target: { tabId: tab.id },
                files: ['content.js'],
            });

            const pageContentResponse = await chrome.tabs.sendMessage(tab.id, { action: 'getPageContent' });
            const pageContent = pageContentResponse.content;

            if (!pageContent) {
                painPointsOutput.textContent = 'Could not extract content from the page.';
                return;
            }

            const painPointsResponse = await chrome.runtime.sendMessage({ action: 'analyzeUserPainPoints', content: pageContent });
            if (painPointsResponse.error) {
                painPointsOutput.textContent = 'Error: ' + painPointsResponse.error;
            } else {
                renderBulletPoints(painPointsOutput, painPointsResponse.painPoints);
            }
        } catch (error) {
            console.error('Error:', error);
            painPointsOutput.textContent = 'Error: ' + error.message;
        }
    });
});
