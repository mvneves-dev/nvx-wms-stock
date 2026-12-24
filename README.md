# NVX WMS Stock

Plataforma B2B de gestão de armazéns, estoque por lote e operação de picking.

![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06b6d4?logo=tailwindcss&logoColor=white)
![Recharts](https://img.shields.io/badge/Recharts-2-22a06b)

## Visão geral

O NVX WMS Stock organiza estoque multi-depósito, lotes, endereçamento e validade por FEFO, análise de Curva ABC, Kardex e separação de pedidos. A experiência combina conceitos operacionais de WMS e ERP com uma interface de alta densidade inspirada em SAP WMS, Tiny ERP e Linear.

A aplicação roda inteiramente no cliente. O estado persiste em `localStorage`; arquivos CSV são exportados em UTF-8 com BOM e separador `;`; backups JSON podem ser exportados, validados e restaurados. O RBAC simulado aplica escopos de depósito e permissões por perfil.

## Módulos

- **Visão Geral & Curva ABC:** indicadores operacionais, movimentações diárias e ocupação por depósito em gráficos Recharts carregados sob demanda; resumo financeiro ABC e radar de rupturas e validade.
- **Catálogo & Estoque por Lote:** consulta de saldos, reservas, endereços e validade FEFO; cadastro de SKU e drawer para entrada, saída, transferência e Kardex do item.
- **Picking & Expedição:** fila master-detail, reserva de saldo por lote, checklist de separação, conferência e expedição com baixa física e registro no Kardex.
- **Kardex & Inventário Rotativo:** filtros e exportação de movimentos, registro de contagens, divergência calculada e aplicação de ajuste com trilha de auditoria.
- **Depósitos & Configurações:** parâmetros da empresa e FEFO, capacidade e ocupação dos depósitos, CRUD de unidades e backup JSON.

## Engenharia

- TypeScript estrito, sem `any` ou supressões de erro.
- Curva ABC determinística por valor imobilizado acumulado, com faixas A até 80%, B até 95% e C acima de 95%.
- Lotes com depósito, endereço, quantidade, reserva e validade; seleção de picking ordenada por vencimento.
- Operações de estoque atualizam o saldo e gravam movimentos com saldo anterior e novo.
- Fluxo de picking reserva lotes, libera reservas no cancelamento e baixa o saldo na expedição.
- Gráficos com Recharts, carregados em chunk próprio.
- CSV com BOM UTF-8 e backup JSON validado antes da restauração.

## Perfis de acesso

| Perfil | Escopo e permissões |
| --- | --- |
| Gerente de Logística | Todos os depósitos, dados financeiros e ABC, CRUD de SKUs e depósitos, movimentações, expedição, aplicação de ajustes e backup. |
| Operador de Armazém | Depósito ativo, recebimento, movimentação, picking e contagens; sem custos, ABC financeiro, ajustes definitivos ou configuração de depósitos. |
| Auditor de Estoque | Visualização de todos os depósitos, custos, ABC, Kardex, inventário e configurações; exportação CSV sem ações de escrita. |

## Estrutura

```text
src/
├── components/
│   ├── dashboard/       # Indicadores e gráficos Recharts
│   ├── inventory/       # Catálogo, estoque por lote e drawer de SKU
│   ├── kardex/          # Movimentações e inventário rotativo
│   ├── layout/          # Sidebar e TopHeader
│   ├── picking/         # Fila master-detail e novo pedido
│   ├── settings/        # Empresa, depósitos e backup
│   └── ui/              # Slide-over drawer reutilizável
├── data/                # Seed da operação NVX
├── hooks/               # Store global e persistência local
├── types/               # Domínio WMS e navegação
└── utils/               # ABC, métricas, formatação e CSV
```

## Como rodar localmente

```bash
git clone https://github.com/mvneves-dev/nvx-wms-stock.git
cd nvx-wms-stock
npm install
npm run dev
```

Para gerar o build de produção:

```bash
npm run build
```

## Autor

[Marcus Vinícius Neves](https://github.com/mvneves-dev)
