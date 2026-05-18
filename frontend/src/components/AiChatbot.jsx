import { useState } from "react";
import axios from "axios";
import "./AIChatbot.css";

const AIChatbot = () => {

  const [isOpen, setIsOpen] = useState(false);

  const [message, setMessage] = useState("");

  const [chat, setChat] = useState([
    {
      sender: "ai",
      text: "Hi 👋 I'm Feasto AI. Ask me for food recommendations!",
    },
  ]);

  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {

    if (!message.trim()) return;

    const userMessage = {
      sender: "user",
      text: message
    };

    setChat((prev) => [...prev, userMessage]);

    setLoading(true);

    try {

      console.log(localStorage.getItem("userId"));
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL || "http://localhost:8080"}/api/ai/chat`,
        {
          message,

        userId: localStorage.getItem("userId")
        }
      );

      const aiMessage = {
        sender: "ai",
        text: response.data.reply
      };

      setChat((prev) => [...prev, aiMessage]);

    } catch (error) {

      setChat((prev) => [
        ...prev,
        {
          sender: "ai",
          text: "AI recommendation service unavailable"
        },
      ]);
    }

    setMessage("");

    setLoading(false);
  };

  return (

    <div className="chatbot-wrapper">

      {/* CHAT WINDOW */}

      {isOpen && (

        <div className="chat-window">

          <div className="chat-header">

            <div>
              <h2>Ask Feasto AI</h2>

              <p>
                Always here to help you eat well
              </p>
            </div>

            <button
              onClick={() => setIsOpen(false)}
            >
              ✕
            </button>

          </div>

          <div className="chat-body">

            {chat.map((msg, index) => (

              <div
                key={index}
                className={`message ${msg.sender}`}
              >

                <span className="label">

                  {msg.sender === "user"
                    ? "You"
                    : "AI"}

                </span>

                {msg.text}

              </div>
            ))}

            {loading && (

              <div className="loading">
                AI is thinking...
              </div>
            )}

          </div>

          <div className="chat-input">

            <input
              type="text"
              placeholder="Type your meal preference..."
              value={message}
              onChange={(e) =>
                setMessage(e.target.value)
              }
              onKeyDown={(e) =>
                e.key === "Enter" &&
                sendMessage()
              }
            />

            <button onClick={sendMessage}>
              ➤
            </button>

          </div>

        </div>
      )}

      {/* FLOATING BUTTON */}

      <button
        className={`fab ${isOpen ? "open" : ""}`}
        onClick={() => setIsOpen(!isOpen)}
      >

        <div className="fab-inner">

          {isOpen ? "✕" : "F"}

        </div>

      </button>

    </div>
  );
};

export default AIChatbot;