const LoginView = () => {
  return (
    <main className="relative flex min-h-full place-content-center flex-col bg-[url('/login-bg.png')] bg-cover bg-top bg-no-repeat">
      <div
        className="absolute inset-0 bg-linear-to-t from-[#0c0c23] via-[#0c0c23]/40 to-transparent"
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col items-center py-8 drop-shadow-lg">
        <img src="/logo.png" alt="Duo Quest" className="w-full px-8 max-w-md" />

        <p className="font-titulo -mt-8 -mr-20 -rotate-3 text-white italic">
          Juntos em todas as missões
        </p>
      </div>

      <div className="relative z-10 space-y-3 px-6 pb-[max(2rem,env(safe-area-inset-bottom))]">
        <button
          type="button"
          className="w-full rounded-xl bg-rosa/90 py-4 font-bold text-xs tracking-wide text-painel uppercase shadow-[0_0_20px_rgba(240,111,176,0.5)] active:scale-95"
        >
          Entrar
        </button>

        <button
          type="button"
          className="w-full rounded-xl border-1 border-rosa bg-painel/60 py-4 text-xs font-bold tracking-wide text-white uppercase active:scale-95"
        >
          Criar conta
        </button>
      </div>
    </main>
  )
}

export default LoginView