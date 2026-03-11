# 📝 AI-Assisted Development & Prompt Engineering Log

This project was developed with the assistance of AI tools (Figma Make for UI/UX scaffolding and LLM coding copilots). The AI was used iteratively through specific engineering, architectural, and design prompts to fulfill the Cloudflare `cf_ai` assignment requirements.

## 1. UI/UX Design & Scaffolding (Figma Make)

**Objective:** Rapid prototyping of the React interface, color palette, and component structure.
* **Prompt Used:** *"Quero que faças uma aplicação de marcar o ponto com 3 páginas, Página de login com um auth de gmail, página home com as horas um btn por baixo com play/stop e um btn de consulta que abre a página de consulta que é uma página que vamos perguntar coisas a um bot e ele vai responder. #F38020 Botão 'Play', Logo, Destaques principais, #051020 Fundo do dashboard ou Sidebar (Dark Mode), #0051C3 Links, botões secundários ou o botão 'Consultar', #FAFAFA Fundo de cartões ou texto em fundo escuro, #404040 Texto de corpo e descrições. Quero que a app tenha animações, que pareça mais moderna, quero também um design limpo."*

## 2. Backend Architecture & State Management (Cloudflare Workers & D1)

**Objective:** Setting up the serverless API, database syncing, and solving cross-device state hydration.
* **Prompt:** *"Gera o código completo em TypeScript para um Cloudflare Worker (`index.ts`) que faça a gestão de rotas de um TimeTracker (POST/GET) integrando Cloudflare D1 e Workers AI."*
* **Prompt (State Hydration):** *"Ao fazer refresh à página do Frontend em React, o estado do cronómetro é perdido (volta a 00:00:00). Escreve uma nova rota GET `/api/status` no Worker para ir buscar o estado ativo à base de dados e resolver a perda de sincronização, abandonando o localStorage para ser 100% dinâmico cross-device."*
* **Troubleshooting Prompt:** *"O comando `wrangler d1 execute --remote` está a retornar um erro de sintaxe. Fornece o método para criar a tabela via Dashboard e sincronizar o `database_id` no `wrangler.jsonc`."*

## 3. AI Integration (RAG with Llama 3.3)

**Objective:** Implementing the Retrieval-Augmented Generation logic to answer queries based on user history.
* **Prompt:** *"Refatora a rota `/api/ask` para garantir que utiliza o modelo `@cf/meta/llama-3.3-70b-instruct-fp8` exigido pelos requisitos do projeto. Explica a arquitetura RAG implementada para fornecer as últimas entradas da D1 como contexto ao modelo."*
* **Troubleshooting Prompt:** *"O terminal reporta `Fetch Error: API Request Failed` (Erro 500) na chamada à IA. Analisando a aba Network, o erro retornado é `5007: No such model... -loas`. Corrige a sintaxe do nome do modelo no código para a versão `-fast`."*

## 4. Optimization & FinOps

**Objective:** Ensuring the application respects Cloudflare Free Tier limits while maintaining efficiency.
* **Prompt:** *"Para otimizar o consumo, altera o Worker para usar uma SQL Aggregation (`SELECT SUM(...)`) no cálculo das horas diárias totais, de forma a não gastar largura de banda a transferir múltiplas linhas para o frontend."*