# Infraestrutura, Suporte Técnico, Cloud & DevOps Playbook (v2.0)

Plataforma web interativa e repositório completo de preparação técnica para avaliações e entrevistas de **Suporte Técnico (N1/N2/N3)**, **Analista de Infraestrutura (Júnior/Pleno)**, **Cloud Computing** e **Engenharia DevOps / SRE**.

O projeto integra **Árvore Geral de 8 Camadas (3 níveis técnicos)**, **3 Simuladores Interativos no navegador**, **Cola Rápida com 54 referências**, **10 Lessons aprofundadas em Markdown** (incluindo caderno de 30 questões + 5 estudos de caso discursivos) e **Containerização Docker + CI/CD automatizado no GitHub Actions**.

---

## Arquitetura de Dependências (As 8 Camadas: Do Cabo ao SRE)

```mermaid
flowchart LR
    L1["1. Física & Storage<br/>(UPS, UEFI/GPT, RAM ECC, RAID 0-10, SAN/NAS)"] --> L2["2. Sistemas Operacionais<br/>(Kernel, Processos/Sinais, NTFS/POSIX, Inodes, Logs)"]
    L2 --> L3["3. Switching & TCP/IP<br/>(OSI, VLAN 802.1Q, STP, CIDR, DHCP Relay, NTP)"]
    L3 --> L4["4. DNS, Borda & TLS<br/>(SPF/DKIM/DMARC, Proxy/LB L4-L7, HTTP 4xx/5xx, VPN)"]
    L4 --> L5["5. Corporativo & DR<br/>(AD DS, Kerberos, GPO LSDOU, SSO, VMs, Backup 3-2-1-1-0)"]
    L5 --> L6["6. Cloud & Bancos<br/>(VPC Pública/Privada, SG vs NACL, IAM, DB Pool/Redis)"]
    L6 --> L7["7. DevOps & Kubernetes<br/>(Git, Docker Multi-stage, CI/CD, Terraform/Ansible, K8s)"]
    L7 --> L8["8. SRE, SecOps & ITIL 4<br/>(Golden Signals, SLI/SLO/SLA, Ransomware, GMUD)"]
```

---

## Os 3 Simuladores + Recursos do Portal Web (`index.html`)

1. **Árvore Geral Detalhada (8 Camadas • 30+ Módulos • 150+ Componentes):**
   - Hierarquia em 3 níveis (`Camada → Subsistema → Protocolos/Ferramentas`), com **Checklist de Diagnóstico Operacional**, dicas de prova, sintomas reais de falha e busca instantânea.
2. **Simulador 1 — Árvores de Decisão de Troubleshooting (8 Cenários):**
   - *Usuário sem Internet*, *Sistema Web Caiu (502/503/504)*, *PC não liga / Tela Azul*, *Falha de Login no AD / GPO*, *Servidor Linux Lento / Inodes 100%*, *Pod Kubernetes não sobe*, *Resposta a Ransomware* e *E-mail caindo em Spam (SPF/DKIM/DMARC)*.
3. **Simulador 2 — Prova Técnica Interativa (24 Questões Completas com Logs):**
   - Questões contextualizadas com trechos reais de terminal (`ipconfig`, `df -h`, `kubectl describe`, cabeçalhos HTTP), filtros por área e senioridade, modo **Sortear Prova (10 Questões)**, cronômetro e explicação detalhada do Professor.
4. **Simulador 3 — Sala de Guerra (`Terminal Lab` — 8 Missões Práticas):**
   - Analise o chamado aberto e a saída do shell e escolha o comando exato de diagnóstico ou mitigação (`chmod 600`, `df -i`, `kubectl rollout undo`, `kubectl logs --previous`, `Test-NetConnection`, `gpupdate`, `ss -tulnp`, `terraform plan`).
5. **Esteira DevOps & 6 Comparativos Clássicos + Cola Rápida (54 Itens):**
   - Tabelas rápidas de portas, cálculo de sub-redes CIDR (`/24` a `/30`), códigos HTTP (`401` vs `403`, `502` vs `504`), Linux, Windows/AD, Docker/K8s e IaC.

---

## Trilha Completa de Aprofundamento (`lessons/`)

| Aula | Tema Principal | Arquivo |
| :--- | :--- | :--- |
| **Lesson 01** | Redes na Prática: IP, CIDR, DHCP (APIPA), DNS e Portas | [`lessons/01-redes-na-pratica.md`](lessons/01-redes-na-pratica.md) |
| **Lesson 02** | Troubleshooting de Elite: Método dos 5 Passos e Estudos de Caso | [`lessons/02-troubleshooting-de-elite.md`](lessons/02-troubleshooting-de-elite.md) |
| **Lesson 03** | Windows Server, Active Directory, GPO (LSDOU) e NTFS vs Share | [`lessons/03-windows-ad-gpo.md`](lessons/03-windows-ad-gpo.md) |
| **Lesson 04** | Linux Essencial: Diretórios, Permissões (`rwx`), Systemd e Logs | [`lessons/04-linux-essencial.md`](lessons/04-linux-essencial.md) |
| **Lesson 05** | Hardware, RAID (`0/1/5/6/10`), Virtualização e Backup `3-2-1-1-0` | [`lessons/05-hardware-raid-backup.md`](lessons/05-hardware-raid-backup.md) |
| **Lesson 06** | DevOps na Prática: Git, Docker, CI/CD, Blue/Green e Canary | [`lessons/06-devops-git-docker-cicd.md`](lessons/06-devops-git-docker-cicd.md) |
| **Lesson 07** | Segurança Operacional, ITIL 4 e Simulado Base (10 Questões) | [`lessons/07-seguranca-itil-simulado.md`](lessons/07-seguranca-itil-simulado.md) |
| **Lesson 08** | Cloud Computing (VPC, SG vs NACL, IAM), HTTP 4xx/5xx e Bancos | [`lessons/08-cloud-arquitetura-e-bancos.md`](lessons/08-cloud-arquitetura-e-bancos.md) |
| **Lesson 09** | Kubernetes (Pods/Probes), Terraform/Ansible (IaC) e SRE | [`lessons/09-kubernetes-iac-e-observabilidade-avancada.md`](lessons/09-kubernetes-iac-e-observabilidade-avancada.md) |
| **Lesson 10** | **Caderno Completo: 30 Questões Comentadas + 5 Casos Discursivos** | [`lessons/10-banco-de-questoes-completas.md`](lessons/10-banco-de-questoes-completas.md) |

---

## Estrutura do Repositório

```text
infra-devops-playbook/
├── .github/workflows/
│   └── deploy-pages.yml          # CI/CD: valida estrutura/sintaxe JS e publica no GitHub Pages
├── assets/
│   ├── css/styles.css            # Interface responsiva com temas Dark/Light e Terminal UI
│   └── js/
│       ├── data-tree.js          # 8 camadas detalhadas (3 níveis) + Esteira DevOps
│       ├── data-simulators.js    # 8 árvores de Troubleshooting + 54 itens da Cola Rápida
│       ├── data-quiz.js          # 24 questões completas de prova + 8 missões Terminal Lab
│       ├── data.js               # Agregador modular de dados
│       └── app.js                # Motor interativo da árvore e dos 3 simuladores
├── lessons/                      # 10 aulas e cadernos de questões em Markdown
├── Dockerfile                    # Container Nginx Alpine leve com HEALTHCHECK
├── docker-compose.yml            # Subida local em 1 comando na porta 8080
├── index.html                    # Portal web principal
└── README.md
```

---

## Como Executar

### 1. Direto no Navegador (Offline-ready)
Abra o arquivo `index.html` em qualquer navegador moderno (zero dependências externas).

### 2. Via Container Docker
```bash
docker compose up -d --build
# Acesse http://localhost:8080
```

### 3. Online via GitHub Pages (CI/CD Automático)
Em **Settings → Pages → Build and deployment → Source**, selecione **GitHub Actions**. Cada `push` na branch `main` valida a sintaxe JavaScript e atualiza automaticamente o site publicado.
