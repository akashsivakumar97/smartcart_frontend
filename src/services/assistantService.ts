import { categoryLabel, PRODUCTS } from '@/data/products'
import { formatPrice } from '@/lib/utils'
import type { AssistantReply, Category, ChatMessage } from '@/types'
import { api, mockDelay, USE_MOCK } from './api'

const CATEGORY_KEYWORDS: Record<Category, string[]> = {
  electronics: ['electronic', 'gadget', 'tech', 'headphone', 'earbud', 'audio', 'speaker', 'laptop', 'computer', 'camera', 'smartwatch', 'watch'],
  fashion: ['fashion', 'clothing', 'clothes', 'jacket', 'coat', 'sneaker', 'shoe', 'sunglass', 'backpack', 'bag', 'outfit', 'wear'],
  home: ['home', 'kitchen', 'coffee', 'espresso', 'lamp', 'decor', 'living room', 'bedroom'],
  beauty: ['beauty', 'skincare', 'skin', 'self-care', 'selfcare', 'serum'],
  sports: ['sport', 'fitness', 'yoga', 'workout', 'gym', 'exercise'],
}

const INTENT_TAGS = ['gift', 'travel', 'work', 'fitness', 'coffee', 'music', 'photo', 'outdoor', 'student', 'summer', 'winter', 'style', 'wellness', 'party']

export const SUGGESTED_QUESTIONS = [
  'Best headphones under $300',
  'Gift ideas for a coffee lover',
  'What should I pack for travel?',
  'Show me trending deals',
]

function interpret(message: string): AssistantReply {
  const text = message.toLowerCase()

  if (/^(hi|hello|hey|good (morning|afternoon|evening))\b/.test(text) && text.split(/\s+/).length <= 4) {
    return {
      content: "Hi! I'm your SmartCart assistant. Tell me what you're shopping for — a category, a budget, or an occasion — and I'll pull together the best options.",
      products: [],
    }
  }

  const budgetMatch = text.match(/(?:under|below|less than|max(?:imum)?|budget(?: of)?|up to)\s*\$?\s*(\d[\d,]*)/)
  const budget = budgetMatch ? Number(budgetMatch[1].replace(/,/g, '')) : undefined
  const category = (Object.keys(CATEGORY_KEYWORDS) as Category[]).find((c) => CATEGORY_KEYWORDS[c].some((k) => text.includes(k)))
  const intents = INTENT_TAGS.filter((tag) => text.includes(tag))
  const wantsDeals = /deal|sale|discount|cheap|offer/.test(text)
  const wantsTrending = /trend|popular|best ?seller|hot/.test(text)

  const scored = PRODUCTS.filter((p) => p.stock > 0 && (budget === undefined || p.price <= budget))
    .map((p) => {
      const nameHits = text.split(/\W+/).filter((w) => w.length > 3 && (p.name.toLowerCase().includes(w) || p.tags.some((t) => t.includes(w)))).length
      const score =
        (category && p.category === category ? 4 : 0) +
        intents.filter((t) => p.tags.includes(t)).length * 3 +
        nameHits * 2 +
        (wantsDeals && p.originalPrice ? 4 : 0) +
        (wantsTrending && p.trending ? 4 : 0) +
        p.rating / 5
      return { product: p, score }
    })
    .filter((s) => s.score > 1)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((s) => s.product)

  if (scored.length === 0) {
    const fallback = [...PRODUCTS].filter((p) => p.stock > 0).sort((a, b) => b.rating - a.rating).slice(0, 3)
    return {
      content: budget
        ? `I couldn't find a strong match under ${formatPrice(budget)}. Here are our highest-rated products instead — or try a different budget or category.`
        : "I'm not sure I caught that, so here are our highest-rated products right now. You can ask about a category, a budget, or who you're shopping for.",
      products: fallback,
    }
  }

  const [top] = scored
  const subject = category ? categoryLabel(category).toLowerCase() : intents[0] ? `${intents[0]} picks` : 'picks'
  const budgetText = budget ? ` under ${formatPrice(budget)}` : ''
  const reason = top.highlights[0].toLowerCase()
  return {
    content: `Here ${scored.length === 1 ? 'is 1 option' : `are ${scored.length} ${subject}`}${budgetText} I think you'll like. My top pick is the ${top.name} — rated ${top.rating} stars by ${top.reviewCount.toLocaleString()} shoppers, with ${reason}.`,
    products: scored,
  }
}

export const assistantService = {
  async sendMessage(message: string, history: ChatMessage[]): Promise<AssistantReply> {
    if (!USE_MOCK) {
      const { data } = await api.post<AssistantReply>('/assistant/chat', {
        message,
        history: history.map(({ role, content }) => ({ role, content })),
      })
      return data
    }
    await mockDelay(900)
    return interpret(message)
  },
}
