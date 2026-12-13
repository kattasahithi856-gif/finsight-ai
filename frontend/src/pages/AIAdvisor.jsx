
import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { apiRequest } from '../services/api'

const quickQuestions = [
  'How is my business performing?',
  'Which products need restocking?',
  'What are my most profitable products?',
  'How can I improve my profit?',
  'Why are my expenses increasing?',
  'What should I purchase next?',
]

const initialMessage = {
  role: 'assistant',
  text: `Hello! I'm your FinSight AI Business Advisor.

I can help you understand your business performance, analyse sales and expenses, identify inventory risks and make smarter purchasing decisions.

What would you like to explore today?`,
}

function AIAdvisor() {
  const [messages, setMessages] = useState([initialMessage])
  const [question, setQuestion] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [lastFailedQuestion, setLastFailedQuestion] = useState('')

  async function sendMessage(text = question) {
    const trimmedQuestion = text.trim()

    if (!trimmedQuestion || loading) return

    setMessages((previous) => [
      ...previous,
      {
        role: 'user',
        text: trimmedQuestion,
      },
    ])

    setQuestion('')
    setError('')
    setLastFailedQuestion('')
    setLoading(true)

    try {
      const response = await apiRequest('/api/ai/chat', {
        method: 'POST',
        body: JSON.stringify({
          message: trimmedQuestion,
        }),
      })

      if (!response?.reply || typeof response.reply !== 'string') {
        throw new Error('The AI returned an empty response.')
      }

      setMessages((previous) => [
        ...previous,
        {
          role: 'assistant',
          text: response.reply,
        },
      ])
    } catch (err) {
      setError(
        err.message || 'Unable to connect to FinSight AI. Please try again.'
      )
      setLastFailedQuestion(trimmedQuestion)
    } finally {
      setLoading(false)
    }
  }

  function handleClearChat() {
    setMessages([initialMessage])
    setQuestion('')
    setError('')
    setLastFailedQuestion('')
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">INTELLIGENT BUSINESS ASSISTANT</p>
          <h1>AI Business Advisor</h1>
          <p className="subheading">
            Turn your business data into clearer decisions and actionable insights.
          </p>
        </div>
      </div>

      {/* Advisor introduction */}
      <section className="panel advisor-welcome">
        <div className="advisor-avatar">✧</div>

        <div>
          <span className="advisor-online">● FIN SIGHT AI ADVISOR</span>
          <h3>Your business, better understood.</h3>
          <p>
            Get insights into business performance, inventory,
            profitability and purchasing decisions using your business data.
          </p>
        </div>
      </section>

      {/* Suggested questions */}
      <section className="advisor-quick-section">
        <h3>Explore your business</h3>

        <div className="advisor-question-list">
          {quickQuestions.map((item) => (
            <button
              key={item}
              type="button"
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

      {/* Chat interface */}
      <section className="panel advisor-chat-panel">
        <div className="advisor-chat-header">
          <div>
            <h3>Business Conversation</h3>
            <p>Powered by Gemini</p>
          </div>

          <div>
            <span className="advisor-status">
              {loading ? 'Analyzing...' : 'Ready'}
            </span>

            <button
              type="button"
              className="date-button"
              onClick={handleClearChat}
              disabled={loading}
            >
              Clear Chat
            </button>
          </div>
        </div>

        {/* Messages */}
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
                  {message.role === 'user' ? 'You' : 'FinSight AI'}
                </span>

                {message.role === 'assistant' ? (
                  <div className="markdown-response">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {message.text}
                    </ReactMarkdown>
                  </div>
                ) : (
                  <p>{message.text}</p>
                )}
              </div>
            </div>
          ))}

          {/* Loading state */}
          {loading && (
            <div className="advisor-message assistant-message">
              <div className="message-avatar">✧</div>

              <div className="message-content">
                <span>FinSight AI</span>
                <p>Analyzing your business data...</p>
              </div>
            </div>
          )}

          <div aria-live="polite">
            {error && (
              <div className="advisor-error">
                <p className="warning-text">{error}</p>

                <button
                  type="button"
                  className="date-button"
                  onClick={() => sendMessage(lastFailedQuestion)}
                  disabled={loading || !lastFailedQuestion}
                >
                  Try Again
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Message input */}
        <form
          className="advisor-input-area"
          onSubmit={(event) => {
            event.preventDefault()
            sendMessage()
          }}
        >
          <input
            type="text"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="Ask about your sales, inventory or profits..."
            disabled={loading}
            aria-label="Ask FinSight AI a business question"
          />

          <button
            type="submit"
            disabled={!question.trim() || loading}
          >
            {loading ? 'Sending...' : 'Send →'}
          </button>
        </form>

        <p className="advisor-disclaimer">
          AI-generated recommendations are estimates based on available
          business data. Verify important decisions against actual records.
        </p>
      </section>
    </>
  )
}

export default AIAdvisor
