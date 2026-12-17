# Lesson 07 — Segurança, ITIL/ITSM e Simulado Final Comentado (10 Questões)

> **Visão do Professor:** Chegamos à reta final! Aqui unimos governança de atendimento (ITIL), resposta a incidentes de segurança e um simulado completo misturando Infra, Suporte e DevOps.

---

## 1. Resumo Cirúrgico de ITIL / ITSM

- **Incidente:** Interrupção não planejada ou queda de qualidade (ex.: *"Wi-Fi do 3º andar caiu"*). Meta: **restaurar a operação o mais rápido possível**.
- **Requisição de Serviço:** Solicitação padrão planejada (ex.: *"Criar usuário para novo colaborador"*, *"Instalar VS Code"*).
- **Problema:** A **causa raiz** desconhecida por trás de um ou vários incidentes recorrentes.
- **Prioridade = Impacto × Urgência:**
  - *Impacto:* Quantas pessoas ou qual processo crítico do negócio parou?
  - *Urgência:* Quão rápido o negócio sofre prejuízo se não voltar?

---

## 2. Segurança Operacional Essencial

1. **Princípio do Menor Privilégio (PoLP):** Nenhum usuário comum trabalha com conta Administrador Local ou `root`.
2. **MFA (Autenticação Multifator):** Bloqueia 99% dos ataques automatizados de vazamento de senha.
3. **Resposta imediata a Ransomware em uma estação:**
   - **Passo 1:** **Isolar da rede na hora** (desconectar cabo RJ45 e desligar Wi-Fi) para impedir criptografia das pastas mapeadas nos servidores!
   - **Passo 2:** Acionar equipe de Segurança / Infra sênior (não formatar por cima antes de avaliar escopo/evidências).
   - **Passo 3:** Erradicar ameaça e restaurar dados a partir de **backup limpo e isolado**.

---

## 3. Simulado Final Completo (Padrão Teste Técnico)

**1. (Redes)** Qual comando mostra todos os roteadores (saltos) pelos quais um pacote passa até chegar ao destino, ajudando a identificar onde a rota está interrompida?
- A) `nslookup`  |  B) `tracert` / `traceroute`  |  C) `chmod`  |  D) `gpupdate`

**2. (Redes/Portas)** Um servidor Linux na nuvem precisa aceitar acesso administrativo via terminal seguro e servir um site com certificado SSL/TLS. Quais portas devem ser liberadas no Firewall/Security Group?
- A) `21` e `23`  |  B) `22` e `443`  |  C) `3389` e `25`  |  D) `53` e `110`

**3. (Active Directory)** Você alterou uma GPO para mapear uma pasta de rede, mas ela ainda não apareceu na estação do usuário. Qual comando aplica imediatamente as políticas atualizadas no Windows?
- A) `ipconfig /flushdns`  |  B) `sfc /scannow`  |  C) `gpupdate /force`  |  D) `netstat -an`

**4. (Linux)** Um banco de dados no Linux parou de gravar registros com erro *"No space left on device"*. Quais dois comandos você usa para ver a partição lotada e descobrir qual pasta dentro de `/var` ocupa mais espaço?
- A) `df -h` e `du -sh /var/*`  |  B) `ps aux` e `kill -9`  |  C) `chmod 777` e `ls`  |  D) `ping` e `dig`

**5. (Armazenamento)** Qual configuração de RAID oferece espelhamento puro entre 2 discos, priorizando redundância com aproveitamento de 50% da capacidade bruta?
- A) RAID 0  |  B) RAID 1  |  C) RAID 5  |  D) JBOD

**6. (Segurança)** Um colaborador liga desesperado dizendo que seus arquivos ganharam uma extensão desconhecida e apareceu uma nota pedindo pagamento em criptomoedas. Qual é sua PRIMEIRA orientação imediata?
- A) Pagar rapidamente para recuperar a chave
- B) Reiniciar o servidor principal do Active Directory
- C) Desconectar imediatamente o cabo de rede e o Wi-Fi da máquina para conter a propagação na rede
- D) Compartilhar o disco C: com toda a empresa para copiar o que sobrou

**7. (ITIL)**Toda terça-feira às 14h o sistema de faturamento trava; o suporte reinicia o serviço para voltar ao ar (tratando o chamado rápido), mas agora uma equipe foi designada para descobrir definitivamente o que causa esse travamento semanal. Na ITIL, essa investigação da causa raiz é gerenciada como:
- A) Requisição de Serviço  |  B) Gerenciamento de Problema  |  C) Onboarding  |  D) Phishing

**8. (DevOps/IaC)** Qual dupla descreve corretamente o papel do **Terraform** e do **Ansible**?
- A) Terraform edita imagens PNG; Ansible cria planilhas
- B) Terraform provisiona a infraestrutura na nuvem; Ansible gerencia a configuração dentro dos servidores
- C) Ambos são antivírus exclusivos do Windows XP
- D) Terraform substitui o protocolo TCP/IP; Ansible substitui o DNS

**9. (DevOps/Docker)** Qual arquivo texto define passo a passo a imagem base, dependências, cópia de arquivos e comando de inicialização para construir uma imagem de container?
- A) `Dockerfile`  |  B) `hosts.txt`  |  C) `autorun.inf`  |  D) `pagefile.sys`

**10. (Observabilidade)** No Kubernetes, um container está com status `CrashLoopBackOff`. Qual comando permite ler as mensagens de erro emitidas pela aplicação dentro do Pod antes de falhar?
- A) `kubectl logs <nome-do-pod> --previous`
- B) `ipconfig /renew`
- C) `git init`
- D) `defrag C:`

---

<details>
<summary><strong>Conferir Gabarito Completo do Simulado Final</strong></summary>

1. **B** (`tracert` no Windows / `traceroute` no Linux)
2. **B** (`22` = SSH; `443` = HTTPS)
3. **C** (`gpupdate /force`)
4. **A** (`df -h` mostra uso dos sistemas de arquivos; `du -sh /var/*` soma tamanho por diretório)
5. **B** (RAID 1 = espelhamento)
6. **C** (Contenção imediata desconectando da rede corporativa)
7. **B** (Gerenciamento de Problema foca na causa raiz de incidentes recorrentes)
8. **B** (Terraform = provisionamento declarativo; Ansible = configuração idempotente)
9. **A** (`Dockerfile`)
10. **A** (`kubectl logs <pod> --previous` mostra a saída da instância que acabou de quebrar)

**Pontuação de Referência do Professor:**
- **8 a 10 acertos:** Pronto para mandar muito bem no teste técnico!
- **5 a 7 acertos:** Boa base — revise as Lessons dos temas que errou.
- **Abaixo de 5:** Releia com calma as árvores interativas no portal `index.html` e refaça os exercícios.
</details>
