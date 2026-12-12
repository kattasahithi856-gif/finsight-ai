
import { useState } from 'react'
import { apiRequest } from '../services/api'

const quickQuestions = [
  'How is my business performing?',
  'Which products need restocking?',
  'What are my most profitable products?',
  'How can I improve my profit?',
]

function AIAdvisor() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hello! I am your Finsight AI Business Advisor. Ask me about your business performance, inventory, sales or purchasing decisions.',
    },
  ])

  const [question, setQuestion] = useState('')
  const [loading, setLoading] = useState(false)

  async function sendMessage(text = question) {
    const trimmedQuestion = text.trim()

    if (!trimmedQuestion || loading) return

    setMessages((previous) => [
      ...previous,
      { role: 'user', text: trimmedQuestion },
    ])

    setQuestion('')
    setLoading(true)

    try {
      const response = await apiRequest('/api/ai/chat', {
        method: 'POST',
        body: JSON.stringify({
          message: trimmedQuestion,
        }),
      })

      setMessages((previous) => [
        ...previous,
        {
          role: 'assistant',
          text: response.reply,
        },
      ])
    } catch (error) {
      setMessages((previous) => [
        ...previous,
        {
          role: 'assistant',
          text: `Sorry, I couldn't get a response from the AI service. ${error.message}`,
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">INTELLIGENT BUSINESS ASSISTANT</p>
          <h1>AI Business Advisor</h1>
          <p className="subheading">
            Ask questions and get insights to make better business decisions.
          </p>
        </div>
      </div>

      <section className="panel advisor-welcome">
        <div className="advisor-avatar">✧</div>

        <div>
          <span className="advisor-online">
            ● AI Advisor
          </span>

          <h3>Your business, better understood.</h3>

          <p>
            Ask questions about sales, profit, inventory and
            purchasing. Get insights to support your business decisions.
          </p>
        </div>
      </section>

      <section className="advisor-quick-section">
        <h3>Suggested questions</h3>

        <div className="advisor-question-list">
          {quickQuestions.map((item) => (
            <button
              key={item}
              className="advisor-question"
              onClick={() => sendMessage(item)}
              disabled={loading}
            >
              {item}
              <span>→</span>
            </button>
          ))}
        </div>
      </section>

      <section className="panel advisor-chat-panel">
        <div className="advisor-chat-header">
          <div>
            <h3>Business Conversation</h3>
            <p>Finsight AI Assistant</p>
          </div>

          <span className="advisor-status">
            {loading ? 'Thinking...' : 'Ready'}
          </span>
        </div>

        <div className="advisor-messages">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`advisor-message ${
                message.role === 'user'
                  ? 'user-message'
                  : 'assistant-message'
              }`}
            >
              {message.role === 'assistant' && (
                <div className="message-avatar">✧</div>
              )}

              <div className="message-content">
                <span>
                  {message.role === 'user'
                    ? 'You'
                    : 'Finsight AI'}
                </span>

                <p>{message.text}</p>
              </div>
            </div>
          ))}

          {loading && (
            <div className="advisor-message assistant-message">
              <div className="message-avatar">✧</div>
              <div className="message-content">
                <span>Finsight AI</span>
                <p>Analyzing your question...</p>
              </div>
            </div>
          )}
        </div>

        <form
          className="advisor-input-area"
          onSubmit={(e) => {
            e.preventDefault()
            sendMessage()
          }}
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask something about your business..."
            disabled={loading}
          />

          <button
            type="submit"
            disabled={!question.trim() || loading}
          >
            {loading ? 'Sending...' : 'Send →'}
          </button>
        </form>

        <p className="advisor-disclaimer">
          AI-generated insights should be verified against your actual
          business records before making purchasing decisions.
        </p>
      </section>
    </>
  )
}

export default AIAdvisor
