# Lesson 02 — Troubleshooting de Elite: Como Resolver Problemas sob Pressão

> **Visão do Professor:** Em entrevistas técnicas e provas discursivas, errar um comando raro não reprova ninguém. O que reprova é **sair chutando ou reiniciando servidores sem método**.

---

## 1. O Método dos 5 Passos

```mermaid
flowchart TD
    P1["1. Delimitar Escopo (Quantos afetados? Mudou algo recente?)"] --> P2["2. Isolar Camada (De baixo para cima: Físico → Rede → SO → App)"]
    P2 --> P3["3. Testar 1 Hipótese por Vez (Coletar logs antes de alterar)"]
    P3 --> P4["4. Restaurar Serviço & Validar com o Usuário"]
    P4 --> P5["5. Documentar Causa Raiz (Base de Conhecimento / Post-mortem)"]
```

---

## 2. Três Perguntas de Ouro Antes de Tocar no Teclado

1. **"Afeta apenas você ou mais colegas do setor?"**
   - *Só 1 pessoa:* problema local (cabo, conta, perfil, estação).
   - *Setor/empresa toda:* ativo compartilhado (switch, servidor, link, deploy recente).
2. **"Funcionava antes? Quando exatamente parou?"**
   - Permite correlacionar o horário exato nos **logs** e janelas de mudança (**CI/CD**, updates, firewall).
3. **"Qual é a mensagem exata do erro?"**
   - *"O sistema não entra"* é vago. *"Erro 502 Bad Gateway"* ou *"Sua conta foi bloqueada"* entrega metade da resposta.

---

## 3. Estudos de Caso Reais (Modelo de Resposta Nota 10)

### Caso A: "O sistema web interno está muito lento para toda a empresa"
**Como estruturar sua resposta na prova:**
1. **Verifico mudanças recentes:** Checo se houve deploy de código ou rotina pesada de backup/relatório rodando fora de horário.
2. **Testo rede vs. servidor:** Meço latência até o servidor (`ping`/`tracert`) para descartar gargalo de link.
3. **Inspeciono recursos do servidor/cluster:** Olho CPU, RAM, I/O de disco e conexões (`htop`, `df -h`, `docker stats`, Grafana).
4. **Checo logs e banco de dados:** Verifico queries travadas (locks), pool de conexões esgotado ou disco em 100%.
5. **Mitigo e documento:** Aplico a correção (ou rollback), confirmo normalização e registro o incidente.

### Caso B: "Usuário não imprime na impressora de rede do andar"
1. Confirmo se outros usuários imprimem nela (*isola estação vs. impressora*).
2. Checo painel físico da impressora (papel/erro/cabo) e dou `ping` no IP fixo dela.
3. Na máquina ou servidor de impressão, verifico o serviço **Spooler de Impressão** (`spooler`) e fila travada.
4. Valido porta TCP/IP (`9100`) e driver instalado.

---

## 4. Mini Simulado da Lesson 02

**Questão Discursiva de Entrevista:** *"São 10h da manhã de segunda-feira e o servidor da aplicação principal parou. O diretor pede para você reiniciar o servidor imediatamente. Qual a sua postura?"*

<details>
<summary><strong>Ver Resposta Esperada pelo Avaliador</strong></summary>

1. Reconheço a urgência de restaurar a operação, mas antes de reiniciar cegamente gasto **1 a 2 minutos coletando evidências rápidas**: status do processo, uso de disco (`df -h` — se o disco estiver 100% cheio, reiniciar pode até impedir o servidor de subir!) e as últimas linhas de log (`journalctl` / `docker logs`).
2. Se houve deploy minutos antes, priorizo **rollback** da versão.
3. Caso o restart do serviço/host seja a mitigação segura, executo para tirar o negócio da crise rapidamente e **preservo os logs** para investigar a causa raiz logo em seguida, evitando que caia de novo às 11h.
</details>
