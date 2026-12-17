# Infraestrutura, Suporte Técnico & DevOps Playbook

Portal web interativo e repositório de estudos estruturado para preparação técnica em **Infraestrutura de TI**, **Suporte Técnico (N1/N2/N3)** e **DevOps / SRE**.

O projeto combina **visualização interativa de árvores de dependência** ("de onde começa e o que puxa o quê"), **simulador de Troubleshooting em camadas**, **7 Lessons práticas com simulados comentados** e uma **esteira real de Containerização (Docker) + CI/CD (GitHub Actions → GitHub Pages)**.

---

## Mapa Geral de Dependências (Do Cabo à Nuvem)

```mermaid
flowchart LR
    HW["1. Base Física<br/>(BIOS/UEFI, CPU/RAM, RAID)"] --> SO["2. Sistema Operacional<br/>(Windows, Linux, Logs, Permissões)"]
    SO --> NET["3. Redes<br/>(IP/DHCP, Gateway, DNS, Portas/Firewall)"]
    NET --> CORP["4. Corporativo & Cloud<br/>(Active Directory, GPO, VMs, IaaS/PaaS/SaaS)"]
    CORP --> DEV["5. DevOps & Automação<br/>(Git → CI → Docker → IaC → CD/K8s → Observabilidade)"]
    CORP --> ITSM["6. Operação & Suporte<br/>(ITIL, SLA Impacto×Urgência, SecOps)"]
```

---

## O que você encontra no Portal Interativo (`index.html`)

1. **Árvore Geral Hierárquica:** Navegue pelas 6 camadas com busca instantânea; clique em qualquer nó para ver pré-requisitos, o que ele puxa, dicas de prova e sintomas de falha.
2. **Fluxo DevOps Completo:** O loop contínuo do `git commit` até `Observabilidade` e `Rollback`, mais comparativos clássicos (`VM vs Container`, `Terraform vs Ansible`, `CI vs CD`).
3. **Simulador de Árvore de Decisão (Troubleshooting):** Treine o diagnóstico passo a passo (`SIM` / `NÃO`) para cenários clássicos (*Usuário sem internet*, *Queda em Produção*, *Falha de Hardware/Boot*).
4. **Cola Rápida (Cheat Sheet):** Filtro rápido de comandos e portas (`Redes`, `Portas`, `Linux`, `Windows` e `DevOps`).
5. **Modo Escuro / Claro:** Interface leve em HTML/CSS/JS puro (zero dependências externas — funciona 100% offline).

---

## Trilha de Aprofundamento (`lessons/`)

| Aula | Tema Principal | Arquivo |
| :--- | :--- | :--- |
| **Lesson 01** | Redes na Prática: IP, Sub-rede, DHCP (APIPA), DNS e Portas | [`lessons/01-redes-na-pratica.md`](lessons/01-redes-na-pratica.md) |
| **Lesson 02** | Troubleshooting de Elite: Método dos 5 Passos e Estudos de Caso | [`lessons/02-troubleshooting-de-elite.md`](lessons/02-troubleshooting-de-elite.md) |
| **Lesson 03** | Windows Server, Active Directory, GPO e Permissões NTFS vs Share | [`lessons/03-windows-ad-gpo.md`](lessons/03-windows-ad-gpo.md) |
| **Lesson 04** | Linux Essencial: Diretórios, Permissões (`rwx`), Systemd e Logs | [`lessons/04-linux-essencial.md`](lessons/04-linux-essencial.md) |
| **Lesson 05** | Hardware, RAID (`0/1/5/10`), Virtualização e Backup `3-2-1` | [`lessons/05-hardware-raid-backup.md`](lessons/05-hardware-raid-backup.md) |
| **Lesson 06** | DevOps na Prática: Git, Docker, CI/CD, Terraform/Ansible e K8s | [`lessons/06-devops-git-docker-cicd.md`](lessons/06-devops-git-docker-cicd.md) |
| **Lesson 07** | Segurança, ITIL/ITSM e **Simulado Final Comentado (10 Questões)** | [`lessons/07-seguranca-itil-simulado.md`](lessons/07-seguranca-itil-simulado.md) |

---

## Estrutura do Projeto

```text
infra-devops-playbook/
├── .github/
│   └── workflows/
│       └── deploy-pages.yml      # Pipeline CI/CD: valida sintaxe JS e publica no GitHub Pages
├── assets/
│   ├── css/
│   │   └── styles.css            # Estilos responsivos com temas Dark & Light
│   └── js/
│       ├── data.js               # Base estruturada das árvores, cenários e cheatsheet
│       └── app.js                # Lógica interativa do portal
├── lessons/                      # 7 aulas práticas em Markdown com gabaritos comentados
├── Dockerfile                    # Container Nginx Alpine leve com Healthcheck
├── docker-compose.yml            # Subida local em 1 comando na porta 8080
├── index.html                    # Entrada principal da aplicação web
└── README.md
```

---

## Como Executar

### Opção 1 — Direto no Navegador (Zero instalação)
Basta abrir o arquivo `index.html` em qualquer navegador moderno (desktop ou celular).

### Opção 2 — Rodando em Container Docker
```bash
docker compose up -d --build
```
Acesse em seguida: `http://localhost:8080`

### Opção 3 — Publicação Automática via CI/CD (GitHub Pages)
1. No repositório do GitHub, acesse **Settings → Pages**.
2. Em **Build and deployment → Source**, selecione **GitHub Actions**.
3. A cada `git push` na branch `main`, a workflow [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) valida a sintaxe do código (**CI**) e publica automaticamente o portal (**CD**).
