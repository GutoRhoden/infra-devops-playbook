window.PLAYBOOK_DATA = {
  layers: [
    {
      id: "camada-hw",
      step: "1",
      color: "var(--c1)",
      tag: "BASE FÍSICA",
      title: "Hardware & Armazenamento",
      short: "Onde tudo começa fisicamente",
      comesFrom: "Energia elétrica, refrigeração, rack/estação e cabeamento.",
      leadsTo: "Sistema Operacional (sem hardware saudável, o SO nem inicia).",
      summary: "Fundação física de qualquer servidor ou estação. Inclui fonte, placa-mãe, BIOS/UEFI, CPU, Memória RAM, discos (SSD/NVMe) e arranjos RAID.",
      examTip: "Decore os níveis de RAID (0, 1, 5, 10) e a diferença entre MBR e GPT. Lembre: RAID garante disponibilidade, NÃO substitui backup!",
      failureSymptom: "PC não liga, bipes no POST, tela azul recorrente, lentidão extrema de I/O ou disco não reconhecido.",
      commands: ["chkdsk /f", "wmic diskdrive get status", "smartctl -a /dev/sda"],
      children: [
        {
          id: "hw-boot",
          title: "Energia → BIOS/UEFI → Boot",
          tag: "INICIALIZAÇÃO",
          comesFrom: "Fonte de alimentação e placa-mãe.",
          leadsTo: "Carregamento do Kernel do Sistema Operacional.",
          summary: "Ao ligar a máquina, a BIOS/UEFI executa o POST (autoteste de hardware) e chama o bootloader no disco configurado.",
          examTip: "UEFI suporta discos > 2 TB (GPT) e Secure Boot; BIOS legado usa MBR (limite de 2 TB e até 4 partições primárias).",
          failureSymptom: "'No bootable device found', loop de reinicialização ou bipes sem vídeo.",
          commands: ["msinfo32", "bcdedit"]
        },
        {
          id: "hw-cpu-ram",
          title: "CPU, Memória RAM & Gargalos",
          tag: "RECURSOS",
          comesFrom: "Arquitetura física ou recursos alocados na VM.",
          leadsTo: "Execução fluida de processos, bancos de dados e containers.",
          summary: "CPU executa instruções; RAM mantém dados ativos em alta velocidade. Quando a RAM esgota, o SO usa disco (swap/paginação) e a performance despenca.",
          examTip: "CPU 100% trava processamento; Disco 100% trava leitura/escrita; RAM lotada dispara swap intenso ou OOM Killer no Linux.",
          failureSymptom: "Travamentos aleatórios, Tela Azul (BSOD) ou processos encerrados abruptamente.",
          commands: ["taskmgr", "htop", "free -h", "uptime"]
        },
        {
          id: "hw-raid-backup",
          title: "Discos, RAID & Backup 3-2-1",
          tag: "CONTINUIDADE",
          comesFrom: "SSDs, HDs, NVMe ou Storage corporativo (NAS/SAN).",
          leadsTo: "Proteção contra perda de dados e alta disponibilidade.",
          summary: "RAID protege contra falha física de disco (0=velocidade, 1=espelho, 5=paridade mín. 3 discos, 10=espelho+velocidade). Backup 3-2-1 protege contra exclusão, ransomware e desastre.",
          examTip: "Regra 3-2-1: 3 cópias dos dados, 2 mídias diferentes, 1 cópia fora do local. Domine Full vs. Incremental vs. Diferencial.",
          failureSymptom: "Array RAID degradado, perda de dados por falta de teste de restauração.",
          commands: ["df -h", "lsblk", "diskmgmt.msc"]
        }
      ]
    },
    {
      id: "camada-so",
      step: "2",
      color: "var(--c2)",
      tag: "SISTEMA OPERACIONAL",
      title: "Windows & Linux (O Gerente)",
      short: "Gerencia processos, arquivos e serviços",
      comesFrom: "Hardware saudável e boot concluído.",
      leadsTo: "Pilha de Rede, Serviços Corporativos (AD, Web, Banco) e Containers.",
      summary: "Faz a ponte entre o hardware e as aplicações. No suporte e na infra, é onde você investiga logs, controla permissões e gerencia serviços.",
      examTip: "Sempre leia logs (Event Viewer no Windows; /var/log e journalctl no Linux) antes de sair reiniciando servidores às cegas.",
      failureSymptom: "Serviço parado, 'Acesso Negado', partição cheia (100%) travando sistema.",
      commands: ["services.msc", "eventvwr.msc", "systemctl status", "journalctl -xe"],
      children: [
        {
          id: "so-win",
          title: "Windows (Serviços, Event Viewer & Permissões NTFS)",
          tag: "WINDOWS",
          comesFrom: "Windows Client (10/11) ou Windows Server.",
          leadsTo: "Estações padronizadas no domínio Active Directory.",
          summary: "Administração de serviços em segundo plano, investigação de falhas no Visualizador de Eventos e controle de acesso em pastas compartilhadas.",
          examTip: "Quando combinamos Permissão de Compartilhamento + Permissão NTFS, vale sempre a MAIS RESTRITIVA entre as duas.",
          failureSymptom: "Usuário vê a pasta na rede mas recebe 'Acesso Negado' ao tentar salvar arquivo.",
          commands: ["services.msc", "eventvwr.msc", "sfc /scannow", "icacls"]
        },
        {
          id: "so-linux",
          title: "Linux Essencial (Permissões, Processos & Systemd)",
          tag: "LINUX",
          comesFrom: "Kernel Linux (base de servidores cloud, Docker e Kubernetes).",
          leadsTo: "Hospedagem de aplicações, automação Bash e esteiras DevOps.",
          summary: "Domine navegação via terminal, permissões (rwx / chmod / chown), análise de espaço em disco e serviços via systemd.",
          examTip: "Permissão 755 (rwxr-xr-x) para scripts/diretórios; 644 para arquivos. Nunca dê 'chmod 777' para 'resolver rápido' em produção!",
          failureSymptom: "'Permission denied', daemon falha ao iniciar, disco '/' cheio por logs antigos.",
          commands: ["chmod", "chown", "ps aux", "df -h", "du -sh *", "tail -f /var/log/syslog"]
        }
      ]
    },
    {
      id: "camada-rede",
      step: "3",
      color: "var(--c3)",
      tag: "CONECTIVIDADE",
      title: "Redes de Computadores",
      short: "Conecta estações, servidores e nuvem",
      comesFrom: "Placa de rede + Driver no SO + Cabo/Wi-Fi/Switch.",
      leadsTo: "Internet, Active Directory, Cloud, VPN e comunicação entre microsserviços.",
      summary: "Toda comunicação de rede obedece camadas: Meio Físico → IP/Máscara/DHCP → Gateway/Roteamento → DNS → Porta/Firewall → Aplicação.",
      examTip: "Decore o roteiro de ouro do diagnóstico: Físico → IP → Ping Gateway → Ping 8.8.8.8 → Nslookup (DNS) → Teste de Porta.",
      failureSymptom: "Sem acesso à internet, alta latência, falha de resolução DNS ou porta bloqueada.",
      commands: ["ipconfig /all", "ip a", "ping", "tracert", "nslookup", "netstat -ano"],
      children: [
        {
          id: "rede-ip-dhcp",
          title: "IP, Máscara, Gateway & DHCP",
          tag: "CAMADA 3",
          comesFrom: "Link físico ativo no switch ou Access Point Wi-Fi.",
          leadsTo: "Roteamento local e saída para outras redes pelo Gateway.",
          summary: "O DHCP entrega automaticamente IP, Máscara de Sub-rede, Gateway Padrão (porta de saída) e servidores DNS.",
          examTip: "Endereço 169.254.x.x (APIPA) significa que a máquina tentou obter IP via DHCP e nenhum servidor respondeu!",
          failureSymptom: "Rede não identificada, conflito de IP ou endereço 169.254.x.x.",
          commands: ["ipconfig /release", "ipconfig /renew", "ip route"]
        },
        {
          id: "rede-dns",
          title: "DNS (Resolução de Nomes)",
          tag: "CAMADA 7",
          comesFrom: "Conectividade IP até o servidor DNS (porta 53 UDP/TCP).",
          leadsTo: "Acesso por nome a sites, APIs, e-mail e domínio Active Directory.",
          summary: "Traduz nomes humanos (sistema.empresa.com) em IPs. Principais registros: A (IPv4), AAAA (IPv6), CNAME (apelido), MX (e-mail) e TXT.",
          examTip: "Clássico de prova: 'Ping para 8.8.8.8 responde, mas site não abre'. Causa: falha de DNS!",
          failureSymptom: "DNS_PROBE_FINISHED_NXDOMAIN; acesso funciona por IP mas falha pelo nome.",
          commands: ["nslookup", "dig", "ipconfig /flushdns"]
        },
        {
          id: "rede-seg",
          title: "Portas, Firewall, VLAN & VPN",
          tag: "SEGMENTAÇÃO & SEGURANÇA",
          comesFrom: "Switches gerenciáveis e Firewalls de borda/host.",
          leadsTo: "Tráfego isolado por setor e acesso remoto criptografado.",
          summary: "VLAN separa redes logicamente no switch; Firewall controla portas (80, 443, 22, 3389); VPN cria túnel seguro para trabalho remoto.",
          examTip: "Servidor responde ping (ICMP), mas o sistema web não abre? Teste a porta TCP (443/80) — pode ser firewall bloqueando ou serviço web parado.",
          failureSymptom: "Connection timed out ou Connection refused em uma porta específica.",
          commands: ["Test-NetConnection host -Port 443", "nc -zv host 22", "ss -tulnp"]
        }
      ]
    },
    {
      id: "camada-corp",
      step: "4",
      color: "var(--c4)",
      tag: "CORPORATIVO & CLOUD",
      title: "Identidade (AD), Virtualização & Nuvem",
      short: "Centraliza usuários, servidores e escala",
      comesFrom: "Servidores + SO + Rede/DNS funcionando.",
      leadsTo: "Gestão corporativa padronizada e fundação para DevOps.",
      summary: "Governa identidades e permissões (Active Directory / Entra ID / M365) e abstrai hardware físico em VMs (VMware, Hyper-V, Proxmox) ou Cloud (AWS, Azure, GCP).",
      examTip: "Diferencie IaaS (você gerencia SO + app), PaaS (foca só no código/dados) e SaaS (software pronto, ex.: Microsoft 365).",
      failureSymptom: "Falha de logon no domínio, GPO não aplicada, host de virtualização sem memória.",
      commands: ["gpupdate /force", "gpresult /r", "whoami /groups"],
      children: [
        {
          id: "corp-ad",
          title: "Active Directory (AD), GPO & Microsoft 365",
          tag: "IDENTIDADE",
          comesFrom: "DNS interno apontando para o Domain Controller.",
          leadsTo: "Autenticação centralizada, grupos de segurança, MFA e políticas em massa.",
          summary: "Organiza usuários e máquinas em OUs e aplica configurações via GPO (mapear pastas, bloquear USB, políticas de senha).",
          examTip: "PC não entra no domínio AD? Em 90% das vezes o DNS da estação está apontando para 8.8.8.8 em vez do IP do servidor AD!",
          failureSymptom: "Erro ao ingressar no domínio, conta bloqueada, GPO ignorada.",
          commands: ["gpupdate /force", "gpresult /r", "nltest /dsgetdc:dominio"]
        },
        {
          id: "corp-vm-cloud",
          title: "Virtualização (Hypervisors) & Modelos de Cloud",
          tag: "VIRTUALIZAÇÃO",
          comesFrom: "Servidores físicos com Hypervisor ou Data Centers Cloud.",
          leadsTo: "Ambientes isolados, elásticos e prontos para automação IaC.",
          summary: "Permite rodar dezenas de servidores virtuais no mesmo hardware físico e escalar recursos na nuvem conforme a demanda.",
          examTip: "Pegadinha clássica: Snapshot de VM serve apenas como ponto rápido antes de uma mudança — Snapshot NÃO é backup!",
          failureSymptom: "Disco do host lotado por snapshots antigos esquecidos.",
          commands: ["Get-VM", "virsh list --all"]
        }
      ]
    },
    {
      id: "camada-devops",
      step: "5",
      color: "var(--c5)",
      tag: "DEVOPS & AUTOMAÇÃO",
      title: "Git, Docker, CI/CD, IaC & Observabilidade",
      short: "Entrega contínua, rápida e reproduzível",
      comesFrom: "Linux + Redes + Cloud + Código da aplicação.",
      leadsTo: "Deploys automatizados sem queda, infra versionada e alertas proativos.",
      summary: "Une Desenvolvimento (Dev) e Infraestrutura/Operações (Ops). Elimina configuração manual: código no Git, app em Container, infra via Terraform e deploy via CI/CD.",
      examTip: "Veja a Aba 2 para percorrer o loop completo do commit até a observabilidade em produção.",
      failureSymptom: "Pipeline quebrado, container em CrashLoopBackOff, diferenças manuais entre homologação e produção.",
      commands: ["git status", "docker ps", "terraform plan", "kubectl get pods"],
      children: [
        {
          id: "dev-git-docker",
          title: "Git & Containers (Docker)",
          tag: "EMPACOTAMENTO",
          comesFrom: "Código-fonte versionado + Kernel Linux.",
          leadsTo: "Imagens imutáveis que rodam igual no notebook e na produção.",
          summary: "Git rastreia histórico de código (branches/PRs). Docker cria imagens leves a partir de um Dockerfile, eliminando o famoso 'na minha máquina funciona'.",
          examTip: "Fluxo exato: Dockerfile (receita) → docker build → Imagem → docker run → Container.",
          failureSymptom: "Conflito de merge no Git; container iniciando e morrendo por erro de configuração.",
          commands: ["git checkout -b", "docker build -t app:1.0 .", "docker logs <id>"]
        },
        {
          id: "dev-cicd-iac",
          title: "CI/CD, IaC (Terraform/Ansible) & Kubernetes",
          tag: "ORQUESTRAÇÃO",
          comesFrom: "Repositório Git + Registry de Imagens + Cloud.",
          leadsTo: "Deploy sem downtime (Rolling, Blue/Green, Canary) e auto-recuperação.",
          summary: "GitHub Actions/GitLab CI testam e publicam automaticamente. Terraform cria a nuvem; Ansible configura o SO; Kubernetes gerencia escala e saúde dos containers.",
          examTip: "Em incidente após deploy novo em produção: faça ROLLBACK primeiro para restaurar o negócio, depois depure o código com calma!",
          failureSymptom: "Teste falhando no CI, ImagePullBackOff no Kubernetes, drift de configuração na nuvem.",
          commands: ["terraform apply", "ansible-playbook", "kubectl rollout undo"]
        },
        {
          id: "dev-obs",
          title: "Observabilidade (Métricas, Logs & Traces)",
          tag: "SRE & MONITORAMENTO",
          comesFrom: "Sistemas e infra rodando em produção.",
          leadsTo: "Detecção antecipada de anomalias e melhoria contínua.",
          summary: "Três pilares: Métricas (Prometheus/Grafana/Zabbix), Logs centralizados (ELK/Loki) e Traces distribuídos (caminho da requisição).",
          examTip: "Monitoramento diz QUE está quebrado; Observabilidade permite descobrir POR QUE quebrou.",
          failureSymptom: "Descoberta de queda apenas quando o cliente final reclama.",
          commands: ["docker stats", "kubectl top pods", "curl -I https://app/health"]
        }
      ]
    },
    {
      id: "camada-itsm",
      step: "6",
      color: "var(--c6)",
      tag: "SUPORTE & PROCESSOS",
      title: "ITSM (ITIL), Atendimento & Segurança",
      short: "Organiza prioridades, SLA e resposta a incidentes",
      comesFrom: "Chamados de usuários, alertas e políticas de governança.",
      leadsTo: "Serviço estável, SLA cumprido e Base de Conhecimento atualizada.",
      summary: "Define como a equipe de TI atende, prioriza, escala entre N1/N2/N3, responde a ataques e evita que o mesmo erro se repita.",
      examTip: "Diferencie sempre: Incidente (interrupção → restaurar rápido), Requisição (solicitação padrão) e Problema (causa raiz de incidentes).",
      failureSymptom: "Chamados sem dono, SLA estourado, falta de histórico técnico no escalonamento.",
      commands: ["Prioridade = Impacto × Urgência"],
      children: [
        {
          id: "itsm-sla",
          title: "SLA, Priorização & Escalonamento N1 → N2 → N3",
          tag: "ITIL / ITSM",
          comesFrom: "Central de Serviços (Service Desk).",
          leadsTo: "Atendimento ordenado pelo impacto real no negócio.",
          summary: "Prioridade nasce de Impacto × Urgência. Ao escalar um chamado, documente sempre: escopo afetado, mensagem exata de erro e testes já realizados.",
          examTip: "Terminar uma resposta discursiva dizendo 'valido com o usuário e documento a solução na Base de Conhecimento' soma pontos valiosos!",
          failureSymptom: "Retrabalho entre níveis N1 e N2 por falta de evidências no chamado.",
          commands: ["Escopo → Evidência → Testes Feitos → Escalonamento"]
        },
        {
          id: "itsm-sec",
          title: "Segurança Operacional (Ransomware, Phishing & Menor Privilégio)",
          tag: "SECOPS",
          comesFrom: "Controles de acesso, MFA, EDR/Antivírus e backup.",
          leadsTo: "Contenção rápida e redução de superfície de ataque.",
          summary: "Menor Privilégio garante que cada conta tenha só o acesso mínimo necessário. Em suspeita de Ransomware: isole a máquina da rede IMEDIATAMENTE.",
          examTip: "Suspeita de Ransomware em uma estação? Passo 1 obrigatório: desconectar cabo de rede e Wi-Fi na hora para impedir propagação lateral!",
          failureSymptom: "Arquivos criptografados em pastas da rede, roubo de credenciais sem MFA.",
          commands: ["Isolar da Rede → Acionar Segurança → Restaurar Backup Limpo"]
        }
      ]
    }
  ],

  devopsStages: [
    {
      id: "do-1",
      step: "ETAPA 1",
      color: "var(--c1)",
      title: "Código & Versionamento (Git)",
      tools: "Git • GitHub • GitLab",
      pulls: "Um push ou Pull Request dispara automaticamente o pipeline da Etapa 2 (CI).",
      summary: "Todo código de aplicação e de infraestrutura nasce versionado no Git. Trabalha-se em branches isoladas com revisão de código (Pull Request) antes do merge na main.",
      examTip: "Domine: git clone, git checkout -b, git add, git commit, git push, git pull e resolução básica de conflitos.",
      failureSymptom: "Alterações sobrescritas ou código sem revisão indo direto para produção.",
      commands: ["git status", "git checkout -b feat/api", "git pull origin main"]
    },
    {
      id: "do-2",
      step: "ETAPA 2",
      color: "var(--c2)",
      title: "Integração Contínua — CI (Build & Testes)",
      tools: "GitHub Actions • GitLab CI • Jenkins",
      pulls: "Com testes aprovados, o pipeline aciona a Etapa 3 para gerar a imagem Docker.",
      summary: "A cada commit, um runner executa lint, compilação, testes automatizados e scan de segurança. Se quebrar um teste, o merge é bloqueado.",
      examTip: "Objetivo principal do CI: detectar erros cedo (fail fast) em minutos, evitando que bugs cheguem a produção.",
      failureSymptom: "Pipeline quebrado por teste falhando ou dependência ausente.",
      commands: [".github/workflows/ci.yml", "npm test / pytest"]
    },
    {
      id: "do-3",
      step: "ETAPA 3",
      color: "var(--c3)",
      title: "Containerização & Registry (Docker)",
      tools: "Docker • Dockerfile • Docker Hub / GHCR / ECR",
      pulls: "Publica a imagem com tag versionada (ex.: v1.2.0) pronta para deploy.",
      summary: "Empacota aplicação e dependências em uma imagem leve e padronizada, garantindo paridade total entre desenvolvimento, teste e produção.",
      examTip: "Evite usar somente a tag ':latest' em produção; use versões imutáveis (v1.2.0 ou SHA do commit) para permitir rollback exato.",
      failureSymptom: "Container encerra logo ao subir ou falha por porta/variável não mapeada.",
      commands: ["docker build -t app:1.2.0 .", "docker run -p 8080:80 app:1.2.0"]
    },
    {
      id: "do-4",
      step: "ETAPA 4",
      color: "var(--c4)",
      title: "Infraestrutura como Código (IaC)",
      tools: "Terraform • Ansible • CloudFormation",
      pulls: "Entrega redes, servidores, bancos e clusters prontos para a Etapa 5.",
      summary: "Substitui cliques manuais no painel da nuvem por arquivos declarativos auditáveis e reproduzíveis.",
      examTip: "Terraform provisiona recursos de nuvem; Ansible configura sistemas operacionais e pacotes (ambos buscam idempotência).",
      failureSymptom: "Configuration Drift (alguém alterou servidor na mão fora do código IaC).",
      commands: ["terraform init", "terraform plan", "terraform apply"]
    },
    {
      id: "do-5",
      step: "ETAPA 5",
      color: "var(--c5)",
      title: "Entrega Contínua (CD) & Orquestração (Kubernetes)",
      tools: "Kubernetes • ArgoCD • Helm • GitHub Pages",
      pulls: "Atualiza produção sem queda e envia telemetria em tempo real para a Etapa 6.",
      summary: "Automatiza a publicação e mantém a aplicação disponível com auto-healing (reinicia containers falhos) e auto-scaling.",
      examTip: "Conheça Rolling Update (gradual), Blue/Green (dois ambientes paralelos) e Canary (libera para pequena % primeiro).",
      failureSymptom: "Pods em CrashLoopBackOff ou falha no readiness/liveness probe.",
      commands: ["kubectl get pods", "kubectl describe pod", "kubectl rollout undo"]
    },
    {
      id: "do-6",
      step: "ETAPA 6",
      color: "var(--c6)",
      title: "Observabilidade, SRE & Feedback Contínuo",
      tools: "Prometheus • Grafana • Zabbix • Loki / ELK",
      pulls: "Métricas, alertas e aprendizados geram melhorias que voltam à Etapa 1 (Git)!",
      summary: "Acompanha latência, tráfego, erros e saturação. Permite agir antes do cliente perceber e aprender com incidentes via Post-mortem sem culpa.",
      examTip: "Tríade SRE: SLI (métrica medida), SLO (meta interna de confiabilidade) e SLA (acordo contratual externo).",
      failureSymptom: "Falta de visibilidade da causa raiz durante lentidão ou queda.",
      commands: ["Métricas + Logs + Traces"]
    }
  ],

  tsScenarios: {
    internet: {
      name: "Usuário sem internet",
      start: "q1",
      order: [
        "1. Escopo (1 usuário ou setor inteiro?)",
        "2. Camada Física (cabo, LED, Wi-Fi)",
        "3. IP & DHCP (ipconfig / 169.254.x.x)",
        "4. Rede Local (ping no Gateway)",
        "5. Saída Externa (ping 8.8.8.8)",
        "6. Resolução de Nomes (nslookup / DNS)",
        "7. Aplicação (Proxy, VPN, Navegador)"
      ],
      nodes: {
        q1: {
          layer: "PASSO 1 • ESCOPO",
          question: "O problema ocorre APENAS na máquina deste usuário (colegas ao lado navegam normalmente)?",
          command: "Perguntar ao usuário / conferir chamados do setor",
          yes: "q2",
          no: "res_geral"
        },
        res_geral: {
          done: true,
          severity: "warn",
          title: "Incidente Coletivo (Switch, Link ISP ou Servidor Central)",
          cause: "A falha afeta múltiplos usuários: queda de operadora, switch do andar sem energia, firewall travado ou DHCP/DNS central parado.",
          action: "Classifique com alto impacto, verifique ativos de rede do setor/monitoramento e escale imediatamente para Redes/Infra N2-N3."
        },
        q2: {
          layer: "PASSO 2 • CAMADA FÍSICA",
          question: "O cabo de rede está conectado com LED aceso (ou conectado no Wi-Fi corporativo correto)?",
          command: "Inspeção física / ncpa.cpl",
          yes: "q3",
          no: "res_fisico"
        },
        res_fisico: {
          done: true,
          severity: "ok",
          title: "Falha Física de Conexão",
          cause: "Patch cord desconectado/rompido, ponto de rede inativo, placa desativada ou Wi-Fi desligado.",
          action: "Teste outro cabo/ponto de rede, reative o adaptador em ncpa.cpl ou reconecte ao SSID correto."
        },
        q3: {
          layer: "PASSO 3 • IP & DHCP",
          question: "No 'ipconfig', a máquina recebeu um IP válido da rede (diferente de 169.254.x.x)?",
          command: "ipconfig /all  |  ip a",
          yes: "q4",
          no: "res_dhcp"
        },
        res_dhcp: {
          done: true,
          severity: "warn",
          title: "Falha de DHCP (IP APIPA 169.254.x.x)",
          cause: "Estação não obteve resposta do servidor DHCP (escopo cheio, serviço parado ou VLAN incorreta na porta do switch).",
          action: "Execute 'ipconfig /release' e 'ipconfig /renew'. Persistindo, verifique VLAN da porta e escopo no servidor DHCP."
        },
        q4: {
          layer: "PASSO 4 • GATEWAY LOCAL",
          question: "O 'ping' para o Gateway Padrão da rede responde normalmente?",
          command: "ping <IP-do-Gateway>",
          yes: "q5",
          no: "res_gw"
        },
        res_gw: {
          done: true,
          severity: "warn",
          title: "Falha na Comunicação com a Rede Local",
          cause: "IP fixo configurado errado, máscara incorreta, conflito de IP na rede ou firewall local bloqueando tráfego.",
          action: "Confira configurações IPv4 do adaptador, cheque conflito de IP/ARP e valide firewall/antivírus local."
        },
        q5: {
          layer: "PASSO 5 • ROTEAMENTO EXTERNO",
          question: "O comando 'ping 8.8.8.8' responde com sucesso?",
          command: "ping 8.8.8.8  |  tracert 8.8.8.8",
          yes: "q6",
          no: "res_rota"
        },
        res_rota: {
          done: true,
          severity: "err",
          title: "Bloqueio de Firewall / Falha de NAT ou Rota",
          cause: "A máquina fala com o gateway interno, mas não sai para a internet.",
          action: "Rode 'tracert 8.8.8.8' para ver onde o pacote para e revise regras de Firewall/NAT para a sub-rede ou IP."
        },
        q6: {
          layer: "PASSO 6 • DNS",
          question: "O comando 'nslookup google.com' traduz o domínio para IP?",
          command: "nslookup google.com  |  ipconfig /flushdns",
          yes: "res_app",
          no: "res_dns"
        },
        res_dns: {
          done: true,
          severity: "ok",
          title: "Causa Raiz: Falha de DNS!",
          cause: "A internet está funcionando por IP, mas o resolvedor DNS configurado falhou.",
          action: "Rode 'ipconfig /flushdns', valide os servidores DNS entregues via DHCP e cheque o servidor DNS interno."
        },
        res_app: {
          done: true,
          severity: "ok",
          title: "Rede Íntegra → Falha em Proxy, Certificado ou Navegador",
          cause: "Toda a camada de rede e DNS está funcional. O bloqueio ocorre na camada 7 (Proxy corporativo, data/hora errada invalidando SSL ou navegador).",
          action: "Confira data/hora do SO, configurações de Proxy do sistema e teste outro navegador."
        }
      }
    },

    producao: {
      name: "Sistema em Produção Caiu",
      start: "s1",
      order: [
        "1. Verificar deploy ou mudança recente (CI/CD)",
        "2. Testar DNS, Certificado TLS e porta HTTP/HTTPS",
        "3. Checar saúde do serviço / Container / Pod",
        "4. Avaliar CPU, RAM e Espaço em Disco",
        "5. Inspecionar Logs e Banco de Dados",
        "6. Mitigar (Rollback/Restart) e registrar Post-mortem"
      ],
      nodes: {
        s1: {
          layer: "PASSO 1 • HISTÓRICO DE MUDANÇAS",
          question: "Houve algum deploy de código ou alteração de infra poucos minutos antes do alerta?",
          command: "Conferir GitHub Actions / GitLab CI / ArgoCD",
          yes: "res_rollback",
          no: "s2"
        },
        res_rollback: {
          done: true,
          severity: "warn",
          title: "Regressão Pós-Deploy → Execute Rollback!",
          cause: "A nova release ou configuração introduziu erro em produção.",
          action: "Restaure o serviço primeiro voltando para a versão anterior estável ('kubectl rollout undo' ou redeploy da tag anterior) e analise os logs fora do fogo."
        },
        s2: {
          layer: "PASSO 2 • BORDA & REDE",
          question: "O domínio resolve no DNS e a porta 443 responde no Load Balancer?",
          command: "curl -I https://app.empresa.com  |  nslookup",
          yes: "s3",
          no: "res_borda"
        },
        res_borda: {
          done: true,
          severity: "err",
          title: "Problema de DNS, Certificado SSL ou Firewall/Load Balancer",
          cause: "O tráfego externo nem alcança os servidores da aplicação.",
          action: "Verifique expiração do certificado TLS, registros DNS, Security Groups e saúde do Load Balancer."
        },
        s3: {
          layer: "PASSO 3 • PROCESSO / CONTAINER",
          question: "Os containers/Pods ou serviços systemd da aplicação estão com status Running/Active?",
          command: "docker ps -a  |  kubectl get pods  |  systemctl status",
          yes: "s4",
          no: "res_crash"
        },
        res_crash: {
          done: true,
          severity: "err",
          title: "Aplicação Parada / CrashLoopBackOff",
          cause: "Processo morreu por exceção crítica, OOMKilled (falta de RAM) ou variável/segredo inválido.",
          action: "Colete as últimas linhas de erro com 'kubectl logs --previous' ou 'docker logs', corrija a falha ou escale memória e suba o serviço."
        },
        s4: {
          layer: "PASSO 4 • RECURSOS DO SERVIDOR",
          question: "Uso de Disco, Memória RAM e CPU está abaixo de 90%?",
          command: "df -h  |  free -h  |  htop",
          yes: "res_db",
          no: "res_recursos"
        },
        res_recursos: {
          done: true,
          severity: "warn",
          title: "Saturação de Infraestrutura (Disco 100% ou CPU/RAM Esgotados)",
          cause: "Partição lotada por logs sem rotação ou pico de acessos além da capacidade atual.",
          action: "Libere espaço em disco e ative logrotate, ou aumente réplicas/recursos das instâncias."
        },
        res_db: {
          done: true,
          severity: "ok",
          title: "Gargalo em Banco de Dados ou API Externa",
          cause: "Os servidores web estão saudáveis, mas travados aguardando queries lentas, locks no banco ou timeout de terceiros.",
          action: "Verifique conexões ativas do banco, dashboards de latência (Grafana/APM) e logs de erro 502/504."
        }
      }
    },

    hardware: {
      name: "PC não liga ou Tela Azul",
      start: "p1",
      order: [
        "1. Energia elétrica (tomada, cabo, fonte)",
        "2. POST e Vídeo (monitor, bipes, RAM)",
        "3. Disco e Boot (BIOS/UEFI, SSD/HD)",
        "4. Sistema, Drivers e Memória (Modo Seguro / Event Viewer)"
      ],
      nodes: {
        p1: {
          layer: "PASSO 1 • ENERGIA",
          question: "Ao pressionar Power, coolers giram ou LEDs da placa acendem?",
          command: "Testar tomada, cabo de força e fonte",
          yes: "p2",
          no: "res_fonte"
        },
        res_fonte: {
          done: true,
          severity: "err",
          title: "Falha de Alimentação ou Fonte",
          cause: "Ausência de energia na tomada/filtro, cabo rompido ou fonte ATX/carregador queimado.",
          action: "Teste em tomada direta com cabo/fonte funcional; em notebooks, faça drenagem de energia segurando Power por 15s."
        },
        p2: {
          layer: "PASSO 2 • POST & VÍDEO",
          question: "Aparece imagem inicial da BIOS/fabricante no monitor?",
          command: "Checar monitor, cabo de vídeo e reencaixar Memória RAM",
          yes: "p3",
          no: "res_ram"
        },
        res_ram: {
          done: true,
          severity: "warn",
          title: "Falha no POST (Memória RAM ou Vídeo)",
          cause: "Mau contato/oxidação nos módulos de memória RAM ou falha no cabo/monitor.",
          action: "Valide o monitor/cabo; desligue da energia e teste um pente de RAM por vez após limpeza dos contatos."
        },
        p3: {
          layer: "PASSO 3 • DISCO DE BOOT",
          question: "O sistema operacional começa a carregar (não para em 'No bootable device')?",
          command: "Conferir reconhecimento do SSD/HD na BIOS/UEFI",
          yes: "res_so",
          no: "res_disco"
        },
        res_disco: {
          done: true,
          severity: "err",
          title: "Falha de Boot ou SSD/HD Defeituoso",
          cause: "Pendrive esquecido alterando ordem de boot, modo UEFI/Legacy trocado ou falha física no SSD/HD.",
          action: "Remova mídias USB, ajuste ordem de boot na BIOS e verifique saúde SMART do disco."
        },
        res_so: {
          done: true,
          severity: "ok",
          title: "Tela Azul / Crash de SO, Driver ou Bloco de RAM",
          cause: "Driver recém-atualizado incompatível, arquivos de sistema corrompidos ou setor defeituoso na RAM.",
          action: "Entre em Modo de Segurança, leia o código no Event Viewer, reverta driver/update recente e execute 'sfc /scannow' + teste de memória."
        }
      }
    }
  },

  cheatsheet: [
    { cat: "Redes", cmd: "ping <destino>", desc: "Testa conectividade ICMP e tempo de resposta (latência)." },
    { cat: "Redes", cmd: "tracert / traceroute", desc: "Exibe cada roteador (salto) até o destino para achar onde o tráfego para." },
    { cat: "Redes", cmd: "ipconfig /all  |  ip a", desc: "Mostra IP, Máscara, Gateway, DNS e endereço físico MAC." },
    { cat: "Redes", cmd: "nslookup / dig", desc: "Consulta diretamente o servidor DNS para testar resolução de nomes." },
    { cat: "Redes", cmd: "netstat -ano  |  ss -tulnp", desc: "Lista portas abertas e qual processo (PID) está escutando nelas." },
    { cat: "Redes", cmd: "Test-NetConnection -Port", desc: "PowerShell: testa abertura de uma porta TCP específica (ex.: 443, 3389)." },
    { cat: "Portas", cmd: "22 (SSH) / 3389 (RDP)", desc: "Administração remota: SSH (terminal criptografado) e RDP (Windows)." },
    { cat: "Portas", cmd: "80 (HTTP) / 443 (HTTPS)", desc: "Web padrão (80) e Web segura criptografada via TLS/SSL (443)." },
    { cat: "Portas", cmd: "53 (DNS) / 67-68 (DHCP)", desc: "Resolução de nomes (53) e concessão automática de IP (67/68)." },
    { cat: "Portas", cmd: "445 (SMB) / 389-636 (LDAP)", desc: "Compartilhamento de arquivos Windows (445) e consultas Active Directory." },
    { cat: "Linux", cmd: "systemctl status / restart", desc: "Inspeciona ou reinicia daemons/serviços gerenciados pelo systemd." },
    { cat: "Linux", cmd: "journalctl -u <serv> -n 50", desc: "Exibe as últimas 50 linhas de log de um serviço Linux." },
    { cat: "Linux", cmd: "df -h  |  du -sh *", desc: "Mostra uso das partições (df) e tamanho ocupado por cada pasta (du)." },
    { cat: "Linux", cmd: "chmod 755 / chown user:grp", desc: "Ajusta permissões de leitura/escrita/execução e dono do arquivo." },
    { cat: "Windows", cmd: "eventvwr.msc / services.msc", desc: "Abre o Visualizador de Eventos (logs) e o console de Serviços." },
    { cat: "Windows", cmd: "gpupdate /force | gpresult /r", desc: "Atualiza políticas de grupo do AD e audita GPOs aplicadas." },
    { cat: "DevOps", cmd: "git checkout -b / pull / push", desc: "Cria branch isolada, sincroniza mudanças e envia commits ao remoto." },
    { cat: "DevOps", cmd: "docker ps -a  |  docker logs", desc: "Lista containers ativos/encerrados e lê logs da saída padrão." },
    { cat: "DevOps", cmd: "terraform plan / apply", desc: "Simula e aplica criação declarativa de infraestrutura na nuvem." },
    { cat: "DevOps", cmd: "kubectl get / describe / logs", desc: "Comandos essenciais para inspecionar Pods e eventos no Kubernetes." }
  ],

  lessons: [
    {
      num: "Lesson 01",
      title: "Redes na Prática: IP, Sub-rede, DHCP, DNS e Portas",
      file: "lessons/01-redes-na-pratica.md",
      topics: ["TCP/IP & CIDR", "APIPA 169.254", "DNS & Portas", "Comandos de Rede"],
      desc: "Como um pacote sai da máquina e chega a um servidor web, o papel exato de cada protocolo e 3 questões clássicas resolvidas."
    },
    {
      num: "Lesson 02",
      title: "Troubleshooting de Elite: Método em Camadas",
      file: "lessons/02-troubleshooting-de-elite.md",
      topics: ["Método 5 Passos", "Isolamento de Escopo", "Estudos de Caso"],
      desc: "Como estruturar respostas discursivas e técnicas sob pressão sem chutar — com cenários reais comentados."
    },
    {
      num: "Lesson 03",
      title: "Windows Server, Active Directory, GPO e Permissões",
      file: "lessons/03-windows-ad-gpo.md",
      topics: ["AD DS & DNS", "OUs e GPOs", "NTFS vs Share", "Microsoft 365"],
      desc: "Tudo que cai sobre administração de usuários, ingresso no domínio, políticas de grupo e resolução de falhas Windows."
    },
    {
      num: "Lesson 04",
      title: "Linux Essencial para Infraestrutura e DevOps",
      file: "lessons/04-linux-essencial.md",
      topics: ["FHS (/etc, /var/log)", "Permissões rwx", "Systemd", "Disco & Processos"],
      desc: "Os comandos e diretórios Linux que separam quem decorou teoria de quem sabe operar um servidor real."
    },
    {
      num: "Lesson 05",
      title: "Hardware, RAID, Virtualização e Backup 3-2-1",
      file: "lessons/05-hardware-raid-backup.md",
      topics: ["RAID 0/1/5/10", "VMs vs Snapshot", "Full/Incremental/Diferencial"],
      desc: "Alta disponibilidade, cálculo prático de tolerância a falhas de disco e estratégias contra perda de dados."
    },
    {
      num: "Lesson 06",
      title: "DevOps Descomplicado: Git, Docker, CI/CD, IaC e K8s",
      file: "lessons/06-devops-git-docker-cicd.md",
      topics: ["GitFlow", "VM vs Docker", "CI/CD & Rollback", "Terraform vs Ansible", "Observabilidade"],
      desc: "A ponte completa entre Infra tradicional e Engenharia DevOps/SRE explicada para provas técnicas e entrevistas."
    },
    {
      num: "Lesson 07",
      title: "Segurança, ITIL/ITSM e Simulado Final Comentado",
      file: "lessons/07-seguranca-itil-simulado.md",
      topics: ["Incidente vs Problema", "SLA", "Ransomware", "Simulado 10 Questões"],
      desc: "Boas práticas de atendimento, contenção de incidentes de segurança e uma prova completa com gabarito explicado."
    }
  ]
};
