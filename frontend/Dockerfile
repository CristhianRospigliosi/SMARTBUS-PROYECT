FROM node:22-bookworm-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --legacy-peer-deps --no-audit --no-fund
COPY public ./public
COPY src ./src
ENV HOST=0.0.0.0 PORT=3000 BROWSER=none
EXPOSE 3000
CMD ["npm","start"]
