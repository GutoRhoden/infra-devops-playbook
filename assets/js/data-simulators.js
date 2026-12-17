window.PLAYBOOK_SIM_DATA = {
  tsScenarios: {
    internet: {
      name: "1. Usuário sem Internet",
      category: "Redes & Suporte",
      start: "q1",
      order: [
        "1. Escopo (1 usuário ou setor inteiro?)",
        "2. Camada Física (cabo, LED, Wi-Fi, ncpa.cpl)",
        "3. IP & DHCP (ipconfig / APIPA 169.254.x.x)",
        "4. Rede Local (ping no Gateway Padrão)",
        "5. Roteamento / NAT (ping 8.8.8.8 / tracert)",
        "6. Resolução DNS (nslookup / flushdns)",
        "7. Camada 7 (Proxy, Data/Hora SSL, Navegador)"
      ],
      nodes: {
        q1: {
          layer: "PASSO 1 • ESCOPO",
          question: "O problema ocorre APENAS na máquina deste usuário (colegas na mesma VLAN/setor navegam normalmente)?",
          command: "Perguntar ao usuário / conferir monitoramento do switch e link",
          yes: "q2",
          no: "res_geral"
        },
        res_geral: {
          done: true,
          severity: "warn",
          title: "Incidente Coletivo (Switch, Link ISP, Firewall ou DHCP/DNS Central)",
          cause: "Múltiplos usuários afetados indicam ativo compartilhado fora do ar: queda de operadora, switch sem energia/loop, firewall travado ou servidor DHCP/DNS central parado.",
          action: "Classifique com Prioridade Alta (alto impacto), verifique o painel de monitoramento (Zabbix/Grafana), cheque o rack do andar e escale imediatamente para Redes/Infra N2-N3."
        },
        q2: {
          layer: "PASSO 2 • CAMADA FÍSICA (OSI 1/2)",
          question: "O cabo de rede está firme com LED de link aceso (ou conectado no SSID Wi-Fi corporativo correto)?",
          command: "ncpa.cpl  |  Get-NetAdapter  |  ethtool eth0",
          yes: "q3",
          no: "res_fisico"
        },
        res_fisico: {
          done: true,
          severity: "ok",
          title: "Falha Física de Conexão ou Adaptador Desativado",
          cause: "Patch cord rompido/mal encaixado, porta do patch panel desligada, placa desabilitada no SO ou Wi-Fi em modo avião.",
          action: "Teste outro patch cord/ponto de rede funcional, reative a interface em ncpa.cpl ou reconecte ao Wi-Fi corporativo."
        },
        q3: {
          layer: "PASSO 3 • IP & DHCP (OSI 3)",
          question: "No 'ipconfig /all', a máquina recebeu um IP válido da empresa (NÃO está com 169.254.x.x)?",
          command: "ipconfig /all  |  ip a",
          yes: "q4",
          no: "res_dhcp"
        },
        res_dhcp: {
          done: true,
          severity: "warn",
          title: "Falha de DHCP (Endereço APIPA 169.254.x.x)",
          cause: "A máquina enviou DHCP Discover e ninguém respondeu: escopo DHCP esgotado, serviço DHCP parado, porta do switch na VLAN errada ou falta de DHCP Relay.",
          action: "Execute 'ipconfig /release' seguido de 'ipconfig /renew'. Se persistir, confira a VLAN da porta no switch e os leases livres no servidor DHCP."
        },
        q4: {
          layer: "PASSO 4 • GATEWAY LOCAL",
          question: "O comando 'ping' para o IP do Gateway Padrão responde sem perdas?",
          command: "ping <IP-do-Gateway>  |  arp -a",
          yes: "q5",
          no: "res_gw"
        },
        res_gw: {
          done: true,
          severity: "warn",
          title: "Isolamento na Sub-rede Local",
          cause: "IP estático configurado na sub-rede/máscara errada, conflito de IP duplicado com outra máquina ou bloqueio de NAC/802.1X/Firewall local.",
          action: "Verifique máscara e gateway no IPv4, cheque se há conflito de IP na tabela ARP e revise bloqueios do antivírus/EDR local."
        },
        q5: {
          layer: "PASSO 5 • SAÍDA EXTERNA (ROTA & NAT)",
          question: "O comando 'ping 8.8.8.8' (IP externo puro, sem usar DNS) responde com sucesso?",
          command: "ping 8.8.8.8  |  tracert -d 8.8.8.8",
          yes: "q6",
          no: "res_rota"
        },
        res_rota: {
          done: true,
          severity: "err",
          title: "Bloqueio no Firewall, Falta de NAT ou Falha de Roteamento",
          cause: "O pacote chega ao gateway interno, mas não sai para a internet.",
          action: "Rode 'tracert -d 8.8.8.8' para identificar em qual salto morre e verifique regras de Firewall/NAT para a VLAN ou IP deste host."
        },
        q6: {
          layer: "PASSO 6 • RESOLUÇÃO DNS",
          question: "O comando 'nslookup google.com' retorna o endereço IP do domínio?",
          command: "nslookup google.com  |  ipconfig /flushdns",
          yes: "res_app",
          no: "res_dns"
        },
        res_dns: {
          done: true,
          severity: "ok",
          title: "Causa Raiz Isolada: Falha de DNS!",
          cause: "Existe internet na camada IP, mas o servidor DNS configurado na placa está inacessível, travado ou com cache corrompido.",
          action: "Limpe o cache ('ipconfig /flushdns'), confira o DNS entregue pelo DHCP e teste a saúde do servidor DNS interno (porta 53)."
        },
        res_app: {
          done: true,
          severity: "ok",
          title: "Rede OK → Bloqueio na Camada de Aplicação (Proxy, SSL/Relógio ou VPN)",
          cause: "Rede, roteamento e DNS funcionam! O problema está em Proxy mal configurado, data/hora errada invalidando certificados HTTPS ou rota presa em cliente VPN.",
          action: "Confira data/hora (NTP), configurações de Proxy (inetcpl.cpl), extensões do navegador e status do cliente VPN."
        }
      }
    },

    producao: {
      name: "2. Sistema Web Caiu (502/503/504)",
      category: "DevOps & SRE",
      start: "s1",
      order: [
        "1. Checar deploy ou mudança recente (CI/CD / GMUD)",
        "2. Validar DNS, Certificado TLS e Borda (Load Balancer)",
        "3. Inspecionar código HTTP exato (502 vs 503 vs 504) e processos",
        "4. Conferir recursos do Host/Node (CPU, RAM, Disco, Inodes)",
        "5. Analisar Banco de Dados (Conexões/Locks) e APIs externas"
      ],
      nodes: {
        s1: {
          layer: "PASSO 1 • CORRELAÇÃO COM MUDANÇAS",
          question: "Houve deploy de código, atualização de segredo ou `terraform apply` poucos minutos antes do incidente?",
          command: "GitHub Actions / GitLab CI / ArgoCD / Histórico de Mudanças",
          yes: "res_rollback",
          no: "s2"
        },
        res_rollback: {
          done: true,
          severity: "warn",
          title: "Regressão Pós-Mudança → Rollback Imediato!",
          cause: "Mais de 70% das quedas súbitas em produção decorrem de uma nova release ou alteração de configuração recente.",
          action: "Princípio SRE: diminua o MTTR restaurando primeiro! Execute rollback ('kubectl rollout undo' ou redeploy da imagem anterior) e depure os logs em segurança."
        },
        s2: {
          layer: "PASSO 2 • BORDA, DNS & TLS",
          question: "O domínio resolve no DNS e o handshake HTTPS (porta 443) completa sem erro de certificado?",
          command: "curl -Iv https://app.empresa.com  |  openssl s_client -connect app.empresa.com:443",
          yes: "s3",
          no: "res_borda"
        },
        res_borda: {
          done: true,
          severity: "err",
          title: "Falha de Borda: DNS, Certificado Expirado ou Security Group/Firewall",
          cause: "A requisição morre antes mesmo de tocar no Load Balancer ou Proxy Reverso.",
          action: "Verifique expiração do certificado TLS (Certbot/ACM), apontamento DNS, WAF e regras do Security Group na porta 443."
        },
        s3: {
          layer: "PASSO 3 • BACKEND / CONTAINERS",
          question: "Atrás do Proxy/Load Balancer, os containers/Pods ou serviços da aplicação estão 'Running' e saudáveis?",
          command: "kubectl get pods  |  docker ps -a  |  systemctl status app",
          yes: "s4",
          no: "res_502"
        },
        res_502: {
          done: true,
          severity: "err",
          title: "Backend Morto Gerando HTTP 502/503",
          cause: "O Nginx/Load Balancer está vivo, mas o processo da aplicação caiu (OOMKilled, erro fatal de inicialização ou porta errada).",
          action: "Capture o erro com 'kubectl logs <pod> --previous' ou 'journalctl -u app', corrija variável/memória e suba as instâncias."
        },
        s4: {
          layer: "PASSO 4 • SATURAÇÃO DE RECURSOS",
          question: "Disco (blocos e inodes), Memória RAM e CPU dos servidores estão abaixo de 90%?",
          command: "df -h && df -i  |  free -h  |  htop",
          yes: "res_504_db",
          no: "res_saturacao"
        },
        res_saturacao: {
          done: true,
          severity: "warn",
          title: "Exaustão de Recursos (Disco Cheio ou Pico de Tráfego)",
          cause: "Disco em 100% impede escrita de sessões/logs/banco; CPU/RAM em 100% faz health checks falharem em cascata.",
          action: "Libere espaço de logs antigos (ative logrotate) ou escale horizontalmente réplicas/nodes (HPA) bloqueando tráfego abusivo no WAF (Rate Limit)."
        },
        res_504_db: {
          done: true,
          severity: "ok",
          title: "HTTP 504 Gateway Timeout → Gargalo no Banco de Dados ou Integração Externa",
          cause: "A aplicação está viva e com CPU sobrando, mas suas threads estão presas esperando resposta de query lenta/lock no Banco ou API terceira fora do ar.",
          action: "Verifique conexões ativas no banco ('pg_stat_activity'), exaustão de Connection Pool, deadlocks e traces (OpenTelemetry/APM) com timeout."
        }
      }
    },

    hardware: {
      name: "3. PC Não Liga / Tela Azul",
      category: "Hardware & Windows",
      start: "p1",
      order: [
        "1. Energia elétrica (tomada, cabo, fonte, power drain)",
        "2. POST & Vídeo (bipes, Memória RAM, monitor)",
        "3. Firmware UEFI/BIOS e Saúde do SSD/HD",
        "4. Sistema Operacional, Drivers e Event Viewer"
      ],
      nodes: {
        p1: {
          layer: "PASSO 1 • ALIMENTAÇÃO ELÉTRICA",
          question: "Ao apertar Power, LEDs acendem ou ventoinhas giram?",
          command: "Testar tomada direta, cabo de força e carregador/fonte",
          yes: "p2",
          no: "res_fonte"
        },
        res_fonte: {
          done: true,
          severity: "err",
          title: "Falha Elétrica, Fonte Queimada ou Energia Estática",
          cause: "Tomada/filtro sem tensão, fonte ATX queimada ou proteção eletrostática travada em notebook.",
          action: "Teste outra tomada e fonte conhecida boa. Em notebooks, remova carregador e segure o botão Power por 20 segundos (Power Drain)."
        },
        p2: {
          layer: "PASSO 2 • POST & MEMÓRIA RAM",
          question: "O equipamento passa no POST e exibe imagem inicial da BIOS/UEFI na tela?",
          command: "Ouvir padrão de bipes / testar monitor externo / reencaixar RAM",
          yes: "p3",
          no: "res_post"
        },
        res_post: {
          done: true,
          severity: "warn",
          title: "Falha no POST (Mau Contato de RAM ou Vídeo)",
          cause: "Módulo de memória RAM oxidado/defeituoso ou cabo/monitor sem sinal.",
          action: "Teste vídeo externo; desligue da tomada, limpe os contatos dourados da RAM com limpa-contato e teste 1 pente por vez."
        },
        p3: {
          layer: "PASSO 3 • DISCO & TABELA DE BOOT",
          question: "O SSD/HD é reconhecido na UEFI e inicia o carregamento do SO (sem 'No bootable device')?",
          command: "Conferir UEFI vs Legacy (GPT vs MBR) e status SMART",
          yes: "res_bsod",
          no: "res_disco"
        },
        res_disco: {
          done: true,
          severity: "err",
          title: "Falha no Disco SSD/HD ou Configuração UEFI/Boot",
          cause: "Pendrive espetado alterando boot, bateria CMOS fraca resetando modo UEFI para Legacy, ou morte física do SSD.",
          action: "Remova USBs, ajuste modo UEFI na BIOS e valide o disco via mídia de diagnóstico (SMART). Se o disco pifou, troque e restaure imagem/backup."
        },
        res_bsod: {
          done: true,
          severity: "ok",
          title: "Tela Azul (BSOD) por Driver, Update Recente ou Corrupção do SO",
          cause: "Incompatibilidade de driver recém-instalado, setor defeituoso na RAM sob carga ou arquivos de sistema corrompidos.",
          action: "Entre em Modo de Segurança, anote o Stop Code no Event Viewer, reverta o driver/update recente e rode 'sfc /scannow', 'DISM' e Diagnóstico de Memória."
        }
      }
    },

    ad_login: {
      name: "4. Falha de Login no AD / GPO",
      category: "Active Directory",
      start: "a1",
      order: [
        "1. Validar status da conta (bloqueada/expirada no AD)",
        "2. Checar conectividade de rede até o Domain Controller",
        "3. Conferir se DNS primário aponta para o AD interno",
        "4. Verificar sincronismo de relógio NTP (limite 5 min Kerberos)",
        "5. Validar Canal Seguro da máquina e Ordem LSDOU da GPO"
      ],
      nodes: {
        a1: {
          layer: "PASSO 1 • CONTA DO USUÁRIO",
          question: "No console do Active Directory (ADUC), a conta do usuário está ativa, desbloqueada e com senha válida?",
          command: "Get-ADUser <login> -Properties LockedOut,Enabled,PasswordExpired",
          yes: "a2",
          no: "res_conta"
        },
        res_conta: {
          done: true,
          severity: "ok",
          title: "Conta Bloqueada (Event ID 4740) ou Senha Expirada",
          cause: "Tentativas repetidas de senha errada (muitas vezes salvas no celular Wi-Fi, Gerenciador de Credenciais ou sessão RDP antiga esquecida aberta!).",
          action: "Desbloqueie a conta no AD, limpe o Gerenciador de Credenciais do Windows e verifique o Event ID 4740 no DC para achar qual dispositivo está bloqueando a conta."
        },
        a2: {
          layer: "PASSO 2 • DNS INTERNO DO AD",
          question: "Na placa de rede da estação, o servidor DNS primário aponta EXCLUSIVAMENTE para o IP do DNS interno/AD (e NÃO para 8.8.8.8)?",
          command: "ipconfig /all  |  nslookup dominio.empresa.local",
          yes: "a3",
          no: "res_ad_dns"
        },
        res_ad_dns: {
          done: true,
          severity: "err",
          title: "Erro Clássico: DNS Público na Placa Impedindo Localizar o AD!",
          cause: "O Active Directory depende de registros SRV no DNS interno para achar os Domain Controllers. Com 8.8.8.8 na placa, o Windows não acha o domínio nem baixa GPOs.",
          action: "Ajuste o DHCP/placa de rede para entregar apenas os IPs dos servidores DNS internos (os próprios DCs fazem encaminhamento externo)."
        },
        a3: {
          layer: "PASSO 3 • RELÓGIO & KERBEROS (NTP)",
          question: "A hora e data da estação estão sincronizadas com o Domain Controller (diferença menor que 5 minutos)?",
          command: "w32tm /query /status  |  w32tm /resync",
          yes: "a4",
          no: "res_ntp"
        },
        res_ntp: {
          done: true,
          severity: "warn",
          title: "Falha de Autenticação Kerberos por Dessincronia de Horário (Clock Skew)",
          cause: "O protocolo Kerberos rejeita tickets quando a diferença de relógio passa de 5 minutos para impedir ataques de replay.",
          action: "Ajuste fuso horário/hora na BIOS/SO e ressincronize o serviço de tempo Windows ('w32tm /resync') apontando para o DC."
        },
        a4: {
          layer: "PASSO 4 • RELAÇÃO DE CONFIANÇA DA MÁQUINA",
          question: "O login entra sem erro de 'A relação de confiança entre esta estação e o domínio primário falhou'?",
          command: "Test-ComputerSecureChannel -Verbose",
          yes: "res_gpo",
          no: "res_trust"
        },
        res_trust: {
          done: true,
          severity: "warn",
          title: "Senha da Conta do Computador Dessincronizada no AD",
          cause: "Máquina ficou desligada muitos meses ou foi restaurada de um snapshot/imagem antiga, perdendo a sincronia da senha oculta da máquina com o AD.",
          action: "Logue como Admin Local e rode no PowerShell: 'Test-ComputerSecureChannel -Repair -Credential (Get-Credential)' sem precisar tirar e colocar no domínio!"
        },
        res_gpo: {
          done: true,
          severity: "ok",
          title: "Login OK, mas GPO não aplica → Checar Ordem LSDOU, OU e Filtro",
          cause: "Usuário/PC está na OU errada, há bloqueio de herança, filtro de grupo/WMI negando ou replicação SYSVOL atrasada.",
          action: "Rode 'gpresult /h gpo.html' na máquina para ver exatamente qual GPO ganhou/foi filtrada e force com 'gpupdate /force'."
        }
      }
    },

    linux_perf: {
      name: "5. Servidor Linux Lento / Disco 100%",
      category: "Linux & Infra",
      start: "l1",
      order: [
        "1. Verificar espaço em disco em blocos (df -h)",
        "2. Verificar esgotamento de Inodes (df -i) e arquivos deletados abertos (lsof)",
        "3. Avaliar Memória RAM disponível, Swap e OOM Killer (free -h / dmesg)",
        "4. Diferenciar CPU pura vs I/O Wait de disco (htop / vmstat / iostat)",
        "5. Inspecionar conexões de rede e logs do sistema"
      ],
      nodes: {
        l1: {
          layer: "PASSO 1 • ESPAÇO EM DISCO (BLOCOS)",
          question: "O comando 'df -h' mostra todas as partições críticas (/, /var, /tmp) com espaço livre?",
          command: "df -h  |  du -xh --max-depth=1 /var | sort -hr",
          yes: "l2",
          no: "res_disk_full"
        },
        res_disk_full: {
          done: true,
          severity: "err",
          title: "Partição Lotada (100% em Blocos)",
          cause: "Logs gigantes sem rotação em /var/log, imagens/volumes Docker órfãos ou dumps antigos em /tmp.",
          action: "Localize os maiores diretórios com 'du -sh /var/log/*', trunque logs gigantes ativos com 'truncate -s 0 arquivo.log' (não use rm se o processo estiver segurando o arquivo aberto!), rode 'docker system prune' se aplicável e configure logrotate."
        },
        l2: {
          layer: "PASSO 2 • INODES & ARQUIVOS ABERTOS",
          question: "O comando 'df -i' mostra Inodes livres (abaixo de 95%)?",
          command: "df -i  |  lsof +L1",
          yes: "l3",
          no: "res_inodes"
        },
        res_inodes: {
          done: true,
          severity: "warn",
          title: "Pegadinha Clássica: Esgotamento de Inodes!",
          cause: "Mesmo sobrando GBs livres no 'df -h', milhões de arquivos minúsculos (sessões PHP, fila de e-mail, cache temporário) consumiram 100% da tabela de Inodes.",
          action: "Encontre a pasta com milhões de arquivos pequenos, limpe-os em lotes (usando 'find ... -delete') e automatize limpeza periódica."
        },
        l3: {
          layer: "PASSO 3 • MEMÓRIA RAM & SWAP",
          question: "No 'free -h', a coluna 'available' possui folga saudável e o sistema NÃO está fazendo swap intenso?",
          command: "free -h  |  vmstat 1 5  |  dmesg -T | grep -i 'killed process'",
          yes: "l4",
          no: "res_ram_oom"
        },
        res_ram_oom: {
          done: true,
          severity: "err",
          title: "Falta de Memória RAM / Swap Thrashing / OOM Killer",
          cause: "Vazamento de memória (memory leak) em aplicação ou banco mal dimensionado forçando paginação pesada em disco.",
          action: "Liste os maiores consumidores ('ps aux --sort=-%mem | head'), ajuste limites de heap/workers da aplicação ou aumente RAM da instância."
        },
        l4: {
          layer: "PASSO 4 • CPU vs I/O WAIT",
          question: "No 'top' / 'vmstat', a taxa '%wa' (I/O Wait) está baixa (abaixo de 10%)?",
          command: "top  |  iostat -xz 1 3",
          yes: "res_cpu_net",
          no: "res_iowait"
        },
        res_iowait: {
          done: true,
          severity: "warn",
          title: "Gargalo de Disco (Alto I/O Wait — '%wa')",
          cause: "A CPU não está ocupada calculando: ela está parada esperando um disco lento (backup pesado rodando, query fazendo Full Table Scan ou disco/EBS atingindo limite de IOPS).",
          action: "Use 'iotop' para achar qual processo está martelando o disco, otimize a query/índice ou migre para storage NVMe/maior IOPS."
        },
        res_cpu_net: {
          done: true,
          severity: "ok",
          title: "Pico de Processamento de CPU ou Exaustão de Sockets TCP",
          cause: "Processo em loop infinito consumindo 100% dos núcleos, ataque de força bruta/DDoS ou limite de arquivos abertos ('ulimit -n').",
          action: "Identifique o PID ofensor no 'htop', inspecione conexões com 'ss -s' e 'ss -tulnp', e analise 'journalctl -xe'."
        }
      }
    },

    kubernetes: {
      name: "6. Pod Kubernetes Não Sobe",
      category: "Kubernetes & Containers",
      start: "k1",
      order: [
        "1. Verificar status do Pod (kubectl get pods)",
        "2. Se Pending: checar recursos dos Nodes, PVCs e Taints",
        "3. Se ImagePullBackOff: checar nome/tag da imagem e Secret do Registry",
        "4. Se CrashLoopBackOff: ler logs (--previous), Exit Code 137 (OOM) e Probes",
        "5. Se Running mas sem acesso: validar Readiness Probe, Service Selector e Ingress"
      ],
      nodes: {
        k1: {
          layer: "PASSO 1 • AGENDAMENTO DO POD",
          question: "O Pod saiu do estado 'Pending' (já foi alocado a um Worker Node pelo Scheduler)?",
          command: "kubectl get pods -o wide  |  kubectl describe pod <pod>",
          yes: "k2",
          no: "res_pending"
        },
        res_pending: {
          done: true,
          severity: "warn",
          title: "Pod Preso em 'Pending' (Falha de Scheduling)",
          cause: "Falta CPU ou Memória livre nos Worker Nodes para atender o 'requests' do Pod, volume persistente (PVC) não provisionado, ou Taint/NodeSelector sem Node compatível.",
          action: "Leia a seção Events no final de 'kubectl describe pod <pod>'. Escale o Node Group (Cluster Autoscaler) ou ajuste os requests/tolerations."
        },
        k2: {
          layer: "PASSO 2 • DOWNLOAD DA IMAGEM",
          question: "O Kubernetes conseguiu baixar a imagem do container (NÃO apareceu 'ErrImagePull' / 'ImagePullBackOff')?",
          command: "kubectl describe pod <pod>",
          yes: "k3",
          no: "res_imagepull"
        },
        res_imagepull: {
          done: true,
          severity: "err",
          title: "Erro de Imagem: ImagePullBackOff",
          cause: "Tag da imagem digitada errada, imagem não enviada ('docker push') ao Registry, falta de 'imagePullSecrets' para repositório privado ou bloqueio de rede.",
          action: "Confira o nome:tag exato no Deployment, valide credenciais no Secret/IAM Role do Node e confirme se a imagem existe no Registry."
        },
        k3: {
          layer: "PASSO 3 • ESTABILIDADE DO CONTAINER",
          question: "O container permanece rodando sem entrar em 'CrashLoopBackOff' ou 'CreateContainerConfigError'?",
          command: "kubectl logs <pod> --previous  |  kubectl describe pod <pod>",
          yes: "res_service",
          no: "res_crashloop"
        },
        res_crashloop: {
          done: true,
          severity: "err",
          title: "Container Morrendo em Loop (CrashLoopBackOff / OOMKilled)",
          cause: "Exceção no código ao iniciar, ConfigMap/Secret faltando, Exit Code 137 (OOMKilled — estourou limit de RAM!) ou Liveness Probe matando o app antes dele terminar de subir.",
          action: "Rode 'kubectl logs <pod> --previous' para ver o erro fatal. Se 'Last State: OOMKilled', aumente memory limits; se demora para subir, ajuste 'initialDelaySeconds' ou Startup Probe."
        },
        res_service: {
          done: true,
          severity: "ok",
          title: "Pod Running, Mas Tráfego Não Chega → Checar Readiness, Service Selector e Porta!",
          cause: "Readiness Probe falhando (READY 0/1), label 'selector' do Service não bate com a label do Pod, ou 'targetPort' diferente da porta real do container.",
          action: "Verifique 'kubectl get endpoints <service>' (se estiver vazio, o selector não bateu ou Readiness falhou!) e teste com 'kubectl port-forward'."
        }
      }
    },

    ransomware: {
      name: "7. Suspeita de Ransomware",
      category: "Segurança & Resposta a Incidentes",
      start: "r1",
      order: [
        "1. Contenção Imediata (isolar máquina da rede física e Wi-Fi)",
        "2. Acionamento SecOps e Preservação (não conectar HDs de backup!)",
        "3. Mapeamento de Escopo e Bloqueio de Credenciais Comprometidas",
        "4. Validação de Backups Imutáveis / Offline",
        "5. Erradicação da Brecha Inicial e Restauração Segura"
      ],
      nodes: {
        r1: {
          layer: "PASSO 1 • CONTENÇÃO IMEDIATA",
          question: "A máquina suspeita já foi TOTALMENTE isolada da rede (cabo RJ45 desconectado, Wi-Fi desligado e VPN cortada)?",
          command: "Desconectar cabo físico / Isolar host no console EDR / Desativar porta no Switch",
          yes: "r2",
          no: "res_isolar"
        },
        res_isolar: {
          done: true,
          severity: "err",
          title: "AÇÃO CRÍTICA #1: Isole da Rede Neste Segundo!",
          cause: "Enquanto estiver na rede, o Ransomware criptografa todas as pastas mapeadas (SMB) em servidores e tenta movimentação lateral para outras máquinas.",
          action: "Puxe o cabo de rede e desligue o Wi-Fi imediatamente! NUNCA espete pendrive ou HD externo de backup nessa máquina."
        },
        r2: {
          layer: "PASSO 2 • CONTAS & ESCOPO LATERAL",
          question: "A conta do usuário afetado já foi bloqueada/sessões revogadas no AD/M365 e verificou-se se pastas de servidores foram atingidas?",
          command: "Disable-ADAccount  |  Revogar tokens Entra ID  |  Auditar logs SMB/EDR",
          yes: "r3",
          no: "res_contas"
        },
        res_contas: {
          done: true,
          severity: "warn",
          title: "Bloquear Credenciais Comprometidas e Checar Servidores de Arquivos",
          cause: "Atacantes frequentemente roubam credenciais salvas na memória da estação para escalar privilégios no Active Directory.",
          action: "Desative temporariamente a conta afetada, revogue sessões ativas, monitore logins anômalos (Event ID 4624/4625) e isole qualquer servidor atingido."
        },
        r3: {
          layer: "PASSO 3 • INTEGRIDADE DO BACKUP",
          question: "Existe cópia de backup offline ou imutável (regra 3-2-1-1-0) íntegra e anterior ao horário da infecção?",
          command: "Verificar console de Backup em ambiente isolado (Veeam / Cloud Object Lock)",
          yes: "res_restore",
          no: "res_forense"
        },
        res_forense: {
          done: true,
          severity: "err",
          title: "Acionar Resposta a Incidentes Especializada & Autoridades (Não Pague Resgate)",
          cause: "Sem backup íntegro imediato, desligar ou formatar destrói chaves em memória e evidências forenses; pagar resgate não garante descriptografia e financia novos ataques.",
          action: "Preserve os discos/memória para perícia, consulte projeto NoMoreRansom.org para variantes conhecidas, notifique DPO/LGPD se houve exfiltração e reconstrua ambiente limpo."
        },
        res_restore: {
          done: true,
          severity: "ok",
          title: "Erradicar Vetor de Entrada + Restaurar a Partir de Backup Limpo",
          cause: "Restaurar o backup sem fechar a porta por onde o atacante entrou (ex.: RDP exposto sem MFA, phishing ou servidor sem patch CVE) fará o ataque acontecer de novo no mesmo dia!",
          action: "Identifique e feche o vetor inicial, reinstale as máquinas do zero (wipe limpo), rotacione senhas privilegiadas/KRBTGT se necessário e restaure os dados validados."
        }
      }
    },

    email_dns: {
      name: "8. E-mail Não Chega / Cai em Spam",
      category: "DNS & Mensageria",
      start: "e1",
      order: [
        "1. Verificar se falha o RECEBIMENTO (MX) ou o ENVIO para externos",
        "2. Consultar registros MX e validade do domínio no DNS",
        "3. Validar trio de autenticação: SPF, DKIM e DMARC",
        "4. Conferir DNS Reverso (PTR) e listas de bloqueio (Blacklists / RBL)"
      ],
      nodes: {
        e1: {
          layer: "PASSO 1 • DIREÇÃO DA FALHA",
          question: "A empresa consegue RECEBER e-mails externos normalmente (o problema é apenas quando vocês ENVIAM e cai em Spam/rejeitado)?",
          command: "Testar recebimento externo + analisar cabeçalho NDR (Bounce 550)",
          yes: "e2",
          no: "res_mx"
        },
        res_mx: {
          done: true,
          severity: "err",
          title: "Falha no Recebimento: Checar Registro MX, Domínio Expirado ou Cota",
          cause: "Registro MX ausente/incorreto no DNS público, domínio congelado no Registro.br, licença desativada ou caixa de correio lotada.",
          action: "Rode 'nslookup -type=MX empresa.com.br', confira status no WHOIS/Registro.br e verifique os logs de quarentena/transporte no M365 ou Google Workspace."
        },
        e2: {
          layer: "PASSO 2 • AUTENTICAÇÃO SPF & DKIM",
          question: "Os registros TXT de SPF (incluindo todos os sistemas que disparam e-mail) e assinatura DKIM estão publicados e passando ('PASS')?",
          command: "dig empresa.com.br TXT +short  |  Inspecionar 'Authentication-Results' no e-mail",
          yes: "e3",
          no: "res_spf_dkim"
        },
        res_spf_dkim: {
          done: true,
          severity: "warn",
          title: "E-mail Barrado por Falha de SPF, DKIM ou DMARC!",
          cause: "Gmail, Microsoft e provedores modernos bloqueiam ou jogam no Spam domínios que disparam e-mail de um IP/sistema novo (ex.: ERP ou CRM) não autorizado no SPF ou sem assinatura DKIM.",
          action: "Adicione o 'include:' ou IP autorizado no registro SPF único do domínio (máximo 10 lookups DNS!), ative assinatura DKIM no painel de e-mail e publique política DMARC."
        },
        e3: {
          layer: "PASSO 3 • REPUTAÇÃO IP & PTR REVERSO",
          question: "O IP público do servidor de envio possui DNS Reverso (PTR) válido e está fora de Blacklists (Spamhaus / MXToolbox)?",
          command: "nslookup <IP-do-Servidor-SMTP>  |  Checar RBLs",
          yes: "res_conteudo",
          no: "res_rbl"
        },
        res_rbl: {
          done: true,
          severity: "err",
          title: "IP Listado em Blacklist (RBL) ou Sem Registro PTR Reverso",
          cause: "Servidor SMTP próprio sem registro PTR configurado na operadora/Cloud, ou alguma conta comprometida disparou spam em massa sujando a reputação do IP.",
          action: "Identifique e bloqueie qualquer conta disparando spam, configure o registro PTR junto ao provedor do IP público e solicite remoção (delist) nas RBLs."
        },
        res_conteudo: {
          done: true,
          severity: "ok",
          title: "Infraestrutura Íntegra → Filtro de Conteúdo, Anexo ou Limite de Disparo",
          cause: "Anexo bloqueado (.exe/.zip com senha), links encurtados suspeitos ou disparo comercial em massa direto pela caixa corporativa sem plataforma apropriada.",
          action: "Analise o código SMTP detalhado no relatório de não entrega (NDR) e separe disparos de marketing em subdomínio próprio (ex.: news.empresa.com.br)."
        }
      }
    }
  },

  cheatsheet: [
    // REDES
    { cat: "Redes", cmd: "ping <host> / ping -t", desc: "Testa alcance ICMP e latência. No Windows, '-t' mantém contínuo." },
    { cat: "Redes", cmd: "tracert -d / traceroute -n", desc: "Mapeia cada roteador no caminho sem travar resolvendo DNS reverso." },
    { cat: "Redes", cmd: "ipconfig /all  |  ip -c a", desc: "Lista IPs, Máscara, Gateway, DNS e MAC Address das interfaces." },
    { cat: "Redes", cmd: "ipconfig /release && /renew", desc: "Libera o IP atual e solicita nova concessão via DHCP (DORA)." },
    { cat: "Redes", cmd: "nslookup / dig +short", desc: "Consulta DNS diretamente; use '-type=MX' ou 'TXT' para auditar e-mail." },
    { cat: "Redes", cmd: "ipconfig /flushdns", desc: "Limpa o cache local de resolução DNS na estação Windows." },
    { cat: "Redes", cmd: "netstat -ano  |  ss -tulnp", desc: "Exibe portas TCP/UDP abertas e qual processo (PID) é o dono." },
    { cat: "Redes", cmd: "Test-NetConnection -Port 443", desc: "PowerShell: testa conectividade TCP em porta específica (substitui telnet)." },
    { cat: "Redes", cmd: "nc -zv <host> 22", desc: "Netcat (Linux): valida rapidamente se uma porta remota está aberta." },
    { cat: "Redes", cmd: "tcpdump -i eth0 port 443 -nn", desc: "Captura pacotes em tempo real na interface para análise profunda." },
    { cat: "Redes", cmd: "curl -Iv https://site.com", desc: "Inspeciona cabeçalhos HTTP, redirecionamentos e handshake TLS/SSL." },

    // PORTAS
    { cat: "Portas", cmd: "20/21 (FTP) • 22 (SSH/SFTP)", desc: "FTP legado sem criptografia (21) vs SSH/SFTP criptografado (22)." },
    { cat: "Portas", cmd: "23 (Telnet) • 3389 (RDP)", desc: "Telnet inseguro em texto puro (evitar!) vs Área de Trabalho Remota Windows." },
    { cat: "Portas", cmd: "25 / 587 (SMTP) • 993 (IMAPS)", desc: "Transferência/envio autenticado de e-mail (25/587) e leitura segura (993)." },
    { cat: "Portas", cmd: "53 (DNS) • 67/68 (DHCP)", desc: "Resolução de nomes (UDP/TCP 53) e entrega automática de IP (UDP 67/68)." },
    { cat: "Portas", cmd: "80 (HTTP) • 443 (HTTPS)", desc: "Tráfego Web plano (80) e criptografado com certificado TLS (443)." },
    { cat: "Portas", cmd: "123 (NTP) • 161/162 (SNMP)", desc: "Sincronização de relógio (vital p/ Kerberos!) e monitoramento de ativos de rede." },
    { cat: "Portas", cmd: "88 (Kerberos) • 389/636 (LDAP/S)", desc: "Autenticação e consultas de diretório no Active Directory." },
    { cat: "Portas", cmd: "445 (SMB) • 2049 (NFS)", desc: "Compartilhamento de arquivos em rede Windows (SMB) e Linux/Unix (NFS)." },
    { cat: "Portas", cmd: "3306 • 5432 • 1433 • 6379", desc: "Bancos padrão: MySQL (3306), PostgreSQL (5432), SQL Server (1433), Redis (6379)." },

    // SUB-REDES & HTTP
    { cat: "Sub-redes & HTTP", cmd: "/24 (255.255.255.0) → 254 hosts", desc: "Sub-rede padrão corporativa (256 endereços totais - Rede - Broadcast)." },
    { cat: "Sub-redes & HTTP", cmd: "/25 → 126 | /26 → 62 | /27 → 30", desc: "Divisões clássicas de uma rede /24 ao emprestar 1, 2 ou 3 bits para sub-rede." },
    { cat: "Sub-redes & HTTP", cmd: "/28 → 14 | /30 (.252) → 2 hosts", desc: "/30 tem apenas 2 IPs utilizáveis: padrão clássico para link ponto-a-ponto entre roteadores." },
    { cat: "Sub-redes & HTTP", cmd: "HTTP 200 / 301 / 302 / 304", desc: "200 OK; 301 Redirect Permanente; 302 Temporário; 304 Not Modified (Cache)." },
    { cat: "Sub-redes & HTTP", cmd: "HTTP 400 / 401 vs 403 / 404 / 429", desc: "400 Requisição inválida; 401 Não autenticado; 403 Sem permissão; 404 Não existe; 429 Rate Limit." },
    { cat: "Sub-redes & HTTP", cmd: "HTTP 500 / 502 / 503 / 504", desc: "500 Bug no app; 502 Bad Gateway (backend caiu); 503 Indisponível; 504 Timeout do backend." },

    // LINUX
    { cat: "Linux", cmd: "df -h  &&  df -i", desc: "Verifica espaço livre em blocos (GB) E na tabela de Inodes (pegadinha clássica!)." },
    { cat: "Linux", cmd: "du -xh --max-depth=1 /var", desc: "Mostra exatamente qual subpasta está devorando o disco." },
    { cat: "Linux", cmd: "free -h  |  vmstat 1", desc: "Inspeciona memória RAM disponível ('available') e atividade de Swap." },
    { cat: "Linux", cmd: "systemctl status / enable / restart", desc: "Gerencia ciclo de vida e inicialização automática de serviços no systemd." },
    { cat: "Linux", cmd: "journalctl -u <serv> -S '1h ago'", desc: "Filtra logs estruturados de um serviço específico na última hora." },
    { cat: "Linux", cmd: "chmod 755 / 644 / 600", desc: "755 p/ scripts e pastas; 644 p/ configs; 600 obrigatório p/ chaves privadas SSH." },
    { cat: "Linux", cmd: "chown -R user:grupo /pasta", desc: "Define recursivamente o usuário dono e o grupo de um diretório." },
    { cat: "Linux", cmd: "ps aux --sort=-%mem | head", desc: "Lista os 10 processos que mais consomem memória RAM no momento." },
    { cat: "Linux", cmd: "kill -15 <PID> vs kill -9 <PID>", desc: "15 (SIGTERM) pede encerramento seguro; 9 (SIGKILL) força morte imediata no kernel." },
    { cat: "Linux", cmd: "lsof -i :8080  |  lsof +L1", desc: "Descobre quem usa a porta 8080 ou arquivos deletados ainda presos em disco." },

    // WINDOWS & AD
    { cat: "Windows & AD", cmd: "eventvwr.msc (4624/4625/4740)", desc: "Logs de Segurança: 4624 Logon OK, 4625 Senha errada, 4740 Conta Bloqueada." },
    { cat: "Windows & AD", cmd: "gpupdate /force  |  gpresult /r", desc: "Atualiza GPOs imediatamente e gera relatório das políticas aplicadas." },
    { cat: "Windows & AD", cmd: "Ordem GPO: L → S → D → OU", desc: "Local, Site, Domínio e Unidade Organizacional (a última prevalece, salvo Enforced)." },
    { cat: "Windows & AD", cmd: "repadmin /replsummary  |  dcdiag", desc: "Audita saúde da replicação e funcionamento dos Domain Controllers." },
    { cat: "Windows & AD", cmd: "Test-ComputerSecureChannel -Repair", desc: "Repara relação de confiança da máquina com o AD sem precisar sair do domínio." },
    { cat: "Windows & AD", cmd: "sfc /scannow  &&  DISM /RestoreHealth", desc: "Verifica e repara arquivos protegidos e imagem base do Windows." },

    // DOCKER & K8S
    { cat: "Docker & K8s", cmd: "docker build -t app:1.2.0 .", desc: "Empacota aplicação usando o Dockerfile do diretório atual com tag versionada." },
    { cat: "Docker & K8s", cmd: "docker ps -a  |  docker logs -f", desc: "Lista containers (inclusive parados) e acompanha logs em tempo real." },
    { cat: "Docker & K8s", cmd: "docker exec -it <id> sh", desc: "Abre um shell interativo dentro de um container em execução para diagnóstico." },
    { cat: "Docker & K8s", cmd: "docker system prune -f", desc: "Remove containers parados, redes não usadas e camadas órfãs liberando disco." },
    { cat: "Docker & K8s", cmd: "kubectl get pods -A -o wide", desc: "Lista todos os Pods do cluster mostrando IP e em qual Worker Node estão rodando." },
    { cat: "Docker & K8s", cmd: "kubectl describe pod <pod>", desc: "Exibe configuração, estado dos containers e a tabela crucial de Events." },
    { cat: "Docker & K8s", cmd: "kubectl logs <pod> --previous", desc: "Lê os logs da instância anterior do container que acabou de quebrar (CrashLoop)." },
    { cat: "Docker & K8s", cmd: "kubectl rollout undo deploy/<app>", desc: "Executa rollback instantâneo de um Deployment para a revisão anterior estável." },

    // GIT & IAC
    { cat: "Git & IaC", cmd: "git checkout -b fix/ajuste-firewall", desc: "Cria e entra em uma nova branch isolada para trabalhar com segurança." },
    { cat: "Git & IaC", cmd: "git revert <sha> vs git reset", desc: "revert cria novo commit desfazendo mudança (seguro p/ main!); reset reescreve histórico." },
    { cat: "Git & IaC", cmd: "terraform init / plan / apply", desc: "Inicializa providers, simula mudanças contra o state e aplica na nuvem." },
    { cat: "Git & IaC", cmd: "ansible-playbook -i hosts site.yml --check", desc: "Executa playbook em modo Dry-Run (simulação) sem alterar os servidores." }
  ],

  lessons: [
    {
      num: "Lesson 01",
      title: "Redes na Prática: IP, CIDR, DHCP, DNS e Portas",
      file: "lessons/01-redes-na-pratica.md",
      topics: ["TCP/IP & Sub-redes", "APIPA 169.254", "DNS & Portas", "Comandos CLI"],
      desc: "O caminho completo do pacote pela rede, máscara CIDR, processo DORA do DHCP e questões clássicas comentadas."
    },
    {
      num: "Lesson 02",
      title: "Troubleshooting de Elite: Método em Camadas",
      file: "lessons/02-troubleshooting-de-elite.md",
      topics: ["Método 5 Passos", "Isolamento de Escopo", "Respostas Discursivas"],
      desc: "Como estruturar diagnósticos precisos sob pressão sem chutar — exatamente o que avaliadores buscam."
    },
    {
      num: "Lesson 03",
      title: "Windows Server, Active Directory, GPO e Permissões",
      file: "lessons/03-windows-ad-gpo.md",
      topics: ["AD DS & Kerberos", "Ordem LSDOU", "NTFS vs Share", "Event IDs"],
      desc: "Administração corporativa Windows, dependência vital do DNS interno, políticas de grupo e auditoria."
    },
    {
      num: "Lesson 04",
      title: "Linux Essencial para Infraestrutura e DevOps",
      file: "lessons/04-linux-essencial.md",
      topics: ["FHS (/etc, /var)", "Permissões rwx", "Inodes & Disco", "Systemd & Logs"],
      desc: "Domínio prático do terminal Linux: permissões octais, processos, sinais, discos e investigação de falhas."
    },
    {
      num: "Lesson 05",
      title: "Hardware, RAID, Virtualização e Backup 3-2-1-1-0",
      file: "lessons/05-hardware-raid-backup.md",
      topics: ["RAID 0/1/5/6/10", "SAN vs NAS", "VMs vs Snapshot", "RPO & RTO"],
      desc: "Cálculo de capacidade/paridade RAID, Hypervisors Tipo 1 vs Tipo 2 e estratégias modernas contra perda de dados."
    },
    {
      num: "Lesson 06",
      title: "DevOps Descomplicado: Git, Docker, CI/CD e Rollback",
      file: "lessons/06-devops-git-docker-cicd.md",
      topics: ["Git & PRs", "Docker Multi-stage", "CI/CD & DevSecOps", "Blue/Green & Canary"],
      desc: "Como funciona a esteira automatizada do commit à produção, segurança Shift-Left e estratégias sem downtime."
    },
    {
      num: "Lesson 07",
      title: "Segurança Operacional, ITIL 4 e Mini Simulado",
      file: "lessons/07-seguranca-itil-simulado.md",
      topics: ["Incidente/Problema/GMUD", "SLA", "Ransomware", "10 Questões Base"],
      desc: "Governança ITSM, matriz Impacto × Urgência, contenção de ataques e primeiro bloco de questões."
    },
    {
      num: "Lesson 08",
      title: "Cloud Computing (VPC, IAM, SG), HTTP 4xx/5xx & Bancos",
      file: "lessons/08-cloud-arquitetura-e-bancos.md",
      topics: ["Responsabilidade Compartilhada", "Subnet Pública/Privada", "SG vs NACL", "HTTP 502/504 & DB Pool"],
      desc: "Arquitetura real em AWS/Azure/GCP, proxy reverso, códigos de erro HTTP e gargalos de banco de dados e Redis."
    },
    {
      num: "Lesson 09",
      title: "Kubernetes, Terraform/Ansible (IaC) & Observabilidade SRE",
      file: "lessons/09-kubernetes-iac-e-observabilidade-avancada.md",
      topics: ["Pods & Probes K8s", "Terraform State & Drift", "Golden Signals", "SLI / SLO / SLA"],
      desc: "Aprofundamento técnico em orquestração de containers, infraestrutura declarativa e engenharia de confiabilidade."
    },
    {
      num: "Lesson 10",
      title: "Caderno Completo: 30 Questões Comentadas + 5 Casos Práticos",
      file: "lessons/10-banco-de-questoes-completas.md",
      topics: ["30 Questões Nível Prova", "Análise Alternativa a Alternativa", "5 Estudos de Caso Discursivos"],
      desc: "Banco completo cobrindo Suporte, Redes, Windows/AD, Linux, Hardware/RAID, Cloud, DevOps/K8s, Segurança e ITIL."
    }
  ]
};
