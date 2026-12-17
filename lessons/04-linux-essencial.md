# Lesson 04 — Linux Essencial para Infraestrutura e DevOps

> **Visão do Professor:** Servidores Web, Cloud, Containers Docker e pipelines de CI/CD rodam majoritariamente em Linux. Você não precisa saber compilar kernel — precisa saber navegar, ler logs, ajustar permissões e destravar serviços.

---

## 1. Mapa de Diretórios Importantes (FHS)

| Diretório | O que fica lá dentro |
| :--- | :--- |
| `/etc` | Arquivos de configuração do sistema e serviços (ex.: `/etc/nginx/`, `/etc/hosts`, `/etc/fstab`) |
| `/var/log` | Logs do sistema, autenticação e aplicações (`syslog`, `auth.log`, `nginx/error.log`) |
| `/home` | Pastas pessoais dos usuários comuns |
| `/tmp` | Arquivos temporários |
| `/opt` e `/srv` | Softwares de terceiros e dados de serviços |

---

## 2. Permissões Linux sem Mistério (`rwx`)

Cada item tem permissões para **Dono (User)**, **Grupo (Group)** e **Outros (Others)**:
- `r` (Read / Leitura) = **4**
- `w` (Write / Escrita) = **2**
- `x` (Execute / Execução) = **1**

**Combinações que caem na prova:**
- `chmod 755 script.sh` → `7 (4+2+1=rwx)` para o dono; `5 (4+1=r-x)` para grupo e outros. Ideal para scripts e diretórios.
- `chmod 644 config.yml` → `6 (rw-)` para o dono; `4 (r--)` para grupo e outros. Ideal para arquivos comuns.
- `chmod 600 chave.pem` → Só o dono lê e escreve (obrigatório para chaves privadas SSH!).
- **Atenção:** `chmod 777` dá permissão total para qualquer pessoa no servidor — **nunca proponha isso como solução em prova!**

```bash
chown www-data:www-data /var/www/app -R   # Altera dono e grupo recursivamente
chmod 750 /opt/deploy.sh                  # Ajusta permissão
```

---

## 3. Kit de Sobrevivência em Servidores Linux

```bash
# 1. Espaço em disco (causa nº 1 de servidor travado!)
df -h                     # Uso das partições
du -sh /var/log/*         # Descobre qual pasta está consumindo o disco

# 2. Serviços (systemd)
systemctl status nginx    # Vê se está ativo
systemctl restart nginx   # Reinicia serviço
systemctl enable nginx    # Garante que inicie junto com o boot

# 3. Logs em tempo real
journalctl -u nginx -n 50 --no-pager
tail -f /var/log/syslog

# 4. Processos e Memória
free -h                   # Memória RAM e Swap disponíveis
htop                      # Processos e CPU em tempo real (ou top)
ps aux | grep python      # Procura processo específico
```

---

## 4. Mini Simulado da Lesson 04

**Questão 1:** Ao tentar conectar via SSH usando `ssh -i id_rsa ubuntu@10.0.1.20`, o Linux recusa a chave informando *"Permissions 0644 for 'id_rsa' are too open"*. Qual comando corrige o problema seguindo boas práticas?
- A) `chmod 777 id_rsa`
- B) `chmod 600 id_rsa`
- C) `rm -rf id_rsa`
- D) `ping 10.0.1.20`

<details>
<summary><strong>Ver Gabarito Comentado</strong></summary>

**Resposta: B.** O cliente OpenSSH exige que a chave privada seja acessível exclusivamente pelo proprietário (`600` ou `400`).
</details>
