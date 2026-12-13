const LoginView = () => {
  return (
    // min-h-full: preenche a altura da moldura (MobileFrame)
    // bg-top: ao cortar a imagem, mantém o topo (casal) visível
    <main className="relative flex min-h-full place-content-center flex-col bg-[url('/login-bg.png')] bg-cover bg-top bg-no-repeat">
      <div
        className="absolute inset-0 bg-linear-to-t from-[#0c0c23] via-[#0c0c23]/40 to-transparent"
        aria-hidden="true"
      />

      {/* flex-1 empurra os botões para baixo mesmo em telas altas */}
      <div className="relative z-10 flex flex-col items-center py-8">
        <img src="/logo.png" alt="Duo Quest" className="w-full max-w-md" />

        <p className="font-titulo -mt-2 -rotate-3 text-lg text-white italic drop-shadow-lg">
          Juntos em todas as missões
        </p>
      </div>

      <div className="relative z-10 space-y-3 px-6 pb-[max(2rem,env(safe-area-inset-bottom))]">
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