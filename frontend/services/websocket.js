// services/websocket.js

class WebSocketService {
  constructor(url) {
    this.url = url;
    this.ws = null;
    this.onMessageCallback = () => {};
  }

  connect() {
    this.ws = new WebSocket(this.url);

    this.ws.onopen = () => {
      console.log('WebSocket connected');
    };

    this.ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      this.onMessageCallback(data);
    };

    this.ws.onclose = () => {
      console.log('WebSocket disconnected. Reconnecting...');
      // Reconnect after a delay
      setTimeout(() => this.connect(), 1000);
    };

    this.ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };
  }

  sendMessage(message) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    }
  }

  onMessage(callback) {
    this.onMessageCallback = callback;
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
    }
  }
}

// Example usage
// const ws = new WebSocketService('ws://127.0.0.1:8000/ws/scan-results');
// ws.connect();
// ws.onMessage((data) => {
//   console.log('Received real-time update:', data);
// });

export default WebSocketService;