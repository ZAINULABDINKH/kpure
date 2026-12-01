import CheckoutClient from '@/components/checkout/CheckoutClient'

export const metadata = {
  title: 'Guest Checkout | KPure Pakistan',
  description:
    'Complete your KPure 7-stage RO plant order with Lahore dispatch coordination and free courier shipping across Pakistan.',
  robots: { index: false, follow: false },
}

export default function CheckoutPage() {
  return <CheckoutClient />
}
