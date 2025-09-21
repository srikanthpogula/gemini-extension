chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'getPageContent') {
        const bodyText = document.body ? document.body.innerText : '';
        sendResponse({ content: bodyText });
    }
    return true; // Indicates an asynchronous response
});

