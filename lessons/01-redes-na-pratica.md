# Lesson 01 — Redes na Prática: IP, Sub-rede, DHCP, DNS e Portas

> **Visão do Professor:** Redes é o coração da infraestrutura. Se você entende como um pacote sai da placa de rede e chega a um servidor web, você resolve 70% das questões de suporte e DevOps sem decorar nada.

---

## 1. O Fluxo Completo de uma Conexão (`O que puxa o quê`)

```mermaid
flowchart LR
    A["1. Placa Física / Wi-Fi"] --> B["2. DHCP (Entrega IP, Máscara, GW, DNS)"]
    B --> C["3. DNS (Traduz nome em IP — Porta 53)"]
    C --> D["4. Gateway / Roteador (Encaminha pacote)"]
    D --> E["5. Firewall & Porta TCP (ex: 443 HTTPS)"]
```

---

## 2. Conceitos que Sempre Caem

### Endereço IPv4, Máscara e Gateway
- **IP Privado (Rede Interna):** `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`. Não navegam direto na internet; precisam de **NAT** no roteador/firewall.
- **Máscara de Sub-rede:** Define quem está na "mesma sala" (rede local) e quem está fora.
  - `/24` (`255.255.255.0`) → 254 IPs utilizáveis (`.1` a `.254`; `.0` é endereço de rede e `.255` é broadcast).
- **Gateway Padrão:** É a porta de saída da rede local para outras redes ou internet.

### DHCP (Portas 67/68 UDP) — Processo DORA
1. **D**iscover (Cliente grita na rede procurando DHCP)
2. **O**ffer (Servidor oferece um IP)
3. **R**equest (Cliente aceita o IP)
4. **A**ck (Servidor confirma)

> **Pegadinha Clássica:** Se nenhum DHCP responder, o Windows atribui automaticamente um IP **APIPA (`169.254.x.x`)**. Viu `169.254` na prova? É falha de comunicação com o DHCP!

### DNS (Porta 53 UDP/TCP)
- **`A` / `AAAA`**: Nome → IPv4 / IPv6.
- **`CNAME`**: Apelido de um nome para outro nome.
- **`MX`**: Servidor responsável por receber e-mails do domínio.
- **`TXT`**: Verificações e segurança de e-mail (`SPF`, `DKIM`, `DMARC`).

### Tabela de Portas Obrigatórias para Prova

| Porta | Protocolo | Uso Prático |
| :--- | :--- | :--- |
| `22` | SSH | Acesso remoto seguro via terminal (Linux / Switches) |
| `25` / `587` | SMTP | Envio de e-mails |
| `53` | DNS | Resolução de nomes |
| `80` / `443` | HTTP / HTTPS | Web sem criptografia (`80`) e com TLS/SSL (`443`) |
| `445` | SMB | Compartilhamento de pastas e impressoras Windows |
| `3389` | RDP | Área de Trabalho Remota do Windows |

---

## 3. Comandos de Diagnóstico Rápido

```bash
# Ver IP, máscara, gateway e DNS
ipconfig /all          # Windows
ip a && ip route       # Linux

# Testar caminho e conectividade
ping 8.8.8.8           # Testa saída IP pura (sem DNS)
tracert 8.8.8.8        # Windows: mostra onde o pacote para
traceroute 8.8.8.8     # Linux

# Testar DNS
nslookup google.com
ipconfig /flushdns     # Limpa cache DNS local no Windows

# Testar se uma PORTA específica está aberta
Test-NetConnection servidor.empresa.local -Port 443   # PowerShell
nc -zv servidor.empresa.local 443                     # Linux
```

---

## 4. Mini Simulado da Lesson 01

**Questão 1:** Um analista executa `ping 8.8.8.8` com 0% de perda, mas ao abrir o navegador em `https://intranet.empresa.com` ou `https://google.com`, recebe erro de nome não resolvido. Qual é a causa mais provável?
- A) Cabo de rede rompido
- B) Gateway padrão incorreto
- C) Falha na resolução DNS
- D) Placa de rede queimada

<details>
<summary><strong>Ver Gabarito Comentado</strong></summary>

**Resposta: C.** Se `ping 8.8.8.8` funciona, a camada física, o IP local e o Gateway já estão operacionais! A falha ocorre exatamente na tradução de nomes para IPs (DNS).
</details>

**Questão 2:** Uma estação Windows exibe o endereço IP `169.254.42.19` com máscara `255.255.0.0`. O que isso indica?
- A) Conexão VPN estabelecida com sucesso
- B) Endereço APIPA por falha ao obter IP de um servidor DHCP
- C) Endereço público válido entregue pela operadora
- D) Conflito de DNS no navegador

<details>
<summary><strong>Ver Gabarito Comentado</strong></summary>

**Resposta: B.** A faixa `169.254.0.0/16` é reservada ao APIPA. Sempre aponta que o cliente pediu IP via DHCP e não obteve resposta (serviço DHCP parado, escopo cheio ou VLAN errada).
</details>
