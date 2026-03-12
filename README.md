# 🐳 Beluga CRM

CRM inteligente com IA para times de vendas. Acompanha cada lead do primeiro contato ao fechamento.

## Funcionalidades

1. **Captura de Lead via WhatsApp** — Bot simula pré-diagnóstico e cria card automaticamente
2. **Bot de Pré-Diagnóstico Configurável** — Perguntas automáticas (nome, empresa, projeto, orçamento, prazo)
3. **Pipeline Visual (Kanban)** — Drag & drop entre etapas: Lead → Diagnóstico → Proposta → Fechamento
4. **Card de Lead Completo** — Informações de contato, pré-diagnóstico, status e histórico
5. **AI Insights Pré-Reunião** — Contexto, dores identificadas, pontos a explorar e perguntas recomendadas
6. **Agendamento de Reunião** — Data/hora, local, assessor, com lembretes automáticos (24h e 1h)
7. **Lembretes Automáticos** — Notificações no sistema para reuniões e leads parados
8. **Relatório Diagnóstico Pós-Reunião** — Upload de transcrição → IA gera dores, objeções, riscos, próximos passos
9. **Proposta Comercial com IA** — Entendimento, solução, cronograma e faixa de preço
10. **Alertas de Lead Parado** — Configurável (X dias sem interação) com notificações
11. **Dashboard** — Leads por etapa, conversão entre etapas, valor potencial, performance por assessor

## Tech Stack

- **React 18** + Vite
- **Tailwind CSS 3** (utility-first)
- **React Router 6** (SPA routing)
- **Recharts** (gráficos do dashboard)
- **Lucide React** (ícones)
- **date-fns** (formatação de datas)

## Setup

```bash
# Instalar dependências
npm install

# Rodar em desenvolvimento
npm run dev

# Build para produção
npm run build

# Preview do build
npm run preview
```

O app roda em `http://localhost:3000`.

## Estrutura

```
src/
├── components/     # Componentes reutilizáveis (Layout, Modais)
├── context/        # State management global (CRMContext)
├── data/           # Dados iniciais e constantes
├── pages/          # Páginas da aplicação
│   ├── Pipeline    # Kanban board com drag & drop
│   ├── Leads       # Lista de leads com busca e filtros
│   ├── LeadDetail  # Card completo + AI Insights + Relatório + Proposta
│   ├── WhatsApp    # Simulação do bot de pré-diagnóstico
│   ├── Dashboard   # Métricas e gráficos
│   └── Settings    # Config do bot e alertas
├── utils/          # Funções auxiliares e geração de IA
├── App.jsx         # Rotas
└── main.jsx        # Entry point
```

## Deploy

Após `npm run build`, a pasta `dist/` contém os arquivos estáticos prontos para deploy em qualquer hosting:

- **Vercel**: `npx vercel` (ou conecte o repositório)
- **Netlify**: arraste a pasta `dist/`
- **GitHub Pages**: use `gh-pages` package
- **Qualquer servidor estático**: sirva a pasta `dist/`

## Notas

- Os dados são mantidos em memória (state React). Ao recarregar a página, os dados voltam ao estado inicial.
- A "IA" é simulada com lógica local para fins de demonstração. Em produção, conecte a uma API de LLM.
- As integrações (WhatsApp API, Google Calendar) são placeholders prontos para implementação.
