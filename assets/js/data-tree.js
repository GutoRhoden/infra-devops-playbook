window.PLAYBOOK_TREE_DATA = {
  layers: [
    {
      id: "camada-1-fisica",
      step: "1",
      color: "var(--c1)",
      tag: "FÍSICA & HARDWARE",
      title: "Infraestrutura Física, Hardware & Storage",
      short: "Energia, Boot, CPU/RAM, RAID, SAN/NAS e Cabeamento",
      comesFrom: "Energia elétrica estabilizada (UPS/Nobreak), climatização, racks e cabeamento estruturado.",
      leadsTo: "Inicialização segura do firmware (UEFI) e entrega de recursos para Hypervisors e Sistemas Operacionais.",
      summary: "É o alicerce físico. Qualquer instabilidade elétrica, falha de disco sem redundância, memória sem correção ou cabeamento fora de norma derruba ou degrada silenciosamente todas as camadas superiores.",
      subItems: ["UPS / Fontes Redundantes", "UEFI / GPT / TPM 2.0", "CPU / RAM ECC", "RAID 0/1/5/6/10", "DAS / NAS / SAN", "Cat6 / Fibra Óptica"],
      checklist: [
        "Há energia redundante (fontes A+B em circuitos/UPS distintos)?",
        "O firmware reconhece todos os pentes de RAM e discos no POST?",
        "O array RAID está 'Optimal' ou 'Degraded'?",
        "Os cabos/transceivers negociaram na velocidade esperada (1G/10G Full-Duplex)?"
      ],
      examTip: "Diferencie disponibilidade física (RAID + fontes redundantes) de proteção de dados (Backup 3-2-1). Em cabeamento: UTP Cat5e/Cat6 vai até 100 metros; acima disso ou entre prédios (isolamento elétrico), use Fibra Óptica!",
      failureSymptom: "Desligamento abrupto, bipes de POST, RAID degradado, erros de CRC na placa de rede ou lentidão severa de I/O.",
      commands: ["smartctl -a /dev/sda", "dmidecode -t memory", "ethtool eth0", "wmic diskdrive get status"],
      children: [
        {
          id: "hw-energia-dc",
          title: "Energia, UPS (Nobreak) & Continuidade Física",
          tag: "DATA CENTER",
          subItems: ["UPS Online Dupla Conversão", "Fontes Redundantes (PSU A/B)", "Gerador", "PDU", "Corredor Frio/Quente"],
          comesFrom: "Rede elétrica da concessionária + Gerador a diesel + Banco de baterias.",
          leadsTo: "Alimentação limpa e contínua para servidores, switches core e storages.",
          summary: "Servidores corporativos usam fontes redundantes ligadas em PDUs e Nobreaks (UPS) distintos. O UPS Online de Dupla Conversão isola picos de tensão e mantém os equipamentos vivos até o gerador assumir.",
          checklist: ["Autonomia das baterias do UPS testada", "Fontes PSU 1 e PSU 2 em tomadas independentes", "Temperatura do rack controlada (18°C–27°C)"],
          examTip: "Nunca ligue impressora a laser em Nobreak de servidor/PC (o pico do fusor sobrecarrega e desarma o UPS!).",
          failureSymptom: "Reboots simultâneos em todo o rack, thermal throttling (CPU reduz clock por superaquecimento).",
          commands: ["ipmitool sensor", "Event ID 41 (Kernel-Power no Windows)"]
        },
        {
          id: "hw-boot-uefi",
          title: "POST → BIOS / UEFI → Secure Boot → Particionamento (MBR vs GPT)",
          tag: "FIRMWARE & BOOT",
          subItems: ["POST", "UEFI vs Legacy BIOS", "Secure Boot", "TPM 2.0 / BitLocker", "Partição EFI (ESP)"],
          comesFrom: "Placa-mãe energizada e chip de firmware.",
          leadsTo: "Execução do Bootloader do SO (GRUB no Linux / Windows Boot Manager).",
          summary: "O POST testa CPU, RAM e vídeo. Em seguida, o UEFI valida a assinatura digital do bootloader (Secure Boot) e lê a tabela de partições GPT para iniciar o sistema.",
          checklist: ["Disco aparece listado na UEFI?", "Modo UEFI vs Legacy compatível com o disco (GPT vs MBR)?", "Chave BitLocker/TPM íntegra após troca de placa?"],
          examTip: "MBR suporta discos de até 2 TB e no máximo 4 partições primárias. GPT (usado com UEFI) suporta discos acima de 2 TB (exabytes) e 128+ partições.",
          failureSymptom: "'No bootable device', tela pedindo chave de recuperação do BitLocker ou bipes contínuos.",
          commands: ["bcdedit", "msinfo32", "efibootmgr", "lsblk -f"]
        },
        {
          id: "hw-cpu-ram-ecc",
          title: "CPU, Memória RAM (ECC), Swap & Gargalos de Performance",
          tag: "COMPUTAÇÃO",
          subItems: ["Cores vs Threads", "I/O Wait", "RAM ECC", "Paginação / Swap", "OOM Killer"],
          comesFrom: "Processadores e barramentos DDR4/DDR5.",
          leadsTo: "Capacidade de execução para processos, VMs e containers.",
          summary: "Servidores usam memória ECC (detecta e corrige corrupção de bits em tempo real). Quando a RAM física acaba, o SO recorre ao Swap/Pagefile em disco, multiplicando a latência por mil.",
          checklist: ["Load Average condizente com número de vCPUs?", "Uso intenso de Swap (si/so no vmstat)?", "CPU presa em 'wa' (I/O Wait aguardando disco)?"],
          examTip: "Pegadinha de Linux: memória em 'buff/cache' NÃO é memória perdida — o Linux usa RAM livre como cache de disco e libera instantaneamente quando um app precisa (olhe a coluna 'available' no free -h!).",
          failureSymptom: "Congelamento geral (thrashing de swap), Tela Azul MEMORY_MANAGEMENT ou processo morto pelo OOM Killer.",
          commands: ["free -h", "vmstat 1", "htop", "dmesg -T | grep -i oom"]
        },
        {
          id: "hw-storage-raid",
          title: "Storage Corporativo: RAID (0/1/5/6/10) e DAS vs NAS vs SAN",
          tag: "ARMAZENAMENTO",
          subItems: ["RAID 0/1/5/6/10", "Hot Spare", "DAS (Direto)", "NAS (SMB/NFS - Arquivo)", "SAN (iSCSI/FC - Bloco)"],
          comesFrom: "Discos NVMe/SSD/SAS e controladoras de storage.",
          leadsTo: "Volumes resilientes entregues aos servidores e clusters de virtualização.",
          summary: "RAID combina discos para performance e/ou tolerância a falha física. NAS entrega pastas prontas via rede (SMB/NFS); SAN entrega discos em bloco de altíssimo desempenho (iSCSI/Fibre Channel) para clusters VMware/Hyper-V/Bancos.",
          checklist: ["Disco Hot Spare configurado?", "Alerta configurado para falha de 1 disco no RAID 5/6?", "Latência de disco abaixo de 5-10ms?"],
          examTip: "RAID 5 perde 1 disco para paridade (mín. 3 discos, tolera 1 falha). RAID 6 perde 2 discos para dupla paridade (mín. 4 discos, tolera 2 falhas simultâneas). RAID 10 espelha e divide (mín. 4 discos, 50% útil, altíssimo IOPS para banco de dados!).",
          failureSymptom: "Performance de gravação cai drasticamente durante rebuild de RAID; perda total se falhar um 2º disco no RAID 5.",
          commands: ["cat /proc/mdstat", "iostat -xz 1", "lsblk", "diskmgmt.msc"]
        },
        {
          id: "hw-cabeamento",
          title: "Meio Físico & Cabeamento: Par Trançado, Fibra Óptica & PoE",
          tag: "CAMADA 1 OSI",
          subItems: ["Cat5e (1G) / Cat6 (10G até 55m) / Cat6a (10G 100m)", "T568A / T568B", "Fibra Multimodo vs Monomodo", "PoE (802.3af/at/bt)"],
          comesFrom: "Patch panels, switches de acesso, dio óptico e pontos de rede.",
          leadsTo: "Link elétrico/óptico estável para a Camada 2 (Ethernet / Wi-Fi).",
          summary: "Cabos metálicos UTP têm limite máximo de 100 metros e sofrem interferência eletromagnética. Fibra Multimodo atende curtas/médias distâncias internas; Monomodo alcança dezenas de quilômetros. PoE alimenta APs Wi-Fi, câmeras IP e telefones VoIP pelo próprio cabo de rede.",
          checklist: ["Padrão T568A ou T568B igual nas duas pontas?", "Distância do lance UTP <= 90m + patch cords <= 10m?", "Orçamento de potência (Watts) do switch PoE suficiente?"],
          examTip: "Link negociando a 100 Mbps em vez de 1 Gbps geralmente indica falha em 1 dos 4 pares internos do cabo RJ45 (1 Gbps exige todos os 8 fios funcionando!).",
          failureSymptom: "Quedas intermitentes de link (link flapping), velocidade limitada a 100 Mbps, erros CRC crescentes.",
          commands: ["ethtool eth0", "show interfaces status (Switch)", "Get-NetAdapter"]
        }
      ]
    },

    {
      id: "camada-2-so",
      step: "2",
      color: "var(--c2)",
      tag: "SISTEMAS OPERACIONAIS",
      title: "Internals de Sistemas Operacionais (Windows & Linux)",
      short: "Kernel, Processos, Daemons, Permissões, Logs e Scripting",
      comesFrom: "Bootloader carregado pelo firmware UEFI/BIOS.",
      leadsTo: "Execução segura de serviços de rede, agentes, bancos e containers.",
      summary: "O SO abstrai o hardware em processos, arquivos, sockets e usuários. Metade dos problemas de suporte N2 e infra se resolvem dominando gerenciamento de serviços, permissões, disco/inodes e leitura cirúrgica de logs.",
      subItems: ["Kernel & Systemd", "Processos & Sinais", "NTFS vs POSIX/ACL", "Event Viewer & Journald", "PowerShell & Bash"],
      checklist: [
        "O serviço está habilitado no boot (enabled/Automático) e rodando (active/Running)?",
        "Há espaço livre tanto em blocos (df -h) quanto em inodes (df -i)?",
        "A conta que roda o serviço tem permissão mínima necessária na pasta/porta?",
        "O que dizem as últimas 50 linhas de log do erro?"
      ],
      examTip: "Antes de reiniciar um serviço travado em produção, capture o status e o log do erro! No Linux, portas abaixo de 1024 (como 80 e 443) são privilegiadas.",
      failureSymptom: "Serviço não inicia após reboot, 'Permission denied', disco 100% cheio travando login e banco.",
      commands: ["systemctl status", "journalctl -xe", "eventvwr.msc", "df -h && df -i"],
      children: [
        {
          id: "so-processos-servicos",
          title: "Gerenciamento de Processos, Serviços (Daemons) & Sinais",
          tag: "EXECUÇÃO",
          subItems: ["PID / PPID", "systemd units", "services.msc", "SIGTERM (15) vs SIGKILL (9)", "Processos Zombie"],
          comesFrom: "Inicialização do init/systemd (PID 1) ou Service Control Manager (Windows).",
          leadsTo: "Aplicações ouvindo portas TCP/UDP em background.",
          summary: "Todo programa em execução tem um PID. Serviços (daemons) rodam sem sessão gráfica. Para encerrar um processo travado no Linux, tente sempre SIGTERM (kill -15, encerramento limpo) antes do SIGKILL (kill -9, corte brusco).",
          checklist: ["Serviço está 'active (running)'?", "Dependência de rede (After=network.target) configurada?", "Conta de serviço com senha expirada no Windows?"],
          examTip: "Diferença entre 'kill <PID>' (envia sinal 15 SIGTERM permitindo salvar dados/fechar conexões) e 'kill -9 <PID>' (sinal 9 SIGKILL — mata imediatamente no kernel, podendo corromper escrita pendente).",
          failureSymptom: "Serviço cai logo após iniciar, porta presa por processo órfão, acúmulo de processos <defunct> (zombies).",
          commands: ["systemctl restart app", "ps aux --sort=-%mem | head", "kill -15 <PID>", "Get-Service"]
        },
        {
          id: "so-arquivos-permissoes",
          title: "Sistemas de Arquivos, Permissões (NTFS vs rwx) & Inodes",
          tag: "PERMISSÕES & DISCO",
          subItems: ["NTFS + Share", "ext4 / XFS", "chmod (755/644/600)", "chown", "Inodes (df -i)", "Links Simbólicos (ln -s)"],
          comesFrom: "Partições formatadas e montadas (/etc/fstab ou letras C:/D:).",
          leadsTo: "Isolamento entre usuários e proteção de chaves, binários e dados.",
          summary: "No Windows, acesso via rede combina Permissão de Compartilhamento + NTFS (prevalece a mais restritiva). No Linux, cada arquivo usa bits octais (4=r, 2=w, 1=x) para Dono, Grupo e Outros, além de um Inode por arquivo.",
          checklist: ["Permissão efetiva da conta conferida?", "Chaves SSH privadas estão com chmod 600?", "/etc/fstab validado com 'mount -a' antes de reiniciar?"],
          examTip: "Pegadinha clássica de Linux: 'df -h' mostra 40% de espaço livre, mas o servidor dá 'No space left on device'! Causa: milhões de arquivos minúsculos esgotaram os INODES (verifique com 'df -i').",
          failureSymptom: "Acesso negado em pasta mapeada, Linux entra em Emergency Mode no boot por erro no /etc/fstab.",
          commands: ["chmod 750 script.sh", "chown -R app:app /srv/app", "df -i", "icacls C:\\Dados"]
        },
        {
          id: "so-logs-auditoria",
          title: "Logs, Auditoria & Rotação (Event Viewer, Journald & Logrotate)",
          tag: "DIAGNÓSTICO",
          subItems: ["Event IDs 4624/4625/4740/6008", "/var/log/auth.log", "journalctl -u", "logrotate", "Syslog Centralizado"],
          comesFrom: "Eventos gerados pelo Kernel, autenticação e aplicações.",
          leadsTo: "Descoberta da causa raiz e alimentação de ferramentas SIEM/Observabilidade.",
          summary: "Sem log, suporte é adivinhação. Windows separa logs em Sistema, Segurança e Aplicativo. Linux concentra no systemd-journald e em /var/log, usando o logrotate para comprimir e apagar logs antigos automaticamente.",
          checklist: ["Horário do servidor sincronizado via NTP para cruzar logs?", "Logrotate ativo para evitar disco 100%?", "Event ID do erro anotado no chamado?"],
          examTip: "Event IDs famosos de prova Windows: 4624 (Logon com sucesso), 4625 (Falha de logon/senha errada), 4740 (Conta bloqueada no AD!), 6008 (Desligamento inesperado).",
          failureSymptom: "Partição /var lotada por logs gigantes sem rotação; impossibilidade de auditar quem bloqueou uma conta.",
          commands: ["journalctl -u ssh -S '1 hour ago'", "tail -f /var/log/syslog", "Get-WinEvent -LogName Security -MaxEvents 20"]
        },
        {
          id: "so-automacao-cli",
          title: "Automação de Rotinas: PowerShell, Bash & Agendamento (Cron / Task Scheduler)",
          tag: "AUTOMAÇÃO",
          subItems: ["Bash ($?, set -euo pipefail)", "PowerShell Cmdlets", "crontab -e", "Agendador de Tarefas", "grep / awk / sed"],
          comesFrom: "Interpretadores de comando nativos do SO.",
          leadsTo: "Eliminação de trabalho manual repetitivo e base para scripts de CI/CD.",
          summary: "Se você faz uma tarefa manual mais de duas vezes, automatize. Bash processa fluxos de texto e códigos de saída ($? == 0 significa sucesso); PowerShell manipula objetos estruturados (.NET) localmente ou remotamente via WinRM.",
          checklist: ["Script usa caminhos absolutos no Cron?", "Código de saída (exit code) tratado em caso de erro?", "Execução agendada com conta de menor privilégio?"],
          examTip: "No Linux/Bash, código de retorno '0' ($? = 0) significa SUCESSO; qualquer valor diferente de zero (1, 2, 127...) significa ERRO!",
          failureSymptom: "Script funciona manualmente no terminal, mas falha no Cron por falta de variáveis de ambiente (PATH).",
          commands: ["crontab -l", "echo $?", "grep -i 'error' app.log | tail -n 20", "Invoke-Command"]
        }
      ]
    },

    {
      id: "camada-3-redes",
      step: "3",
      color: "var(--c3)",
      tag: "REDES TCP/IP",
      title: "Switching, Roteamento & Pilha TCP/IP",
      short: "OSI, VLAN, STP, Sub-redes CIDR, TCP vs UDP, DHCP e NTP",
      comesFrom: "Interfaces de rede ativas no SO + Switches e Roteadores.",
      leadsTo: "Comunicação fim a fim confiável entre sub-redes, filiais e internet.",
      summary: "Domina o transporte de pacotes: na Camada 2 (Switch/MAC/VLAN) dentro da rede local, na Camada 3 (Roteador/IP/CIDR/NAT) entre redes distintas, e na Camada 4 (TCP/UDP/Portas) entregando ao processo exato.",
      subItems: ["OSI 7 Camadas", "VLAN 802.1Q & Trunk", "CIDR / Sub-redes", "TCP Handshake vs UDP", "DHCP DORA & Relay", "NTP (Porta 123)"],
      checklist: [
        "Porta do switch está na VLAN correta (Access vs Trunk)?",
        "Máscara CIDR e Gateway estão coerentes com a sub-rede?",
        "Há rota de ida E rota de volta entre origem e destino?",
        "Relógios sincronizados via NTP?"
      ],
      examTip: "Não basta o pacote ir — ele precisa saber VOLTAR! Muitas falhas de VPN/roteamento ocorrem porque o servidor destino não tem rota de retorno para a sub-rede de origem.",
      failureSymptom: "Broadcast storm travando a rede toda (loop sem STP), APIPA 169.254.x.x, timeout TCP.",
      commands: ["ip a", "ip route", "ping", "traceroute / tracert", "arp -a", "ss -tulnp"],
      children: [
        {
          id: "rede-osi-encap",
          title: "Modelo OSI (7 Camadas) vs TCP/IP & Encapsulamento",
          tag: "FUNDAMENTOS",
          subItems: ["1-Física (Bits)", "2-Enlace (Frame/MAC/Switch)", "3-Rede (Pacote/IP/Roteador)", "4-Transporte (Segmento/Porta)", "5/6/7-Aplicação (HTTP/DNS/TLS)"],
          comesFrom: "Padrões universais de comunicação de redes.",
          leadsTo: "Método estruturado para isolar em qual altura da pilha um erro acontece.",
          summary: "Cada camada adiciona seu cabeçalho ao dado (encapsulamento): Dados → Segmento (Porta) → Pacote (IP) → Quadro/Frame (MAC) → Bits no cabo.",
          checklist: ["Camada 1: Link up?", "Camada 2: ARP resolve MAC?", "Camada 3: Ping IP responde?", "Camada 4: Porta TCP abre?", "Camada 7: HTTP 200 OK?"],
          examTip: "Switch tradicional opera na Camada 2 (lê endereço MAC); Switch Layer 3 e Roteador operam na Camada 3 (leem endereço IP); Firewall de aplicação/WAF opera até a Camada 7.",
          failureSymptom: "Confundir bloqueio de porta (Camada 4) com queda de link físico (Camada 1).",
          commands: ["tcpdump -i eth0 -nn", "Wireshark"]
        },
        {
          id: "rede-vlan-stp",
          title: "Switching Camada 2: MAC, ARP, VLAN (802.1Q) & Spanning Tree (STP)",
          tag: "CAMADA 2",
          subItems: ["Tabela MAC", "ARP (IP → MAC)", "Porta Access (1 VLAN)", "Porta Trunk (várias VLANs marcadas)", "STP (802.1D/w - anti-loop)"],
          comesFrom: "Switches gerenciáveis interligando estações, APs e servidores.",
          leadsTo: "Segmentação lógica de setores (ex.: Financeiro, Wi-Fi Visitantes, Servidores) no mesmo switch físico.",
          summary: "VLAN divide um switch físico em várias redes isoladas (reduz domínio de broadcast e aumenta segurança). Portas Access ligam PCs finais; portas Trunk transportam múltiplas VLANs marcadas (tag 802.1Q) entre switches ou Hypervisors. O STP desativa caminhos redundantes em loop.",
          checklist: ["Porta entre dois switches configurada como Trunk permitindo as VLANs necessárias?", "STP habilitado para evitar loop de cabo conectado nas duas pontas?"],
          examTip: "Para duas VLANs diferentes conversarem entre si (Inter-VLAN Routing), o tráfego OBRIGATORIAMENTE precisa passar por um Roteador, Firewall ou Switch Layer 3!",
          failureSymptom: "Conectar as duas pontas de um cabo no mesmo switch sem STP gera Broadcast Storm e derruba o prédio inteiro em segundos.",
          commands: ["arp -a", "ip neigh", "show vlan brief"]
        },
        {
          id: "rede-cidr-nat",
          title: "IPv4/IPv6, Cálculo de Sub-redes (CIDR) & NAT/PAT",
          tag: "CAMADA 3",
          subItems: ["/24 = 254 hosts", "/25 = 126 hosts", "/26 = 62 hosts", "/30 = 2 hosts (ponto-a-ponto)", "NAT / PAT", "IPv6 (/64, Link-Local fe80::)"],
          comesFrom: "Planejamento de endereçamento IP da rede local e nuvem (VPC).",
          leadsTo: "Economia de endereços, isolamento de sub-redes e saída para a internet.",
          summary: "A notação CIDR (/24, /26) indica quantos bits pertencem à rede; os bits restantes (32 - CIDR) definem os hosts: total de IPs úteis = 2^(bits de host) - 2 (desconta Rede e Broadcast). O PAT (NAT Overload) traduz centenas de IPs privados em 1 IP público usando portas.",
          checklist: ["IPs privados não colidem com redes da VPN/Cloud?", "Tamanho da subnet na VPC comporta crescimento de Pods/VMs?"],
          examTip: "Tabela relâmpago para prova: /24 = 254 hosts (255.255.255.0); /25 = 126 hosts (.128); /26 = 62 hosts (.192); /27 = 30 hosts (.224); /28 = 14 hosts (.240); /30 = 2 hosts (.252 — ideal para link entre 2 roteadores!).",
          failureSymptom: "Máscara configurada errada faz a máquina achar que um IP externo está na rede local (ou vice-versa) e falhar a comunicação.",
          commands: ["ipcalc 192.168.10.0/26", "ip route get 8.8.8.8"]
        },
        {
          id: "rede-tcp-udp-dhcp-ntp",
          title: "TCP vs UDP, DHCP (DORA + Relay) & NTP (Sincronismo de Tempo)",
          tag: "CAMADA 4 & SERVIÇOS",
          subItems: ["TCP (SYN → SYN-ACK → ACK)", "UDP (Sem conexão, rápido)", "DHCP Relay (ip helper-address)", "NTP (UDP 123)"],
          comesFrom: "Pilha de transporte do SO e servidores base de infraestrutura.",
          leadsTo: "Concessão automática de IP entre múltiplas VLANs e relógios precisos para autenticação.",
          summary: "TCP garante entrega e ordem (HTTPS, SSH, SMB, Banco); UDP prioriza velocidade sem handshake (DNS, DHCP, VoIP, Streaming, WireGuard). O DHCP Relay permite que um único servidor DHCP central atenda várias VLANs diferentes.",
          checklist: ["DHCP Relay configurado no gateway de cada nova VLAN?", "NTP sincronizado em todos os servidores e Domain Controllers?"],
          examTip: "Por que NTP (porta 123 UDP) cai em prova? Se o relógio de uma máquina Windows divergir mais de 5 minutos do servidor Active Directory, o login Kerberos FALHA! Certificados TLS e códigos MFA (TOTP) também quebram com relógio errado.",
          failureSymptom: "Estações em nova VLAN pegando 169.254.x.x (faltou DHCP Relay); erro de autenticação Kerberos por relógio atrasado.",
          commands: ["timedatectl status", "w32tm /query /status", "ipconfig /renew"]
        }
      ]
    },

    {
      id: "camada-4-borda",
      step: "4",
      color: "var(--c4)",
      tag: "DNS, BORDA & SEGURANÇA DE REDE",
      title: "DNS Avançado, E-mail Seguro, Firewall, TLS & VPN",
      short: "Resolução de Nomes, SPF/DKIM/DMARC, Proxy Reverso, Certificados e Túneis",
      comesFrom: "Conectividade TCP/IP funcional e roteamento externo/interno.",
      leadsTo: "Publicação segura de aplicações web, entrega confiável de e-mails e acesso remoto corporativo.",
      summary: "É a camada que conecta nomes humanos, criptografia e controle de perímetro. Aqui vivem os incidentes mais frequentes do mundo real: DNS mal propagado, certificado SSL expirado, firewall bloqueando porta e e-mail caindo em spam.",
      subItems: ["DNS Autoritativo vs Recursivo", "SPF / DKIM / DMARC", "Firewall Stateful & WAF", "Proxy Reverso & Load Balancer", "Certificados TLS/PKI", "VPN IPsec & WireGuard"],
      checklist: [
        "O nome resolve para o IP esperado tanto internamente (Split-DNS) quanto externamente?",
        "O certificado TLS está dentro da validade e com cadeia intermediária completa?",
        "A porta TCP está aberta no firewall de borda E no firewall local do servidor?",
        "Os códigos HTTP retornados são 2xx/3xx ou há erros 4xx/5xx?"
      ],
      examTip: "Domine os códigos HTTP de infraestrutura: 401 (Não autenticado) vs 403 (Autenticado, mas sem permissão), 500 (Erro no código do app), 502 (Bad Gateway — Proxy/LB recebeu resposta inválida do backend), 503 (Serviço indisponível/sobrecarregado), 504 (Gateway Timeout — backend demorou demais!).",
      failureSymptom: "Erro 502/504 no Nginx/Cloudflare, aviso 'Sua conexão não é particular' (SSL expirado), e-mails corporativos rejeitados.",
      commands: ["dig +trace dominio.com", "nslookup -type=MX dominio.com", "curl -Iv https://site.com", "openssl s_client -connect site.com:443"],
      children: [
        {
          id: "borda-dns-email",
          title: "DNS Profundo & Autenticação de E-mail (MX, SPF, DKIM e DMARC)",
          tag: "DNS & E-MAIL",
          subItems: ["Recursivo vs Autoritativo", "TTL (Cache)", "A / CNAME / MX / TXT / PTR (Reverso) / SRV", "SPF", "DKIM", "DMARC"],
          comesFrom: "Servidores DNS internos (AD/Bind) e externos (Route53/Cloudflare).",
          leadsTo: "Descoberta de todos os serviços da empresa e proteção anti-spoofing do domínio.",
          summary: "Além de traduzir nomes em IPs (A/AAAA/CNAME), o DNS localiza Domain Controllers (SRV), valida IP reverso (PTR) e protege e-mails corporativos com registros TXT: SPF (lista quais IPs podem enviar), DKIM (assina criptograficamente a mensagem) e DMARC (define a política de bloqueio/relatório).",
          checklist: ["TTL reduzido antes de migração de IP?", "SPF, DKIM e DMARC publicados e válidos?", "Split-DNS configurado para acesso interno vs externo?"],
          examTip: "Questão recorrente de Infra/Segurança: Como impedir que golpistas enviem e-mails falsos usando @suaempresa.com.br? Resposta: Configurar corretamente SPF + DKIM + DMARC no DNS!",
          failureSymptom: "Mudança de servidor demora horas para refletir (TTL alto em cache); e-mails legítimos bloqueados pelo Gmail/Microsoft.",
          commands: ["dig dominio.com TXT +short", "nslookup -type=SRV _ldap._tcp.dc._msdcs.dominio.local"]
        },
        {
          id: "borda-fw-lb-tls",
          title: "Firewall, Proxy Reverso, Load Balancer (L4 vs L7) & Certificados TLS",
          tag: "BORDA WEB",
          subItems: ["Firewall Stateful", "WAF (Camada 7)", "Reverse Proxy (Nginx/Traefik)", "Load Balancer L4 vs L7", "TLS Handshake / mTLS"],
          comesFrom: "Tráfego vindo da internet ou de outras zonas de rede (DMZ).",
          leadsTo: "Distribuição inteligente de carga entre múltiplos servidores/containers com criptografia HTTPS.",
          summary: "O Firewall Stateful lembra conexões iniciadas de dentro e bloqueia acessos não autorizados de fora. O Load Balancer L7 / Proxy Reverso recebe a conexão HTTPS (TLS Termination), filtra ataques (WAF) e distribui requisições apenas para servidores saudáveis (Health Check OK).",
          checklist: ["Automação de renovação de certificado (Certbot/ACME) funcionando?", "Health check do Load Balancer apontando para rota leve (/healthz)?"],
          examTip: "Diferença entre Proxy Direto (Forward Proxy) e Proxy Reverso: Forward Proxy protege/controla os USUÁRIOS internos saindo para a internet; Proxy Reverso fica na frente dos SERVIDORES recebendo acessos externos (terminação SSL, cache e balanceamento).",
          failureSymptom: "Certificado TLS vence na madrugada e derruba apps/APIs; erro 502 Bad Gateway quando o backend atrás do Nginx cai.",
          commands: ["curl -vk https://api.empresa.com/health", "ufw status", "nginx -t && systemctl reload nginx"]
        },
        {
          id: "borda-vpn-zerotrust",
          title: "VPN (Site-to-Site vs Client-to-Site) & Modelo Zero Trust",
          tag: "ACESSO REMOTO",
          subItems: ["IPsec (Site-to-Site)", "OpenVPN / WireGuard (Client-to-Site)", "Split Tunnel vs Full Tunnel", "Zero Trust (Nunca confie, sempre verifique)"],
          comesFrom: "Filiais, nuvem (VPC) e colaboradores em trabalho remoto.",
          leadsTo: "Acesso criptografado a recursos privados através da internet pública.",
          summary: "VPN Site-to-Site (IPsec) une matriz, filiais e nuvem de forma transparente entre firewalls. VPN Client-to-Site conecta o notebook do usuário. O modelo Zero Trust complementa/substitui a confiança cega na rede local validando identidade, MFA e postura do dispositivo a cada acesso.",
          checklist: ["Sub-redes das duas pontas da VPN não possuem IPs sobrepostos?", "Split Tunnel configurado para não afogar o link da matriz com chamadas de vídeo/YouTube?"],
          examTip: "Full Tunnel envia 100% do tráfego do usuário pela VPN da empresa (mais controle, consome banda da matriz); Split Tunnel envia pela VPN apenas as rotas corporativas internas.",
          failureSymptom: "VPN conecta, mas usuário não acessa sistemas internos (falta rota empurrada ao cliente ou regra de firewall na zona VPN).",
          commands: ["wg show", "tracert 10.20.0.15", "route print"]
        }
      ]
    },

    {
      id: "camada-5-corp",
      step: "5",
      color: "var(--c5)",
      tag: "IDENTIDADE, VIRTUALIZAÇÃO & BACKUP",
      title: "Active Directory, Identidade Híbrida, Virtualização & DR",
      short: "AD DS, GPO LSDOU, Entra ID/SSO, Hypervisors e Backup 3-2-1-1-0",
      comesFrom: "Servidores físicos, rede segmentada, NTP e DNS interno saudáveis.",
      leadsTo: "Governança centralizada de acessos, consolidação de servidores e recuperação de desastres.",
      summary: "É o núcleo da TI corporativa: quem pode acessar o quê (Identidade), onde os servidores rodam (Clusters de Virtualização) e como a empresa sobrevive a falhas catastróficas ou ataques (Backup Imutável e DR).",
      subItems: ["AD DS & Kerberos", "GPO (Ordem LSDOU)", "Entra ID / SAML / OIDC", "VMware / Hyper-V / Proxmox", "Backup 3-2-1-1-0", "RPO & RTO"],
      checklist: [
        "Há pelo menos 2 Domain Controllers replicando entre si?",
        "Contas privilegiadas (Domain Admins) são separadas das contas de uso diário e têm MFA?",
        "Snapshots temporários de VMs foram removidos após a janela de mudança?",
        "O teste de restauração (Restore Test) do backup foi executado e validado neste mês?"
      ],
      examTip: "Backup que nunca teve a RESTAURAÇÃO testada não é backup — é só torcida! Hoje a evolução da regra é 3-2-1-1-0: 3 cópias, 2 mídias, 1 externa, 1 IMUTÁVEL/offline (contra Ransomware) e 0 erros verificados no teste de restore.",
      failureSymptom: "GPO conflitando entre níveis, storage do Hypervisor travado por snapshot esquecido, falha na hora H de restaurar backup.",
      commands: ["repadmin /replsummary", "dcdiag", "gpresult /h relatorio.html", "vssadmin list shadows"],
      children: [
        {
          id: "corp-ad-gpo-deep",
          title: "Active Directory Profundo, Kerberos & Ordem de Aplicação de GPO (LSDOU)",
          tag: "ACTIVE DIRECTORY",
          subItems: ["Floresta / Domínio / OU", "Kerberos (TGT) vs NTLM", "LDAP (389) / LDAPS (636)", "Ordem LSDOU", "Grupos Globais / Domain Local (AGDLP)"],
          comesFrom: "Windows Server promovido a Domain Controller + DNS integrado ao AD.",
          leadsTo: "Autenticação única na rede interna e padronização automática de milhares de estações.",
          summary: "O AD autentica via Kerberos (baseado em tickets e sensível a horário NTP) e consulta diretório via LDAP. As GPOs são processadas exatamente na ordem LSDOU: Local → Site → Domínio → OU (a última aplicada, na OU mais próxima do objeto, vence em caso de conflito, salvo se houver 'Enforced'!).",
          checklist: ["Replicação entre DCs saudável (repadmin)?", "DNS das estações aponta apenas para DCs internos?", "LAPS ativado para senhas únicas de Admin Local?"],
          examTip: "Decore a sigla **LSDOU** (Local → Site → Domain → Organizational Unit)! Cai direto perguntando qual GPO prevalece quando o Domínio define uma regra e a OU do setor define outra: vence a **OU** (a menos que a GPO do Domínio esteja marcada como *Enforced / Imposta*).",
          failureSymptom: "'A relação de confiança entre esta estação de trabalho e o domínio primário falhou'; lentidão de logon.",
          commands: ["Test-ComputerSecureChannel -Repair", "gpupdate /force", "repadmin /replsummary"]
        },
        {
          id: "corp-sso-m365",
          title: "Identidade em Nuvem & SSO: Entra ID (Azure AD), M365, SAML & OAuth2/OIDC",
          tag: "IDENTIDADE MODERNA",
          subItems: ["Entra Connect (Sync Híbrido)", "SAML 2.0 vs OIDC / OAuth 2.0", "Acesso Condicional", "MFA Phishing-Resistant", "Licenciamento & Caixas Compartilhadas"],
          comesFrom: "Diretório local sincronizado ou diretório 100% Cloud (SaaS).",
          leadsTo: "Single Sign-On (SSO) seguro em dezenas de sistemas SaaS com revogação centralizada no desligamento (Offboarding).",
          summary: "Sincroniza identidades locais com a nuvem e permite login único (SSO) via protocolos federados (SAML 2.0 ou OpenID Connect). No desligamento de um funcionário, bloquear 1 conta central corta instantaneamente e-mail, VPN, ERP, Slack e Cloud.",
          checklist: ["MFA obrigatório para 100% dos usuários?", "Checklist de Offboarding revoga tokens de sessão ativos?", "Caixas de ex-colaboradores convertidas em Caixa Compartilhada?"],
          examTip: "OAuth 2.0 cuida de **Autorização** (o que um app pode acessar via token); OpenID Connect (OIDC) e SAML 2.0 cuidam de **Autenticação** (provar QUEM o usuário é para SSO).",
          failureSymptom: "Ex-funcionário mantendo acesso a app SaaS que não estava integrado ao SSO; falha de sincronia no Entra Connect.",
          commands: ["Start-ADSyncSyncCycle -PolicyType Delta"]
        },
        {
          id: "corp-virt-dr",
          title: "Clusters de Virtualização, Alta Disponibilidade (HA) & Disaster Recovery",
          tag: "VIRTUALIZAÇÃO & DR",
          subItems: ["VMware ESXi / Hyper-V / Proxmox", "Live Migration / vMotion", "Cluster HA", "Backup Full/Inc/Dif", "RPO vs RTO"],
          comesFrom: "Múltiplos hosts físicos conectados a storage compartilhado ou hiperconvergente (HCI).",
          leadsTo: "Manutenção física de servidores sem desligar as VMs em horário comercial.",
          summary: "Com Live Migration (vMotion), você move uma VM ligada de um servidor físico para outro sem queda para dar manutenção no hardware. Se um host físico queimar subitamente, o Cluster HA reinicia as VMs automaticamente nos hosts sobreviventes.",
          checklist: ["Capacidade de reserva (N+1) no cluster para suportar queda de 1 host?", "Backups imutáveis fora do domínio AD principal?"],
          examTip: "RPO = tempo máximo de DADOS que você aceita perder (olha para trás: último backup); RTO = tempo máximo para o SISTEMA voltar ao ar (olha para frente: tempo de restauração).",
          failureSymptom: "Snapshots encadeados degradando IOPS da VM e estourando o datastore do cluster.",
          commands: ["qm list (Proxmox)", "Get-VM", "esxcli vm process list"]
        }
      ]
    },

    {
      id: "camada-6-cloud",
      step: "6",
      color: "var(--c6)",
      tag: "CLOUD & DADOS",
      title: "Cloud Computing (AWS / Azure / GCP) & Bancos para Infra",
      short: "Responsabilidade Compartilhada, VPC, Security Groups, IAM e Bancos",
      comesFrom: "Data centers globais (Regiões e Zonas de Disponibilidade - AZs).",
      leadsTo: "Infraestrutura elástica, global e programável via APIs e Terraform.",
      summary: "Na nuvem, rede, firewall, discos e permissões viram software controlado por API. Saber isolar sub-redes públicas/privadas em uma VPC, configurar IAM com menor privilégio e diagnosticar gargalos de banco de dados é requisito essencial para Infra Pleno e DevOps.",
      subItems: ["Regiões & AZs", "Responsabilidade Compartilhada", "VPC (Subnet Pública vs Privada)", "Security Group vs NACL", "IAM Roles", "PostgreSQL / Redis"],
      checklist: [
        "Bancos de dados estão em Subnets Privadas (sem IP público direto para a internet)?",
        "As aplicações usam IAM Roles temporárias em vez de chaves fixas (Access Keys) hardcoded no código?",
        "A arquitetura está distribuída em pelo menos 2 Zonas de Disponibilidade (Multi-AZ)?",
        "Há alertas de orçamento (Billing Alerts) configurados?"
      ],
      examTip: "Modelo de Responsabilidade Compartilhada: O provedor (AWS/Azure/GCP) cuida da segurança **DA** nuvem (data center físico, hardware, hypervisor); o cliente cuida da segurança **NA** nuvem (dados, IAM, regras de Security Group, patches do SO em IaaS).",
      failureSymptom: "Vazamento de credenciais AWS no GitHub gerando conta milionária de mineração; banco travado por falta de Connection Pool.",
      commands: ["aws sts get-caller-identity", "az account show", "psql -c 'SELECT count(*) FROM pg_stat_activity;'"],
      children: [
        {
          id: "cloud-vpc-sg",
          title: "Rede em Nuvem: VPC/VNet, Subnets Públicas vs Privadas, NAT GW & Security Groups",
          tag: "CLOUD NETWORKING",
          subItems: ["Região vs Availability Zone (AZ)", "Subnet Pública (Internet GW)", "Subnet Privada (NAT GW)", "Security Group (Stateful)", "NACL (Stateless)"],
          comesFrom: "Conta Cloud estruturada com isolamento de ambientes (Dev / Stage / Prod).",
          leadsTo: "Arquitetura em camadas onde apenas o Load Balancer fica exposto à internet.",
          summary: "Na VPC, apenas o Load Balancer vive na Subnet Pública (ligada ao Internet Gateway). Servidores de aplicação e bancos ficam em Subnets Privadas; quando precisam baixar pacotes da internet, saem através de um NAT Gateway sem ficarem acessíveis de fora.",
          checklist: ["Porta 22/3389 fechada para 0.0.0.0/0 (usar Bastion/SSM/IAP)?", "Banco RDS/CloudSQL acessível apenas pelo Security Group da aplicação?"],
          examTip: "Clássico AWS/Cloud: **Security Group** atua na instância, é **Stateful** (liberou entrada, a resposta sai automaticamente) e só tem regras *Allow*. **NACL** atua na Subnet, é **Stateless** (precisa liberar ida e volta) e aceita *Allow* e *Deny*.",
          failureSymptom: "VM em subnet privada não consegue rodar 'apt update' (faltou rota para NAT Gateway); porta aberta no SO mas bloqueada no Security Group.",
          commands: ["aws ec2 describe-security-groups", "curl -m 3 ifconfig.me"]
        },
        {
          id: "cloud-iam-modelos",
          title: "Modelos Cloud (IaaS / PaaS / SaaS / Serverless) & IAM (Identidade na Nuvem)",
          tag: "GOVERNANÇA CLOUD",
          subItems: ["IaaS (EC2)", "PaaS (RDS/AppService)", "Serverless (Lambda/Cloud Run)", "IAM Policies (JSON)", "Roles vs Access Keys"],
          comesFrom: "Gerenciamento central da organização na nuvem.",
          leadsTo: "Zero chaves estáticas espalhadas em servidores e escalabilidade sob demanda.",
          summary: "Quanto mais você sobe de IaaS → PaaS → Serverless → SaaS, menos infraestrutura bruta você gerencia. O IAM governa quem (Principal) pode fazer qual ação (Action) em qual recurso (Resource).",
          checklist: ["Conta Root da nuvem protegida com MFA físico e sem Access Keys?", "Roles atribuídas às instâncias/Pods (IRSA / Workload Identity)?"],
          examTip: "Nunca salve `AWS_SECRET_ACCESS_KEY` ou senhas de banco dentro do Git! Use IAM Roles, Secrets Manager / Key Vault ou variáveis injetadas com segurança pelo CI/CD.",
          failureSymptom: "Erro 'AccessDenied' ao salvar arquivo no S3/Blob Storage por falta de permissão na IAM Role da aplicação.",
          commands: ["aws s3 ls", "gcloud auth list"]
        },
        {
          id: "cloud-db-cache",
          title: "Bancos de Dados & Cache na Visão de Infra/SRE (Conexões, Locks & Réplicas)",
          tag: "DADOS & PERFORMANCE",
          subItems: ["PostgreSQL / MySQL / SQL Server", "Connection Pooling (PgBouncer)", "Read Replicas", "Multi-AZ Failover", "Cache em Memória (Redis)"],
          comesFrom: "Camada de persistência consumida pelos backends e microsserviços.",
          leadsTo: "Baixa latência de resposta e proteção contra perda de transações.",
          summary: "Mesmo sem ser DBA, o analista de Infra/DevOps precisa diagnosticar quando a aplicação cai porque esgotou o `max_connections` do banco (resolvido com Connection Pool), quando falta índice/lock de tabela ou quando o Redis (cache/sessão) enche a memória.",
          checklist: ["Backups automáticos Point-in-Time (PITR) ativos?", "Aplicação usa Connection Pool?", "Failover Multi-AZ testado?"],
          examTip: "Read Replica (Réplica de Leitura) serve para **escalar performance de leituras** (relatórios/consultas pesadas); Multi-AZ Standby serve para **Alta Disponibilidade / Failover automático** se o banco primário cair!",
          failureSymptom: "'FATAL: sorry, too many clients already' no PostgreSQL quando dezenas de containers abrem conexões diretas sem pool.",
          commands: ["redis-cli info memory", "ss -tan | grep 5432 | wc -l"]
        }
      ]
    },

    {
      id: "camada-7-devops",
      step: "7",
      color: "var(--c1)",
      tag: "DEVOPS & KUBERNETES",
      title: "Engenharia DevOps: Git, Containers, CI/CD, IaC & K8s",
      short: "Automação de ponta a ponta do Commit ao Cluster em Produção",
      comesFrom: "Base sólida de Linux + Redes TCP/IP + Cloud + Cultura de Automação.",
      leadsTo: "Deploys frequentes, seguros, auditáveis e com tempo de recuperação (MTTR) de minutos.",
      summary: "Transforma operações manuais frágeis em código testável e reproduzível. Aqui entram versionamento (Git), imutabilidade (Docker), pipelines automatizados (CI/CD), provisionamento declarativo (Terraform/Ansible) e orquestração (Kubernetes).",
      subItems: ["Git & SemVer", "Docker Multi-stage", "CI/CD & DevSecOps", "Terraform & Ansible", "Kubernetes (Pods/Ingress/Probes)"],
      checklist: [
        "A imagem Docker roda com usuário não-root e possui tag imutável (não apenas :latest)?",
        "O pipeline de CI bloqueia merge se testes ou scan de vulnerabilidade falharem?",
        "Toda alteração na nuvem passa por Terraform/Git (zero clique manual no console)?",
        "Os Pods no Kubernetes possuem requests/limits de CPU/RAM e probes de saúde configurados?"
      ],
      examTip: "Se alguém altera um servidor manualmente via SSH/Console em vez de atualizar o Terraform/Ansible, surge o **Configuration Drift** (desvio de configuração) — no próximo deploy automatizado, a mudança manual será perdida ou causará conflito!",
      failureSymptom: "CrashLoopBackOff, ImagePullBackOff, pipeline quebrado, state lock no Terraform.",
      commands: ["git log --oneline -n 5", "docker compose ps", "terraform plan", "kubectl get pods -A"],
      children: [
        {
          id: "dev-docker-deep",
          title: "Docker & Containers a Fundo: Imagens, Camadas, Multi-stage, Volumes & Redes",
          tag: "CONTAINERS",
          subItems: ["Namespaces & Cgroups", "Camadas (UnionFS)", "Multi-stage Build", "Volumes vs Bind Mounts", "Bridge / Host Network", "Non-root user"],
          comesFrom: "Kernel Linux do host + Dockerfile no repositório.",
          leadsTo: "Artefato padronizado e leve pronto para rodar localmente ou no Kubernetes.",
          summary: "Namespaces isolam o que o container VÊ (processos, rede, arquivos); Cgroups limitam quanto recurso ele PODE USAR (CPU/RAM). Containers são efêmeros: dados persistentes devem ficar fora deles (Volumes ou Bancos gerenciados). Multi-stage builds geram imagens finais minúsculas e seguras.",
          checklist: ["Arquivo .dockerignore configurado para não copiar .git e segredos?", "Processo principal roda em foreground (PID 1)?", "HEALTHCHECK definido?"],
          examTip: "Por que um container sobe e vai imediatamente para status `Exited (0)`? Porque containers vivem apenas enquanto seu processo principal (PID 1) estiver rodando em **primeiro plano (foreground)**!",
          failureSymptom: "Dados sumindo ao recriar container (faltou Volume); porta funciona dentro do container mas não fora (faltou `-p` ou app ouvindo só em `127.0.0.1` em vez de `0.0.0.0`).",
          commands: ["docker build -t app:1.2.0 .", "docker logs --tail 100 <id>", "docker exec -it <id> sh", "docker inspect <id>"]
        },
        {
          id: "dev-cicd-devsecops",
          title: "Pipelines CI/CD, DevSecOps & Estratégias de Deploy (Blue/Green, Canary)",
          tag: "CI/CD",
          subItems: ["GitHub Actions / GitLab CI", "Lint & Unit Tests", "SAST / Trivy Image Scan", "Rolling Update", "Blue/Green", "Canary Release", "GitOps (ArgoCD)"],
          comesFrom: "Push ou Pull Request no Git.",
          leadsTo: "Entrega contínua em produção com validação automática de qualidade e segurança.",
          summary: "DevSecOps embute segurança dentro da esteira (Shift-Left): escaneia segredos vazados no Git, dependências vulneráveis e falhas na imagem Docker antes do deploy. No CD, estratégias como Canary e Blue/Green reduzem o raio de explosão de novas versões.",
          checklist: ["Segredos armazenados em GitHub Secrets / Vault?", "Estratégia de rollback testada e rápida (< 2 min)?"],
          examTip: "**Shift-Left Security** significa mover os testes e verificações de segurança para a **esquerda** do fluxo (início do desenvolvimento/CI), onde corrigir vulnerabilidades é muito mais rápido e barato do que depois de ir para produção.",
          failureSymptom: "Deploy quebra compatibilidade de banco de dados; pipeline lento de 45 minutos sem cache de camadas.",
          commands: ["kubectl rollout status deployment/app", "kubectl rollout undo deployment/app"]
        },
        {
          id: "dev-iac-tf-ansible",
          title: "Infraestrutura como Código: Terraform (State & Drift) + Ansible (Idempotência)",
          tag: "IaC",
          subItems: ["Declarativo vs Imperativo", "terraform.tfstate (Remote Backend + Lock)", "terraform plan / apply", "Ansible Inventory & Playbooks", "Idempotência"],
          comesFrom: "Repositório Git de infraestrutura.",
          leadsTo: "Ambientes de Homologação e Produção criados de forma idêntica em minutos.",
          summary: "Terraform compara o código `.tf` com o arquivo de estado (`tfstate` salvo remotamente em S3/Blob com lock) e mostra no `terraform plan` exatamente o que será criado, alterado ou destruído. Ansible aplica configurações via SSH sem precisar instalar agente nos servidores.",
          checklist: ["Remote State do Terraform com criptografia e State Locking ativos?", "Revisão obrigatória do output do 'terraform plan' antes do 'apply' (atenção a 'destroy'!)?"],
          examTip: "Nunca edite manualmente nem versione o `terraform.tfstate` puro no Git público — ele guarda metadados sensíveis em texto claro! Use sempre **Remote Backend** (ex.: AWS S3 + DynamoDB Lock).",
          failureSymptom: "Dois engenheiros rodando `terraform apply` ao mesmo tempo sem State Lock corrompendo a infraestrutura.",
          commands: ["terraform init", "terraform fmt && terraform validate", "terraform plan", "ansible-playbook -i hosts site.yml --check"]
        },
        {
          id: "dev-k8s-arch",
          title: "Kubernetes (K8s): Pods, Services, Ingress, ConfigMaps/Secrets & Probes",
          tag: "ORQUESTRAÇÃO",
          subItems: ["Control Plane (API Server, etcd, Scheduler)", "Worker Node (Kubelet)", "Pod / Deployment / ReplicaSet", "Service & Ingress", "Liveness & Readiness Probes", "HPA"],
          comesFrom: "Cluster Kubernetes (EKS, AKS, GKE ou On-Premise).",
          leadsTo: "Auto-recuperação, escalonamento horizontal automático e zero downtime.",
          summary: "Você declara ao API Server: 'quero 3 réplicas da imagem app:1.2.0'. O Deployment/ReplicaSet garante que sempre existam 3 Pods vivos. O Service dá um IP/DNS fixo interno; o Ingress expõe HTTP/HTTPS externo. Readiness Probe controla quando o Pod pode receber tráfego; Liveness Probe reinicia o Pod se ele travar.",
          checklist: ["Readiness Probe separado do Liveness Probe?", "Requests e Limits definidos para evitar que 1 Pod derrube o Node?"],
          examTip: "Diferença campeã de prova K8s: **Readiness Probe** diz se o Pod está *pronto para receber tráfego* (se falhar, tira do Service sem matar); **Liveness Probe** diz se o Pod está *vivo ou travado* (se falhar, o Kubelet reinicia o container!).",
          failureSymptom: "`Pending` (sem CPU/RAM nos nodes), `ImagePullBackOff` (imagem/credencial errada), `CrashLoopBackOff` (app morrendo) ou `OOMKilled` (estourou limit de memória).",
          commands: ["kubectl get pods -o wide", "kubectl describe pod <pod>", "kubectl logs <pod> --previous", "kubectl get events --sort-by=.lastTimestamp"]
        }
      ]
    },

    {
      id: "camada-8-sre-itsm",
      step: "8",
      color: "var(--c2)",
      tag: "OBSERVABILIDADE, SECOPS & ITSM",
      title: "Observabilidade, SRE, Resposta a Incidentes & Governança ITIL",
      short: "Golden Signals, SLI/SLO/SLA, Hardening, Ransomware e Processos ITIL 4",
      comesFrom: "Telemetria de todas as camadas anteriores + Equipes de Operação e Suporte.",
      leadsTo: "Confiabilidade mensurável, segurança proativa e melhoria contínua do negócio.",
      summary: "É a camada que fecha o ciclo operacional: enxergar falhas antes do usuário (Observabilidade), equilibrar velocidade de inovação com estabilidade (SRE), blindar e conter ataques (SecOps) e organizar o fluxo de trabalho humano (ITIL/ITSM).",
      subItems: ["4 Golden Signals", "SLI / SLO / SLA & Error Budget", "MTTD & MTTR", "Contenção de Ransomware", "ITIL 4 (Incidente, Problema, GMUD)", "Post-mortem Blameless"],
      checklist: [
        "Os alertas acionam humanos apenas quando há impacto real ou risco iminente ao SLO?",
        "Existe playbook claro de contenção para vazamento de credencial e Ransomware?",
        "Mudanças de risco passam por avaliação/janela de mudança (GMUD) com plano de rollback?",
        "Todo incidente crítico gera um Post-mortem sem caça às bruxas focado em ações preventivas?"
      ],
      examTip: "Decore os **4 Golden Signals do Google SRE**: **Latência** (tempo de resposta), **Tráfego** (demanda/req por seg), **Erros** (taxa de falhas 5xx) e **Saturação** (quão cheio está o recurso: CPU/RAM/Disco/Pool).",
      failureSymptom: "Fadiga de alertas ignorados pela equipe, incidentes repetidos toda semana sem análise de causa raiz, mudança manual derrubando produção sexta às 17h.",
      commands: ["PromQL (rate(http_requests_total[5m]))", "MTTD (Tempo p/ Detectar) & MTTR (Tempo p/ Recuperar)"],
      children: [
        {
          id: "sre-obs-pilares",
          title: "Observabilidade (Métricas, Logs, Traces) & Métricas SRE (SLI, SLO, SLA, MTTR)",
          tag: "SRE & MONITORAMENTO",
          subItems: ["Prometheus & Grafana", "Zabbix", "Loki / OpenSearch (ELK)", "OpenTelemetry (Traces)", "SLI / SLO / SLA", "Error Budget"],
          comesFrom: "Exporters, agentes e instrumentação nas aplicações e servidores.",
          leadsTo: "Detecção imediata (baixo MTTD) e diagnóstico rápido da causa exata (baixo MTTR).",
          summary: "SLI é o termômetro real medido (ex.: 99.94% das requisições com sucesso em < 300ms); SLO é o objetivo interno da engenharia (ex.: 99.9%); SLA é o contrato externo com multa/crédito (ex.: 99.5%). A folga entre 100% e o SLO é o Error Budget.",
          checklist: ["Monitoramento sintético (Blackbox) testando URLs e validade SSL de fora?", "Correlation ID / Trace ID presente nos logs?"],
          examTip: "**MTTD** (*Mean Time To Detect*) mede quanto tempo você demora para *perceber* que caiu; **MTTR** (*Mean Time To Recover/Resolve*) mede quanto tempo você leva para *restaurar* o serviço.",
          failureSymptom: "Dashboard tudo verde nos servidores, mas usuários recebendo erro porque ninguém monitorava a rota real de login (falta de Synthetic Monitoring).",
          commands: ["curl -w '%{time_total}\\n' -o /dev/null -s https://app.com", "kubectl top nodes"]
        },
        {
          id: "secops-hardening",
          title: "SecOps Prático: Hardening, Patch Management, CVE & Resposta a Ransomware",
          tag: "SEGURANÇA OPERACIONAL",
          subItems: ["Princípio do Menor Privilégio", "Patch Management & CVE", "EDR / Antivírus / SIEM", "Isolamento de Ransomware", "Phishing & Engenharia Social"],
          comesFrom: "Políticas de Segurança da Informação (PSI), LGPD e controles técnicos.",
          leadsTo: "Redução drástica da superfície de ataque e contenção veloz caso ocorra intrusão.",
          summary: "Hardening significa fechar portas desnecessárias, remover softwares inúteis, desabilitar login root por senha via SSH, ativar MFA e aplicar patches de segurança (CVEs críticas). Na resposta a incidentes: Identificar → Conter (isolar rede!) → Erradicar → Recuperar (backup limpo) → Lições Aprendidas.",
          checklist: ["Login SSH por senha desabilitado (apenas chave pública)?", "Estações sem privilégio de Admin Local?", "Plano de resposta a Ransomware treinado?"],
          examTip: "Em suspeita de comprometimento/Ransomware: **1º Contenção de rede** (puxe cabo RJ45 / corte Wi-Fi / isole VLAN ou host no EDR). Nunca conecte um HD externo de backup diretamente numa máquina infectada!",
          failureSymptom: "Movimentação lateral criptografando servidores inteiros porque o usuário infectado tinha permissão de escrita irrestrita na rede.",
          commands: ["sshd_config: PermitRootLogin no / PasswordAuthentication no", "apt upgrade --security"]
        },
        {
          id: "itsm-itil-gmud",
          title: "Governança ITIL 4: Incidente, Requisição, Problema, Mudança (GMUD) & Post-mortem",
          tag: "ITSM / PROCESSOS",
          subItems: ["Incidente (Restaurar)", "Requisição (Atender pedido)", "Problema (Causa Raiz / KEDB)", "Mudança / GMUD (Normal, Padrão, Emergencial)", "Post-mortem sem culpa"],
          comesFrom: "Service Desk, filas N1/N2/N3 e comitê de mudanças (CAB).",
          leadsTo: "Alinhamento da TI com o negócio, previsibilidade e aprendizado organizacional.",
          summary: "Incidente restaura o serviço quebrado (foco em velocidade/workaround); Problema investiga e elimina a causa raiz definitiva; Gerenciamento de Mudanças (GMUD) avalia risco, horário e plano de retorno antes de mexer em produção.",
          checklist: ["Mudança em produção possui plano de Rollback documentado?", "Chamado escalado contém escopo, prints, logs e testes já feitos?"],
          examTip: "Tipos de Mudança na ITIL que caem em prova: **Padrão** (baixo risco, pré-aprovada e repetitiva), **Normal** (passa por avaliação/aprovação planejada) e **Emergencial** (para corrigir incidente crítico ou brecha grave de segurança imediatamente).",
          failureSymptom: "Quedas causadas pela própria equipe de TI por mudanças feitas sem aviso, sem teste e sem plano de retorno.",
          commands: ["Prioridade = Impacto × Urgência", "5 Porquês (Análise de Causa Raiz)"]
        }
      ]
    }
  ],

  devopsStages: [
    {
      id: "do-1",
      step: "ETAPA 1",
      color: "var(--c1)",
      title: "Planejamento, Código & Versionamento (Git)",
      tools: "Git • GitHub / GitLab • Trunk-Based / GitFlow • SemVer",
      subItems: ["Feature Branch", "Pull Request / Code Review", "Branch Protection", "Pre-commit Hooks (Detect-Secrets)"],
      pulls: "Um push ou abertura de Pull Request aciona via Webhook a Etapa 2 (CI).",
      summary: "Tanto o código da aplicação quanto a infraestrutura (Terraform, Helm, Manifestos K8s, Pipelines YAML) vivem no Git como fonte única da verdade (Single Source of Truth).",
      examTip: "Diferença clássica: `git merge` preserva o histórico completo criando um commit de junção; `git rebase` reescreve os commits da sua branch em linha reta sobre a base atualizada (nunca faça rebase forçado em branch pública compartilhada!).",
      failureSymptom: "Chaves de API commitadas acidentalmente no histórico Git; push direto na main quebrando produção.",
      commands: ["git checkout -b feat/nova-rota", "git pull --rebase origin main", "git tag -a v1.4.0 -m 'Release 1.4.0'"]
    },
    {
      id: "do-2",
      step: "ETAPA 2",
      color: "var(--c2)",
      title: "Integração Contínua & DevSecOps (CI)",
      tools: "GitHub Actions • GitLab CI • Jenkins • SonarQube • Trivy",
      subItems: ["Linting", "Testes Unitários & Integração", "SAST (Análise Estática)", "SCA (Dependências Vulneráveis)"],
      pulls: "Aprovado nos testes e scans de segurança, o pipeline avança para a Etapa 3 (Build do Container).",
      summary: "Um runner efêmero e limpo compila o projeto, roda a suíte automatizada de testes e verifica vulnerabilidades (CVEs) em bibliotecas antes de permitir o merge.",
      examTip: "Qual o maior ganho do CI? Feedback imediato (Fail Fast): descobrir um erro 2 minutos após o commit custa uma fração do tempo de descobrir em produção.",
      failureSymptom: "Testes instáveis (flaky tests) fazendo a equipe perder confiança no pipeline; ausência de cache deixando o build lento.",
      commands: ["gh run list", "npm ci && npm test", "trivy fs ."]
    },
    {
      id: "do-3",
      step: "ETAPA 3",
      color: "var(--c3)",
      title: "Empacotamento Imutável & Registry (Docker)",
      tools: "Docker • Buildx Multi-stage • GHCR / AWS ECR / Harbor",
      subItems: ["Multi-stage Dockerfile", "Usuário Non-Root", "Tag Imutável (SHA / SemVer)", "Image Vulnerability Scan"],
      pulls: "A imagem assinada e versionada no Registry fica disponível para deploy na Etapa 5.",
      summary: "Gera uma imagem enxuta contendo apenas o binário/código necessário para produção. A mesma imagem exata testada em homologação é promovida para produção (princípio da imutabilidade).",
      examTip: "Por que usar Multi-stage Build no Dockerfile? Para compilar na etapa 1 (com compiladores pesados) e copiar apenas o binário final para uma imagem limpa na etapa 2 — reduzindo tamanho em até 90% e removendo ferramentas que um invasor poderia usar!",
      failureSymptom: "Tag `:latest` sobrescrita impedindo saber qual código exato estava rodando ontem.",
      commands: ["docker build -t ghcr.io/org/app:1.4.0 .", "trivy image ghcr.io/org/app:1.4.0", "docker push ghcr.io/org/app:1.4.0"]
    },
    {
      id: "do-4",
      step: "ETAPA 4",
      color: "var(--c4)",
      title: "Infraestrutura como Código & Configuração (IaC)",
      tools: "Terraform / OpenTofu • Ansible • Packer",
      subItems: ["Módulos Terraform", "Remote State + Lock", "terraform plan no PR", "Ansible Playbooks Idempotentes"],
      pulls: "Provisiona VPC, Cluster Kubernetes, Bancos Gerenciados, IAM e DNS prontos para receber a carga.",
      summary: "Toda mudança de infraestrutura segue o mesmo rito do software: Pull Request → `terraform plan` revisado pelos pares → aprovação → `terraform apply` automatizado.",
      examTip: "Terraform é **Declarativo** (você descreve o estado final desejado: 'quero 3 VMs' e ele calcula o que falta); um script Bash solto geralmente é **Imperativo** (você dita passo a passo os comandos).",
      failureSymptom: "Configuration Drift por alterações manuais no painel da nuvem.",
      commands: ["terraform init", "terraform plan -out=tfplan", "terraform apply tfplan"]
    },
    {
      id: "do-5",
      step: "ETAPA 5",
      color: "var(--c5)",
      title: "Entrega Contínua (CD), GitOps & Orquestração (Kubernetes)",
      tools: "Kubernetes • Helm • ArgoCD / Flux • Ingress",
      subItems: ["GitOps (ArgoCD sincroniza cluster com Git)", "Rolling / Blue-Green / Canary", "Readiness & Liveness Probes", "HPA Auto-scaling"],
      pulls: "Coloca a release em produção gradualmente enquanto exporta telemetria contínua para a Etapa 6.",
      summary: "No modelo GitOps (ex.: ArgoCD), atualizar a tag da imagem no repositório de manifestos faz o cluster sincronizar automaticamente, garantindo auditoria total e rollback em 1 clique.",
      examTip: "Continuous Delivery (Entrega Contínua) deixa tudo pronto a 1 clique de aprovação humana para produção; Continuous Deployment (Implantação Contínua) publica até em produção 100% automaticamente se passar em todos os gates.",
      failureSymptom: "Deploy derruba conexões ativas por falta de Readiness Probe ou Graceful Shutdown.",
      commands: ["kubectl apply -f k8s/", "kubectl rollout status deploy/app", "argocd app sync app-prod"]
    },
    {
      id: "do-6",
      step: "ETAPA 6",
      color: "var(--c6)",
      title: "Observabilidade, Resposta a Incidentes & Loop SRE",
      tools: "Prometheus • Grafana • Loki / ELK • OpenTelemetry • PagerDuty",
      subItems: ["Golden Signals", "Alertas baseados em SLO", "Rollback Automático", "Post-mortem Blameless"],
      pulls: "Dados reais de performance, erros e capacidade geram novas tarefas no backlog que voltam à Etapa 1!",
      summary: "Acompanha a saúde real percebida pelo usuário. Se a nova versão degradar latência ou estourar o orçamento de erros (Error Budget), aciona rollback imediato e documenta melhorias sistêmicas.",
      examTip: "Post-mortem sem culpa (Blameless Post-mortem) foca em *o que falhou no processo/sistema que permitiu o erro humano causar impacto*, criando travas automáticas para ninguém mais cair na mesma armadilha.",
      failureSymptom: "Dezenas de alertas por e-mail que ninguém lê (Alert Fatigue).",
      commands: ["up == 0 (PromQL)", "rate(http_requests_total{status=~'5..'}[5m])"]
    }
  ]
};
