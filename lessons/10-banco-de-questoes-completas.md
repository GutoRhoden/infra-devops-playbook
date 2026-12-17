# Lesson 10 — Caderno Completo de Prova: 30 Questões Comentadas + 5 Estudos de Caso Discursivos

> **Visão do Professor:** Este é o seu caderno definitivo de revisão antes da avaliação técnica. As questões abaixo simulam o nível real cobrado em processos seletivos de **Suporte Técnico (N1/N2)**, **Analista de Infraestrutura (Júnior/Pleno)** e **DevOps / Cloud Júnior-Pleno**, seguidas de **5 questões abertas (estudos de caso)** com modelo de resposta nota máxima.

---

## Parte 1 — Redes, Sub-redes, DNS e Borda (Questões 01 a 05)

**01.** Um computador na VLAN de Vendas apresenta `IP: 169.254.12.90` e `Máscara: 255.255.0.0`. Os demais computadores da mesma sala funcionam normalmente na faixa `10.10.20.0/24`. Qual hipótese explica o problema dessa máquina isolada?
- A) Servidor DNS externo fora do ar
- B) Porta específica do switch configurada na VLAN errada (sem DHCP/Relay) ou falha local na requisição DHCP dessa estação
- C) Certificado SSL vencido no navegador Chrome
- D) Conflito de porta TCP 443

<details><summary><strong>Gabarito Comentado 01</strong></summary>

**B.** Como os colegas ao lado pegam IP normal na VLAN correta, o servidor DHCP central está vivo! O problema é isolado na comunicação Camada 2/3 dessa porta do switch (ex.: porta esquecida em VLAN sem DHCP) ou pilha local (teste `ipconfig /release` e `ipconfig /renew`).
</details>

---

**02.** Quantos endereços IPv4 utilizáveis para hosts existem em uma sub-rede `172.16.40.0/26` e qual é sua máscara decimal?
- A) 254 hosts (`255.255.255.0`)
- B) 126 hosts (`255.255.255.128`)
- C) 62 hosts (`255.255.255.192`)
- D) 30 hosts (`255.255.255.224`)

<details><summary><strong>Gabarito Comentado 02</strong></summary>

**C.** Em `/26`, sobram $32 - 26 = 6$ bits para host. Total de endereços = $2^6 = 64$. Subtraindo 1 endereço de Rede (`.0`) e 1 de Broadcast (`.63`), restam **62 hosts utilizáveis** (`.1` a `.62`), com máscara `255.255.255.192`.
</details>

---

**03.** Um servidor responde ao comando `ping 10.0.5.40`, porém os clientes não conseguem abrir o sistema web em `https://10.0.5.40`. Qual é a explicação técnica correta?
- A) Se o `ping` responde, todas as 65.535 portas TCP estão obrigatoriamente abertas
- B) O `ping` usa protocolo ICMP (Camada 3), enquanto o HTTPS usa porta TCP `443` (Camada 4/7), que pode estar bloqueada por Firewall ou com o serviço Web parado
- C) O endereço `10.0.5.40` é um endereço IPv6 inválido
- D) O cabo de rede do servidor está desconectado

<details><summary><strong>Gabarito Comentado 03</strong></summary>

**B.** Responder ICMP prova apenas conectividade IP até o host. É indispensável testar a porta TCP `443` (`Test-NetConnection -Port 443` ou `nc -zv`) e checar se o daemon web (`nginx`/`apache`/`iis`) está ativo.
</details>

---

**04.** Qual conjunto de registros DNS protege um domínio corporativo contra falsificação de remetente de e-mail (*e-mail spoofing*) e melhora a entregabilidade?
- A) `SPF`, `DKIM` e `DMARC`
- B) `A`, `AAAA` e `CNAME`
- C) `DHCP`, `ARP` e `NAT`
- D) `RDP`, `SSH` e `FTP`

<details><summary><strong>Gabarito Comentado 04</strong></summary>

**A.** `SPF` lista servidores autorizados a enviar; `DKIM` assina criptograficamente o cabeçalho; `DMARC` instrui o destinatário a colocar em quarentena/rejeitar falhas e envia relatórios.
</details>

---

**05.** Qual é a diferença técnica entre `HTTP 401` e `HTTP 403`, e entre `HTTP 502` e `HTTP 504`?
- A) São todos erros de cabo desconectado
- B) `401` = não autenticado / `403` = autenticado porém sem permissão; `502` = resposta inválida/conexão recusada pelo backend atrás do proxy / `504` = backend demorou além do tempo limite (timeout)
- C) `401` e `403` são erros de servidor; `502` e `504` são erros de digitação do usuário
- D) `504` significa sucesso com cache

<details><summary><strong>Gabarito Comentado 05</strong></summary>

**B.** Dominar esses quatro códigos resolve metade das questões de troubleshooting web e APIs em arquitetura de microsserviços.
</details>

---

## Parte 2 — Windows Server, Active Directory e Suporte (Questões 06 a 10)

**06.** Em uma rede com Active Directory (`empresa.local`), o técnico configurou nas estações `DNS Primário: 10.0.0.10` (IP do Domain Controller) e `DNS Secundário: 8.8.8.8`. Por que essa prática causa falhas intermitentes de localização do domínio?
- A) Porque o Windows alterna ou mantém o DNS secundário quando há qualquer atraso no primário; como `8.8.8.8` responde `NXDOMAIN` (domínio interno não existe na internet pública), o cliente aceita a resposta negativa e falha ao acessar recursos do AD
- B) Porque o IP `8.8.8.8` pertence a uma rede privada Classe C
- C) Porque o Active Directory não usa DNS
- D) Porque o Windows só aceita um único servidor DNS

<details><summary><strong>Gabarito Comentado 06</strong></summary>

**A.** Estações de um domínio AD devem usar **apenas** servidores DNS internos (idealmente 2 Domain Controllers internos como primário e secundário). Os próprios servidores DNS internos usam *Forwarders* para resolver sites externos.
</details>

---

**07.** Na hierarquia padrão do Active Directory (sem uso de *Block Inheritance* nem *Enforced*), em qual ordem as GPOs são aplicadas?
- A) OU → Domínio → Site → Local
- B) Local → Site → Domínio → OU (**LSDOU**), prevalecendo a configuração aplicada por último (OU mais próxima do objeto)
- C) Apenas a Default Domain Policy é aplicada
- D) Ordem alfabética do nome da GPO

<details><summary><strong>Gabarito Comentado 07</strong></summary>

**B.** Decore **LSDOU**: Local → Site → Domain → Organizational Unit.
</details>

---

**08.** Um usuário pertence ao grupo `Vendas`. Uma pasta possui Permissão de Compartilhamento `Controle Total` para `Todos`, mas na aba Segurança (`NTFS`) o grupo `Vendas` possui apenas `Leitura e Execução`. Ao tentar apagar um arquivo pela rede, o que acontece?
- A) O arquivo é apagado normalmente devido ao Controle Total no compartilhamento
- B) A operação é negada (`Acesso Negado`), pois entre Compartilhamento e NTFS prevalece a permissão mais restritiva (`Leitura e Execução`)
- C) O servidor reinicia
- D) O arquivo é movido para a nuvem

<details><summary><strong>Gabarito Comentado 08</strong></summary>

**B.** Boa prática corporativa: deixar Compartilhamento em `Usuários Autenticados: Alteração/Controle Total` e controlar toda a granularidade fina via grupos de segurança no **NTFS** (sempre vence a mais restritiva).
</details>

---

**09.** Uma estação que ficou 8 meses desligada no estoque é religada na rede e apresenta ao logar: *"A relação de confiança entre esta estação de trabalho e o domínio primário falhou"*. Qual é a causa e a solução mais limpa?
- A) O disco rígido queimou; deve-se descartar o PC
- B) A senha da conta de computador (renovada automaticamente a cada 30 dias pelo Windows) dessincronizou com o AD; loga-se como Admin Local e executa-se `Test-ComputerSecureChannel -Repair -Credential (Get-Credential)` no PowerShell (ou reingressa-se no domínio)
- C) Falta instalar o Microsoft Office
- D) O monitor está fora de resolução

<details><summary><strong>Gabarito Comentado 09</strong></summary>

**B.** Computadores também possuem conta e senha secreta no AD! `Test-ComputerSecureChannel -Repair` repara o canal seguro em segundos sem precisar reiniciar duas vezes saindo para Workgroup.
</details>

---

**10.** Qual protocolo de autenticação padrão do Active Directory falha quando o relógio da estação está 20 minutos atrasado em relação ao Domain Controller, e qual Event ID registra bloqueio de conta por tentativas inválidas?
- A) Kerberos (limite padrão de 5 min) e Event ID `4740`
- B) Telnet e Event ID `200`
- C) FTP e Event ID `500`
- D) SNMP e Event ID `80`

<details><summary><strong>Gabarito Comentado 10</strong></summary>

**A.** Kerberos exige sincronismo NTP (5 min de tolerância padrão), e o Event ID `4740` no Security Log do DC indica conta bloqueada.
</details>

---

## Parte 3 — Linux, Storage, RAID e Backup (Questões 11 a 15)

**11.** Qual é a diferença prática entre `df -h`, `df -i` e `du -sh /var/*` no Linux?
- A) Todos formatam o disco
- B) `df -h` exibe espaço usado/livre das partições em bytes/GB; `df -i` exibe uso de **Inodes** (quantidade de arquivos); `du -sh /var/*` calcula o tamanho ocupado por cada pasta dentro de `/var`
- C) `df -i` mostra memória RAM e `du` mostra uso de CPU
- D) Só funcionam com servidor desligado

<details><summary><strong>Gabarito Comentado 11</strong></summary>

**B.** Essencial em incidentes de *"No space left on device"*. Dica extra: se `df -h` mostra 100% cheio, mas `du -sh` soma apenas 40%, há um arquivo gigante deletado com `rm` que ainda está aberto por um processo em execução (veja com `lsof +L1`!).
</details>

---

**12.** O que significa a permissão `-rwxr-x---` em um arquivo Linux e qual comando octal a define?
- A) `chmod 777` (todos podem tudo)
- B) `chmod 750` (Dono lê/escreve/executa = 7; Grupo lê/executa = 5; Outros sem nenhum acesso = 0)
- C) `chmod 644`
- D) `chmod 400`

<details><summary><strong>Gabarito Comentado 12</strong></summary>

**B.** `rwx` (4+2+1=7), `r-x` (4+0+1=5), `---` (0) → `750`.
</details>

---

**13.** Um servidor possui 6 discos SSD de 2 TB cada (12 TB brutos). Qual será a capacidade líquida utilizável e quantos discos podem queimar simultaneamente sem perda de dados em **RAID 5** vs. **RAID 6**?
- A) RAID 5 = 10 TB (suporta 1 falha); RAID 6 = 8 TB (suporta quaisquer 2 falhas simultâneas)
- B) RAID 5 = 12 TB (suporta 3 falhas); RAID 6 = 12 TB (suporta 6 falhas)
- C) RAID 5 = 6 TB; RAID 6 = 2 TB
- D) Ambos perdem todos os dados se 1 único disco falhar

<details><summary><strong>Gabarito Comentado 13</strong></summary>

**A.** RAID 5 usa $(N-1) = 5 \times 2\text{ TB} = 10\text{ TB}$ (1 disco equivalente de paridade). RAID 6 usa $(N-2) = 4 \times 2\text{ TB} = 8\text{ TB}$ (dupla paridade, sobrevivendo até à falha de um segundo disco durante o rebuild!).
</details>

---

**14.** Uma empresa faz **Backup Full** todo domingo às 02h e **Backup Diferencial** de segunda a sábado às 02h. Se o servidor queimar na quinta-feira às 10h, de quais arquivos de backup o analista precisará para restaurar até quinta às 02h?
- A) Apenas do Full de domingo + o último Diferencial (de quinta às 02h)
- B) Do Full de domingo + todos os backups de segunda, terça, quarta e quinta em sequência
- C) Apenas do arquivo de quinta, sem precisar do Full
- D) Não é possível restaurar

<details><summary><strong>Gabarito Comentado 14</strong></summary>

**A.** O backup **Diferencial** acumula tudo o que mudou desde o último *Full* (restauração rápida com 2 peças: último Full + último Diferencial). Já o **Incremental** exigiria o Full + *todos* os incrementais da semana em ordem (letra B).
</details>

---

**15.** Na regra moderna de backup **3-2-1-1-0**, o que representam os dois últimos dígitos (`1` e `0`) adicionados recentemente por causa da epidemia de Ransomware?
- A) 1 servidor desligado e 0 usuários na rede
- B) **1** cópia **imutável ou offline (air-gapped)** que nem mesmo credenciais comprometidas de administrador consigam apagar/criptografar, e **0** erros verificados em testes automatizados de restauração
- C) 1 pendrive na gaveta e 0 senhas
- D) 1 antivírus grátis e 0 firewalls

<details><summary><strong>Gabarito Comentado 15</strong></summary>

**B.** Ransomwares modernos buscam primeiro destruir os repositórios de backup online antes de criptografar a produção. Imutabilidade (*Object Lock / WORM*) + verificação de restore (`0` erros) garantem sobrevivência real.
</details>

---

## Parte 4 — Cloud Computing & Arquitetura Moderna (Questões 16 a 20)

**16.** No Modelo de Responsabilidade Compartilhada em Cloud, ao contratar uma máquina virtual **IaaS** (ex.: AWS EC2 ou Azure VM), quem é responsável por aplicar atualizações de segurança (patches) do Sistema Operacional Linux/Windows convidado e configurar as regras de Firewall/Security Group?
- A) Exclusivamente a AWS / Microsoft
- B) O **Cliente**
- C) A operadora de internet local
- D) Ninguém, pois VMs na nuvem são imunes a vulnerabilidades

<details><summary><strong>Gabarito Comentado 16</strong></summary>

**B.** Em **IaaS**, o provedor entrega até o Hypervisor; do Sistema Operacional convidado para cima (patches do SO, hardening, firewall/SG, runtime, aplicação e dados) a responsabilidade é inteiramente do **Cliente**.
</details>

---

**17.** Por que instâncias em uma **Subnet Privada** conseguem baixar atualizações da internet (`apt update`), mas ninguém na internet consegue iniciar uma conexão direta para elas?
- A) Porque elas saem através de um **NAT Gateway** posicionado na Subnet Pública (que traduz a saída e só permite resposta de conexões iniciadas de dentro)
- B) Porque Subnets Privadas possuem IPs públicos invisíveis
- C) Porque o protocolo TCP só funciona em mão única
- D) Porque o DNS baixa os pacotes por telepatia

<details><summary><strong>Gabarito Comentado 17</strong></summary>

**A.** Assim como o roteador doméstico faz NAT para sua rede interna, na nuvem o **NAT Gateway** permite saída controlada de Subnets Privadas sem expor portas de entrada na internet.
</details>

---

**18.** Qual é a diferença crucial entre um **Load Balancer Layer 4 (TCP/UDP)** e um **Load Balancer Layer 7 (Application - HTTP/HTTPS)**?
- A) O Layer 4 é mais lento e lê cookies HTML
- B) O Layer 4 encaminha pacotes rapidamente olhando apenas IP e Porta; o Layer 7 entende HTTP/HTTPS, podendo fazer terminação TLS e rotear por Hostname (`api.site.com`), Path (`/pagamentos`) ou Headers
- C) O Layer 7 só funciona com cabos coaxiais
- D) Não existe Load Balancer Layer 7

<details><summary><strong>Gabarito Comentado 18</strong></summary>

**B.** Exemplos na AWS: NLB (Network Load Balancer = L4) vs. ALB (Application Load Balancer = L7). No Kubernetes, o `Ingress Controller` atua como balanceador/roteador L7!
</details>

---

**19.** Uma aplicação com auto-scaling subiu de 5 para 80 containers durante a Black Friday e repentinamente derrubou o banco PostgreSQL com erro `FATAL: sorry, too many clients already`. Qual componente arquitetural evita esse colapso?
- A) Trocar HTTPS por HTTP
- B) Implementar **Connection Pooling** (ex.: PgBouncer / RDS Proxy) para multiplexar milhares de conexões lógicas da aplicação em um número controlado de conexões físicas no banco
- C) Desligar os backups do banco
- D) Colocar `chmod 777` no PostgreSQL

<details><summary><strong>Gabarito Comentado 19</strong></summary>

**B.** Cada conexão direta no PostgreSQL cria um processo dedicado consumindo RAM e CPU. Connection Pooling é obrigatório quando escalamos microsserviços ou funções Serverless!
</details>

---

**20.** Qual é a melhor forma de permitir que uma aplicação rodando na AWS EC2 ou EKS grave arquivos em um bucket S3 sem risco de vazamento de credenciais?
- A) Escrever `AWS_ACCESS_KEY_ID` e `AWS_SECRET_ACCESS_KEY` fixos dentro do arquivo `.env` commitado no GitHub
- B) Associar uma **IAM Role** (Instance Profile / IRSA) com política de menor privilégio (apenas `s3:PutObject` naquele bucket específico), usando credenciais temporárias automáticas
- C) Tornar o bucket S3 100% público para escrita anônima na internet
- D) Enviar a senha por e-mail em texto puro

<details><summary><strong>Gabarito Comentado 20</strong></summary>

**B.** IAM Roles eliminam credenciais estáticas de longa duração e entregam tokens temporários rotacionados automaticamente.
</details>

---

## Parte 5 — DevOps, Git, Docker, CI/CD, IaC e Kubernetes (Questões 21 a 25)

**21.** Você precisa desfazer um commit problemático que **já foi enviado (`git push`) para a branch compartilhada `main`**, mantendo o histórico auditável sem quebrar o repositório dos colegas. Qual comando Git deve ser usado?
- A) `git revert <hash-do-commit>` (cria um novo commit seguro aplicando o inverso da alteração)
- B) `git reset --hard HEAD~5 && git push --force`
- C) Apagar a pasta `.git`
- D) `git init`

<details><summary><strong>Gabarito Comentado 21</strong></summary>

**A.** Nunca reescreva o histórico público da `main` com `reset --hard` + `push --force`! O `git revert` preserva a trilha de auditoria e desfaz a mudança de forma limpa.
</details>

---

**22.** Quais são os dois benefícios diretos de usar **Multi-stage Build** + **usuário não-root (`USER appuser`)** em um `Dockerfile` de produção?
- A) Deixar a imagem com 5 GB e dar acesso root ao container
- B) Gerar uma imagem final enxuta (sem compiladores, código-fonte bruto ou ferramentas de ataque) e limitar drasticamente o impacto caso a aplicação sofra uma vulnerabilidade de execução remota
- C) Impedir que o container use rede TCP/IP
- D) Substituir o banco de dados

<details><summary><strong>Gabarito Comentado 22</strong></summary>

**B.** Menor tamanho = pull/auto-scaling muito mais rápido + superfície de ataque mínima (menos CVEs no Trivy scan) + contenção de privilégio (`non-root`).
</details>

---

**23.** Durante uma estratégia de deploy **Canary Release**, como a nova versão `v2.0` entra em produção?
- A) Desliga-se o site todo por 4 horas de madrugada para atualizar
- B) Direciona-se inicialmente uma pequena fração do tráfego real (ex.: 5%) para a `v2.0`, monitoram-se métricas de erro/latência e, se saudável, aumenta-se progressivamente até 100%
- C) Substituem-se arquivos via FTP direto em produção sem testes
- D) Mantêm-se sempre duas empresas separadas

<details><summary><strong>Gabarito Comentado 23</strong></summary>

**B.** Assim como o canário nas minas de carvão alertava perigo cedo, o **Canary Deploy** limita o raio de impacto (*blast radius*) a uma fração mínima de usuários antes da virada total.
</details>

---

**24.** Por que o arquivo `terraform.tfstate` NUNCA deve ser salvo em um repositório Git comum e deve usar **Remote State com State Locking**?
- A) Porque o arquivo `.tfstate` pode conter segredos/metadados sensíveis em texto plano e, sem *Locking* centralizado, duas pessoas/pipelines rodando `terraform apply` ao mesmo tempo corrompem o estado da infraestrutura
- B) Porque o Git não aceita arquivos JSON
- C) Porque o Terraform só funciona no Windows 98
- D) Porque o state apaga o código-fonte

<details><summary><strong>Gabarito Comentado 24</strong></summary>

**A.** Questão obrigatória em qualquer entrevista de Terraform/DevOps!
</details>

---

**25.** Um Service `ClusterIP` no Kubernetes está criado, os Pods da aplicação estão com status `Running (1/1)`, mas ao chamar o DNS do Service a conexão falha e `kubectl get endpoints meu-service` aparece **vazio (`<none>`)**. Qual é a causa clássica?
- A) O `selector` definido no Service não corresponde exatamente às `labels` configuradas nos Pods
- B) O cabo VGA do monitor desconectou
- C) O comando `git status` não foi rodado hoje
- D) O Kubernetes não suporta mais de 1 Pod

<details><summary><strong>Gabarito Comentado 25</strong></summary>

**A.** O Service encontra seus Pods exclusivamente batendo `spec.selector` com `metadata.labels` dos Pods (que estejam com Readiness Probe aprovada). Se errar uma letra na label (`app: api-prod` vs `app: api_prod`), os Endpoints ficam vazios!
</details>

---

## Parte 6 — Segurança, SRE e Governança ITIL 4 (Questões 26 a 30)

**26.** Na ITIL 4, qual é a diferença entre **Mudança Padrão**, **Mudança Normal** e **Mudança Emergencial**?
- A) São sinônimos para formatação de PCs
- B) **Padrão:** baixo risco, repetitiva e pré-autorizada; **Normal:** requer avaliação de risco, planejamento e aprovação (CAB/autoridade de mudança); **Emergencial:** executada com urgência para resolver incidente crítico ou vulnerabilidade grave
- C) Emergencial é aquela feita sem avisar ninguém para testar código novo na sexta-feira
- D) Mudança Padrão exige desligar o data center

<details><summary><strong>Gabarito Comentado 26</strong></summary>

**B.** Cai muito em testes de empresas médias e grandes (bancos, varejo, telecom) que possuem processo formal de **GMUD**.
</details>

---

**27.** Dois chamados chegam juntos ao Service Desk:
- **Chamado 1:** O Diretor Comercial pede troca do mouse sem fio dele porque a rodinha está dura (ele tem o touchpad do notebook funcionando).
- **Chamado 2:** O sistema emissor de Notas Fiscais no depósito travou e há 14 caminhões parados no pátio sem poder sair.
Pela matriz **Prioridade = Impacto × Urgência**, qual deve ser atendido primeiro e por quê?
- A) O Chamado 1, pois cargos de diretoria sempre têm prioridade absoluta sobre qualquer operação da empresa
- B) O Chamado 2, pois possui **Impacto Crítico** (operação logística/faturamento paralisada) e **Urgência Alta** (prejuízo financeiro e regulatório imediato), enquanto o Chamado 1 tem baixo impacto e alternativa funcional (workaround)
- C) Nenhum dos dois
- D) Ordem de sorteio

<details><summary><strong>Gabarito Comentado 27</strong></summary>

**B.** Avaliadores usam exatamente esse cenário para testar se o candidato prioriza **impacto real no negócio** com comunicação educada e profissional ao diretor.
</details>

---

**28.** Qual medida de **Hardening** em servidores Linux expostos via SSH reduz drasticamente o risco de invasão por força bruta?
- A) Usar usuário `root` com senha `123456` na porta 23 (Telnet)
- B) Desabilitar login direto de `root` (`PermitRootLogin no`), desabilitar autenticação por senha (`PasswordAuthentication no` exigindo chaves criptográficas SSH), restringir IPs de origem (VPN/Bastion) e usar `fail2ban`
- C) Desligar o firewall `ufw`
- D) Compartilhar a pasta `/etc/shadow` via HTTP

<details><summary><strong>Gabarito Comentado 28</strong></summary>

**B.** Autenticação exclusiva por chave SSH + acesso restrito via VPN/SSM/Bastion elimina ataques automatizados de força bruta de senha.
</details>

---

**29.** Na cultura SRE/DevOps, qual é o objetivo principal de realizar um **Blameless Post-mortem** (Post-mortem sem culpa) após um incidente grave em produção?
- A) Encontrar um culpado para demitir publicamente e intimidar a equipe
- B) Esconder o incidente da liderança
- C) Reconstruir a linha do tempo real, entender quais falhas sistêmicas/ausência de travas permitiram o incidente (ex.: falta de teste no CI, falta de canary, falta de alerta) e gerar ações preventivas concretas para que ninguém mais sofra o mesmo erro
- D) Apagar os logs do incidente

<details><summary><strong>Gabarito Comentado 29</strong></summary>

**C.** Punir pessoas faz a equipe esconder erros; corrigir o sistema e automatizar guardrails torna toda a operação mais resiliente.
</details>

---

**30.** Se uma aplicação consumiu 100% do seu **Error Budget** mensal (caiu mais do que os `0,1%` permitidos pelo SLO de `99,9%`), qual decisão a metodologia SRE recomenda?
- A) Aumentar o número de deploys arriscados na sexta à noite
- B) Pausar temporariamente o lançamento de novas funcionalidades não críticas e direcionar a capacidade de engenharia para correções de confiabilidade, testes, automação de rollback e observabilidade
- C) Desligar o Prometheus para parar de medir erros
- D) Mudar o SLO para 10% sem avisar ninguém

<details><summary><strong>Gabarito Comentado 30</strong></summary>

**B.** O Error Budget transforma a discussão entre Dev (quer velocidade) e Ops (quer estabilidade) em uma regra objetiva baseada em dados!
</details>

---

## Parte 7 — 5 Estudos de Caso Discursivos (Como Responder na Prova Escrita / Entrevista)

### Caso Prático 1: "Usuários da filial reclamam que a rede e o sistema estão lentos desde as 09h"
<details><summary><strong>Ver Roteiro de Resposta Nota 10</strong></summary>

1. **Delimito o escopo:** Confirmo se a lentidão ocorre apenas para sistemas na nuvem/matriz (link WAN) ou também para transferências locais dentro da própria filial (LAN), e se começou após alguma mudança ou rotina (ex.: Windows Update em massa / backup).
2. **Verifico ativos de rede e link:** Consulto o monitoramento (Zabbix/Grafana/SNMP) do Firewall e Switch da filial checando saturação de banda do link ISP, perda de pacotes, latência, erros CRC nas interfaces ou possível loop de Camada 2.
3. **Isolo o ofensor de tráfego:** Analiso Top Talkers no Firewall/NetFlow para identificar se uma máquina específica está saturando o upload/download.
4. **Valido DNS e rota:** Testo tempo de resolução DNS e `tracert` até o sistema principal.
5. **Mitigo, valido com usuários da filial e documento** a causa raiz e ação preventiva (ex.: QoS / agendamento de updates fora do expediente).
</details>

---

### Caso Prático 2: "Como você migraria uma aplicação legada instalada manualmente em uma VM para um fluxo moderno DevOps?"
<details><summary><strong>Ver Roteiro de Resposta Nota 10</strong></summary>

1. **Versionamento e Mapeamento:** Garanto todo o código e arquivos de configuração no **Git**, externalizando senhas e configurações em variáveis de ambiente / Secrets (12-Factor App).
2. **Containerização:** Escrevo um **`Dockerfile` Multi-stage** com imagem base oficial enxuta, usuário não-root e `HEALTHCHECK`, validando localmente com `docker compose`.
3. **CI (Integração Contínua):** Crio pipeline (GitHub Actions / GitLab CI) rodando lint, testes automatizados, scan de vulnerabilidades (Trivy) e publicando a imagem com tag versionada (SHA/SemVer) em um Registry privado.
4. **IaC & CD:** Provisiono a infraestrutura alvo via **Terraform** e configuro deploy automatizado com **Rolling Update / Blue-Green**, probes de saúde (`Readiness`/`Liveness`) e estratégia de **Rollback em 1 comando**.
5. **Observabilidade:** Instrumento coleta centralizada de logs, métricas (Prometheus/Grafana) e alertas de saúde antes de virar a chave do DNS em janela planejada (TTL baixo).
</details>

---

### Caso Prático 3: "Um colaborador clicou em um anexo suspeito de Phishing e acha que digitou sua senha corporativa há 10 minutos. O que você faz?"
<details><summary><strong>Ver Roteiro de Resposta Nota 10</strong></summary>

1. **Agradeço o relato rápido** (cultura sem pânico acelera a contenção!) e **revogo imediatamente todas as sessões/tokens ativos** da conta no Entra ID / M365 / VPN, forçando troca imediata da senha e conferindo se o atacante cadastrou algum novo dispositivo de **MFA** ou regra oculta de encaminhamento de e-mail!
2. **Isolo a estação na rede / EDR** para varredura completa caso algum executável/macro tenha sido aberto localmente.
3. **Audito os logs de autenticação** dos últimos minutos (IPs/países estranhos, downloads em massa no SharePoint/Drive).
4. **Bloqueio o remetente/URL maliciosa** no gateway de e-mail/proxy e verifico se outros colaboradores receberam a mesma campanha de Phishing para remoção preventiva das caixas.
</details>

---

### Caso Prático 4: "Um servidor Linux de produção está com 100% de uso na partição `/` e o banco parou. Você apagou um arquivo `app.log` de 40 GB com `rm /var/log/app.log`, mas o `df -h` continua mostrando 100% cheio! Por quê e como resolver sem reiniciar o servidor?"
<details><summary><strong>Ver Roteiro de Resposta Nota 10</strong></summary>

1. **Causa técnica:** No Linux, enquanto um processo em execução mantiver um *file descriptor* aberto apontando para aquele arquivo, o `rm` remove apenas o ponteiro do diretório, mas **o kernel não libera os blocos em disco** até o processo fechar o arquivo!
2. **Como confirmar:** Executo `lsof +L1` para ver qual processo (PID) segura o arquivo deletado aberto.
3. **Como resolver sem reiniciar o servidor:** Recarrego graciosamente os logs do serviço (ex.: `systemctl reload` / sinal `SIGHUP`) ou, no futuro, em vez de usar `rm` em log ativo, zero o conteúdo mantendo o inode com `truncate -s 0 /var/log/app.log` e configuro `logrotate` com `copytruncate` ou `postrotate`.
</details>

---

### Caso Prático 5: "Como você documenta um chamado ao escalar do N1 para o N2/Infra?"
<details><summary><strong>Ver Roteiro de Resposta Nota 10</strong></summary>

Um escalonamento profissional nunca vai apenas com *"Não funciona, favor verificar"*. Registro sempre 5 itens objetivos:
1. **Quem e Qual Escopo:** Usuário(s), setor, hostname/IP da máquina e impacto no trabalho.
2. **Quando Começou & Mudanças:** Horário exato do início e se houve alteração recente.
3. **Sintoma Exato & Evidências:** Print da tela, código HTTP/Event ID ou mensagem literal do erro.
4. **Testes Já Executados no N1:** Ex.: *"Validado cabo/IP (`10.10.4.25`), ping no gateway OK, ping `8.8.8.8` OK, falha apenas na porta TCP `1433` para o servidor `10.20.1.10`"*.
5. **Motivo do Escalonamento:** Ex.: *"Necessária verificação de regra de firewall/serviço SQL pela equipe N2"*.
</details>
