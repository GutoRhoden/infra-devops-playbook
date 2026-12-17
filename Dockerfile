# Imagem leve e oficial do Nginx baseada em Alpine Linux
FROM nginx:1.27-alpine

# Metadados do projeto
LABEL maintainer="Infra & DevOps Playbook"
LABEL description="Portal interativo de arvores de fluxo, troubleshooting e lessons de Infraestrutura, Suporte e DevOps"

# Copia os arquivos estaticos para o diretorio padrao do Nginx
COPY index.html /usr/share/nginx/html/index.html
COPY assets/ /usr/share/nginx/html/assets/
COPY lessons/ /usr/share/nginx/html/lessons/

# Healthcheck nativo para monitoramento do container
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q --spider http://127.0.0.1:80/ || exit 1

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
