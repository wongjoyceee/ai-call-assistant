import { Suspense } from 'react'
import PhoneScreen from './phone-screen'

export default function PhonePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[calc(100vh-90px)] items-center justify-center text-zinc-500">
          Loading phone…
        </div>
      }
    >
      <PhoneScreen />
    </Suspense>
  )
}
