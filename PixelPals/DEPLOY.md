# 部署到 GitHub Pages

项目包含两个入口，按需选择：

---

## 方式一：纯静态部署（推荐，无需后端）

直接使用 `index.html`，所有宠物数据保存在浏览器 localStorage 中。

### 步骤

1. **初始化 Git 仓库**（如果还没有）

   ```bash
   cd "D:\Users\32812\Documents\桌面图标"
   git init
   git checkout -b main
   ```

2. **只提交 GitHub Pages 需要的文件**

   创建或确认 `.gitignore` 已排除 `node_modules/`、`db.json` 等后端文件。

   ```bash
   git add index.html .gitignore
   git commit -m "部署 PixelPals 到 GitHub Pages"
   ```

3. **推送到 GitHub**

   ```bash
   git remote add origin https://github.com/你的用户名/你的仓库.git
   git push -u origin main
   ```

4. **启用 GitHub Pages**

   进入仓库 → Settings → Pages：
   - Source: **Deploy from a branch**
   - Branch: `main`，目录 `/ (root)`
   - 保存后等待 1-2 分钟，访问 `https://你的用户名.github.io/你的仓库/`

5. **（可选）绑定自定义域名**

   修改 `CNAME.example` → `CNAME`，写入你的域名（如 `pixelpals.你的域名.com`）。
   在 DNS 服务商处添加 CNAME 记录指向 `你的用户名.github.io`。

   ```bash
   cp CNAME.example CNAME
   # 编辑 CNAME 写入真实域名
   git add CNAME && git commit -m "add custom domain"
   git push
   ```

---

## 方式二：全栈部署（含后端登录/注册）

如需用户系统，需部署 Node.js 后端。`cyberpet.html` + `server.js` 配合使用。

### 部署平台建议

| 平台 | 说明 |
|------|------|
| [Railway](https://railway.app) | 一键部署 Node.js，免费额度够用 |
| [Render](https://render.com) | 免费 Web Service，支持 Express |
| [Vercel](https://vercel.com) | 需将 server.js 改写为 Serverless Functions |
| 自建 VPS | 安装 Node.js + PM2 进程守护 |

### Render 部署示例

1. 在 Render 创建 **Web Service**
2. Build Command: `npm install`
3. Start Command: `node server.js`
4. 环境变量无需设置（使用内嵌 JSON 文件数据库）

> **注意**：`db.json` 在 Render 免费实例上会在休眠后重置。如需持久化，改用 MongoDB Atlas 免费层，将 `server.js` 中的 JSON 文件读写替换为 Mongoose 连接（仓库中有原始版本可参考）。

---

## 文件说明

| 文件 | 用途 |
|------|------|
| `index.html` | GitHub Pages 入口，纯前端运行 |
| `cyberpet.html` | 完整版前端（配合后端使用） |
| `server.js` | Express 后端（登录/注册/宠物数据同步） |
| `package.json` | 后端依赖 |
| `CNAME.example` | 自定义域名模板 |
| `.gitignore` | Git 忽略规则 |

---

## 本地预览

```bash
# 纯静态版
start index.html

# 全栈版（需先 npm install）
node server.js
# 访问 http://localhost:3000
```