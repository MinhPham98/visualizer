# Stage 1: Build the React application
FROM node:22-alpine AS build
WORKDIR /app

# Copy dependency files
COPY package.json ./

# Install dependencies (ignoring lockfiles to avoid OS conflicts)
RUN npm install

# Copy application source
COPY . .

# Build application
RUN npm run build

# Stage 2: Serve the application using Nginx
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
