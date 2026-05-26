FROM alpine:latest

RUN apk add --no-cache ca-certificates wget unzip

WORKDIR /pb

RUN wget https://github.com/pocketbase/pocketbase/releases/download/v0.26.0/pocketbase_0.26.0_linux_amd64.zip \
    && unzip pocketbase_0.26.0_linux_amd64.zip \
    && rm pocketbase_0.26.0_linux_amd64.zip

EXPOSE 8090

CMD ["/pb/pocketbase", "serve", "--http=0.0.0.0:8090"]
