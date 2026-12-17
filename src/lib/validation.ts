const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validateEmail(value: string) {
  if (!value.trim()) return 'Email is required'
  if (!EMAIL_PATTERN.test(value.trim())) return 'Enter a valid email address'
  return undefined
}

export function validatePassword(value: string) {
  if (!value) return 'Password is required'
  if (value.length < 8) return 'Password must be at least 8 characters'
  return undefined
}

export function validateStrongPassword(value: string) {
  const basic = validatePassword(value)
  if (basic) return basic
  if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) return 'Use at least one letter and one number'
  return undefined
}

export function validateName(value: string) {
  const trimmed = value.trim()
  if (!trimmed) return 'Full name is required'
  if (trimmed.length < 2) return 'Name must be at least 2 characters'
  if (trimmed.length > 60) return 'Name must be 60 characters or fewer'
  return undefined
}

export function passwordStrength(value: string): { score: 0 | 1 | 2 | 3; label: string } {
  let score = 0
  if (value.length >= 8) score++
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score++
  if (/\d/.test(value) && /[^A-Za-z0-9]/.test(value)) score++
  const labels = ['Too weak', 'Fair', 'Good', 'Strong']
  return { score: score as 0 | 1 | 2 | 3, label: labels[score] }
}
