# Duo Quest ♥

> O checklist do casal, em formato de missão. Um manda, o outro cumpre, e o check vira coração.

![Status](https://img.shields.io/badge/status-em%20desenvolvimento-f06fb0)
![React](https://img.shields.io/badge/React-18-61dafb)
![Tailwind](https://img.shields.io/badge/Tailwind-CSS-38bdf8)
![Supabase](https://img.shields.io/badge/Supabase-backend-3ecf8e)

**Demo:** _em breve_

<!-- Troque pelo print ou GIF do app -->
<!-- ![Tela principal](./docs/screenshot.png) -->

## Sobre o projeto

Duo Quest transforma a lista de afazeres do casal em um jogo cooperativo. Inspirado em um post em que uma esposa criou um app para mandar tarefas domésticas ao marido como se fossem missões de GTA, o projeto leva a brincadeira adiante: cada pessoa pode enviar missões ao parceiro, e quem cumpre ganha corações (♥) depois da aprovação.

Os corações viram pontos de relacionamento, sobem de rank e podem ser trocados por prêmios combinados pelo casal.

Este é um projeto de portfólio, construído para praticar React, autenticação, banco de dados, segurança de dados e tempo real.

## Como funciona

1. Uma pessoa cria o casal e gera um **código de convite**.
2. A outra entra com o código e o casal fica pareado.
3. Qualquer um dos dois envia uma **missão** com título, dica e recompensa em ♥.
4. Quem recebe marca a missão como feita.
5. Quem enviou **aprova** (ou pede para refazer) e os corações entram no placar.
6. Com os corações, é possível resgatar prêmios na **loja**.

Fluxo de status de uma missão: `aberta → em revisão → aprovada`

## Funcionalidades

- [ ] Cadastro e login por e-mail
- [ ] Pareamento do casal por código de convite
- [ ] Criar, concluir, aprovar e refazer missões
- [ ] Placar de corações e rank separados para cada pessoa
- [ ] Loja de prêmios com resgate e histórico
- [ ] Atualização em tempo real entre os dois celulares
- [ ] Layout responsivo, pensado primeiro para o celular
- [ ] Instalável como PWA

_Marque cada item conforme for concluindo._

## Tecnologias

| Área      | Ferramenta                          |
| --------- | ----------------------------------- |
| Interface | React + Vite                        |
| Estilo    | Tailwind CSS                        |
| Rotas     | React Router                        |
| Backend   | Supabase (Auth, Postgres, Realtime) |
| Segurança | Row Level Security (RLS)            |
| Deploy    | Vercel ou Netlify                   |

## Modelo de dados

- `profiles`: dados de cada pessoa (nome, avatar)
- `couples`: o casal e o código de convite
- `missions`: título, dica, recompensa, status, quem enviou e quem recebe
- `rewards`: prêmios da loja e o custo em ♥
- `redemptions`: histórico de resgates

Os corações de cada pessoa são calculados a partir das missões aprovadas, menos os resgates feitos.

## Como rodar localmente

Pré-requisitos: [Node.js](https://nodejs.org) 18 ou superior e uma conta gratuita no [Supabase](https://supabase.com).

```bash
# 1. Clone o repositório
git clone https://github.com/SEU-USUARIO/duo-quest.git
cd duo-quest

# 2. Instale as dependências
npm install

# 3. Crie o arquivo de variáveis de ambiente
cp .env.example .env
# preencha VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY

# 4. Rode o projeto
npm run dev
```

## Estrutura de pastas

```
src/
├── components/   # MissionCard, MissionList, HeartCounter, Toast...
├── pages/        # Login, Pareamento, Missões, Loja, Perfil
├── hooks/        # useMissions, useAuth, useCouple
├── lib/          # cliente do Supabase e funções auxiliares
└── main.jsx
```

## Roadmap

- [x] Protótipo em HTML + Tailwind com o fluxo de missões
- [ ] Interface em React com dados de exemplo
- [ ] Login e banco de dados com Supabase
- [ ] Pareamento do casal
- [ ] Missões em tempo real
- [ ] Loja de prêmios
- [ ] Polimento, acessibilidade e PWA
- [ ] Deploy e demo pública

## O que estou aprendendo

- Organização de componentes e estado no React
- Autenticação e regras de segurança por linha (RLS)
- Modelagem de dados para dois usuários simétricos
- Atualizações em tempo real
- Publicação e documentação de um projeto do zero

## Autor

Feito por **Rogxr**.

- GitHub: [@rogfarias-dev](https://github.com/rogfarias-dev)
- LinkedIn: [rogfarias-dev](https://www.linkedin.com/in/rogfarias-dev)

## Licença

Distribuído sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.
