const PairingView = () => {
  return (
    // Mesma base do login: fundo em cover ancorado no topo
    <main className="relative flex min-h-full flex-col bg-[url('/login-bg.png')] bg-cover bg-top bg-no-repeat">
      {/* Camada escura mais forte que no login (75%): aqui há texto e campos
          sobre a imagem, então a legibilidade vem antes do visual */}
      <div className="absolute inset-0 bg-[#0c0c23]/75" aria-hidden="true" />

      {/* Cabeçalho: botão de voltar + título */}
      <header className="relative z-10 flex items-center gap-3 px-4 pt-6">
        <button
          type="button"
          aria-label="Voltar" // botão só com símbolo precisa de nome para leitor de tela
          className="grid h-10 w-10 place-items-center rounded-lg bg-painel/80 text-xl text-white active:scale-95"
        >
          ←
        </button>
        <h1 className="font-titulo text-2xl font-bold text-white uppercase">Parear casal</h1>
      </header>

      {/* flex-1 + justify-center: centraliza os dois cartões na altura que sobrar */}
      <div className="relative z-10 flex flex-1 flex-col justify-center gap-4 px-6 py-8">
        {/* ---------- Cartão 1: criar casal (cor rosa) ---------- */}
        <section className="rounded-xl border-t-[3px] border-rosa bg-painel/85 p-4">
          <h2 className="font-titulo text-lg font-bold text-rosa uppercase">Criar casal</h2>
          <p className="mt-1 text-sm text-texto-suave">
            Gere um código de convite e envie para seu parceiro(a).
          </p>

          {/* Caixa do código (por enquanto um valor fixo de exemplo) */}
          <div className="mt-3 flex items-center justify-between rounded-lg border border-texto-apagado/40 bg-painel-input px-4 py-3">
            <span className="font-titulo text-2xl tracking-widest text-white">Q7F-3K9</span>
            <button type="button" className="text-sm text-texto-apagado underline">
              Copiar
            </button>
          </div>

          <button
            type="button"
            className="font-titulo mt-3 w-full rounded-xl bg-rosa py-3 text-lg font-bold tracking-wide text-painel uppercase active:scale-95"
          >
            Compartilhar código
          </button>
        </section>

        <p className="text-center text-sm text-texto-suave">ou</p>

        {/* ---------- Cartão 2: entrar no casal (cor azul = parceiro) ---------- */}
        <section className="rounded-xl border-t-[3px] border-mapa-rio bg-painel/85 p-4">
          <h2 className="font-titulo text-lg font-bold text-mapa-rio uppercase">Entrar no casal</h2>
          <p className="mt-1 text-sm text-texto-suave">Digite o código que você recebeu.</p>

          <label htmlFor="codigo" className="sr-only">
            Código do casal
          </label>
          {/* sr-only: label escondida na tela, mas lida por leitores de tela */}
          <input
            id="codigo"
            type="text"
            maxLength={7}
            placeholder="Código do casal"
            className="font-titulo mt-3 w-full rounded-lg border border-texto-apagado/40 bg-painel-input px-4 py-3 text-center text-xl tracking-widest text-white uppercase placeholder:text-base placeholder:tracking-normal placeholder:text-texto-apagado/60 placeholder:normal-case"
          />

          {/* Texto escuro no azul: branco não passa no contraste */}
          <button
            type="button"
            className="font-titulo mt-3 w-full rounded-xl bg-mapa-rio py-3 text-lg font-bold tracking-wide text-painel uppercase active:scale-95"
          >
            Entrar
          </button>
        </section>
      </div>
    </main>
  )
}

export default PairingView