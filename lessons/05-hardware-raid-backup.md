# Lesson 05 — Hardware, RAID, Virtualização e Backup 3-2-1

> **Visão do Professor:** Infraestrutura existe para manter dados íntegros e sistemas disponíveis. Aqui os avaliadores adoram cobrar cálculo de RAID, diferença entre Snapshot e Backup, e tipos de Backup.

---

## 1. Tabela Definitiva de RAID

| Nível | Mínimo de Discos | Como funciona | Capacidade Útil | Tolerância a Falha |
| :--- | :--- | :--- | :--- | :--- |
| **RAID 0** | 2 | *Striping* (divide dados entre discos) | 100% (soma tudo) | **Zero!** Se 1 disco queimar, perde tudo |
| **RAID 1** | 2 | *Mirroring* (espelho idêntico) | 50% | Suporta falha de 1 disco |
| **RAID 5** | 3 | Dados + Paridade distribuída | $(N - 1)$ discos | Suporta falha de **1 disco** |
| **RAID 10** | 4 (par) | Espelho + Velocidade (RAID 1 + 0) | 50% | Alta performance; suporta até 1 disco por par espelhado |

> **Mantra de Prova:** **RAID NÃO É BACKUP!** Se alguém rodar `DELETE` sem `WHERE` ou um Ransomware criptografar os arquivos, o RAID replica a destruição instantaneamente em todos os discos.

---

## 2. Estratégia de Backup: Regra 3-2-1 e Tipos

- **Regra 3-2-1:**
  - **3** cópias dos dados (produção + 2 backups)
  - **2** mídias/tecnologias diferentes (ex.: storage local + objeto em nuvem S3)
  - **1** cópia **fora do local físico** (*offsite* / imutável)
- **Tipos de Backup:**
  - **Full (Completo):** Copia tudo. Mais lento para fazer, **mais rápido para restaurar**.
  - **Incremental:** Copia só o que mudou *desde o último backup (qualquer tipo)*. Rápido e econômico, mas exige o Full + todos os incrementais em sequência na restauração.
  - **Diferencial:** Copia tudo o que mudou *desde o último Full*. Na restauração precisa apenas do último Full + último Diferencial.
- **RPO vs. RTO (sempre cai em pleno/DevOps):**
  - **RPO (*Recovery Point Objective*):** Quanto tempo de *dados* posso perder? (Define a frequência do backup).
  - **RTO (*Recovery Time Objective*):** Quanto tempo o *sistema* pode ficar parado até voltar?

---

## 3. Virtualização e Cloud

- **Hypervisor Tipo 1 (Bare-metal):** Roda direto no hardware físico (VMware ESXi, Microsoft Hyper-V Server, Proxmox/KVM). Usado em produção.
- **Hypervisor Tipo 2 (Hosted):** Roda em cima de um SO comum (VirtualBox, VMware Workstation). Usado em laboratório.
- **Snapshot vs. Backup:** Snapshot congela o estado da VM antes de uma mudança arriscada para rollback rápido de minutos/horas. Não deve ser mantido por semanas nem usado como backup!
- **Modelos Cloud:**
  - **IaaS:** Aluga VM, rede e storage (AWS EC2, Azure VM). Você cuida do SO para cima.
  - **PaaS:** Plataforma gerenciada para subir código/banco (RDS, Cloud Run, App Service).
  - **SaaS:** Software pronto para o usuário final (Microsoft 365, Google Workspace).

---

## 4. Mini Simulado da Lesson 05

**Questão 1:** Um servidor possui 4 discos SSD de 2 TB configurados em **RAID 5**. Qual será a capacidade total útil aproximada e quantos discos podem falhar simultaneamente sem perda de dados?
- A) 8 TB úteis; suporta falha de 2 discos
- B) 6 TB úteis; suporta falha de 1 disco
- C) 4 TB úteis; não suporta falha
- D) 2 TB úteis; suporta falha de 3 discos

<details>
<summary><strong>Ver Gabarito Comentado</strong></summary>

**Resposta: B.** No RAID 5 a capacidade útil é $(N - 1) \times \text{Tamanho} = (4 - 1) \times 2\text{ TB} = 6\text{ TB}$, reservando o equivalente a 1 disco para paridade distribuída (suporta perda de 1 disco).
</details>
