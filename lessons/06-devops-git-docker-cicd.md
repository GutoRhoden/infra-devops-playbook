# Lesson 06 — DevOps na Prática: Git, Docker, CI/CD, IaC e Observabilidade

> **Visão do Professor:** Hoje quase toda vaga de Infraestrutura cobra fundamentos de **DevOps**. O avaliador quer saber se você entende **como automatizar tarefas**, evitar servidores configurados "na mão" e operar containers e pipelines.

---

## 1. A Esteira DevOps de Ponta a Ponta

```mermaid
flowchart LR
    G["1. Git (Commit / PR)"] --> CI["2. CI (Testes & Build)"]
    CI --> D["3. Docker (Imagem Versionada)"]
    D --> CD["4. CD + IaC (Terraform / K8s)"]
    CD --> O["5. Observabilidade (Métricas, Logs, Traces)"]
    O -. "Feedback / Melhoria" .-> G
```

---

## 2. Os 5 Pilares que Caem na Prova

### 1) Git (Versionamento de Código e Infra)
- Nunca altere código direto na `main` em produção: crie uma **branch** (`git checkout -b fix/ajuste-dns`), faça **commit**, abra um **Pull Request (PR)** para revisão e acione o pipeline.

### 2) Containers & Docker (Adeus "na minha máquina funciona")
- **VM vs. Container:** A VM sobe um Sistema Operacional inteiro; o Container compartilha o kernel Linux do host e isola apenas o processo da aplicação e suas bibliotecas (muito mais leve e rápido).
- **Fluxo Docker:**
  1. `Dockerfile` (receita em texto)
  2. `docker build -t app:1.0.0 .` (gera a **Imagem** imutável)
  3. `docker run -d -p 8080:80 app:1.0.0` (sobe o **Container**)

### 3) CI/CD (Integração Contínua e Entrega Contínua)
- **CI:** A cada `push`, roda lint, build e testes automatizados (ex.: GitHub Actions). Pega bugs cedo.
- **CD:** Publica a nova versão automaticamente.
- **Estratégias de Deploy sem Queda:**
  - **Rolling Update:** Substitui instâncias antigas pelas novas aos poucos.
  - **Blue/Green:** Mantém ambiente Azul (atual) e Verde (novo); vira o tráfego de uma vez (rollback instantâneo!).
  - **Canary:** Libera a versão nova para 5% dos usuários, monitora erros e só depois expande para 100%.

### 4) IaC — Infraestrutura como Código
- **Terraform (Provisionamento Declarativo):** Cria recursos na nuvem (VPC, VMs, Load Balancers, Buckets) mantendo controle de estado (`terraform.tfstate`).
- **Ansible (Gerência de Configuração):** Conecta via SSH (sem precisar instalar agente) para instalar pacotes e configurar o SO com playbooks YAML **idempotentes** (rodar 1 ou 10 vezes deixa o servidor no mesmo estado desejado).

### 5) Kubernetes & Observabilidade
- **Kubernetes (K8s):** Orquestrador de containers. Unidade mínima é o **Pod**. Faz *self-healing* (se um container morrer, sobe outro) e *auto-scaling* (HPA).
- **3 Pilares da Observabilidade:**
  1. **Métricas** (números ao longo do tempo: CPU, latência, erros/s — *Prometheus + Grafana, Zabbix*).
  2. **Logs** (eventos detalhados — *Loki, ELK*).
  3. **Traces** (rastreia por quais microsserviços uma requisição passou e onde demorou).

---

## 3. Exemplo Prático neste Próprio Repositório!

Este repositório inclui:
- [`Dockerfile`](../Dockerfile): empacota este portal em um container Nginx Alpine leve.
- [`.github/workflows/deploy-pages.yml`](../.github/workflows/deploy-pages.yml): pipeline real de **CI/CD no GitHub Actions** que valida os arquivos e publica automaticamente no **GitHub Pages**!

---

## 4. Mini Simulado da Lesson 06

**Questão 1:** Qual é a principal diferença arquitetural entre uma Máquina Virtual (VM) tradicional e um Container Docker?
- A) Containers exigem um Hypervisor físico dedicado para cada aplicação e um SO convidado completo
- B) Containers compartilham o kernel do sistema operacional host, isolando processos e dependências com muito menos sobrecarga que VMs
- C) Containers só funcionam sem rede TCP/IP
- D) VMs não permitem executar servidores web

<details>
<summary><strong>Ver Gabarito Comentado</strong></summary>

**Resposta: B.** Containers usam recursos do kernel (namespaces e cgroups) para isolar aplicações sem precisar inicializar um sistema operacional completo por instância.
</details>

**Questão 2:** Cinco minutos após um deploy automatizado em produção, a taxa de erros HTTP 500 sobe de 0.1% para 35%. Qual é a melhor prática DevOps/SRE imediata?
- A) Editar arquivos diretamente via SSH dentro do container em produção
- B) Desligar os alertas do Grafana para trabalhar em silêncio
- C) Executar rollback imediato para a última versão estável para restaurar o serviço e depurar o erro em ambiente seguro
- D) Apagar o repositório Git e recriar do zero

<details>
<summary><strong>Ver Gabarito Comentado</strong></summary>

**Resposta: C.** Primeiro estanque o sangramento do cliente (Rollback rápido para versão versionada anterior); depois investigue logs, escreva um teste que cubra o bug e faça um novo deploy seguro.
</details>
