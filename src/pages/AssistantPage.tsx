import { ArrowUp, Sparkles } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PageContainer } from '@/components/layout/Layout'
import { ProductCard } from '@/components/product/ProductCard'
import { cn, createId } from '@/lib/utils'
import { assistantService, SUGGESTED_QUESTIONS } from '@/services/assistantService'
import type { ChatMessage } from '@/types'

const WELCOME: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content: "Hi! I'm your SmartCart assistant. Tell me what you're looking for — a product, a budget, or who it's for — and I'll find the best matches.",
}

export function AssistantPage() {
  const [params, setParams] = useSearchParams()
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME])
  const [input, setInput] = useState('')
  const [thinking, setThinking] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)
  const initialQuery = useRef(params.get('q'))

  const send = async (text: string) => {
    const content = text.trim().slice(0, 500)
    if (!content || thinking) return
    const userMessage: ChatMessage = { id: createId('msg'), role: 'user', content }
    const history = [...messages, userMessage]
    setMessages(history)
    setInput('')
    setThinking(true)
    try {
      const reply = await assistantService.sendMessage(content, history)
      setMessages((m) => [...m, { id: createId('msg'), role: 'assistant', content: reply.content, products: reply.products }])
    } catch {
      setMessages((m) => [...m, { id: createId('msg'), role: 'assistant', content: 'Sorry, I had trouble with that. Please try again.' }])
    } finally {
      setThinking(false)
    }
  }

  useEffect(() => {
    const q = initialQuery.current
    if (q) {
      initialQuery.current = null
      setParams({}, { replace: true })
      void send(q)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, thinking])

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    void send(input)
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      if (e.nativeEvent.isComposing || e.keyCode === 229) return
      e.preventDefault()
      void send(input)
    }
  }

  return (
    <PageContainer className="flex max-w-4xl flex-col pt-8">
      <div className="flex items-center gap-3 pb-6">
        <span className="flex size-11 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
          <Sparkles className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">Shopping assistant</h1>
          <p className="text-sm text-muted">Ask about products, budgets, gifts or comparisons</p>
        </div>
      </div>

      <div className="flex min-h-[55vh] flex-col gap-6 rounded-3xl border border-border bg-surface/50 p-4 sm:p-6" role="log" aria-live="polite" aria-label="Conversation">
        {messages.map((m) => (
          <div key={m.id} className={cn('flex flex-col gap-3', m.role === 'user' ? 'items-end' : 'items-start')}>
            <div className={cn('max-w-[85%] rounded-3xl px-4 py-3 leading-relaxed sm:max-w-[75%]', m.role === 'user' ? 'rounded-br-lg bg-foreground text-background' : 'rounded-bl-lg bg-background text-foreground shadow-card')}>
              <span className="sr-only">{m.role === 'user' ? 'You said: ' : 'Assistant said: '}</span>
              {m.content}
            </div>
            {m.products && m.products.length > 0 && (
              <ul className="grid w-full grid-cols-2 gap-3 md:grid-cols-3">
                {m.products.map((p) => (
                  <li key={p.id} className="flex">
                    <ProductCard product={p} className="w-full" />
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
        {thinking && (
          <div className="flex w-fit items-center gap-1.5 rounded-3xl rounded-bl-lg bg-background px-4 py-4 shadow-card" aria-label="Assistant is typing">
            {[0, 150, 300].map((d) => (
              <span key={d} className="size-2 animate-bounce rounded-full bg-muted" style={{ animationDelay: `${d}ms` }} />
            ))}
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="sticky bottom-0 flex flex-col gap-3 bg-background pb-4 pt-4">
        <ul className="scrollbar-none flex gap-2 overflow-x-auto" aria-label="Suggested questions">
          {SUGGESTED_QUESTIONS.map((q) => (
            <li key={q}>
              <button type="button" disabled={thinking} onClick={() => send(q)} className="rounded-full border border-border px-3.5 py-1.5 text-sm whitespace-nowrap text-foreground transition hover:border-accent hover:text-accent disabled:opacity-50">
                {q}
              </button>
            </li>
          ))}
        </ul>
        <form onSubmit={handleSubmit} className="flex items-end gap-2 rounded-3xl border border-border bg-background p-2 shadow-card focus-within:border-accent">
          <label htmlFor="chat-input" className="sr-only">
            Message the assistant
          </label>
          <textarea
            id="chat-input"
            rows={1}
            value={input}
            maxLength={500}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="e.g. A gift for a runner under $150"
            className="max-h-32 min-h-10 flex-1 resize-none bg-transparent px-3 py-2 text-sm leading-6 text-foreground outline-none placeholder:text-muted"
          />
          <button type="submit" disabled={!input.trim() || thinking} aria-label="Send message" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground transition hover:bg-accent/90 disabled:opacity-40">
            <ArrowUp className="size-5" aria-hidden="true" />
          </button>
        </form>
      </div>
    </PageContainer>
  )
}
