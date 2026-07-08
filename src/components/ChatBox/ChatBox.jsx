import { useContext, useEffect, useRef, useState } from "react";
import { assets } from "../../assets";
import { sendMessage } from "../../config/firebase";
import { AppContext } from "../../context/AppContext";
import "./ChatBox.css";

const ChatBox = () => {
  const { userData, chatData, selectedUser } = useContext(AppContext);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load messages for selected user
  useEffect(() => {
    if(!selectedUser) return;
    
    // Find the chat for the selected user from chatData
    const selectedChat = chatData?.find(chat => chat.uid === selectedUser.id);
    if(selectedChat && selectedChat.messages) {
      // Sort messages by timestamp
      const sortedMessages = selectedChat.messages.sort((a, b) => 
        new Date(a.timestamp) - new Date(b.timestamp)
      );
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMessages(sortedMessages);
    } else {
      setMessages([]);
    }
  }, [selectedUser, chatData])

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (input.trim() && selectedUser) {
      try {
        await sendMessage(userData.id, selectedUser.id, input);
        setInput("");
      } catch (error) {
        console.error("Failed to send message:", error);
      }
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(e);
    }
  };

  if (!selectedUser) {
    return (
      <div className="chat-box empty-state">
        <div className="empty-content">
          <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
          </svg>
          <h2>Welcome to Chat</h2>
          <p>Select a user to start messaging</p>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-box">
      <div className="chat-header">
        <div className="chat-header-info">
          <img 
            src={selectedUser?.avatar || assets.avatar_icon} 
            alt="" 
            className="chat-header-avatar"
          />
          <div className="chat-header-details">
            <h3>{selectedUser?.name || "Unknown"}</h3>
            <span className="online-status">Online</span>
          </div>
        </div>
        <div className="chat-header-actions">
          <button className="icon-button">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </button>
          <button className="icon-button">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="1"></circle>
              <circle cx="12" cy="5" r="1"></circle>
              <circle cx="12" cy="19" r="1"></circle>
            </svg>
          </button>
        </div>
      </div>

      <div className="chat-messages">
        {messages.length === 0 ? (
          <div className="no-messages">
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`message ${
                message.senderId === userData?.id ? "sent" : "received"
              }`}
            >
              <div className="message-content">
                <p>{message.text}</p>
                <span className="message-time">
                  {new Date(message.timestamp).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input-container">
        <form onSubmit={handleSendMessage} className="chat-input-form">
          <button type="button" className="attach-button">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path>
            </svg>
          </button>
          <input
            type="text"
            placeholder="Type a message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            className="chat-input"
          />
          <button type="submit" className="send-button" disabled={!input.trim()}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="22" y1="2" x2="11" y2="13"></line>
              <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatBox;