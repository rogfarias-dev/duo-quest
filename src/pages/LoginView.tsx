import { MotionLink } from '../components/MotionLink'
import { tap } from '../lib/motion'

export function LoginView() {
  return (
    <main className="relative flex min-h-full place-content-center flex-col bg-[url('/login-bg.webp')] bg-cover bg-top bg-no-repeat">
      <div
        className="absolute inset-0 bg-linear-to-t from-noite via-noite/40 to-transparent"
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col items-center py-8 drop-shadow-lg">
        <img src="/logo.webp" alt="Duo Quest" width={900} height={910} decoding="async" className="h-auto w-full max-w-md px-8" />

        <p className="font-titulo -mt-8 -mr-20 -rotate-3 text-white italic">
          Juntos em todas as missões
        </p>
      </div>

      <div className="relative z-10 space-y-3 px-6 pb-[max(2rem,env(safe-area-inset-bottom))]">
        <MotionLink
          {...tap}
          to="/comecar"
          className="block w-full rounded-md bg-rosa/90 py-6 text-center text-xs font-bold tracking-wide text-painel uppercase"
        >
          Começar
        </MotionLink>
      </div>
    </main>
  )
}
