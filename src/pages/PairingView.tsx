import { useState } from 'react'
import type { FormEvent } from 'react'

type PlayerColor = 'rosa' | 'azul'

const COLOR_OPTIONS: Record<PlayerColor, {label: string; bg: string; text: string;}> = {
	rosa: {label: 'Rosa', bg: 'bg-rosa', text: 'text-rosa'}, 
	azul: {label: 'Azul', bg: 'bg-mapa-rio', text: 'text-mapa-rio'},
}
const COLOR_KEYS: PlayerColor[] = ['rosa', 'azul']

const PairingView = () => {
	const [name, setName] = useState('')
	const [color, setColor] = useState<PlayerColor>('rosa')
	
	const canStart = name.trim().lenght > 0
	
	function handleSubmit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault()
	}
	
    return (
    <main className="relative flex min-h-full flex-col bg-[url('/login-bg.png')] bg-cover bg-top bg-no-repeat">
      <div className="absolute inset-0 bg-[#0c0c23]/75" aria-hidden="true" />

      <header className="relative z-10 flex items-center gap-3 px-4 pt-6">
        <button
          type="button"
          aria-label="Voltar"
          className="grid h-10 w-10 place-items-center rounded-lg bg-painel/80 text-xl text-white active:scale-95"
        >
          ←
        </button>
        <h1 className="font-titulo text-2xl font-bold text-white uppercase">Vamos começar</h1>
      </header>

      <div className="relative z-10 flex flex-1 flex-col justify-center px-6 py-8">
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border-t-[3px] border-rosa bg-painel/85 p-4"
        >
          {/* ---------- Nome ---------- */}
          <label htmlFor="name" className="font-titulo text-lg font-bold text-white uppercase">
            Como quer ser chamado(a)?
          </label>
          <input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={20}
            autoComplete="nickname"
            placeholder="Seu nome ou apelido"
            className="mt-2 w-full rounded-lg border border-texto-apagado/40 bg-painel-input px-4 py-3 text-white placeholder:text-texto-apagado/60"
          />

          {/* ---------- Cor ---------- */}
          <p className="font-titulo mt-5 text-lg font-bold text-white uppercase">Escolha sua cor</p>
          <div className="mt-2 flex gap-4" role="group" aria-label="Cor do jogador">
            {COLOR_KEYS.map((key) => {
              const selected = color === key
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setColor(key)}
                  aria-pressed={selected}
                  aria-label={COLOR_OPTIONS[key].label}
                  // anel branco + ✓ marcam a selecionada (não depender só da cor)
                  className={`grid h-14 w-14 place-items-center rounded-full text-2xl font-bold text-painel ${COLOR_OPTIONS[key].bg} ${
                    selected ? 'ring-4 ring-white' : 'opacity-60'
                  }`}
                >
                  {selected ? '✓' : ''}
                </button>
              )
            })}
          </div>

          {/* ---------- Prévia ---------- */}
          <p className="mt-5 text-sm text-texto-suave">Seus corações vão aparecer assim:</p>
          <p className={`font-titulo text-2xl font-bold ${COLOR_OPTIONS[color].text}`}>
            ♥ {name.trim() || 'Seu nome'}
          </p>

          {/* ---------- Botão ---------- */}
          <button
            type="submit"
            disabled={!canStart}
            className="font-titulo mt-5 w-full rounded-xl bg-rosa py-3 text-lg font-bold tracking-wide text-painel uppercase active:scale-95 disabled:opacity-40 disabled:active:scale-100"
          >
            Começar
          </button>

          {/* Aviso honesto sobre o modo sem cadastro */}
          <p className="mt-3 text-center text-xs text-texto-apagado">
            Sem cadastro. Seus dados ficam neste aparelho, e limpar o navegador remove sua conta.
          </p>
        </form>
      </div>
    </main>
  )
}

export default PairingView