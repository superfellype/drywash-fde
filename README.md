# DryWash FDE — DryWash OS 2.1

**Prova de conceito independente | Desafio Forward Deployed Engineer — HeadOffice × DryWash**

Desenvolvido por Luiz Fellype Coelho como solução de contingência para preservar a entrega durante bloqueios de build, publicação e importação no App Builder. A tentativa de importação por ZIP retornou HTTP 404 (`BUILDER_ERROR — Not found`); a causa-raiz ainda não foi confirmada. O código executa localmente e não depende do builder.

## Release 2.1

[Contrato de execução / auto-prompt](./docs/RELEASE_2_1.md) · [Evidências, configuração de nuvem e limitações](./docs/RELEASE_2_1_STATUS.md).

## Comece em menos de um minuto

```sh
git clone https://github.com/superfellype/drywash-fde.git
cd drywash-fde
npm start
```

[Baixar pacote ZIP original](./drywash-v2.zip) · [Integração HeadOffice](./IMPORTAR_HEADOFFICE.md) · [Plano de implementação](./docs/IMPLEMENTATION.md) · [Status técnico](./docs/STATUS_HEADOFFICE.md)

## Situação da entrega

| Ambiente | Estado |
|---|---|
| HeadOffice | Workspace e quatro IAgentes criados; integração operacional completa não validada |
| DryWash OS 2.1 local | Backend funcional com dados sintéticos e seis testes automatizados aprovados |
| Importação e publicação no App Builder | Pendente; HTTP 404 observado |
| Integração real com os agentes, CRM e WhatsApp | Pendente; eventos locais são simulações identificadas |
| Produção e QA visual E2E automatizado | Não validados |


MVP independente, criado para demonstração. Não é um produto oficial da DryWash e não está conectado à HeadOffice. Todas as unidades, valores, ordens, contas e eventos do seed são sintéticos. Logo e avatares fornecidos no projeto foram preservados.

## Executar agora

Node.js 20+ (testado com 22). O runtime local **não precisa de npm install**.

```sh
npm start
```

Abra http://localhost:3000. A primeira inicialização cria a base local e imprime no terminal a senha aleatória inicial, compartilhada entre as cinco contas demo. Para definir outra senha inicial, configure `DRYWASH_DEMO_PASSWORD` com 16+ caracteres antes de iniciar em uma pasta de dados vazia. Não exponha nem reutilize a senha publicamente.

| Perfil | E-mail | Escopo |
|---|---|---|
| Franqueadora | diretoria@demo.drywash.test | Toda a rede demo |
| Gestor | gestor@demo.drywash.test | U01 |
| Gestor 2 | gestor2@demo.drywash.test | U02 |
| Operador | operador@demo.drywash.test | U01, transições de ordens |
| Cliente | cliente@demo.drywash.test | C01, seus próprios registros |

Se a porta 3000 estiver ocupada pelo MVP anterior, finalize o servidor anterior (Ctrl+C no terminal dele) ou execute `PORT=3001 npm start` e abra http://localhost:3001.

## Novidades da V2

- Design system inspirado na marca, logo SVG original, avatares, temas claro/escuro, transições com redução de movimento e layouts responsivos. Fontes locais de fallback, sem dependência de internet; Manrope/Inter são usadas se estiverem instaladas no dispositivo.
- Dashboard com gráficos calculados, filtros de unidade, período e serviço, drill-down de status/unidade/serviço. Totais de clientes e assinaturas são cadastrais; filtro de período/serviço afeta ordens. Valores de serviços concluídos não são faturamento real.
- CRUD de unidades, clientes, veículos, catálogo e assinaturas; criação/edição de contas com senha, revogação de sessões e auditoria. Registros referenciados, contas administrativas e ordens encerradas são protegidos contra alterações/exclusões indevidas. Gestores editam apenas recursos autorizados da própria unidade; operadores avançam ordens; clientes consultam os próprios dados e solicitam serviço.
- Ordens com agenda, horário, observações, prioridades e identificação de horário ultrapassado; tabela e Kanban com avanço de status por ação. Calendário mensal, navegação e abertura de ordens.
- Customer 360° com veículos, serviços e VIP; busca rápida de páginas, clientes, veículos e ordens usando Cmd/Ctrl+K.
- Mapa operacional (Digital Twin): boxes desenhados a partir de ordens em execução, não de telemetria física. Atualização de dados a cada 15 segundos nas páginas de mapa operacional e central agêntica; atualização manual em todas as telas.
- Central agêntica com jornada simulada explícita: o botão cria uma ordem de teste e quatro eventos persistidos, registrados como simulação local. Nenhum dos quatro agentes reais é acionado. Não confirma reserva externa, não dispara cobrança nem WhatsApp.
- Seed inicial: 3 unidades, 30 clientes, 30 veículos, 60 ordens, 10 assinaturas, 4 serviços e 5 contas.

## Migração da V1

A V2 é uma pasta separada e não sobrescreve a V1. Por padrão, a V2 começa com uma nova base `.data/db.json`. Para preservar seus registros e usuários antigos, desligue o servidor V1 e copie a pasta `.data` dele para dentro da V2 antes de iniciar. Os campos novos são acrescentados ao ler a base e persistidos na próxima gravação. Faça backup da V1 primeiro. A senha original continuará válida. Nunca execute as duas versões sobre o mesmo diretório de dados simultaneamente.

## Validação

```sh
npm run build # valida sintaxe dos módulos JavaScript
npm test      # testes do handler e servidor HTTP local
```

Quatro suítes passam: autenticação/RBAC, CRUD e integridade referencial, catálogo/VIP/ordens/sessões, servidor HTTP e ativos estáticos. O navegador Chromium do ambiente de desenvolvimento bloqueou a navegação local (`ERR_BLOCKED_BY_ADMINISTRATOR`); os fluxos visuais não puderam ser verificados ponta a ponta. O roteiro opcional `scripts/browser-smoke.py` documenta interações previstas e pode ser executado em um ambiente com Playwright disponível, em uma base de teste separada. Não trate os testes HTTP como prova de QA visual.

## Importação HeadOffice / Next.js

O pacote inclui adaptador App Router (`app/`, `next.config.mjs`) compatível em estrutura com os logs compartilhados. Não é uma exportação oficial do Lovable. O build Next.js e a importação HeadOffice não foram validados. Veja `IMPORTAR_HEADOFFICE.md`. O modo local funciona sem dependências externas.

## Limites de segurança e operação

O banco JSON persistente foi projetado para um processo local de demonstração; não é uma solução de produção multi-réplica ou serverless. A autenticação usa scrypt com salt, sessões de oito horas, token armazenado por hash e cookie HttpOnly/SameSite. RBAC é imposto no backend. Antes de qualquer publicação real: banco transacional, HTTPS e cookies Secure, senha exclusiva por conta/IdP, recuperação, MFA, rate limiting distribuído, backup, testes de segurança e autorização de uso da marca. Não utilize dados pessoais reais nem compartilhe publicamente a base ou a senha demo. Não há integração real com HeadOffice/WhatsApp/Stripe, cobrança ou telemetria de boxes. 
