
import { useState } from 'react'

const quickQuestions = [
  'How is my business performing?',
  'Which products need restocking?',
  'What are my most profitable products?',
  'How can I improve my profit?',
]

const sampleReplies = [
  {
    keywords: ['business', 'performance', 'profit'],
    reply:
      'Your sample dashboard shows revenue of ₹2,48,500 and net profit of ₹1,05,700. Your inventory also has some products that need attention. Consider reviewing low-stock items before your next purchase.',
  },
  {
    keywords: ['restock', 'stock', 'inventory'],
    reply:
      'Based on the sample inventory, Toor Dal, Milk and Tea Powder need attention. Check their predicted demand and current stock before deciding how much to reorder.',
  },
  {
    keywords: ['product', 'selling', 'profitable'],
    reply:
      'Basmati Rice, Sunflower Oil and Sugar are among the top-selling products in the sample dashboard. Compare their sales revenue with purchase costs to understand their actual profitability.',
  },
  {
    keywords: ['improve', 'increase', 'margin'],
    reply:
      'You can start by reviewing product-wise profit margins, comparing supplier prices and avoiding excess inventory. Purchase quantities should be planned using expected demand and your available budget.',
  },
]

function getAdvisorReply(question) {
  const normalizedQuestion = question.toLowerCase()

  const matchedReply = sampleReplies.find((item) =>
    item.keywords.some((keyword) =>
      normalizedQuestion.includes(keyword)
    )
  )

  if (matchedReply) {
    return matchedReply.reply
  }

  return 'I can help you understand your business data, inventory, sales and purchasing decisions. Try asking about your business performance, products that need restocking or ways to improve profit.'
}

function AIAdvisor() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hello! I am your Finsight AI Business Advisor. I can help you understand your business performance, inventory and purchasing decisions. What would you like to know?',
    },
  ])

  const [question, setQuestion] = useState('')

  function sendMessage(text = question) {
    const trimmedQuestion = text.trim()

    if (!trimmedQuestion) return

    const userMessage = {
      role: 'user',
      text: trimmedQuestion,
    }

    const assistantMessage = {
      role: 'assistant',
      text: getAdvisorReply(trimmedQuestion),
    }

    setMessages((previous) => [
      ...previous,
      userMessage,
      assistantMessage,
    ])

    setQuestion('')
  }

  return (
    <>
      {/* Page Heading */}

      <div className="page-heading">
        <div>
          <p className="eyebrow">INTELLIGENT BUSINESS ASSISTANT</p>
          <h1>AI Business Advisor</h1>
          <p className="subheading">
            Ask questions and get insights to make better business decisions.
          </p>
        </div>
      </div>

      {/* Advisor Introduction */}

      <section className="panel advisor-welcome">
        <div className="advisor-avatar">✧</div>

        <div>
          <span className="advisor-online">
            ● Assistant available
          </span>

          <h3>Your business, better understood.</h3>

          <p>
            Ask questions about sales, profit, inventory and
            purchasing. Finsight AI is designed to turn business
            information into actionable insights.
          </p>
        </div>
      </section>

      {/* Quick Questions */}

      <section className="advisor-quick-section">
        <h3>Suggested questions</h3>

        <div className="advisor-question-list">
          {quickQuestions.map((item) => (
            <button
              key={item}
              className="advisor-question"
              onClick={() => sendMessage(item)}
            >
              {item}
              <span>→</span>
            </button>
          ))}
        </div>
      </section>

      {/* Chat Interface */}

      <section className="panel advisor-chat-panel">

        <div className="advisor-chat-header">
          <div>
            <h3>Business Conversation</h3>
            <p>Finsight AI Assistant</p>
          </div>

          <span className="advisor-status">
            Demo mode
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

        </div>

        {/* Message Input */}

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
          />

          <button
            type="submit"
            disabled={!question.trim()}
          >
            Send →
          </button>
        </form>

        <p className="advisor-disclaimer">
          Demo responses use predefined sample information.
          Connect the AI backend for data-grounded answers.
        </p>

      </section>
    </>
  )
}

export default AIAdvisor
