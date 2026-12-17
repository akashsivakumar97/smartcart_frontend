import { Link } from 'react-router-dom'
import { CATEGORIES } from '@/data/products'
import { Logo } from './Logo'

const columns = [
  { title: 'Shop', links: CATEGORIES.map((c) => ({ label: c.label, to: `/products?category=${c.id}` })) },
  {
    title: 'Smart features',
    links: [
      { label: 'AI shopping assistant', to: '/assistant' },
      { label: 'Visual search', to: '/visual-search' },
      { label: 'M-Wallet', to: '/wallet' },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'Sign in', to: '/login' },
      { label: 'Create account', to: '/register' },
      { label: 'Your cart', to: '/cart' },
    ],
  },
]

export function Footer() {
  return (
    <footer className="mt-24 bg-foreground text-background">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.5fr_repeat(3,1fr)] lg:px-8">
        <div className="flex max-w-xs flex-col gap-4">
          <Logo inverse />
          <p className="text-sm leading-relaxed text-background/65">Personalized shopping powered by AI — find what you need faster, and pay in one tap with M-Wallet.</p>
        </div>
        {columns.map((column) => (
          <div key={column.title} className="flex flex-col gap-3">
            <h2 className="text-sm font-semibold text-background">{column.title}</h2>
            <ul className="flex flex-col gap-2">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-sm text-background/65 transition hover:text-background">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-background/10">
        <p className="mx-auto max-w-7xl px-4 py-6 text-xs text-background/50 sm:px-6 lg:px-8">{`© ${new Date().getFullYear()} SmartCart. All rights reserved.`}</p>
      </div>
    </footer>
  )
}
