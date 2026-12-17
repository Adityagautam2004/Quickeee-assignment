import { createBrowserRouter } from 'react-router'
import { AppLayout } from './components/layout/AppLayout'
import { BagScreen } from './screens/BagScreen'
import { ListingScreen } from './screens/ListingScreen'
import { NotFoundScreen } from './screens/NotFoundScreen'

/**
 * The shelf and the bag load up front: they're where every visit starts.
 * Coupons, checkout and the receipt are split into their own chunks and
 * fetched on the way there, so the first screen ships less JavaScript.
 */
export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { index: true, element: <ListingScreen />, handle: { title: 'The shelf' } },
      { path: 'bag', element: <BagScreen />, handle: { title: 'Your bag' } },
      {
        path: 'bag/coupons',
        lazy: async () => ({ Component: (await import('./screens/CouponsScreen')).CouponsScreen }),
        handle: { title: 'Coupons' },
      },
      {
        path: 'checkout',
        lazy: async () => ({ Component: (await import('./screens/CheckoutScreen')).CheckoutScreen }),
        handle: { title: 'Checkout', calm: true },
      },
      {
        path: 'order/:orderId',
        lazy: async () => ({ Component: (await import('./screens/SuccessScreen')).SuccessScreen }),
        handle: { title: 'Order placed', calm: true },
      },
      { path: '*', element: <NotFoundScreen />, handle: { title: 'Not found' } },
    ],
  },
])
