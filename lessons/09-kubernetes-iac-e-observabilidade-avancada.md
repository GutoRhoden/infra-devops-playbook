# Lesson 09 — Kubernetes, IaC (Terraform & Ansible) e Engenharia SRE

> **Visão do Professor:** Esta aula aprofunda exatamente os tópicos de **DevOps & Plataforma** mais cobrados em testes técnicos modernos.

---

## 1. Arquitetura Kubernetes (K8s) sem Decoreba

```mermaid
flowchart TB
    subgraph CP["Control Plane (Cérebro do Cluster)"]
        API["kube-apiserver (Porta de entrada)"]
        ETCD["etcd (Banco chave-valor do estado)"]
        SCH["kube-scheduler (Escolhe o Node)"]
        CM["controller-manager (Mantém réplicas)"]
    end
    subgraph WN["Worker Nodes (Onde rodam os apps)"]
        KBL["kubelet (Agente que gerencia Pods)"]
        KPX["kube-proxy (Regras de rede/Service)"]
        POD["Pods (1 ou mais Containers)"]
    end
    API --> ETCD
    API --> SCH
    API --> CM
    API --> KBL
    KBL --> POD
```

### Objetos Essenciais & Diagnóstico Rápido
- **Pod:** Menor unidade do K8s (envolve o container com IP próprio). Efêmero!
- **Deployment:** Gerencia versões, réplicas (`ReplicaSet`) e rollbacks (`kubectl rollout undo`).
- **Service (`ClusterIP`, `NodePort`, `LoadBalancer`):** Dá um endereço fixo para encontrar Pods que mudam de IP a cada deploy.
- **Ingress:** Roteia tráfego HTTP/HTTPS externo por domínio/caminho (`/api`, `/app`) com TLS.
- **ConfigMap vs. Secret:** `ConfigMap` guarda configurações não sensíveis; `Secret` guarda senhas/chaves (idealmente integrados a Vault/External Secrets + RBAC).

### Os 4 Status de Erro de Pod que Mais Caem na Prova
1. **`Pending`:** O Scheduler não achou Worker Node com CPU/RAM livre, volume `PVC` pendente ou `Taint` bloqueando. *(Olhe `kubectl describe pod`)*.
2. **`ImagePullBackOff` / `ErrImagePull`:** Nome/tag da imagem errada ou falta de credencial (`imagePullSecrets`) no Registry privado.
3. **`CrashLoopBackOff`:** O container inicia e morre repetidamente (erro fatal no código, variável ausente ou Liveness Probe matando cedo demais). *(Olhe `kubectl logs <pod> --previous`)*.
4. **`OOMKilled` (`Exit Code 137`):** Container estourou `resources.limits.memory` e foi encerrado pelo kernel.

---

## 2. Infraestrutura como Código (IaC) Avançada

### Terraform
- **State (`terraform.tfstate`):** Mapeia o que está no código `.tf` com os IDs reais na nuvem.
- **Boas práticas obrigatórias:**
  1. Guardar o state em **Remote Backend criptografado** (ex.: S3/Azure Blob), **nunca** no Git!
  2. Habilitar **State Locking** para impedir dois `apply` simultâneos.
  3. Rodar `terraform plan` no Pull Request antes de qualquer `apply`.
  4. Evitar mudanças manuais no painel da nuvem (**Configuration Drift**).

### Ansible
- **Agentless:** Usa SSH (Linux) ou WinRM (Windows) — não precisa instalar agente nos servidores!
- **Idempotência:** Executar o mesmo playbook 1 vez ou 50 vezes garante exatamente o mesmo estado final sem duplicar linhas nem reiniciar serviços sem necessidade.

---

## 3. Observabilidade & SRE (Site Reliability Engineering)

- **Os 4 Golden Signals:**
  1. **Latência** (tempo de atendimento de requisições boas vs. falhas)
  2. **Tráfego** (req/s, conexões simultâneas)
  3. **Erros** (taxa de HTTP 5xx ou respostas incorretas)
  4. **Saturação** (quão perto de 100% estão CPU, RAM, Disco, Pool de conexões)
- **SLI → SLO → SLA & Error Budget:**
  - **SLI:** Indicador medido (ex.: `99,95%` de uptime real).
  - **SLO:** Meta interna (ex.: `99,9%`). Os `0,1%` restantes (~43 min/mês) são o **Error Budget**: se estourar, congela-se lançamento de features novas para focar 100% em estabilidade!
  - **SLA:** Contrato comercial externo com penalidade (ex.: `99,5%`).
- **MTTD vs. MTTR:**
  - **MTTD (*Mean Time To Detect*):** Tempo entre a falha começar e o alerta apitar.
  - **MTTR (*Mean Time To Recover*):** Tempo até restaurar a operação (diminui drasticamente com Rollback automatizado!).
