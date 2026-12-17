import { LogOut, ShoppingBag, Sparkles, User, Wallet } from 'lucide-react'
import { Link, NavLink, useLocation, useSearchParams } from 'react-router-dom'
import { CATEGORIES } from '@/data/products'
import { useAuth } from '@/hooks/useAuth'
import { useCart } from '@/hooks/useCart'
import { cn } from '@/lib/utils'
import { Logo } from './Logo'
import { SearchBar } from './SearchBar'

const iconLinkClass = 'relative flex h-10 items-center gap-2 rounded-full px-2.5 text-sm font-medium text-foreground transition hover:bg-surface'

export function Navbar() {
  const { itemCount } = useCart()
  const { user, logout } = useAuth()
  const location = useLocation()
  const [params] = useSearchParams()
  const activeCategory = location.pathname === '/products' ? params.get('category') : null

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:gap-8 lg:px-8">
        <Logo />
        <SearchBar id="search-desktop" className="hidden max-w-xl md:flex" key={`d-${location.search}`} />
        <nav aria-label="Account" className="ml-auto flex items-center gap-0.5">
          <NavLink to="/assistant" className={({ isActive }) => cn(iconLinkClass, isActive && 'bg-accent-soft text-accent')}>
            <Sparkles className="size-[18px]" aria-hidden="true" />
            <span className="hidden lg:inline">Assistant</span>
            <span className="sr-only lg:hidden">AI assistant</span>
          </NavLink>
          <NavLink to="/wallet" className={({ isActive }) => cn(iconLinkClass, isActive && 'bg-accent-soft text-accent')}>
            <Wallet className="size-[18px]" aria-hidden="true" />
            <span className="hidden lg:inline">M-Wallet</span>
            <span className="sr-only lg:hidden">M-Wallet</span>
          </NavLink>
          {user ? (
            <button type="button" onClick={logout} className={iconLinkClass} title={`Signed in as ${user.email}`}>
              <span className="flex size-7 items-center justify-center rounded-full bg-foreground text-xs font-semibold text-background" aria-hidden="true">
                {user.name.charAt(0).toUpperCase()}
              </span>
              <span className="hidden lg:inline">Sign out</span>
              <span className="sr-only lg:hidden">Sign out</span>
              <LogOut className="hidden size-4 text-muted lg:block" aria-hidden="true" />
            </button>
          ) : (
            <Link to="/login" className={iconLinkClass}>
              <User className="size-[18px]" aria-hidden="true" />
              <span className="hidden lg:inline">Sign in</span>
              <span className="sr-only lg:hidden">Sign in</span>
            </Link>
          )}
          <Link to="/cart" className={cn(iconLinkClass, 'ml-1 bg-foreground pr-3.5 text-background hover:bg-foreground/85')}>
            <ShoppingBag className="size-[18px]" aria-hidden="true" />
            <span className="tabular-nums">{itemCount}</span>
            <span className="sr-only">{`items in cart`}</span>
          </Link>
        </nav>
      </div>
      <div className="px-4 pb-3 md:hidden">
        <SearchBar id="search-mobile" key={`m-${location.search}`} />
      </div>
      <nav aria-label="Categories" className="border-t border-border">
        <ul className="scrollbar-none mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 py-2 sm:px-6 lg:px-8">
          <li>
            <Link
              to="/products"
              className={cn(
                'block rounded-full px-3.5 py-1.5 text-sm font-medium whitespace-nowrap text-muted transition hover:text-foreground',
                location.pathname === '/products' && !activeCategory && 'bg-surface text-foreground',
              )}
            >
              All products
            </Link>
          </li>
          {CATEGORIES.map((category) => (
            <li key={category.id}>
              <Link
                to={`/products?category=${category.id}`}
                className={cn(
                  'block rounded-full px-3.5 py-1.5 text-sm font-medium whitespace-nowrap text-muted transition hover:text-foreground',
                  activeCategory === category.id && 'bg-surface text-foreground',
                )}
              >
                {category.label}
              </Link>
            </li>
          ))}
          <li className="ml-auto pl-4">
            <Link to="/visual-search" className="block rounded-full px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap text-accent hover:bg-accent-soft">
              Visual search
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  )
}
