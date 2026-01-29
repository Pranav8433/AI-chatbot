import React, { useState, useEffect } from 'react';
import { io } from "socket.io-client";
import './App.css';

function App() {
  const [socket, setSocket] = useState(null)
  const [messages, setMessages] = useState([
  ]);
  const [input, setInput] = useState("");

  const handleSend = () => {
    if (input.trim() === "") return;

    // Create new message object
    const userMessage = {
      id: Date.now(),
      text: input,
      sender: "user"
    };

    // Update stateful array with new message
      setMessages((prev) => [...prev, userMessage]);

    // Clear input field
    setInput("");
    socket.emit('ai-message', input)
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') handleSend();
  };

  useEffect(() => {
    let socketInstance = io("http://localhost:3000");
    setSocket(socketInstance)
    socketInstance.on('ai-message-response', (response) => {
      const botMessage = {
        id: Date.now() + 1,
        text: response, 
        sender: "bot"
      }
       setMessages((prev) => [...prev, botMessage]);
    })
  }, [])

  return (
    <div className="chat-container">
      <header className="chat-header">
        <h1>AI Powered Bot</h1>
      </header>

      <div className="messages-list">
        {messages.map((msg) => (
          <div key={msg.id} className={`message-bubble ${msg.sender}`}>
            {msg.text}
          </div>
        ))}
      </div>

      <div className="input-area">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyPress}
          placeholder="Type a message..."
        />
        <button onClick={handleSend}>Send</button>
      </div>
    </div>
  );
}

export default App;