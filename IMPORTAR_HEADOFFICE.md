# Mensagem para o App Builder / equipe HeadOffice

Tenho um MVP independente do Minha DryWash com código fonte, autenticação server-side, RBAC por unidade/cliente, ordens de serviço, clientes, veículos, VIP e dashboard com dados sintéticos persistidos. O pacote inclui um adaptador Next.js App Router, correspondente à estrutura observada nos logs do Builder.

Confirme se existe importação de projeto por ZIP, GitHub ou outra via suportada. Se existir, importe este projeto sem refazer o design, preservando o backend e o RBAC. Caso não suporte backend Node persistente, indique o ambiente compatível e adapte o repositório de dados a uma API autorizada da HeadOffice, sem expor chaves ao navegador. Mapeie as tabelas existentes customers, unidades, veiculos, solicitacoes_servico e assinaturas_vip sem duplicá-las. Não substitua autenticação por simples filtros de tela. Execute build, publicação, testes de login e isolamento entre unidades e informe erros concretos. Não tente contornar IAM ou permissões da plataforma.

Se não houver importador, hospede o MVP de forma independente para demonstração e mantenha o link do portal do agente Patrícia separado (requisito do desafio). Não afirme que o portal independente é o portal nativo do agente.
