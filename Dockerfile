# 测试预发布环境 staging分支的代码
# 使用node:18-alpine作为构建阶段的基础镜像
FROM node:18-alpine as build-stage

# 设置工作目录
WORKDIR /app


# 设置npm镜像源
RUN npm config set registry https://registry.npmmirror.com
# 复制配置文件和依赖文件
COPY  package.json pnpm-lock.yaml ./

# 安装依赖
RUN npm install

# 暴露环境变量
# ARG VITE_PUBLIC_URL_ARG
# ENV VITE_PUBLIC_URL $VITE_PUBLIC_URL_ARG

# 复制所有文件
COPY . .

# 构建应用

RUN NODE_OPTIONS=--max-old-space-size=8192 npm run build
RUN ls
# 使用nginx:1.24.0-alpine作为生产阶段的基础镜像
FROM nginx:1.24.0-alpine as production-stage

# 从构建阶段复制构建好的文件到nginx目录
COPY --from=build-stage /app/dist /usr/share/nginx/html
RUN sed 's/nginx/root/1' /etc/nginx/nginx.conf
RUN sed -i '9 a try_files $uri $uri/ /index.html;' /etc/nginx/conf.d/default.conf
RUN chmod -R 777 /usr/share/nginx/html

# 暴露80端口
EXPOSE 80

# 设置nginx为前台运行
CMD ["nginx", "-g", "daemon off;"]
