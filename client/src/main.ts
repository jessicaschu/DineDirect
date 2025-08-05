import './styles.css';

// Simple chat application implementation
class RestaurantChatApp {
  private messages: any[] = [];
  private conversationId: string = '';
  private userId: string = 'user-' + Date.now();
  private apiUrl = '/api';

  constructor() {
    this.init();
  }

  private async init() {
    this.setupDOM();
    await this.startConversation();
    this.bindEvents();
  }

  private setupDOM() {
    document.body.innerHTML = `
      <div class="min-h-screen bg-gray-50 flex flex-col">
        <!-- Header -->
        <header class="bg-white shadow-sm border-b">
          <div class="max-w-4xl mx-auto px-4 py-4">
            <div class="flex items-center justify-between">
              <div class="flex items-center space-x-3">
                <div class="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center">
                  <i class="fas fa-robot text-white text-lg"></i>
                </div>
                <div>
                  <h1 class="text-xl font-bold text-gray-800">RestaurantBot</h1>
                  <p class="text-sm text-gray-600">Your personal dining assistant</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <!-- Chat Container -->
        <main class="flex-1 max-w-4xl mx-auto w-full flex flex-col">
          <!-- Messages -->
          <div id="messages-container" class="flex-1 overflow-y-auto p-4 space-y-4">
            <!-- Messages will be inserted here -->
          </div>

          <!-- Input -->
          <div class="border-t bg-white p-4">
            <div class="flex items-end space-x-3">
              <div class="flex-1 relative">
                <textarea
                  id="message-input"
                  placeholder="Ask for restaurant recommendations..."
                  rows="2"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                ></textarea>
              </div>
              <button 
                id="send-button"
                class="flex-shrink-0 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
              >
                <i class="fas fa-paper-plane"></i>
              </button>
            </div>
            
            <!-- Quick Actions -->
            <div class="flex flex-wrap gap-2 mt-3">
              <button class="quick-action px-3 py-1 text-sm border border-gray-300 rounded-full hover:bg-gray-50 transition-colors" data-action="new-search">
                <i class="fas fa-search mr-1"></i>New Search
              </button>
              <button class="quick-action px-3 py-1 text-sm border border-gray-300 rounded-full hover:bg-gray-50 transition-colors" data-action="change-cuisine">
                <i class="fas fa-utensils mr-1"></i>Different Cuisine
              </button>
              <button class="quick-action px-3 py-1 text-sm border border-gray-300 rounded-full hover:bg-gray-50 transition-colors" data-action="rate-experience">
                <i class="fas fa-star mr-1"></i>Rate Experience
              </button>
            </div>
          </div>
        </main>
      </div>
    `;
  }

  private bindEvents() {
    const sendButton = document.getElementById('send-button') as HTMLButtonElement;
    const messageInput = document.getElementById('message-input') as HTMLTextAreaElement;
    const quickActions = document.querySelectorAll('.quick-action');

    sendButton.addEventListener('click', () => this.handleSendMessage());
    messageInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.handleSendMessage();
      }
    });

    quickActions.forEach(button => {
      button.addEventListener('click', (e) => {
        const action = (e.currentTarget as HTMLElement).dataset.action;
        this.handleQuickAction(action!);
      });
    });
  }

  private async handleSendMessage() {
    const messageInput = document.getElementById('message-input') as HTMLTextAreaElement;
    const message = messageInput.value.trim();
    
    if (!message) return;

    messageInput.value = '';
    this.addMessage({
      content: message,
      isBot: false,
      messageType: 'text'
    });

    try {
      const response = await fetch(`${this.apiUrl}/recommendations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: message, userId: this.userId })
      });

      const recommendations = await response.json();
      
      if (recommendations.restaurants && recommendations.restaurants.length > 0) {
        this.addMessage({
          content: `Great! I found ${recommendations.restaurants.length} restaurants that match your preferences:`,
          isBot: true,
          messageType: 'restaurants',
          data: { restaurants: recommendations.restaurants }
        });
      } else {
        this.addMessage({
          content: "I'm sorry, I couldn't find any restaurants matching your criteria. Could you try a different search?",
          isBot: true,
          messageType: 'text'
        });
      }
    } catch (error) {
      console.error('Error getting recommendations:', error);
      this.addMessage({
        content: "I'm having trouble connecting to my restaurant database right now. Please try again in a moment.",
        isBot: true,
        messageType: 'text'
      });
    }
  }

  private handleQuickAction(action: string) {
    const quickMessages = {
      'new-search': "I'd like to search for new restaurants with different preferences.",
      'change-cuisine': "Can you recommend restaurants with a different cuisine?",
      'rate-experience': "I'd like to rate my recent dining experience."
    };

    const message = quickMessages[action as keyof typeof quickMessages];
    if (message) {
      const messageInput = document.getElementById('message-input') as HTMLTextAreaElement;
      messageInput.value = message;
      this.handleSendMessage();
    }
  }

  private addMessage(message: any) {
    this.messages.push(message);
    this.renderMessage(message);
    this.scrollToBottom();
  }

  private renderMessage(message: any) {
    const messagesContainer = document.getElementById('messages-container')!;
    const messageEl = document.createElement('div');
    messageEl.className = `flex items-start space-x-3 ${!message.isBot ? 'justify-end' : ''}`;

    if (message.isBot) {
      messageEl.innerHTML = `
        <div class="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center flex-shrink-0">
          <i class="fas fa-robot text-white text-sm"></i>
        </div>
        <div class="bg-gray-100 rounded-lg rounded-tl-none p-4 max-w-full">
          <p class="text-gray-800">${message.content}</p>
          ${message.messageType === 'restaurants' ? this.renderRestaurants(message.data.restaurants) : ''}
        </div>
      `;
    } else {
      messageEl.innerHTML = `
        <div class="bg-orange-500 text-white rounded-lg rounded-tr-none p-4 max-w-md">
          <p>${message.content}</p>
        </div>
        <div class="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center flex-shrink-0">
          <i class="fas fa-user text-white text-sm"></i>
        </div>
      `;
    }

    messagesContainer.appendChild(messageEl);
  }

  private renderRestaurants(restaurants: any[]): string {
    return `
      <div class="mt-4 space-y-4">
        ${restaurants.map(restaurant => `
          <div class="bg-white rounded-xl shadow-sm border p-4">
            <div class="flex flex-col md:flex-row gap-4">
              <img src="${restaurant.imageUrl}" alt="${restaurant.name}" class="w-full md:w-24 h-24 object-cover rounded-lg" />
              <div class="flex-1">
                <div class="flex items-start justify-between mb-2">
                  <h3 class="text-lg font-semibold text-gray-800">${restaurant.name}</h3>
                  <div class="flex items-center space-x-1">
                    <i class="fas fa-star text-yellow-400"></i>
                    <span class="text-sm text-gray-600">${(restaurant.rating / 10).toFixed(1)}</span>
                  </div>
                </div>
                <p class="text-gray-600 text-sm mb-3">${restaurant.description}</p>
                <div class="grid grid-cols-2 gap-2 text-xs">
                  <div class="flex items-center text-gray-500">
                    <i class="fas fa-utensils text-orange-500 mr-1"></i>
                    <span>${restaurant.cuisine}</span>
                  </div>
                  <div class="flex items-center text-gray-500">
                    <i class="fas fa-map-marker-alt text-orange-500 mr-1"></i>
                    <span>${restaurant.location}</span>
                  </div>
                  <div class="flex items-center text-gray-500">
                    <i class="fas fa-dollar-sign text-orange-500 mr-1"></i>
                    <span>${restaurant.priceRange}</span>
                  </div>
                  <div class="flex items-center text-gray-500">
                    <i class="fas fa-heart text-orange-500 mr-1"></i>
                    <span>${restaurant.ambiance}</span>
                  </div>
                </div>
                <div class="flex items-center justify-between mt-3">
                  <div class="flex space-x-2">
                    ${restaurant.features.map((feature: string) => `
                      <span class="px-2 py-1 bg-green-600 text-white text-xs rounded-full">${feature}</span>
                    `).join('')}
                    ${(restaurant.dietaryOptions || []).map((option: string) => `
                      <span class="px-2 py-1 bg-gray-200 text-gray-700 text-xs rounded-full">${option}</span>
                    `).join('')}
                  </div>
                </div>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  private scrollToBottom() {
    const messagesContainer = document.getElementById('messages-container')!;
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  private async startConversation() {
    try {
      const response = await fetch(`${this.apiUrl}/conversations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: this.userId })
      });

      const conversation = await response.json();
      this.conversationId = conversation.id;

      // Add welcome message
      this.addMessage({
        content: "Hi! I'm your personal restaurant assistant. I can help you find the perfect dining spot based on your preferences. What kind of food are you in the mood for today?",
        isBot: true,
        messageType: 'text'
      });
    } catch (error) {
      console.error('Error starting conversation:', error);
    }
  }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new RestaurantChatApp();
});