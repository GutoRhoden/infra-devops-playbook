# Lesson 08 — Cloud Computing (VPC, IAM, SG), Códigos HTTP e Bancos para Infra

> **Visão do Professor:** Mesmo quando a vaga é "Analista de Infraestrutura" tradicional, quase toda empresa hoje opera em ambiente híbrido ou Cloud (AWS, Azure, GCP) expondo APIs HTTP e bancos gerenciados. Esta aula cobre os temas que separam Júnior de Pleno.

---

## 1. Arquitetura Padrão de Rede em Nuvem (VPC / VNet)

```mermaid
flowchart LR
    U["Usuários (Internet)"] --> IGW["Internet Gateway"]
    IGW --> ALB["Load Balancer / WAF<br/>(Subnet Pública)"]
    ALB --> APP["Containers / VMs App<br/>(Subnet Privada)"]
    APP --> DB["Banco RDS / Redis<br/>(Subnet Privada Isolada)"]
    APP -. "Saída p/ updates/APIs" .-> NAT["NAT Gateway<br/>(Subnet Pública)"]
    NAT -.-> IGW
```

### Conceitos-Chave de Cloud que Caem Toda Semana
1. **Modelo de Responsabilidade Compartilhada:**
   - **Provedor Cloud:** Segurança **DA** nuvem (prédios físicos, energia, discos físicos, rede global, hypervisor).
   - **Cliente (Você):** Segurança **NA** nuvem (IAM, MFA, criptografia dos dados, regras de Security Group, SO/patches em IaaS).
2. **Região vs. Zona de Disponibilidade (AZ):**
   - Uma **Região** (ex.: `sa-east-1` São Paulo) possui múltiplas **AZs** (data centers fisicamente separados por quilômetros com energia e links independentes). Alta disponibilidade real exige **Multi-AZ**!
3. **Security Group vs. NACL:**
   - **Security Group:** Atua na interface da instância/recurso, é **Stateful** (se permitir entrada na 443, o pacote de resposta sai automaticamente) e trabalha apenas com regras *Allow*.
   - **NACL (Network ACL):** Atua na borda da Subnet, é **Stateless** (exige liberar entrada E saída explicitamente) e permite regras *Allow* e *Deny*.
4. **IAM (Identity and Access Management):**
   - Nunca salve `Access Key` e `Secret Key` dentro do código ou imagem Docker! Atribua **IAM Roles / Managed Identities** temporárias direto às VMs/Pods.

---

## 2. Proxy Reverso, Load Balancers e Códigos HTTP Críticos

| Código HTTP | Nome | O que realmente significa para Infra / DevOps |
| :--- | :--- | :--- |
| `200` / `201` | OK / Created | Sucesso na requisição. |
| `301` / `302` | Redirect | Redirecionamento permanente (`301`) ou temporário (`302`, ex.: HTTP → HTTPS). |
| `401` | Unauthorized | **Não autenticado** (faltou login/token ou token expirado). |
| `403` | Forbidden | **Autenticado, porém sem permissão** (ou barrado pelo WAF/IP Block). |
| `429` | Too Many Requests | Cliente bateu no **Rate Limit** (proteção contra abuso/força bruta). |
| `500` | Internal Server Error | Exceção/bug não tratado dentro do código da aplicação. |
| `502` | Bad Gateway | O Proxy Reverso/Load Balancer está vivo, mas o **backend atrás dele morreu ou recusou conexão**. |
| `503` | Service Unavailable | Nenhum backend saudável disponível no pool ou servidor em sobrecarga/manutenção. |
| `504` | Gateway Timeout | O Proxy esperou o backend responder, mas **estourou o tempo limite** (comum em banco travado!). |

---

## 3. Bancos de Dados & Cache na Visão de Infraestrutura

- **Connection Pooling (ex.: PgBouncer / ProxySQL):** Quando 100 Pods tentam abrir 20 conexões cada um direto no PostgreSQL, o banco estoura `max_connections` (`too many clients already`). O Pool reutiliza poucas conexões reais de forma eficiente.
- **Multi-AZ Standby vs. Read Replica:**
  - **Multi-AZ Standby:** Foco em **Alta Disponibilidade (Failover automático)** se o primário cair.
  - **Read Replica:** Foco em **Escala de Leitura** (desviar relatórios pesados do banco transacional principal).
- **Redis (Cache em Memória):** Guarda sessões e consultas frequentes em RAM (sub-milissegundo) para tirar carga do banco relacional.

---

## 4. Mini Simulado da Lesson 08

**Questão 1:** Um cliente recebe `HTTP 502 Bad Gateway` ao acessar um portal protegido por Nginx como Proxy Reverso. O processo do Nginx está rodando normalmente. O que deve ser verificado primeiro?
- A) Trocar o navegador do cliente
- B) Verificar se o serviço/container da aplicação upstream (atrás do Nginx) caiu ou parou de escutar na porta configurada
- C) Resetar a senha do usuário no Active Directory
- D) Trocar o cabo do teclado

<details>
<summary><strong>Ver Gabarito Comentado</strong></summary>

**Resposta: B.** `502 Bad Gateway` indica que o gateway/proxy reverso tentou repassar a requisição para o servidor upstream e recebeu conexão recusada ou resposta inválida (processo backend fora do ar).
</details>
