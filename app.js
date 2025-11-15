// Aurora AI Chat Application with Gemini API
// Configuration - Replace with your actual API key
const GEMINI_API_KEY = 'YOUR_GEMINI_API_KEY'; // Replace with your actual API key
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`;

// DOM Elements
const chatContainer = document.getElementById('chat-container');
const messagesContainer = document.getElementById('messages');
const userInput = document.getElementById('user-input');
const sendButton = document.getElementById('send-btn');
const clearChatBtn = document.getElementById('clear-chat-btn');
const copyLastBtn = document.getElementById('copy-last-btn');
const newChatBtn = document.getElementById('new-chat-btn');
const historyList = document.getElementById('history-list');
const themeToggle = document.getElementById('theme-toggle');
const mobileThemeToggle = document.getElementById('mobile-theme-toggle');
const themeIcon = document.getElementById('theme-icon');
const mobileThemeIcon = document.getElementById('mobile-theme-icon');
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const sidebar = document.getElementById('sidebar');
const rateLimitAlert = document.getElementById('rate-limit-alert');

// State
let conversations = JSON.parse(localStorage.getItem('aurora-conversations')) || [];
let currentConversationId = localStorage.getItem('aurora-current-conversation') || Date.now().toString();
let isProcessing = false;
let currentResponse = '';

// Initialize the app
function init() {
    loadConversation(currentConversationId);
    setupEventListeners();
    updateThemeIcons();
    hljs.highlightAll();
}

// Setup event listeners
function setupEventListeners() {
    // Send message on button click
    sendButton.addEventListener('click', sendMessage);
    
    // Send message on Enter (without Shift)
    userInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });
    
    // Enable/disable send button based on input
    userInput.addEventListener('input', () => {
        sendButton.disabled = !userInput.value.trim();
    });
    
    // Clear chat
    clearChatBtn.addEventListener('click', clearChat);
    
    // Copy last AI response
    copyLastBtn.addEventListener('click', copyLastResponse);
    
    // New chat
    newChatBtn.addEventListener('click', createNewChat);
    
    // Theme toggle
    themeToggle.addEventListener('click', toggleTheme);
    mobileThemeToggle.addEventListener('click', toggleTheme);
    
    // Mobile menu toggle
    mobileMenuBtn.addEventListener('click', () => {
        sidebar.classList.toggle('hidden');
    });
    
    // Suggestion buttons
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('suggestion-btn')) {
            userInput.value = e.target.textContent;
            sendButton.disabled = false;
            userInput.focus();
        }
    });
    
    // Handle window resize for mobile/desktop view
    window.addEventListener('resize', () => {
        if (window.innerWidth >= 768) {
            sidebar.classList.remove('hidden');
        }
    });
}

// Toggle dark/light theme
function toggleTheme() {
    document.documentElement.classList.toggle('dark');
    localStorage.setItem('aurora-theme', document.documentElement.classList.contains('dark') ? 'dark' : 'light');
    updateThemeIcons();
}

// Update theme icons based on current theme
function updateThemeIcons() {
    const isDark = document.documentElement.classList.contains('dark');
    themeIcon.className = isDark ? 'fas fa-sun text-gray-400' : 'fas fa-moon text-gray-500';
    mobileThemeIcon.className = isDark ? 'fas fa-sun text-gray-400' : 'fas fa-moon text-gray-500';
}

// Create a new chat conversation
function createNewChat() {
    currentConversationId = Date.now().toString();
    localStorage.setItem('aurora-current-conversation', currentConversationId);
    conversations[currentConversationId] = {
        id: currentConversationId,
        title: 'New Chat',
        messages: []
    };
    localStorage.setItem('aurora-conversations', JSON.stringify(conversations));
    loadConversation(currentConversationId);
    updateHistoryList();
    sidebar.classList.add('hidden');
}

// Clear current chat
function clearChat() {
    if (confirm('Are you sure you want to clear this conversation?')) {
        conversations[currentConversationId].messages = [];
        localStorage.setItem('aurora-conversations', JSON.stringify(conversations));
        loadConversation(currentConversationId);
    }
}

// Copy last AI response to clipboard
function copyLastResponse() {
    const aiMessages = messagesContainer.querySelectorAll('.message-bubble:not(.user-message)');
    if (aiMessages.length > 0) {
        const lastMessage = aiMessages[aiMessages.length - 1];
        const text = lastMessage.querySelector('.message-content').innerText;
        navigator.clipboard.writeText(text).then(() => {
            // Show temporary feedback
            const originalText = copyLastBtn.innerHTML;
            copyLastBtn.innerHTML = '<i class="fas fa-check mr-1"></i> Copied!';
            setTimeout(() => {
                copyLastBtn.innerHTML = originalText;
            }, 2000);
        });
    }
}

// Load a conversation
function loadConversation(conversationId) {
    messagesContainer.innerHTML = '';
    
    // Add welcome message if no messages
    if (!conversations[conversationId] || conversations[conversationId].messages.length === 0) {
        addWelcomeMessage();
        return;
    }
    
    // Load conversation messages
    conversations[conversationId].messages.forEach(msg => {
        if (msg.role === 'user') {
            addUserMessage(msg.content);
        } else {
            addAIMessage(msg.content, false);
        }
    });
    
    // Scroll to bottom
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

// Add welcome message
function addWelcomeMessage() {
    const welcomeMessage = `
        <div class="message-bubble flex items-start gap-4">
            <div class="w-8 h-8 rounded-full bg-primary-500 flex items-center justify-center flex-shrink-0">
                <i class="fas fa-robot text-white"></i>
            </div>
            <div class="bg-white dark:bg-gray-800 rounded-2xl rounded-tl-none p-4 shadow-sm max-w-3xl">
                <p class="mb-2">Hello! I'm Aurora, your AI assistant powered by Google's Gemini. How can I help you today?</p>
                <div class="flex flex-wrap gap-2 mt-3">
                    <button class="suggestion-btn bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 px-3 py-1.5 rounded-lg text-sm transition-colors">
                        Explain quantum computing
                    </button>
                    <button class="suggestion-btn bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 px-3 py-1.5 rounded-lg text-sm transition-colors">
                        Write a poem about technology
                    </button>
                    <button class="suggestion-btn bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 px-3 py-1.5 rounded-lg text-sm transition-colors">
                        Help me debug this code
                    </button>
                </div>
            </div>
        </div>
    `;
    messagesContainer.innerHTML = welcomeMessage;
}

// Add user message to chat
function addUserMessage(content) {
    const messageElement = document.createElement('div');
    messageElement.className = 'message-bubble user-message flex justify-end';
    messageElement.innerHTML = `
        <div class="max-w-3xl bg-primary-500 text-white rounded-2xl rounded-tr-none p-4 shadow-sm">
            <div class="message-content">${formatMessage(content)}</div>
        </div>
        <div class="w-8 h-8 rounded-full bg-primary-500 flex items-center justify-center flex-shrink-0 ml-2">
            <i class="fas fa-user text-white"></i>
        </div>
    `;
    messagesContainer.appendChild(messageElement);
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

// Add AI message to chat
function addAIMessage(content, isStreaming = true) {
    // Create typing indicator if streaming
    if (isStreaming) {
        const typingElement = document.createElement('div');
        typingElement.className = 'message-bubble flex items-start gap-4 typing-indicator-container';
        typingElement.innerHTML = `
            <div class="w-8 h-8 rounded-full bg-primary-500 flex items-center justify-center flex-shrink-0">
                <i class="fas fa-robot text-white"></i>
            </div>
            <div class="bg-white dark:bg-gray-800 rounded-2xl rounded-tl-none p-4 shadow-sm max-w-3xl">
                <div class="typing-indicator">
                    <span class="typing-indicator w-2 h-2 bg-gray-400 rounded-full"></span>
                    <span class="typing-indicator w-2 h-2 bg-gray-400 rounded-full"></span>
                    <span class="typing-indicator w-2 h-2 bg-gray-400 rounded-full"></span>
                </div>
            </div>
        `;
        messagesContainer.appendChild(typingElement);
        chatContainer.scrollTop = chatContainer.scrollHeight;
        return typingElement;
    }
    
    // Add final message
    const messageElement = document.createElement('div');
    messageElement.className = 'message-bubble flex items-start gap-4';
    messageElement.innerHTML = `
        <div class="w-8 h-8 rounded-full bg-primary-500 flex items-center justify-center flex-shrink-0">
            <i class="fas fa-robot text-white"></i>
        </div>
        <div class="bg-white dark:bg-gray-800 rounded-2xl rounded-tl-none p-4 shadow-sm max-w-3xl">
            <div class="message-content">${formatMessage(content)}</div>
        </div>
    `;
    messagesContainer.appendChild(messageElement);
    chatContainer.scrollTop = chatContainer.scrollHeight;
    
    // Highlight code blocks
    setTimeout(() => {
        hljs.highlightAll();
    }, 100);
    
    return messageElement;
}

// Format message content with markdown and code blocks
function formatMessage(content) {
    // Convert newlines to <br>
    let formatted = content.replace(/\n/g, '<br>');
    
    // Handle code blocks
    formatted = formatted.replace(/```([\s\S]*?)```/g, (match, code) => {
        const langMatch = code.match(/^(\w+)\n/);
        const language = langMatch ? langMatch[1] : 'plaintext';
        const codeContent = langMatch ? code.substring(langMatch[0].length) : code;
        return `<pre><code class="language-${language}">${escapeHtml(codeContent)}</code></pre>`;
    });
    
    // Handle inline code
    formatted = formatted.replace(/`([^`]+)`/g, '<code class="bg-gray-100 dark:bg-gray-700 px-1.5 py-0.5 rounded">$1</code>');
    
    // Handle bold
    formatted = formatted.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    
    // Handle italic
    formatted = formatted.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    
    return formatted;
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '<',
        '>': '>',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// Send message to Gemini API
async function sendMessage() {
    if (isProcessing || !userInput.value.trim()) return;
    
    const userMessage = userInput.value.trim();
    userInput.value = '';
    sendButton.disabled = true;
    isProcessing = true;
    
    // Add user message to UI
    addUserMessage(userMessage);
    
    // Add to conversation history
    if (!conversations[currentConversationId]) {
        conversations[currentConversationId] = {
            id: currentConversationId,
            title: userMessage.substring(0, 30) + (userMessage.length > 30 ? '...' : ''),
            messages: []
        };
    }
    
    conversations[currentConversationId].messages.push({
        role: 'user',
        content: userMessage
    });
    
    // Create typing indicator
    const typingIndicator = addAIMessage('', true);
    
    try {
        // Prepare API request
        const response = await fetch(GEMINI_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                contents: [
                    {
                        role: "user",
                        parts: [{ text: userMessage }]
                    }
                ],
                generationConfig: {
                    temperature: 0.7,
                    topK: 1,
                    topP: 1,
                    maxOutputTokens: 2048,
                    stopSequences: []
                }
            })
        });
        
        if (!response.ok) {
            if (response.status === 429) {
                showRateLimitAlert();
                throw new Error('Rate limit exceeded');
            }
            throw new Error(`API request failed with status ${response.status}`);
        }
        
        const data = await response.json();
        let aiResponse = '';
        
        // Handle different response formats
        if (data.candidates && data.candidates.length > 0) {
            const content = data.candidates[0].content;
            if (content.parts && content.parts.length > 0) {
                aiResponse = content.parts[0].text;
            }
        }
        
        // Remove typing indicator
        typingIndicator.remove();
        
        // Add AI response to UI
        addAIMessage(aiResponse, false);
        
        // Add to conversation history
        conversations[currentConversationId].messages.push({
            role: 'model',
            content: aiResponse
        });
        
        // Update conversation title if it's the first message
        if (conversations[currentConversationId].messages.length === 2) {
            conversations[currentConversationId].title = userMessage.substring(0, 30) + (userMessage.length > 30 ? '...' : '');
        }
        
        // Save to localStorage
        localStorage.setItem('aurora-conversations', JSON.stringify(conversations));
        updateHistoryList();
        
    } catch (error) {
        console.error('Error:', error);
        typingIndicator.remove();
        
        // Show error message
        addAIMessage("Sorry, I encountered an error. Please try again later.", false);
    } finally {
        isProcessing = false;
        sendButton.disabled = false;
        userInput.focus();
    }
}

// Show rate limit alert
function showRateLimitAlert() {
    rateLimitAlert.classList.remove('hidden');
    setTimeout(() => {
        rateLimitAlert.classList.add('hidden');
    }, 5000);
}

// Update conversation history sidebar
function updateHistoryList() {
    historyList.innerHTML = '';
    
    // Get conversations sorted by last activity (most recent first)
    const sortedConversations = Object.values(conversations).sort((a, b) => {
        const aLast = a.messages.length ? a.messages[a.messages.length - 1].timestamp || 0 : 0;
        const bLast = b.messages.length ? b.messages[b.messages.length - 1].timestamp || 0 : 0;
        return bLast - aLast;
    });
    
    sortedConversations.forEach(conv => {
        const convElement = document.createElement('div');
        convElement.className = `p-3 rounded-lg cursor-pointer transition-colors ${currentConversationId === conv.id ? 'bg-primary-100 dark:bg-primary-900/30' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`;
        convElement.innerHTML = `
            <div class="flex items-center">
                <div class="w-8 h-8 rounded-lg bg-primary-500 flex items-center justify-center mr-3">
                    <i class="fas fa-message text-white"></i>
                </div>
                <div class="truncate">${conv.title}</div>
            </div>
        `;
        convElement.addEventListener('click', () => {
            currentConversationId = conv.id;
            localStorage.setItem('aurora-current-conversation', currentConversationId);
            loadConversation(currentConversationId);
            updateHistoryList();
            sidebar.classList.add('hidden');
        });
        historyList.appendChild(convElement);
    });
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Load theme from localStorage
    const savedTheme = localStorage.getItem('aurora-theme');
    if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        document.documentElement.classList.add('dark');
    }
    
    init();
    updateHistoryList();
});