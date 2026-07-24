FROM alpine:latest

RUN apk add --no-cache ca-certificates wget unzip

WORKDIR /pb

RUN wget https://github.com/pocketbase/pocketbase/releases/download/v0.26.0/pocketbase_0.26.0_linux_amd64.zip \
    && unzip pocketbase_0.26.0_linux_amd64.zip \
    && rm pocketbase_0.26.0_linux_amd64.zip

# pb_hooks (Fase 2 — captcha server-side + whitelist de IP) vive en
# ../pocketbase/pb_hooks relativo a este Dockerfile, así que el build context
# de `fly deploy` tiene que ser la RAÍZ del repo, no fly-pocketbase/:
#   fly deploy --config fly-pocketbase/fly.toml --dockerfile fly-pocketbase/Dockerfile .
# (ejecutado desde la raíz del repo). Si se sigue deployando con
# `fly deploy` parado adentro de fly-pocketbase/, esta línea va a fallar
# porque no encuentra la carpeta — avisar antes del próximo deploy a prod.
COPY pocketbase/pb_hooks ./pb_hooks

EXPOSE 8090

CMD ["/pb/pocketbase", "serve", "--http=0.0.0.0:8090"]
