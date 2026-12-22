# Duo Quest ♥

> O checklist do casal, em formato de missão. Um manda, o outro cumpre, e o check vira coração.

![Status](https://img.shields.io/badge/status-dispon%C3%ADvel%20em%20breve-f06fb0)
![React](https://img.shields.io/badge/React-61dafb?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178c6?logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-38bdf8?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ecf8e?logo=supabase&logoColor=white)

**Disponível em breve.**

## Sobre o projeto

Duo Quest transforma a lista de afazeres do casal em um jogo cooperativo. Inspirado em um post em que uma esposa criou um app para mandar tarefas domésticas ao marido como se fossem missões de GTA, o projeto leva a brincadeira adiante: cada pessoa pode enviar missões ao parceiro(a), e quem cumpre ganha corações (♥) depois da aprovação.

Os corações viram pontos de relacionamento, sobem de nível e podem ser trocados por prêmios combinados pelo casal.

Este é um projeto de portfólio.

## Como funciona

1. **Entrar:** sem cadastro. Basta escolher um nome e uma cor (rosa ou azul).
2. **Parear:** uma pessoa cria o casal e gera um código de convite; a outra entra com o código.
3. **Enviar uma missão:** qualquer um dos dois cria uma missão com título, dica e valor de 1 a 3 ♥.
4. **Cumprir:** quem recebeu abre a missão e marca como feita.
5. **Aprovar:** quem enviou aprova (os corações entram no placar) ou pede para refazer.
6. **Resgatar:** com os corações, é possível resgatar prêmios que o parceiro(a) oferece. Quem oferece o prêmio é quem entrega.

Status de uma missão: `aberta → em revisão → aprovada`

## Funcionalidades

- Entrada sem cadastro, só com nome e cor
- Pareamento do casal por código de convite
- Missões nos dois sentidos, com título, dica e valor em corações
- Abas por status (aberta, em revisão e aprovada) e ações em uma bottom sheet
- Placar de corações para cada pessoa, com a cor de cada uma
- Prêmios combinados pelo casal, com resgate e histórico
- Visual inspirado em jogos de mundo aberto: pôr do sol, palmeiras e cartões de missão
- Layout pensado para o celular; no desktop aparece dentro de uma moldura mobile

## Tecnologias

| Área      | Ferramenta                                   |
| --------- | -------------------------------------------- |
| Interface | React + TypeScript + Vite                    |
| Estilo    | Tailwind CSS                                 |
| Rotas     | React Router                                 |
| Backend   | Supabase (Auth anônima, Postgres, Realtime)  |
| Segurança | Row Level Security (RLS)                     |

## Modelo de dados

- `profiles`: dados de cada pessoa (nome e cor)
- `couples`: o casal e o código de convite
- `missions`: título, dica, valor em ♥, status, quem enviou e quem recebe
- `rewards`: prêmios oferecidos e o custo em ♥
- `redemptions`: histórico de resgates

Os corações de cada pessoa são calculados a partir das missões aprovadas, menos os resgates feitos.

## Como rodar localmente

Pré-requisito: [Node.js](https://nodejs.org) (versão LTS atual).

```bash
# 1. Clone o repositório
git clone https://github.com/rogfarias-dev/duo-quest.git
cd duo-quest

# 2. Instale as dependências
npm install

# 3. Rode o projeto
npm run dev
```

Abra o endereço mostrado no terminal (normalmente `http://localhost:5173`).

Para abrir no celular, com o aparelho na mesma rede Wi-Fi do computador:

```bash
npm run dev -- --host
```

e acesse o endereço de rede que aparece no terminal (algo como `http://192.168.0.10:5173`).

## Estrutura de pastas

```
src/
├── components/   # componentes reutilizáveis
├── pages/        # telas do app
├── hooks/        # hooks personalizados
├── data/         # dados de exemplo e configuração dos jogadores
└── main.tsx
```

## Autor

Feito por **Rogxr**.

- GitHub: [@rogfarias-dev](https://github.com/rogfarias-dev)
- LinkedIn: [rogfarias-dev](https://www.linkedin.com/in/rogfarias-dev)

## Licença

Distribuído sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.