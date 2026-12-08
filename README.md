# Palette.ai

Aplicação web para ajudar designers de interface a começar a parte visual de um projeto. O designer ux/ui preenche um formulário curto e recebe um kit com 5 blocos (paletas de cores, pares de fontes, bibliotecas de ícones, imagens e sites de referência), cada item com justificativa.

A IA apenas escolhe itens de catálogos prontos (`data/`) e explica a escolha. Cálculos de contraste e montagem do kit são feitos pelo código.

## Desenvolvimento

A aplicação foi desenvolvida com apoio da ferramenta OpenCode, configurada com o modelo Big Pickle. O modelo seguiu estritamente as determinações de AGENTS.md e sua produção foi verificada pela equipe. Ademais, diante de limitações do OpenCode para analisar imagens, foi utilizado o modelo da Claude para auxiliar na adequação da estilização com base nas imagens de referência.

## Requisitos

- Node.js 20+ (recomendado: versão LTS)
- npm
- Chaves de API:
  - [Google AI Studio](https://aistudio.google.com/) (Gemini)
  - [Unsplash Developers](https://unsplash.com/developers)

## Instalar

```bash
npm install
```

## Configurar `.env.local`

1. Copie o arquivo de exemplo:

   ```bash
   cp .env.example .env.local
   ```

   No PowerShell:

   ```powershell
   Copy-Item .env.example .env.local
   ```

2. Preencha as variáveis em `.env.local`:

   ```env
   GEMINI_API_KEY=sua_chave_do_gemini
   GEMINI_MODEL=nome_do_modelo_flash
   UNSPLASH_ACCESS_KEY=sua_chave_do_unsplash
   ```

- `GEMINI_API_KEY`: chave da API Gemini.
- `GEMINI_MODEL`: nome do modelo Flash disponível na camada gratuita (confirme o nome atual no Google AI Studio, por exemplo `gemini-2.0-flash`).
- `UNSPLASH_ACCESS_KEY`: access key do Unsplash.

O arquivo `.env.local` não deve ser commitado. Mantenha `.env.example` sem valores reais.

## Rodar

Ambiente de desenvolvimento:

```bash
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000) no navegador.

Build de produção:

```bash
npm run build
npm run start
```

## Testar

Executa os testes unitários (`node:test` nativo, arquivos `lib/*.test.ts`):

```bash
npm run test
```

Tipos de testes incluídos:

- `lib/contrast.test.ts`: valida o cálculo de luminância/contraste e a cor de texto recomendada (casos exigidos na especificação).
- `lib/generate-kit.test.ts`: testa a geração/validação do kit (regras de negócio, tratamento de IDs inválidos e montagem do resultado).
- `lib/kit-file.test.ts`: testa exportação/importação do kit em JSON (formato e validação do arquivo).

## Validar catálogos

Valida os arquivos JSON de `data/` (IDs, tags, URLs e referências entre catálogos):

```bash
npm run validate:catalogs
```

## Outros comandos

```bash
npm run lint
```

Roda o ESLint no projeto.

## Demostração
<a href="https://ibb.co/hzfV2mV"><img src="https://i.ibb.co/FTVz8Dz/2311.png" alt="2311" border="0"></a>


### Grupo: Lucas Morais e Natiele Grazielly
