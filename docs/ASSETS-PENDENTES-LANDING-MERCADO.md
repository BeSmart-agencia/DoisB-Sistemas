# Assets pendentes — Landing de Mercado (`/doisb-web-mercado`)

> A landing está **no ar e funcional**, mas vários elementos visuais são **mockups ilustrativos construídos em UI** (não imagens reais), com selo/disclaimer de "dados demonstrativos".
> Este é o checklist do que produzir para **trocar os mockups por material real**. Componente: `components/site/doisb-web-mercado-landing.tsx`.
> Criado em 30/11/2026.

---

## Pré-requisito (destrava quase tudo)

- [ ] **Criar uma empresa fictícia de demonstração dentro do DoisB Web** — com produtos (mercado), vendas, movimentações, estoque com validade, clientes com fiado e dados financeiros. É dela que saem TODAS as capturas reais abaixo. Sugestão: manter os números coerentes com os que já estão na página (ver "valores usados" ao fim).

---

## Capturas reais do sistema (prints)

- [ ] **Hero — painel de gestão** (Seção 01). Hoje: painel construído (vendas R$ 87.450, resultado R$ 12.850, ticket R$ 42,80, 2.480 produtos, gráfico). → Trocar por **print real do dashboard populado**.
- [ ] **Demonstração — 4 telas** (Seção 04, "Veja cada parte do sistema"). Hoje: 4 painéis construídos. → 4 **capturas reais**, uma de cada:
  - [ ] **Frente de caixa (PDV)** — venda em andamento com itens, qtd, preços e total.
  - [ ] **Estoque e validade** — produtos, quantidades e lotes/vencimentos.
  - [ ] **Controle de fiado** — clientes, valores pendentes e contas a receber.
  - [ ] **Resultado financeiro (DRE)** — receita, custos, despesas, margem e resultado.
- [ ] **Gestão no bolso — celular** (Seção 06b). Hoje: mockup de celular construído (vendas do dia, gráfico, ticket, caixa). → **Print real do sistema no navegador do celular** (ou foto do dono segurando o celular com o sistema aberto — ver fotos abaixo).
- [ ] **PDV Offline** (Seção 07). Hoje: timeline construída (Internet caiu → Vendas continuam → Dados sincronizados). → Idealmente um **vídeo/GIF curto real**: registrar uma venda com a internet desconectada e mostrar a sincronização quando a conexão volta. (O briefing já pedia esse vídeo.)

## Fotografias reais (da marca e do uso)

- [ ] **Fundadores** (Seção 13). Hoje: **sem foto** (reservado). → **Foto real de Abel e Laisa Barth** (pai e filha). Quando tiver, a seção vira composição com imagem.
- [ ] **Ambiente real de mercado** — fotos de estabelecimento pequeno (não grande rede): frente de caixa, prateleiras, controle de validade. Para alternar com os blocos de texto/cards e quebrar a repetição visual.
- [ ] **Benefício emocional** — o **proprietário acompanhando o negócio pelo celular** (fora da loja).
- [ ] **Benefício operacional** — o **atendimento acontecendo na prática** no caixa.

---

## Por que isso importa (feedback da análise)

- A página repete muito a estrutura "título + parágrafo + cards com fundo cinza". Alternar esses blocos com **fotos reais** e **capturas do sistema** deixa a página mais dinâmica **sem poluir**.
- Os mockups construídos já quebram parte da monotonia e resolvem a contradição de "dashboard zerado". Mas a **prova definitiva** é o material real — sobretudo os prints do sistema populado e a foto dos fundadores.

## Como trocar (quando o asset chegar)

1. Me mandar a imagem/vídeo (ou colocar em `public/produtos/doisb/` ou `public/mercado/`).
2. Substituo o componente-mockup correspondente por `<Image>`/`<video>`, mantendo o enquadramento e removendo o selo "demo"/disclaimer daquele bloco.
3. Verifico (typecheck + render) e publico.

## Valores usados nos mockups (para manter coerência nos prints)

- Dashboard/hero: Vendas no mês **R$ 87.450,00** · Resultado líquido **R$ 12.850,00** · Ticket médio **R$ 42,80** · Produtos **2.480** · margem **14,7%**.
- DRE: Receita **R$ 87.450** − Custos **R$ 58.900** − Despesas **R$ 15.700** = **R$ 12.850**.
- Celular: Vendas de hoje **R$ 3.280,00** · Ticket **R$ 42,80** · No caixa **R$ 1.120**.
- Fiado: total a receber **R$ 475,80**. PDV: total da venda **R$ 91,00**.
