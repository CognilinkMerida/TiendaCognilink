FROM node:20-alpine

WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./

# Instalar dependencias
RUN npm install

# Copiar el resto del código
COPY . .

# Exponer el puerto por defecto de Vite
EXPOSE 5173

# Iniciar Vite, asegurando que escuche en todas las interfaces de red (--host)
CMD ["npm", "run", "dev", "--", "--host"]
