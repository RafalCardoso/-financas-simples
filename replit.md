# FinanceControl - Controle Financeiro

## Overview

FinanceControl é um MVP completo de SaaS de controle financeiro desenvolvido com HTML, CSS e JavaScript puro. O aplicativo permite aos usuários gerenciar suas finanças pessoais com autenticação, múltiplas contas, transações categorizadas, filtros avançados e exportação de dados. Todo o sistema funciona localmente no navegador usando localStorage para persistência de dados.

## User Preferences

Linguagem de comunicação preferida: Português brasileiro, linguagem simples e cotidiana.

## Funcionalidades Implementadas

### Sistema de Autenticação
- **Registro de usuários**: Criação de conta com e-mail e senha
- **Login seguro**: Autenticação com senhas hash para melhor segurança
- **Sessão persistente**: Mantém usuário logado entre sessões
- **Logout**: Encerramento seguro da sessão

### Dashboard Principal
- **Resumo de contas**: Visualização de saldos atualizados automaticamente
- **Navegação intuitiva**: Interface limpa com menu principal
- **Responsividade**: Adaptação para mobile e desktop

### Gerenciamento de Contas
- **Múltiplas contas**: Suporte para Caixa, Banco e Cartão
- **Contas padrão**: Criação automática de contas iniciais para novos usuários
- **Saldos dinâmicos**: Cálculo automático baseado nas transações
- **Modal de adição**: Interface para criar novas contas

### Sistema de Transações
- **Registro completo**: Valor, tipo (entrada/saída), categoria, conta, data, descrição e tags
- **Tags personalizadas**: Sistema de tags para organização adicional (#trabalho, #reembolso)
- **Categorias predefinidas**: Alimentação, Transporte, Lazer, Saúde, Educação, Casa, Trabalho, Investimento, Outros
- **Atualização automática**: Saldos das contas atualizados em tempo real
- **Exclusão segura**: Remoção de transações com confirmação

### Análise Mensal e Relatórios
- **Resumo mensal automático**: Total de entradas, saídas e saldo líquido do mês atual
- **Relatórios personalizados**: Geração de relatórios por período específico
- **Análise visual**: Interface clara com indicadores coloridos de ganhos e perdas

### Gráficos e Visualizações
- **Gráfico de gastos por categoria**: Visualização em pizza dos gastos distribuídos por categoria
- **Gráfico de saldo ao longo do tempo**: Linha temporal mostrando evolução do saldo
- **Atualização dinâmica**: Gráficos se atualizam automaticamente com novas transações
- **Interface responsiva**: Gráficos adaptados para mobile e desktop

### Sistema de Orçamentos
- **Orçamentos por categoria**: Definição de limites mensais por categoria de gasto
- **Alertas visuais**: Indicadores coloridos quando se aproxima ou ultrapassa o limite
- **Progresso visual**: Barras de progresso mostrando percentual utilizado
- **Gestão completa**: Adição e remoção de orçamentos

### Filtros e Busca
- **Filtros múltiplos**: Por tipo, categoria, conta e período
- **Limpeza de filtros**: Reset rápido para ver todas as transações
- **Aplicação em tempo real**: Resultados imediatos ao alterar filtros

### Exportação de Dados
- **Formato CSV**: Exportação completa das transações do usuário
- **Nome automático**: Arquivo gerado com data atual
- **Dados seguros**: Apenas transações do usuário logado

## Arquitetura Técnica

### Frontend (SPA)
- **Classe principal**: `FinanceApp` gerencia toda a aplicação
- **Navegação por páginas**: Sistema de toggle entre login, registro e dashboard
- **Componentes modais**: Interface para ações secundárias
- **Event listeners**: Gerenciamento completo de eventos de UI

### Persistência de Dados
- **localStorage**: Armazenamento local no navegador
- **Estrutura JSON**: `{ users: [], accounts: [], transactions: [] }`
- **Escopo por usuário**: Todas as operações filtradas por usuário logado
- **Backup automático**: Dados salvos automaticamente a cada operação

### Segurança Básica
- **Hash de senhas**: Senhas não armazenadas em texto puro
- **Isolamento de usuários**: Dados separados por usuário
- **Validação client-side**: Verificações básicas de entrada

### Interface Responsiva
- **CSS Grid/Flexbox**: Layout moderno e flexível
- **Media queries**: Breakpoints para 768px e 480px
- **Design mobile-first**: Experiência otimizada para dispositivos móveis

## Estrutura de Arquivos

```
/
├── index.html      # Página principal com todas as telas
├── styles.css      # Estilos responsivos e modernos
├── script.js       # Lógica da aplicação (classe FinanceApp)
└── replit.md       # Documentação do projeto
```

## Configuração Técnica

### Servidor Web
- **Python HTTP Server**: Servidor simples na porta 5000
- **Arquivos estáticos**: Servindo HTML, CSS e JavaScript
- **Workflow configurado**: Execução automática no ambiente Replit

### Compatibilidade
- **Navegadores modernos**: Suporte a ES6+ e APIs nativas
- **localStorage**: Funcionalidade dependente do suporte do navegador
- **Sem dependências externas**: Funciona offline após carregamento inicial

## Status do Projeto

✅ **Completo e funcional**: Todas as funcionalidades solicitadas implementadas
✅ **Testado**: Servidor rodando e aplicação operacional
✅ **Documentado**: Código comentado e estrutura clara
✅ **Responsivo**: Interface otimizada para diferentes tamanhos de tela