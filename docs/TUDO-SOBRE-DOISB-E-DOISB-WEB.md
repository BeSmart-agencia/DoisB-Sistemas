# TUDO sobre a DoisB Sistemas e o DoisB Web

> Documento-mestre: a empresa, o produto carro-chefe (DoisB Web) **função por função**, o público-alvo, planos e preços.
> Base: catálogo em `lib/planos.ts`, análise do sistema em `docs/Nova fase/NUTS/ANALISE-SISTEMA-WHITELABEL.md`, landing `/doisb-web` e `docs/SOBRE-A-DOISB.md`.
> Atualizado: **30/11/2026**.

---

## Índice

1. [A empresa DoisB Sistemas](#1-a-empresa-doisb-sistemas)
2. [O que é o DoisB Web](#2-o-que-é-o-doisb-web)
3. [Público-alvo (quem queremos alcançar)](#3-público-alvo-quem-queremos-alcançar)
4. [DoisB Web — todas as funções, módulo por módulo](#4-doisb-web--todas-as-funções-módulo-por-módulo)
5. [Diferenciais de peso](#5-diferenciais-de-peso)
6. [Planos e preços do DoisB Web](#6-planos-e-preços-do-doisb-web)
7. [Qual plano para cada tipo de negócio](#7-qual-plano-para-cada-tipo-de-negócio)
8. [Como contratar e ativar](#8-como-contratar-e-ativar)
9. [Tabela de preços de todos os produtos DoisB](#9-tabela-de-preços-de-todos-os-produtos-doisb)
10. [Observações de produto (importante não prometer errado)](#10-observações-de-produto)

---

## 1. A empresa DoisB Sistemas

A **DoisB Sistemas** é uma **software house familiar** do **Rio Grande do Sul**. Faz duas coisas: **desenvolve seus próprios sistemas** e é **revenda oficial** de plataformas consolidadas de gestão. A promessa da marca é **"tecnologia de nível mundial com atendimento de vizinho"** — de quem chama o cliente pelo nome.

- **Tagline:** `<Venda. Controle. Cresça.>` (fonte mono, com os sinais `< >` literais)
- **Site:** https://www.doisbsistemas.com.br
- **WhatsApp:** (51) 99262-2787
- **Base:** Rio Grande do Sul — **atende o Brasil todo** (suporte online), com visita presencial na região
- **CNPJ:** 54.052.940/0001-00

**Sócios:** **Laisa Barth** (desenvolvimento, marketing, operação técnica) e **Abel Barth** (prospecção e relacionamento). Pai e filha, sócios em partes iguais. "Dois B" = **Dois Barth**.

**Valores:** empresa familiar; honestidade técnica (sistema pronto quando serve, sob medida quando não); *quem atende é quem resolve* (sem fila de chamado); compromisso de longo prazo.

**Identidade visual:** azul primário **`#1472B5`**; o carro-chefe **DoisB Web usa verde/emerald**. "DOISB" em sans bold arredondada; "<SISTEMAS>" em pixel/monospace; tagline em Geist Mono. Logos em `public/logos/`.

### Portfólio (visão rápida)

| Produto | O que é | Origem |
|---|---|---|
| **DoisB Web** 🟢 | ERP completo — **carro-chefe** | Próprio, white-label do ERP da **Nuts** |
| **ZWeb** | Varejo completo + e-commerce (premium) | Revenda oficial **Zucchetti** |
| **GWeb** ⚠️ oculto | Mini-mercado simples | White-label **Gdoor** (Zucchetti) |
| **AgendaB** | Gestão para clínicas | Próprio |
| **Sistema Sob Medida** | Desenvolvimento personalizado (não fiscal) | Próprio |

> **Importante:** o **DoisB Web é o motor da Nuts** com a marca DoisB. **Não tem nada a ver com o ZWeb** (Zucchetti). São sistemas diferentes.

---

## 2. O que é o DoisB Web

O **DoisB Web** é o **ERP completo** da DoisB: vendas, fiscal, estoque, financeiro, serviços, food service, CRM e multiempresa — **tudo online (100% nuvem), num sistema só, com a cara da sua empresa** (marca própria em tela, e-mails e documentos).

- **Landing:** `/doisb-web`
- **Posicionamento:** acessível, "feito pra vender", **ativa na hora** (self-service, link de ativação, **5 dias grátis**). É o herói da marca e o produto de **volume**.
- **Acesso:** pelo navegador, de qualquer computador ou celular. O sistema do cliente roda em `sistema.doisbsistemas.com.br`.
- **Produto vivo:** versão 2026.8.x, **atualizações semanais**.

**Por baixo (transparência interna):** é white-label do ERP da **Nuts**. A DoisB é revendedora (36 licenças + carteira de apps). O cliente final **não deve ver a marca "Nuts"** — vê DoisB. Detalhes em `docs/SOBRE-A-DOISB.md` §4 e na análise completa da Nuts.

---

## 3. Público-alvo (quem queremos alcançar)

**Resumo:** **micro e pequenos comércios e prestadores de serviço** que hoje trabalham no **caderno, planilha ou num sistema fraco/sem nuvem**, e precisam vender com nota, controlar estoque e enxergar o financeiro — sem pagar caro nem depender de TI.

> **Foco atual de prospecção (até ~jan/2027): MERCADINHOS, mercearias e conveniência.** Escolhemos 1 segmento pra afiar a máquina de vendas. Ver `docs/Vendas/playbook-maquina-de-vendas.md`.

### Segmentos que o DoisB Web atende bem

| Segmento | Dores principais | Funções que resolvem | Plano típico |
|---|---|---|---|
| **Mercados e minimercados** | PDV lento, fila, validade, fiado, caixa não bate | PDV ágil, balança, validade/lote, crédito de cliente, movimento de caixa | Essencial (Standard se internet instável, p/ **PDV Offline**) |
| **Vestuário e calçados** | Grade (tamanho/cor), encalhe, troca/devolução | **Variações**, etiquetas, relatórios de parados, **condicional** | Standard |
| **Empórios e padarias** | Produção, pesagem, frente de caixa | Ordem de produção, kits/fichas, balança, PDV | Essencial/Standard |
| **Oficinas mecânicas** | OS, peças, serviço + nota | **OS**, estoque de peças, NF-e/NFS-e | Standard |
| **Assistências técnicas** | OS detalhada, objeto, garantia | OS com objetos/identificadores, contratos | Standard |
| **Prestadores de serviço** | Orçamento, NFS-e, cobrança recorrente | Orçamentos, **NFS-e**, contratos recorrentes | Standard |
| **Food service** (lanchonete, restaurante, bar) | Comanda, cozinha, delivery, cardápio | **Módulo Restaurante** completo + cardápio/self-pedido | Standard |
| **Varejo multiempresa** | Várias lojas numa conta | **Multiempresa** | Essencial+ |

### Perfil do cliente ideal (ICP)
- Micro/pequeno negócio (1 a ~20 pessoas), dono "mão na massa".
- Já vende, mas **não tem controle** — não sabe margem, estoque parado, quem deve.
- Sente dor de **emitir nota** (NFC-e/NF-e) e de **internet que cai**.
- Sensível a preço, mas valoriza **suporte que atende de verdade**.
- Inimigo comum: **caderno, planilha improvisada e sistema engessado/sem nuvem**.

---

## 4. DoisB Web — todas as funções, módulo por módulo

> Legenda de plano: **[E]** = já no **Essencial (R$ 129,90)** · **[S]** = entra no **Standard (R$ 189,90)**.
> O Standard inclui **tudo do Essencial** + os módulos marcados [S].

### 4.1. Movimentações (vendas e documentos) — núcleo do dia a dia
- **[E] NF-e** — emissão de Nota Fiscal eletrônica (venda pra outra empresa/CNPJ).
- **[E] Pré-vendas e NFC-e (PDV)** — frente de caixa: vende e emite Nota Fiscal de Consumidor (cupom). Leitor de código de barras, atalhos.
- **[E] Compras com importação de XML** — lança a nota do fornecedor automaticamente a partir do XML (entra produto e estoque sem digitar).
- **[E] Monitor NF-e** — acompanha o status de cada nota (autorizada, rejeitada, cancelada).
- **[E] Orçamentos** — monta proposta e converte em venda/pedido.
- **[E] Pedidos** — pedidos de venda (separação, faturamento).
- **[E] Ordem de Produção** — para quem fabrica/monta (padaria, empório): transforma insumos em produto final.
- **[E] Ordem de Compra** — planejamento de reposição junto a fornecedores.
- **[S] Condicional de mercadorias** — "leva pra experimentar/levar na sacolinha": controla o que saiu em condicional e volta como venda ou devolução. Essencial pra **vestuário**.
- **[E] Relatórios de vendas** — faturamento por período, mais/menos vendidos, por vendedor, etc.

### 4.2. Estoque e produtos
- **[E] Cadastro de Produtos** — com preço de custo/venda, NCM, tributação.
- **[E] Variações (grade)** — mesmo produto em **tamanho, cor, modelo** (ex.: legging P/M/G preta/rosa) numa tela só.
- **[E] Kits** — produto composto por vários itens (cesta, combo, ficha técnica).
- **[E] Unidades (UNs) e Grupos** — unidades de medida e categorização.
- **[E] Lotes e validade** — controle de vencimento (mercado, empório, farmácia).
- **[E] Inventário e ajuste de estoque** — contagem física e acerto de saldo.
- **[E] Integração com balança** — produtos por **peso** (hortifrúti, padaria, empório).
- **[E] Lista de Preços** — tabelas de preço diferentes (atacado/varejo, por cliente, promoção).
- **[E] Relatórios de estoque** — saldo, curva, produtos parados, giro.

### 4.3. Financeiro
- **[E] Caixa / Movimento de Caixa** — abertura, sangria, suprimento e **fechamento** (fazer o caixa bater).
- **[E] Contas a Receber** — o que entra; controle de **fiado/crédito de cliente**.
- **[E] Contas a Pagar** — o que sai; fornecedores, despesas.
- **[E] Crédito de Clientes** — vale/voucher/fiado do cliente.
- **[E] Links de pagamento** — cobra à distância (Pix/boleto/cartão).
- **[E] Bancos e Conciliação (OFX)** — bate o extrato do banco com o sistema automaticamente.
- **[E] Conta Digital** — conta financeira dentro do sistema.
- **[E] Plano de Contas (hierárquico)** — organiza receitas/despesas por categoria.
- **[E] DRE** — Demonstração de Resultado: lucro/prejuízo real do negócio.
- **[E] Metas** — metas de faturamento acompanhadas no dashboard.
- **[E] Margem de lucro por produto** — preço no chute nunca mais.

### 4.4. Serviços / Ordem de Serviço **[S]**
- **[S] OS completa** — ordem de serviço (aberto → andamento → finalizada), kanban.
- **[S] OS Simplificada** — versão rápida pra serviço simples.
- **[S] NFS-e** — Nota Fiscal de Serviço eletrônica.
- **[S] Contratos recorrentes** — serviço com vigência e cobrança repetida (mensalidade).
- **[S] Técnicos** — quem executa cada OS.
- **[S] Objetos e Identificadores** — o que está em manutenção (nº de série, placa, equipamento) — ideal pra **assistência técnica e oficina**.
- **[S] Tributações de serviço e Lista de Preços de serviço.**

### 4.5. Food service (Restaurante) **[S]**
- **[S] Ambientes e mesas** — mapa de mesas (kanban por status).
- **[S] Garçom** — lançamento de pedido na mesa.
- **[S] Bar e Caixa** — operação de bar e fechamento de conta.
- **[S] Cozinha (KDS)** — kanban Pendente → Preparando → Pronto.
- **[S] Cardápio Digital / Self-pedido** — link público, cliente pede sozinho.
- **[S] Delivery** — pedidos pra entrega.

### 4.6. CRM **[S]**
- **[S] Funil (kanban)** — Novo lead → Primeiro contato → Qualificação → Proposta → Negociação → Fechamento (etapas editáveis).
- **[S] Agenda / Solicitações** — compromissos e follow-up.
- **[S] Automações** e relatórios de CRM.
- **[E] Histórico de compras por cliente** — já disponível pelo cadastro de Pessoas (independe do CRM).

### 4.7. Logística / Transporte **[S]**
- **[S] Veículos e Motoristas.**
- **[S] MDF-e** — Manifesto de Documentos Fiscais (transporte de carga).

### 4.8. Cadastros (base de tudo)
- **[E] Pessoas** — clientes e fornecedores, com **histórico de compras**.
- **[E] Produtos, UNs, Grupos, Kit, Variações** (ver 4.2).
- **[E] Usuários, perfis e permissões** — quem acessa o quê.
- **[E] Vendedores** — cadastro de vendedores com **comissão, metas e ranking** de vendas.
- **[E] Contador** — dados do contador pra envio dos arquivos fiscais.
- **[E] Parcelamentos** — condições de pagamento.
- **[E] Terminal de Consulta** — consulta de preço/estoque (ex.: totem de gôndola).

### 4.9. Fiscal e contábil
- **[E] Emissão:** NF-e, NFC-e; **[S]** NFS-e, MDF-e.
- **[E] SPED, Sintegra, PIS/COFINS, por NCM** — obrigações fiscais.
- **[E] Envio automático pra contabilidade** — os arquivos vão direto pro contador.
- **[E] Perfis e naturezas tributárias** — configuração fiscal do emitente.
- **Reforma Tributária (CBS/IBS):** ✅ **confirmado com o suporte da Nuts (nov/2026).** O DoisB Web **acompanha as mudanças relacionadas à CBS e ao IBS** e tem atualizações contínuas (v2026.8.x). Pode ser afirmado na copy/FAQ. A `/calculadora-reforma` é um estimador de captação, separado do ERP — não é recurso do DoisB Web.

### 4.10. Integrações
- **[?] Smart POS / Terminais de venda (POS)** — maquininhas/PDV dedicado.
- **[S] Catálogo Digital (vitrine)** — e-commerce simples dos produtos do ERP, com tema/marca, promoções, preview mobile. "Sem duplicar cadastros".
- **[?] Plataformas (Vendizap…)** — integrações de venda.
- **[S] WhatsApp, IA e agendamentos** — notificações e automações.

### 4.11. Configurações e marca própria
- **[E] Emitente, Ambiente, Naturezas, Tributações, Perfil Tributário, Arquivos Contábeis.**
- **[E] Editor visual de etiquetas** — térmica 50x30, A4, gôndola, joias etc., sem mexer em código.
- **[E] Multiempresa ("Trocar de conta")** — gerencie **várias empresas numa conta só**, com um clique.
- **Marca DoisB (white-label)** — logo, cores, e-mails e documentos com a identidade da empresa.

### 4.12. Dashboard
- **[E] Indicadores configuráveis:** ticket médio, **margem**, **meta de faturamento**, inadimplência, **mais vendidos**, maiores clientes + atalhos.
- Acessível **pelo celular** (gerente/diretoria veem os números de qualquer lugar).

---

## 5. Diferenciais de peso

1. **🟢 Vende até sem internet — PDV Offline [S]** — continua vendendo com a conexão caída e **sincroniza sozinho** quando volta. Decisivo pra mercadinho/interior.
2. **Multiempresa de verdade** — troca entre empresas sem sair do sistema.
3. **Pronto pro food** — restaurante, delivery e cardápio digital nativos.
4. **Com a sua marca** — sistema, e-mails e documentos com a identidade da empresa (white-label).
5. **ERP muito completo e fiscal forte** — do balcão à contabilidade, num sistema só.
6. **Ativa na hora** — self-service, 5 dias grátis, sem fidelidade.

---

## 6. Planos e preços do DoisB Web

Dois planos. **5 dias grátis**, **sem fidelidade**, **−10% no plano anual**.

### 🟦 Essencial — R$ 129,90/mês (ou R$ 1.402,92/ano, −10%)
*O ERP fiscal completo para vender, controlar e crescer.* Inclui:
- Emissão fiscal: **NF-e, NFC-e**, pré-venda e faturamento
- Compras com **importação de XML** e Monitor NF-e
- Estoque com **lotes, validade, variações (grade), kits e inventário**
- Financeiro completo: caixa, contas a pagar/receber e **DRE**
- **Conciliação bancária**, Pix, boleto e links de pagamento
- Fiscal e contábil: **SPED, Sintegra** e envio pra contabilidade
- **Multiempresa**, usuários, perfis e permissões
- **Etiquetas** configuráveis e **integração com balanças**
- **Dashboard** com indicadores e relatórios

### 🟢 Standard — R$ 189,90/mês (ou R$ 2.050,92/ano, −10%) · *Mais completo*
*Tudo do Essencial + os adicionais inclusos:*
- **Módulo de Serviços:** OS completa, NFS-e, contratos e técnicos
- **CRM** com funil de oportunidades e automações
- **Food service:** salão, comandas, cozinha e cardápio digital
- **🟢 PDV Offline** (vende mesmo sem internet)
- **Catálogo Digital** (vitrine online dos produtos)
- **Delivery e self-pedido**
- **Condicional de mercadorias**
- **Transporte**, veículos, motoristas e **MDF-e**
- **WhatsApp, Inteligência Artificial e agendamentos**

### Comparativo rápido

| Recurso | Essencial | Standard |
|---|:---:|:---:|
| NF-e / NFC-e / PDV / Compras XML | ✅ | ✅ |
| Estoque, grade, validade, inventário, balança | ✅ | ✅ |
| Financeiro, DRE, conciliação, metas | ✅ | ✅ |
| Fiscal (SPED/Sintegra) + contabilidade | ✅ | ✅ |
| Multiempresa, usuários, etiquetas, dashboard | ✅ | ✅ |
| **PDV Offline (vende sem internet)** | ❌ | ✅ |
| **Serviços / OS / NFS-e / contratos** | ❌ | ✅ |
| **CRM com funil** | ❌ | ✅ |
| **Food service (restaurante/delivery)** | ❌ | ✅ |
| **Catálogo Digital (vitrine online)** | ❌ | ✅ |
| **Condicional de mercadorias** | ❌ | ✅ |
| **Transporte / MDF-e** | ❌ | ✅ |
| **WhatsApp / IA / agendamentos** | ❌ | ✅ |

---

## 7. Qual plano para cada tipo de negócio

| Negócio | Plano recomendado | Por quê |
|---|---|---|
| **Mercadinho com internet estável** | Essencial | PDV, balança, validade, fiado, fiscal já resolvem |
| **Mercadinho com internet instável** | **Standard** | precisa do **PDV Offline** |
| **Loja de roupa/calçado/esportivo** | **Standard** | grade + **condicional** (troca/devolução) + catálogo |
| **Oficina / assistência técnica** | **Standard** | **OS**, objetos, NFS-e, contratos |
| **Prestador de serviço** | **Standard** | NFS-e + contratos recorrentes |
| **Restaurante / lanchonete / bar** | **Standard** | módulo **Food service** completo |
| **Empório / padaria** | Essencial (Standard se tiver delivery/cardápio) | produção, pesagem, PDV |
| **Comércio simples só com nota + estoque** | Essencial | cobre tudo o que precisa |

> **Regra de ouro de venda:** ofereça **Essencial R$ 129,90** como padrão; suba pra **Standard R$ 189,90** quando aparecer **internet instável**, **serviço/OS**, **food** ou **troca/condicional**.

---

## 8. Como contratar e ativar

1. Acessa `/doisb-web` → **"Assinar"** (ou vai direto em `/cadastro?produto=doisb-web`).
2. Escolhe **Essencial ou Standard**, **mensal ou anual**.
3. Paga por **cartão** (recorrente), **boleto** (libera após compensação) ou **PIX** (QR mensal).
4. **5 dias grátis** no cartão; sem fidelidade — cancela quando quiser.
5. **DoisB Web é self-service:** acesso liberado automaticamente + e-mail com **link de ativação**.
6. O provisionamento no painel Nuts hoje é **manual** pela equipe — passo a passo em `docs/CHECKLIST-ONBOARDING-DOISB-WEB.md`.

> **Atribuição de vendedor (comissão):** use o link `…/?v=CODIGO` ou `/doisb-web?v=CODIGO`. Cookie `vend_ref` (30 dias) → comissão = 100% da 1ª mensalidade.

---

## 9. Tabela de preços de todos os produtos DoisB

| Produto | Plano | Mensal | Anual | Observação |
|---|---|---|---|---|
| **DoisB Web** 🟢 | Essencial | **R$ 129,90** | R$ 1.402,92 (−10%) | 5 dias grátis |
| **DoisB Web** 🟢 | Standard | **R$ 189,90** | R$ 2.050,92 (−10%) | 5 dias grátis; adicionais inclusos |
| ZWeb | Essencial | R$ 199,90 | — | varejo premium |
| ZWeb | Standard | R$ 249,90 | — | |
| ZWeb | Premium | R$ 299,90 | — | inclui **app ZWeb** |
| GWeb | único | R$ 159,90 | — | mini-mercado (oculto das vitrines) |
| AgendaB | único | R$ 249,00 | — | clínicas, até 5 usuários |
| Sob Medida | projeto | R$ 3–7 mil + R$ 450/mês | — | 40/30/30, diagnóstico 20 min grátis |

---

## 10. Observações de produto

- **PDV Offline está no Standard**, não no Essencial. **Só prometa "vende sem internet" numa oferta Standard.**
- **Marca Nuts:** confirmar que o cliente final **não vê "Nuts"** (card de novidades, assinatura, e-mails, PDFs). O telefone (49) 3550-0600 é da Nuts (uso interno/revenda).
- **Onboarding fiscal** (certificado digital, emitente, tributação) é o principal gargalo — definir quem configura por cliente (DoisB ou Nuts).
- **Curva de aprendizado:** o ERP é grande (9 menus, dezenas de submenus). Onboarding/treinamento importam pra cliente pequeno não se perder.
- **Responsividade mobile:** é web (acessa pelo navegador do celular); validar a experiência fina de PDV/garçom/vendedor em rua.
- **Provisionamento automático na Nuts** ainda não existe (hoje manual); depende de a Nuts expor API. O padrão de automação já existe no código (ver AgendaB).
- Alguns agentes do **Marketing OS** ainda consultam a base de conhecimento do **ZWeb** (`search_zweb_kb`), não do DoisB Web — ajustar pra não puxar fato do produto errado em copy.

---

*Para a estratégia comercial e scripts de venda, ver `docs/Vendas/playbook-maquina-de-vendas.md`. Para a empresa em visão operacional/técnica, ver `docs/SOBRE-A-DOISB.md`. Para a análise crua do sistema Nuts, ver `docs/Nova fase/NUTS/ANALISE-SISTEMA-WHITELABEL.md`.*
