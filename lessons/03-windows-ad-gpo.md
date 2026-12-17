# Lesson 03 — Windows, Active Directory (AD), GPO e Permissões

> **Visão do Professor:** Mais de 80% das redes corporativas usam Active Directory (local ou híbrido com Microsoft Entra ID / M365). Dominar AD + DNS + GPO + NTFS garante pontos fáceis.

---

## 1. Como o Active Directory Funciona

```mermaid
flowchart LR
    DNS["DNS Interno (Localiza o DC)"] --> AD["Active Directory (Autentica Usuário/PC)"]
    AD --> OU["Unidades Organizacionais (OUs por Setor)"]
    OU --> GPO["GPOs (Regras automáticas na máquina/usuário)"]
```

- **Domain Controller (DC):** Servidor que guarda o banco do AD e autentica logins (Kerberos/LDAP).
- **Regra vital:** **O Active Directory depende 100% do DNS interno.** Se você colocar `8.8.8.8` como DNS primário de um PC corporativo, ele não acha o domínio `empresa.local`, demora 10 minutos para logar e falha ao aplicar GPOs!
- **OUs vs. Grupos de Segurança:**
  - **OU (Organizational Unit):** Organiza objetos para **aplicar GPOs** e delegar administração (ex.: `OU=Financeiro`).
  - **Grupo de Segurança:** Usado para **dar permissão** em pastas, sistemas e e-mails (ex.: `GRP_Financeiro_Leitura`).

---

## 2. GPO (Group Policy Object)

Permite configurar centenas de máquinas sem tocar nelas individualmente:
- Mapear unidades de rede e impressoras automaticamente.
- Bloquear pendrives USB e Painel de Controle.
- Exigir senha complexa e bloqueio de tela após inatividade.

**Comandos indispensáveis:**
```powershell
gpupdate /force          # Força atualização imediata das GPOs
gpresult /r              # Mostra quais GPOs foram aplicadas no PC/usuário
```

---

## 3. Permissões de Compartilhamento vs. NTFS

Quando um usuário acessa `\\servidor\financeiro` pela rede, o Windows cruza duas tabelas:
1. **Permissão de Compartilhamento (Share)**
2. **Permissão de Segurança Local (NTFS)**

> **Regra de Prova:** Entre Compartilhamento e NTFS, **sempre vence a permissão MAIS RESTRITIVA**!
> Exemplo: Se o Compartilhamento dá `Controle Total`, mas o NTFS dá `Somente Leitura`, o usuário terá **Somente Leitura** pela rede.

---

## 4. Ferramentas Nativas de Diagnóstico Windows

- `eventvwr.msc` → **Visualizador de Eventos** (Logs de Sistema, Aplicação e Segurança — ex.: Event ID `4625` é falha de logon; `4740` é conta bloqueada).
- `services.msc` → Gerencia serviços do Windows.
- `sfc /scannow` e `DISM /Online /Cleanup-Image /RestoreHealth` → Reparam arquivos corrompidos do Windows.

---

## 5. Mini Simulado da Lesson 03

**Questão 1:** Um técnico tenta ingressar um computador recém-formatado no domínio `corp.empresa.intranet`, mas recebe erro informando que o domínio não pôde ser contatado, embora o PC navegue normalmente na internet. Qual item verificar primeiro?
- A) Trocar o SSD da máquina
- B) Configurar o DNS primário da placa de rede apontando para o Domain Controller / DNS interno
- C) Formatar novamente em FAT32
- D) Desativar o teclado USB na BIOS

<details>
<summary><strong>Ver Gabarito Comentado</strong></summary>

**Resposta: B.** DNS público (como `8.8.8.8` ou da operadora) não conhece domínios internos privados do Active Directory. A estação precisa consultar o DNS interno do AD.
</details>
