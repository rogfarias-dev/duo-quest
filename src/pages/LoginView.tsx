const LoginView = () => {
  return (
    <main className="relative flex min-h-dvh flex-col bg-[url('/login-bg.png')] bg-cover bg-center bg-no-repeat">
      <div
        className="absolute inset-0 bg-linear-to-t from-[#0c0c23] via-[#0c0c23]/40 to-transparent"
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-1 flex-col items-center pt-8">
        <img src="/duo-quest.png" alt="Duo Quest" className="w-full max-w-xs" />

        <p className="font-titulo -mt-2 -rotate-3 text-lg text-white italic drop-shadow-lg">
          Juntos em todas as missões
        </p>

        <img src="/avatars.png" alt="" className="mt-auto w-full max-w-sm" />
      </div>

      <div className="relative z-10 -mt-10 space-y-3 px-6 pb-[max(2rem,env(safe-area-inset-bottom))]">
        <button
          type="button"
          className="font-titulo w-full rounded-xl bg-rosa/90 py-4 text-lg font-bold tracking-wide text-painel uppercase shadow-[0_0_20px_rgba(240,111,176,0.5)] active:scale-95"
        >
          Entrar
        </button>

        <button
          type="button"
          className="font-titulo w-full rounded-xl border-2 border-rosa bg-painel/60 py-4 text-lg font-bold tracking-wide text-white uppercase active:scale-95"
        >
          Criar conta
        </button>
      </div>
    </main>
  )
}

export default LoginView