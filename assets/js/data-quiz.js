window.PLAYBOOK_QUIZ_DATA = {
  examQuestions: [
    {
      id: "Q01",
      area: "Redes & Borda",
      level: "N1/Júnior",
      scenario: "Um analista foi acionado para atender uma estação Windows no 4º andar que perdeu acesso tanto aos servidores internos quanto à internet após uma reorganização nos cabos do switch.",
      snippet: "Adaptador Ethernet:\n   Endereço IPv4. . . . . . . . : 169.254.88.14\n   Máscara de Sub-rede. . . . . : 255.255.0.0\n   Gateway Padrão . . . . . . . : (vazio)",
      question: "Com base na saída do comando ipconfig acima, qual é o diagnóstico técnico exato e a causa mais provável?",
      options: [
        "A máquina recebeu um endereço público via NAT da operadora, faltando apenas configurar o proxy no navegador.",
        "A estação autoconfigurou um endereço APIPA porque o link físico subiu, mas ela não obteve resposta de nenhum servidor DHCP (escopo esgotado, serviço parado ou porta do switch em VLAN sem DHCP/Relay).",
        "O servidor DNS interno está fora do ar na porta 53, forçando o Windows a alterar seu IP para a faixa de contingência 169.254.0.0/16.",
        "A placa de rede está queimada na Camada 1, pois interfaces sem sinal elétrico sempre assumem o endereço 169.254.x.x."
      ],
      correct: 1,
      explanation: "A faixa 169.254.0.0/16 (APIPA) só aparece quando a interface está ativa, envia broadcasts DHCP Discover e nenhum DHCP responde. Não tem relação com falha de DNS (DNS não entrega IP) e, se a placa estivesse sem link físico, o Windows exibiria 'Mídia desconectada'."
    },
    {
      id: "Q02",
      area: "Redes & Borda",
      level: "N2/Pleno",
      scenario: "Você está projetando o endereçamento de uma nova filial que terá 50 estações de trabalho em uma única VLAN e um link ponto-a-ponto dedicado entre dois roteadores.",
      snippet: "Rede base disponível: 192.168.50.0/24",
      question: "Para desperdiçar o menor número possível de endereços IPv4, quais máscaras CIDR devem ser escolhidas respectivamente para a VLAN das 50 estações e para o link entre os 2 roteadores?",
      options: [
        "/26 (62 hosts utilizáveis) para a VLAN de estações e /30 (2 hosts utilizáveis) para o link entre roteadores.",
        "/27 (30 hosts utilizáveis) para a VLAN de estações e /32 para o link entre roteadores.",
        "/24 (254 hosts utilizáveis) para ambos, pois sub-redes menores que /24 não suportam roteamento padrão.",
        "/28 (14 hosts utilizáveis) para a VLAN de estações e /29 (6 hosts utilizáveis) para o link entre roteadores."
      ],
      correct: 0,
      explanation: "Cálculo rápido: /27 entrega apenas 2^5 - 2 = 30 hosts (insuficiente para 50 máquinas). O próximo bloco é /26 (2^6 - 2 = 62 hosts úteis). Para interligar apenas 2 interfaces de roteadores, /30 (2^2 - 2 = 2 hosts úteis, máscara 255.255.255.252) é o padrão clássico."
    },
    {
      id: "Q03",
      area: "Redes & Borda",
      level: "N2/Pleno",
      scenario: "Usuários reclamam que a API corporativa https://api.empresa.com começou a retornar erro intermitente. O Load Balancer Nginx na borda está ativo com uso de CPU em 4%.",
      snippet: "HTTP/2 504 Gateway Timeout\nserver: nginx/1.27\ndate: Thu, 17 Dec 2026 14:12:10 GMT",
      question: "O que significa especificamente o código HTTP 504 retornado pelo Nginx e onde o analista deve focar a investigação?",
      options: [
        "O cliente enviou credenciais inválidas; deve-se resetar a senha do usuário no Active Directory.",
        "O certificado TLS do Nginx expirou; deve-se renovar imediatamente via Let's Encrypt na porta 80.",
        "O Nginx (Proxy Reverso) conseguiu encaminhar ou aguardar o backend upstream, mas a aplicação/banco de dados atrás dele demorou além do limite de timeout para responder.",
        "A rota solicitada não existe no código-fonte (equivalente ao erro 404 Not Found)."
      ],
      correct: 2,
      explanation: "Diferencie sempre a família 5xx na borda: 500 = exceção interna da aplicação; 502 Bad Gateway = proxy recebeu resposta inválida ou conexão recusada (backend morto); 503 = serviço indisponível/sobrecarregado; 504 Gateway Timeout = o backend aceitou ou enfileirou, mas travou demorando demais (muito comum em lock/lentidão de Banco de Dados ou API externa)."
    },
    {
      id: "Q04",
      area: "Redes & Borda",
      level: "N2/Pleno",
      scenario: "O time comercial relata que propostas enviadas pelo domínio @empresa.com.br estão caindo na caixa de Spam de clientes Gmail e Microsoft 365 após contratarem um novo sistema CRM externo que dispara e-mails em nome da empresa.",
      question: "Quais registros DNS formam a tríade padrão de segurança e autenticidade de e-mail que precisa ser revisada/configurada para autorizar o novo sistema e evitar spoofing?",
      options: [
        "A, AAAA e PTR apenas.",
        "SPF (autoriza IPs/servidores remetentes), DKIM (assinatura criptográfica da mensagem) e DMARC (política de validação e relatórios).",
        "DHCP, SNMP e NTP na zona reversa.",
        "CNAME apontando a porta 3389 para o servidor Active Directory."
      ],
      correct: 1,
      explanation: "Quando um novo CRM passa a enviar e-mails como @empresa.com.br sem estar incluído no registro TXT do SPF e sem assinar via DKIM, os filtros modernos reprovam na validação DMARC e classificam como spam/spoofing."
    },
    {
      id: "Q05",
      area: "Redes & Borda",
      level: "N1/Júnior",
      scenario: "Em um switch gerenciável Camada 2 puro, o técnico configurou as portas 1 a 12 na VLAN 10 (Financeiro) e as portas 13 a 24 na VLAN 20 (RH). Um servidor de impressão está na VLAN 10.",
      question: "O que é necessário para que os computadores da VLAN 20 consigam imprimir de forma controlada no servidor da VLAN 10, e qual modo de porta deve ser usado no cabo que liga esse switch ao Firewall/Roteador?",
      options: [
        "Basta colocar a mesma máscara 255.255.255.0 nas duas VLANs que o switch Camada 2 faz o roteamento sozinho em porta Access.",
        "É obrigatório realizar Inter-VLAN Routing em um equipamento Camada 3 (Roteador, Firewall ou Switch L3), interligado por uma porta em modo Trunk (802.1Q) carregando as tags das VLANs.",
        "Desativar o protocolo STP no switch para permitir que os pacotes pulem de uma VLAN para outra.",
        "Trocar o cabo UTP Cat6 por um cabo coaxial."
      ],
      correct: 1,
      explanation: "VLANs são domínios de broadcast completamente isolados na Camada 2. Para tráfego cruzar da VLAN 10 para a VLAN 20, ele precisa subir à Camada 3 (Roteador/Firewall/Switch L3). O uplink que carrega múltiplas VLANs marcadas usa padrão IEEE 802.1Q (porta Trunk)."
    },

    {
      id: "Q06",
      area: "Windows, AD & Suporte",
      level: "N1/Júnior",
      scenario: "Uma estação Windows 11 recém-instalada navega perfeitamente na internet, mas falha ao tentar ingressar no domínio corporativo 'corp.industria.intranet' com erro de que o controlador de domínio não pôde ser localizado.",
      snippet: "Servidores DNS configurados na placa:\n   Primário:   8.8.8.8\n   Secundário: 1.1.1.1",
      question: "Por que a falha ocorre e qual é a correção correta em ambiente Active Directory?",
      options: [
        "O Windows 11 não suporta domínios Active Directory locais; é obrigatório migrar para Linux.",
        "Os servidores DNS públicos (Google/Cloudflare) não conhecem os registros SRV privados do domínio interno; a estação deve apontar exclusivamente para os servidores DNS internos (Domain Controllers).",
        "Falta liberar a porta TCP 21 (FTP) no computador local.",
        "É necessário colocar 8.8.8.8 como primário e o IP do Active Directory como secundário para balancear."
      ],
      correct: 1,
      explanation: "Pegadinha clássica na letra D! Nunca misture DNS público com DNS interno na placa da estação: se o primário (8.8.8.8) responder 'NXDOMAIN' (domínio não existe na internet), o Windows NÃO consulta o secundário! As estações devem apontar só para o DNS interno, e o servidor DNS interno faz o encaminhamento (Forwarder) para a internet."
    },
    {
      id: "Q07",
      area: "Windows, AD & Suporte",
      level: "N2/Pleno",
      scenario: "Em um domínio Active Directory, existem políticas de GPO configuradas em diferentes níveis para definir o tempo de bloqueio automático de tela:",
      snippet: "- Política Local da Máquina: 30 minutos\n- GPO vinculada ao Domínio (padrão, sem Enforced): 15 minutos\n- GPO vinculada à OU 'Diretoria' (onde o computador está): 5 minutos",
      question: "Seguindo a ordem padrão de processamento de GPOs no Active Directory, qual tempo efetivo será aplicado ao computador na OU 'Diretoria'?",
      options: [
        "30 minutos, pois a Política Local sempre tem prioridade máxima sobre o Active Directory.",
        "15 minutos, pois regras de nível de Domínio nunca podem ser sobrescritas por OUs.",
        "5 minutos, pois o processamento segue a ordem LSDOU (Local → Site → Domínio → OU), prevalecendo a última política aplicada (OU), já que não há 'Enforced' no Domínio.",
        "50 minutos (soma cumulativa de todas as políticas)."
      ],
      correct: 2,
      explanation: "A ordem **LSDOU** (Local → Site → Domain → Organizational Unit) aplica políticas em sequência; quem roda por último sobrescreve configurações conflitantes anteriores. A exceção ocorre apenas quando uma GPO superior está marcada como *Enforced (Imposta)*."
    },
    {
      id: "Q08",
      area: "Windows, AD & Suporte",
      level: "N1/Júnior",
      scenario: "A pasta D:\\Contratos em um Windows Server foi compartilhada na rede como \\\\srv-arq\\Contratos para a usuária Marina (que pertence apenas ao grupo 'Juridico').",
      snippet: "- Permissão de Compartilhamento (Share) para 'Juridico': Alteração (Leitura e Escrita)\n- Permissão de Segurança Local (NTFS) para 'Juridico': Somente Leitura",
      question: "Quando Marina acessar \\\\srv-arq\\Contratos pela rede a partir de sua estação, qual será sua permissão efetiva?",
      options: [
        "Alteração (Leitura e Escrita), pois pela rede vale apenas a aba Compartilhamento.",
        "Somente Leitura, pois ao cruzar Permissão de Compartilhamento com Permissão NTFS prevalece sempre a MAIS RESTRITIVA entre as duas.",
        "Controle Total automático por estar no mesmo domínio.",
        "Acesso totalmente bloqueado (nem leitura), pois as duas abas precisam ser idênticas para funcionar."
      ],
      correct: 1,
      explanation: "Regra de ouro do Windows Server: dentro de NTFS isoladamente as permissões de múltiplos grupos se somam (exceto Deny explícito), mas no cruzamento **Share × NTFS via rede**, a porta mais estreita limita a passagem — prevalece a **mais restritiva** (Somente Leitura)."
    },
    {
      id: "Q09",
      area: "Windows, AD & Suporte",
      level: "N2/Pleno",
      scenario: "Um notebook corporativo voltou do conserto com a bateria da placa-mãe (CMOS) trocada, exibindo data de 01/01/2021. Ao tentar logar no domínio com cabo de rede conectado, a autenticação falha.",
      question: "Qual protocolo de autenticação do Active Directory rejeita o login devido à grande diferença de horário e por qual motivo?",
      options: [
        "Protocolo DHCP, que exige relógios idênticos com precisão de microssegundos para entregar IP.",
        "Protocolo Kerberos, que possui tolerância padrão máxima de 5 minutos de diferença de relógio (Clock Skew) entre cliente e Domain Controller para evitar ataques de repetição (Replay Attacks).",
        "Protocolo ICMP, que bloqueia pacotes com data retroativa.",
        "Protocolo POP3 da placa-mãe."
      ],
      correct: 1,
      explanation: "O Kerberos emite tickets com carimbo de tempo criptografado. Se o relógio diferir mais de 5 minutos (padrão AD) do KDC (Domain Controller), o ticket é rejeitado como possível tentativa de Replay Attack. Por isso o **NTP (porta 123 UDP)** é crítico em redes corporativas!"
    },
    {
      id: "Q10",
      area: "Windows, AD & Suporte",
      level: "N2/Pleno",
      scenario: "A conta de um gerente bloqueia no Active Directory a cada 15 minutos, mesmo após ele trocar a senha no notebook principal. Você acessa o Visualizador de Eventos de Segurança do Domain Controller.",
      question: "Qual Event ID identifica especificamente o evento de 'Conta de usuário bloqueada' (mostrando o nome da máquina de origem do bloqueio)?",
      options: [
        "Event ID 4740 (complementado por falhas de logon Event ID 4625).",
        "Event ID 404.",
        "Event ID 127001.",
        "Event ID 8080."
      ],
      correct: 0,
      explanation: "No Security Log do Domain Controller (especialmente o PDC Emulator): **4624** = Logon bem-sucedido; **4625** = Falha de logon; **4740** = Conta de usuário bloqueada (o campo 'Caller Computer Name' revela qual desktop/servidor/sessão RDP antiga está mandando a senha velha!)."
    },

    {
      id: "Q11",
      area: "Linux & Storage",
      level: "N2/Pleno",
      scenario: "Uma aplicação em um servidor Ubuntu Linux parou de gravar arquivos retornando 'OSError: [Errno 28] No space left on device'. Você roda 'df -h' e se surpreende com o resultado:",
      snippet: "$ df -h /\nFilesystem      Size  Used Avail Use% Mounted on\n/dev/nvme0n1p1   80G   31G   46G  41% /",
      question: "Sabendo que ainda há 46 GB livres em blocos e a partição não está em somente leitura, qual verificação imediata explica esse erro clássico no Linux?",
      options: [
        "Executar 'df -i' para verificar se houve esgotamento de 100% dos Inodes da partição causado por milhões de arquivos minúsculos.",
        "Formatar o servidor, pois o comando 'df -h' não funciona em discos NVMe.",
        "Trocar o cabo HDMI do servidor.",
        "Aplicar 'chmod 777 /' recursivamente na raiz do sistema."
      ],
      correct: 0,
      explanation: "Em sistemas de arquivos como ext4, cada arquivo consome 1 Inode da tabela criada na formatação. Filas de e-mail, sessões antigas ou caches que geram milhões de arquivos de 1 KB esgotam 100% dos Inodes (`IUse% = 100%` no `df -i`) mesmo com metade do disco livre em GB!"
    },
    {
      id: "Q12",
      area: "Linux & Storage",
      level: "N1/Júnior",
      scenario: "Você criou um script de backup `/opt/scripts/backup.sh` que contém rotinas administrativas. Ele deve poder ser lido, alterado e executado pelo usuário dono, lido e executado pelo grupo da equipe de infra, e NÃO deve ter nenhum acesso para 'outros' usuários do sistema.",
      question: "Qual comando Linux aplica exatamente essa permissão octal?",
      options: [
        "chmod 777 /opt/scripts/backup.sh",
        "chmod 750 /opt/scripts/backup.sh",
        "chmod 644 /opt/scripts/backup.sh",
        "chown 755 /opt/scripts/backup.sh"
      ],
      correct: 1,
      explanation: "Soma octal: `r=4`, `w=2`, `x=1`. Dono (`rwx` = 4+2+1 = **7**), Grupo (`r-x` = 4+0+1 = **5**), Outros (`---` = **0**) → **`chmod 750`**."
    },
    {
      id: "Q13",
      area: "Linux & Storage",
      level: "N2/Pleno",
      scenario: "Um processo de worker Python (`PID 18420`) precisa ser encerrado em produção. Um estagiário sugere usar sempre `kill -9 18420` diretamente para qualquer processo.",
      question: "Por que a boa prática de administração Linux recomenda tentar `kill 18420` (`SIGTERM / 15`) antes de apelar para `kill -9 18420` (`SIGKILL / 9`)?",
      options: [
        "Porque o sinal 15 (SIGTERM) permite que a aplicação capture o sinal, finalize transações em andamento, feche conexões com o banco e saia de forma limpa (Graceful Shutdown), enquanto o sinal 9 (SIGKILL) mata o processo abruptamente no kernel sem chance de limpeza.",
        "Porque `kill -9` reinicia o servidor físico inteiro automaticamente.",
        "Porque `kill -15` apaga o binário do disco e `kill -9` apenas pausa.",
        "Não há nenhuma diferença técnica entre os sinais 15 e 9 no kernel Linux."
      ],
      correct: 0,
      explanation: "Isso vale tanto para servidores Linux quanto para Kubernetes (quando um Pod termina, o K8s envia `SIGTERM`, aguarda o `terminationGracePeriodSeconds` e só depois manda `SIGKILL`). Matar banco ou worker com `-9` de primeira pode deixar locks presos e arquivos corrompidos."
    },
    {
      id: "Q14",
      area: "Linux & Storage",
      level: "N2/Pleno",
      scenario: "Para hospedar o banco de dados transacional principal da empresa (alta exigência de leitura e escrita aleatória — IOPS — e alta disponibilidade), o arquiteto adquiriu 6 discos NVMe Enterprise de 4 TB cada.",
      question: "Comparando RAID 5, RAID 6 e RAID 10 com esses 6 discos de 4 TB, qual afirmação está tecnicamente CORRETA?",
      options: [
        "Em RAID 0 teríamos 24 TB úteis e tolerância à falha de até 3 discos simultâneos.",
        "Em RAID 10 teríamos 12 TB úteis (50%), excelente performance de escrita sem penalidade de cálculo de paridade e tolerância à perda de 1 disco em cada par espelhado; já em RAID 6 teríamos 16 TB úteis (N-2) suportando falha de quaisquer 2 discos.",
        "Em RAID 5 teríamos 24 TB úteis e proteção garantida contra exclusão acidental de tabelas SQL e ataques de Ransomware.",
        "RAID 10 só pode ser montado com número ímpar de discos."
      ],
      correct: 1,
      explanation: "Com 6 discos de 4 TB (24 TB brutos): RAID 5 = (6-1)×4 = 20 TB úteis (tolera 1 disco); RAID 6 = (6-2)×4 = 16 TB úteis (dupla paridade, tolera quaisquer 2 discos); RAID 10 = 50% = 12 TB úteis, entregando o melhor desempenho de escrita (IOPS) para bancos de dados!"
    },
    {
      id: "Q15",
      area: "Linux & Storage",
      level: "N2/Pleno",
      scenario: "A diretoria definiu para o sistema ERP os seguintes requisitos de continuidade de negócios: perda máxima aceitável de dados = 15 minutos; tempo máximo que o sistema pode ficar fora do ar após um desastre = 2 horas.",
      question: "Como esses dois indicadores são chamados respectivamente na engenharia de Backup e Disaster Recovery?",
      options: [
        "SLA = 15 minutos e VLAN = 2 horas.",
        "RPO (Recovery Point Objective) = 15 minutos e RTO (Recovery Time Objective) = 2 horas.",
        "RTO = 15 minutos e RPO = 2 horas.",
        "MTTD = 15 minutos e DHCP = 2 horas."
      ],
      correct: 1,
      explanation: "**RPO (Point)** olha para a *quantidade/tempo de dados* que podem ser perdidos (exige backups/replicação de logs a cada <= 15 min). **RTO (Time)** olha para o *tempo de indisponibilidade* até restaurar a operação em até 2 horas."
    },

    {
      id: "Q16",
      area: "Cloud & DevOps",
      level: "N2/Pleno",
      scenario: "Em uma arquitetura AWS VPC padrão de produção, você possui um Application Load Balancer (ALB), servidores de aplicação em containers e um banco de dados relacional RDS PostgreSQL.",
      question: "Qual é o posicionamento correto de rede e segurança seguindo boas práticas de Cloud?",
      options: [
        "Colocar o banco RDS na Subnet Pública com porta 5432 aberta para 0.0.0.0/0 para facilitar o acesso dos desenvolvedores de casa.",
        "Posicionar o Load Balancer na Subnet Pública e manter os servidores de aplicação e o banco RDS em Subnets Privadas (sem IP público), usando Security Group no RDS que aceite tráfego na porta 5432 exclusivamente vindo do Security Group da aplicação.",
        "Desativar todos os Security Groups, pois a nuvem já criptografa os pacotes automaticamente.",
        "Colocar tudo em uma única Zona de Disponibilidade (Single-AZ) para reduzir a latência a zero e garantir 99,999% de SLA."
      ],
      correct: 1,
      explanation: "Defesa em profundidade na nuvem: apenas a camada de borda (ALB/CDN) fica exposta na Subnet Pública. Aplicações e bancos ficam isolados em Subnets Privadas distribuídas em múltiplas AZs, com Security Groups encadeados pelo menor privilégio."
    },
    {
      id: "Q17",
      area: "Cloud & DevOps",
      level: "DevOps/SRE",
      scenario: "Um desenvolvedor escreveu um Dockerfile que instala um serviço web rodando em background (`nginx` sem `daemon off;`) e termina o script. Ao rodar `docker run -d minha-imagem`, o container aparece imediatamente como `Exited (0)` no `docker ps -a`.",
      question: "Por que o container encerrou imediatamente sem erro?",
      options: [
        "Porque o Docker exige no mínimo 16 GB de RAM dedicados para cada container Nginx.",
        "Porque o ciclo de vida de um container está atrelado ao seu processo principal (PID 1): quando o comando inicial passa para segundo plano e encerra, o container entende que a tarefa terminou e desliga. O processo deve rodar em primeiro plano (foreground).",
        "Porque imagens baseadas em Linux não funcionam em modo `-d` (detached).",
        "Porque faltou instalar um Hypervisor VMware dentro do Dockerfile."
      ],
      correct: 1,
      explanation: "Diferente de uma VM (que roda um systemd completo com dezenas de serviços), um container isola um processo principal (PID 1). Por isso usamos `nginx -g 'daemon off;'` para manter o processo vivo em foreground!"
    },
    {
      id: "Q18",
      area: "Cloud & DevOps",
      level: "DevOps/SRE",
      scenario: "Sua equipe gerencia toda a infraestrutura AWS usando Terraform. Durante um plantão de madrugada, um analista entrou manualmente no console web da AWS e alterou regras de um Security Group e o tamanho de uma instância EC2 sem atualizar o repositório Git.",
      question: "Qual fenômeno essa alteração manual criou e o que acontecerá no próximo `terraform apply` da esteira CI/CD?",
      options: [
        "Criou um Configuration Drift (desvio entre a nuvem real e o código/state declarativo); no próximo `terraform plan/apply`, o Terraform tentará reverter as mudanças manuais para restaurar o estado declarado no Git.",
        "O Terraform detecta cliques humanos e cria automaticamente um Pull Request no GitHub com o nome do analista.",
        "O arquivo `terraform.tfstate` é apagado automaticamente pela AWS por medida de segurança.",
        "Não acontece nada, pois o Terraform só lê recursos na criação inicial e nunca mais compara estados."
      ],
      correct: 0,
      explanation: "Em ambientes IaC, o Git é a fonte única da verdade. Mudanças manuais geram **Configuration Drift**: na próxima execução automatizada, o Terraform enxergará a divergência e desfará o ajuste manual (podendo derrubar novamente o que o plantonista achou que tinha 'resolvido')."
    },
    {
      id: "Q19",
      area: "Cloud & DevOps",
      level: "DevOps/SRE",
      scenario: "No Kubernetes, um microsserviço Java leva cerca de 35 segundos aquecendo cache antes de conseguir responder requisições HTTP, e às vezes sofre deadlocks internos onde o processo continua aberto mas para de responder.",
      question: "Como devem atuar em conjunto as Probes do Kubernetes para evitar enviar tráfego cedo demais E recuperar o container caso ele trave depois?",
      options: [
        "Usar apenas Liveness Probe com timeout de 1 segundo desde o instante zero para matar o Pod a cada 1 segundo.",
        "Configurar Startup/Readiness Probe para só liberar o Pod no Service (receber tráfego de clientes) quando estiver 100% pronto, e Liveness Probe para reiniciar o container apenas se ele parar de responder após já ter iniciado.",
        "Desativar Services e acessar os Pods pelo endereço MAC da placa física.",
        "Reiniciar o Worker Node inteiro via cron a cada 5 minutos."
      ],
      correct: 1,
      explanation: "Se você configurar uma Liveness Probe agressiva sem Startup/initialDelay suficiente em um app lento para subir, o Kubelet mata o container antes dos 35s eternamente (gerando `CrashLoopBackOff` autoinfligido!). **Readiness** controla tráfego; **Liveness** reinicia processo travado."
    },
    {
      id: "Q20",
      area: "Cloud & DevOps",
      level: "DevOps/SRE",
      scenario: "Ao investigar um Pod que está reiniciando no Kubernetes, você executa `kubectl describe pod api-pagamentos-7f8b9` e encontra o seguinte trecho:",
      snippet: "State:          Waiting\n  Reason:       CrashLoopBackOff\nLast State:     Terminated\n  Reason:       OOMKilled\n  Exit Code:    137",
      question: "O que indica exatamente `Reason: OOMKilled` com `Exit Code: 137`?",
      options: [
        "Erro de sintaxe na configuração DNS do Ingress Controller.",
        "O container ultrapassou o limite de memória RAM (`resources.limits.memory`) definido no manifesto (ou esgotou a RAM do Node) e foi encerrado pelo Out-Of-Memory Killer do kernel Linux (128 + sinal 9 SIGKILL = 137).",
        "A imagem não foi encontrada no Docker Hub (erro de autenticação).",
        "O certificado TLS do cluster Kubernetes venceu."
      ],
      correct: 1,
      explanation: "No Linux/Containers, `Exit Code 137` = `128 + 9 (SIGKILL)`. Acompanhado de `OOMKilled`, confirma que o cgroup atingiu o teto de memória configurada. Ação: investigar possível *memory leak* no app e/ou ajustar `resources.limits.memory`."
    },

    {
      id: "Q21",
      area: "Segurança & SRE/ITIL",
      level: "N1/Júnior",
      scenario: "Uma analista do financeiro liga para o Service Desk relatando que uma janela vermelha abriu em sua tela exigindo pagamento em Bitcoin e os arquivos da sua área de trabalho estão mudando de nome para `.locked`.",
      question: "Qual deve ser a PRIMEIRA ação imediata orientada/executada pelo suporte técnico?",
      options: [
        "Conectar um HD externo USB com o backup da empresa na máquina dela para copiar os arquivos que ainda restam.",
        "Isolar imediatamente a estação da rede (desconectar o cabo RJ45, desligar o Wi-Fi e cortar VPN/porta do switch) e acionar o time de Segurança da Informação.",
        "Pedir para a usuária reiniciar a máquina 3 vezes e continuar trabalhando.",
        "Dar permissão de Administrador de Domínio para a usuária tentar encerrar o processo."
      ],
      correct: 1,
      explanation: "Em ataque de Ransomware ativo, cada segundo conectado à rede permite que o malware criptografe pastas compartilhadas nos servidores (SMB) e se propague lateralmente. Contenção de rede imediata é sempre o Passo 1!"
    },
    {
      id: "Q22",
      area: "Segurança & SRE/ITIL",
      level: "N2/Pleno",
      scenario: "Na central de serviços baseada em ITIL 4, chegaram três registros simultâneos: (1) O sistema de checkout do e-commerce parou de processar vendas; (2) O RH pediu criação de acesso para um estagiário que começa na próxima segunda; (3) O time de engenharia abriu investigação para descobrir a causa raiz de vazamentos de memória que ocorrem todo fim de mês.",
      question: "Como cada um desses três registros é classificado respectivamente na ITIL?",
      options: [
        "(1) Problema, (2) Incidente, (3) Requisição de Serviço.",
        "(1) Incidente, (2) Requisição de Serviço, (3) Problema.",
        "(1) Mudança Padrão, (2) Problema, (3) Incidente.",
        "Todos os três são classificados como Incidentes Críticos P1."
      ],
      correct: 1,
      explanation: "(1) Interrupção não planejada de serviço = **Incidente** (foco: restaurar rápido); (2) Solicitação padrão planejada do catálogo = **Requisição de Serviço**; (3) Investigação da causa raiz de falhas recorrentes = **Problema**."
    },
    {
      id: "Q23",
      area: "Segurança & SRE/ITIL",
      level: "DevOps/SRE",
      scenario: "O time de SRE definiu que o objetivo interno de disponibilidade da API de pagamentos é de 99,9% no mês (permitindo ~43 minutos de indisponibilidade mensal), enquanto o contrato comercial assinado com os clientes prevê multa caso caia abaixo de 99,5%. Hoje a medição real nos últimos 30 dias aponta 99,94%.",
      question: "Nessa descrição, o que representam respectivamente os valores 99,94% (medição real), 99,9% (meta interna) e 99,5% (contrato com multa), além dos 43 minutos permitidos?",
      options: [
        "SLI = 99,94%, SLO = 99,9%, SLA = 99,5%, e os ~43 minutos representam o Error Budget (Orçamento de Erros).",
        "SLA = 99,94%, SLI = 99,9%, SLO = 99,5%, e os 43 minutos são o RPO.",
        "RTO = 99,94%, RPO = 99,9%, MTTR = 99,5%.",
        "Todos são sinônimos exatos na engenharia SRE."
      ],
      correct: 0,
      explanation: "**SLI (Indicator)** é a métrica real medida (99,94%); **SLO (Objective)** é a meta interna mais rígida (99,9%) que guia o **Error Budget** (100% - 99,9% = 0,1% ≈ 43,2 min/mês); **SLA (Agreement)** é o compromisso contratual externo com consequências financeiras (99,5%)."
    },
    {
      id: "Q24",
      area: "Segurança & SRE/ITIL",
      level: "DevOps/SRE",
      scenario: "Ao estruturar um dashboard no Grafana para monitorar um novo microsserviço crítico seguindo a metodologia do livro Site Reliability Engineering (Google SRE), o arquiteto pede que você exiba os '4 Golden Signals' (Quatro Sinais de Ouro).",
      question: "Quais são exatamente os 4 Golden Signals?",
      options: [
        "Temperatura do Rack, Velocidade do Cooler, Voltagem da Fonte e Nível de Toner.",
        "Latência (tempo de resposta), Tráfego (volume de demanda), Erros (taxa de falhas) e Saturação (quão próximo do limite estão os recursos).",
        "Quantidade de Commits, Linhas de Código, Número de Reuniões e Tickets Fechados.",
        "Ping, Traceroute, Whois e Telnet."
      ],
      correct: 1,
      explanation: "Os **4 Golden Signals** (Latência, Tráfego, Erros e Saturação) oferecem a visão mais completa da saúde real de um serviço distribuído sob a ótica tanto do usuário quanto da capacidade de infraestrutura."
    }
  ],

  terminalChallenges: [
    {
      id: "T01",
      title: "Missão 01 • SSH Recusando Chave Privada",
      badge: "Linux & Segurança",
      ticket: "Você precisa acessar um servidor de produção via SSH usando a chave `prod_key.pem`, mas o terminal bloqueou a conexão:",
      terminalPrompt: "$ ssh -i prod_key.pem ubuntu@10.20.1.50\n@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@\n@         WARNING: UNPROTECTED PRIVATE KEY FILE!          @\n@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@\nPermissions 0644 for 'prod_key.pem' are too open.\nIt is required that your private key files are NOT accessible by others.\nLoad key \"prod_key.pem\": bad permissions",
      choices: [
        { cmd: "chmod 777 prod_key.pem", ok: false, out: "Permissions 0777 for 'prod_key.pem' are too open! Você expôs a chave privada para TODOS os usuários do sistema (falha grave de segurança)." },
        { cmd: "chmod 600 prod_key.pem", ok: true, out: "$ chmod 600 prod_key.pem\n$ ssh -i prod_key.pem ubuntu@10.20.1.50\nWelcome to Ubuntu 24.04 LTS! Conexão estabelecida com segurança (apenas o dono lê/escreve na chave)." },
        { cmd: "chown nobody:nogroup prod_key.pem", ok: false, out: "Operation not permitted / Você removeria a posse da sua própria chave sem corrigir o modo 0644." },
        { cmd: "ufw disable", ok: false, out: "O erro não é de firewall local — o próprio cliente OpenSSH abortou antes de conectar por permissão insegura no arquivo." }
      ]
    },
    {
      id: "T02",
      title: "Missão 02 • Disco 'Cheio' com 50 GB Livres",
      badge: "Linux Troubleshooting",
      ticket: "O Nginx parou de criar arquivos temporários com `No space left on device`. Você já rodou `df -h` e viu apenas 38% de uso (50 GB livres)!",
      terminalPrompt: "$ touch /var/tmp/teste.txt\ntouch: cannot touch '/var/tmp/teste.txt': No space left on device\n$ df -h /\nFilesystem      Size  Used Avail Use% Mounted on\n/dev/sda1        80G   30G   50G  38% /",
      choices: [
        { cmd: "df -i /", ok: true, out: "$ df -i /\nFilesystem      Inodes   IUsed   IFree IUse% Mounted on\n/dev/sda1      5242880 5242880       0  100% /\n\nBINGO! 100% dos Inodes consumidos por milhões de arquivos minúsculos de cache/sessão!" },
        { cmd: "reboot -f", ok: false, out: "Reiniciar à força não apaga milhões de arquivos persistentes em disco e ainda arrisca o servidor não conseguir criar sockets/PIDs no boot!" },
        { cmd: "free -m", ok: false, out: "Memória RAM não causa erro 'No space left on device' ao criar arquivo com touch no disco." },
        { cmd: "ipconfig /flushdns", ok: false, out: "Comando de DNS do Windows — irrelevante para sistema de arquivos Linux." }
      ]
    },
    {
      id: "T03",
      title: "Missão 03 • Deploy Novo Derrubou a API no Kubernetes",
      badge: "Kubernetes & SRE",
      ticket: "Dois minutos após o deploy da versão `v2.4.0` no Deployment `checkout-api`, os alertas de HTTP 500 dispararam e clientes não conseguem pagar!",
      terminalPrompt: "$ kubectl get pods -l app=checkout-api\nNAME                            READY   STATUS             RESTARTS      AGE\ncheckout-api-6d9f8b7c4-2k9lm    0/1     CrashLoopBackOff   4 (18s ago)   2m\ncheckout-api-6d9f8b7c4-9x4pq    0/1     CrashLoopBackOff   4 (15s ago)   2m",
      choices: [
        { cmd: "kubectl delete namespace production", ok: false, out: "CATÁSTROFE! Apagar o namespace inteiro destruiria todos os serviços, secrets e configurações da produção!" },
        { cmd: "kubectl rollout undo deployment/checkout-api", ok: true, out: "$ kubectl rollout undo deployment/checkout-api\ndeployment.apps/checkout-api rolled back\n\nPods da revisão estável anterior (v2.3.9) em Running 1/1 em 12 segundos! MTTR mínimo garantido; agora analise os logs do bug sem impacto ao cliente." },
        { cmd: "docker system prune -a", ok: false, out: "Limpar imagens locais na sua máquina não reverte um Deployment quebrado no cluster Kubernetes." },
        { cmd: "kubectl scale deployment/checkout-api --replicas=20", ok: false, out: "Escalar de 2 para 20 réplicas quebradas só criará 20 Pods em CrashLoopBackOff!" }
      ]
    },
    {
      id: "T04",
      title: "Missão 04 • Descobrir o Erro Antes do Crash no Pod",
      badge: "Kubernetes Logs",
      ticket: "Um Pod worker reiniciou há 5 segundos e agora subiu temporariamente, mas você precisa ver a exceção exata que matou a instância ANTERIOR dele.",
      terminalPrompt: "$ kubectl get pod worker-nfe-59b7c-xt82z\nNAME                     READY   STATUS    RESTARTS      AGE\nworker-nfe-59b7c-xt82z   1/1     Running   6 (5s ago)    14m",
      choices: [
        { cmd: "kubectl logs worker-nfe-59b7c-xt82z --previous", ok: true, out: "$ kubectl logs worker-nfe-59b7c-xt82z --previous\nFATAL ERROR: Connection pool timeout to RDS postgres:5432 after 5000ms\nProcess exited with code 1\n\nExcelente! A flag --previous captura exatamente o stdout/stderr do container que acabou de morrer." },
        { cmd: "kubectl get nodes", ok: false, out: "Lista apenas o status dos Worker Nodes do cluster, não os logs internos da aplicação." },
        { cmd: "ping worker-nfe-59b7c-xt82z", ok: false, out: "Nome de Pod não resolve via ping ICMP fora do cluster nem mostra stack trace do crash." },
        { cmd: "terraform init", ok: false, out: "Comando de inicialização de providers Terraform — não inspeciona logs de runtime no K8s." }
      ]
    },
    {
      id: "T05",
      title: "Missão 05 • Servidor Responde Ping, Mas Site HTTPS Não Abre",
      badge: "Redes & Firewall",
      ticket: "Um analista júnior garantiu que 'a rede está 100% liberada porque o ping responde', mas os clientes recebem Connection Timed Out ao abrir `https://portal.empresa.com` (IP `10.10.50.25`).",
      terminalPrompt: "PS C:\\> ping 10.10.50.25 -n 2\nResposta de 10.10.50.25: bytes=32 tempo=2ms TTL=63\n\n# Agora precisamos provar na estação Windows se a PORTA TCP do HTTPS está aberta ou filtrada:",
      choices: [
        { cmd: "Test-NetConnection 10.10.50.25 -Port 443", ok: true, out: "PS C:\\> Test-NetConnection 10.10.50.25 -Port 443\nComputerName     : 10.10.50.25\nRemotePort       : 443\nPingSucceeded    : True\nTcpTestSucceeded : False\n\nProvado! ICMP (ping) passa, mas a porta TCP 443 está bloqueada no Firewall/Security Group ou o serviço HTTPS está parado!" },
        { cmd: "ipconfig /release", ok: false, out: "Isso derrubaria o IP da sua própria máquina sem testar a porta 443 do servidor." },
        { cmd: "gpupdate /force", ok: false, out: "Atualiza políticas do Active Directory local, não testa conectividade de porta TCP." },
        { cmd: "chkdsk C: /f", ok: false, out: "Verifica erros de disco local, sem relação com porta TCP remota." }
      ]
    },
    {
      id: "T06",
      title: "Missão 06 • GPO Nova Não Aplicou na Estação do Financeiro",
      badge: "Active Directory",
      ticket: "Você acabou de vincular uma GPO mapeando a unidade `M:` para a OU Financeiro. O usuário ainda não vê a unidade e você quer aplicar imediatamente e auditar quais GPOs chegaram.",
      terminalPrompt: "C:\\Users\\ana.silva> net use\nNão há entradas na lista.",
      choices: [
        { cmd: "gpupdate /force && gpresult /r", ok: true, out: "Atualizando diretiva... A atualização da Diretiva de Computador e de Usuário foi concluída com êxito.\n\nObjetos de Diretiva de Grupo Aplicados:\n    GPO_Mapear_Financeiro\n    Default Domain Policy\n\nPerfeito! Forçou a atualização imediata e auditou a aplicação." },
        { cmd: "format D: /q", ok: false, out: "Jamais! Isso formataria uma partição local." },
        { cmd: "nslookup 8.8.8.8", ok: false, out: "Apenas consulta o DNS reverso do Google, não atualiza políticas de grupo do AD." },
        { cmd: "systemctl daemon-reload", ok: false, out: "Comando do systemd no Linux — estamos em uma estação Windows no Active Directory." }
      ]
    },
    {
      id: "T07",
      title: "Missão 07 • Descobrir Qual Processo Roubou a Porta 8080",
      badge: "Linux & Processos",
      ticket: "Ao tentar subir um serviço Java na porta `8080`, ele falha com `Address already in use`. Descubra imediatamente no Linux qual processo e PID está ocupando a porta TCP `8080`.",
      terminalPrompt: "$ systemctl start app-faturamento\nERROR: Bind failed: port 8080: Address already in use",
      choices: [
        { cmd: "ss -tulnp | grep :8080", ok: true, out: "$ ss -tulnp | grep :8080\ntcp   LISTEN 0  128  0.0.0.0:8080  0.0.0.0:*  users:((\"python3\",pid=4192,fd=3))\n\nAchou na mosca! Um script python3 de teste (PID 4192) estava ocupando a porta 8080." },
        { cmd: "uname -a", ok: false, out: "Mostra apenas a versão do Kernel Linux instalado." },
        { cmd: "cat /etc/resolv.conf", ok: false, out: "Mostra apenas os servidores DNS configurados no host." },
        { cmd: "chmod +x 8080", ok: false, out: "Tenta alterar permissão de um arquivo chamado '8080', não inspeciona sockets TCP." }
      ]
    },
    {
      id: "T08",
      title: "Missão 08 • Validar Mudanças na Nuvem Antes de Aplicar (IaC)",
      badge: "Terraform & Cloud",
      ticket: "Um colega alterou arquivos `.tf` do banco de produção. Antes de aplicar qualquer coisa na AWS, qual comando você DEVE rodar para inspecionar se algum recurso crítico seria destruído (`destroy`)?",
      terminalPrompt: "$ cd infra/prod-rds/\n$ ls\nmain.tf  variables.tf  outputs.tf  backend.tf",
      choices: [
        { cmd: "terraform destroy -auto-approve", ok: false, out: "DESASTRE TOTAL! Você apagaria toda a infraestrutura e o banco de produção sem confirmação!" },
        { cmd: "terraform apply -auto-approve", ok: false, out: "Alto risco! Pular a revisão aplicando `-auto-approve` às cegas em produção pode recriar/destruir um banco caso um parâmetro imutável tenha mudado." },
        { cmd: "terraform plan", ok: true, out: "$ terraform plan\nPlan: 1 to add, 1 to change, 0 to destroy.\n\nSegurança total! O plan compara o código com o Remote State e confirma 0 destruições antes de pedir aprovação." },
        { cmd: "git push --force origin main", ok: false, out: "Reescreveria o histórico do Git à força sem inspecionar o plano do Terraform." }
      ]
    }
  ]
};
