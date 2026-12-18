FROM dart:stable AS base

# Install Node.js LTS cleanly for the lightweight runner HTTP wrapper
RUN apt-get update && apt-get install -y --no-install-recommends curl ca-certificates \
  && curl -fsSL https://deb.nodesource.com/setup_22.x | bash - \
  && apt-get install -y --no-install-recommends nodejs \
  && rm -rf /var/lib/apt/lists/*

RUN groupadd -g 1001 runner && useradd -u 1001 -g runner -m runner

WORKDIR /app
COPY package.json server.js ./

USER 1001:1001
EXPOSE 4001
CMD ["node", "server.js"]
