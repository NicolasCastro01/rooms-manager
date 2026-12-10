# 0008 - CI/CD com GitHub Actions
- Status: aceita
- Data: 2026-12-10
- Decisor: autor do kit
## Contexto
Precisamos de verificação independente da máquina local e de uma imagem publicável.
## Decisão
ci.yml roda verify:full com PostgreSQL 16 e valida convenção de commits; cd.yml publica imagem no ghcr.io na master, sem deploy.
## Alternativas
- Outro CI: integração extra com o GitHub.
- Deploy automático: fora do escopo da gravação.
## Consequências / trade-offs
- Ganho: tudo no mesmo lugar. Custo: Dockerfile e CD não foram validados fora do GitHub.
