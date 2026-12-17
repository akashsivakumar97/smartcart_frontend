import { Link, Route, Routes } from 'react-router-dom'
import { Layout, PageContainer } from '@/components/layout/Layout'
import { buttonVariants } from '@/components/ui/Button'
import { AssistantPage } from '@/pages/AssistantPage'
import { CartPage } from '@/pages/CartPage'
import { HomePage } from '@/pages/HomePage'
import { LoginPage } from '@/pages/LoginPage'
import { ProductDetailPage } from '@/pages/ProductDetailPage'
import { ProductsPage } from '@/pages/ProductsPage'
import { RegisterPage } from '@/pages/RegisterPage'
import { VisualSearchPage } from '@/pages/VisualSearchPage'
import { WalletPage } from '@/pages/WalletPage'

function NotFound() {
  return (
    <PageContainer className="flex flex-col items-center gap-4 py-24 text-center">
      <h1 className="font-display text-3xl font-bold text-foreground">Page not found</h1>
      <Link to="/" className={buttonVariants()}>
        Back to home
      </Link>
    </PageContainer>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="products/:id" element={<ProductDetailPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="wallet" element={<WalletPage />} />
        <Route path="assistant" element={<AssistantPage />} />
        <Route path="visual-search" element={<VisualSearchPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
