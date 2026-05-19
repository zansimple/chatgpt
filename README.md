# ChatGPT Desktop

> 用 Electron 将 ChatGPT 封装为 Windows 桌面应用，持久化登录，告别每次手动验证。  
> *A lightweight Electron wrapper that turns ChatGPT into a native Windows desktop app with persistent login.*

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![Platform](https://img.shields.io/badge/platform-Windows-lightgrey?logo=windows)
![Electron](https://img.shields.io/badge/Electron-31-47848F?logo=electron)
![License](https://img.shields.io/badge/license-MIT-green)

---

## ✨ Features / 功能亮点

| 功能 | 说明 |
|------|------|
| 🔐 持久化登录 | 基于 `persist:chatgpt` Session 分区，Cookie/Session 保存在本地，重启免登录 |
| 🌐 OAuth 支持 | 支持 Google / Microsoft / Apple 账号登录，弹窗在应用内共享 Session |
| 🕵️ 桌面 UA 伪装 | 注入桌面版 Chrome User-Agent，规避 OAuth "embedded browser" 拒绝 |
| 🔗 智能链接处理 | 登录类链接在应用内打开，非白名单外链交给系统浏览器 |
| 📌 单例运行 | 全局锁，重复启动自动聚焦已有窗口 |
| 🛠 内置菜单 | 主页 / 刷新 / 清除登录数据 / 缩放 / DevTools |

---

## 🛠 Tech Stack / 技术栈

- [Electron 31](https://www.electronjs.org/) — 桌面壳
- [electron-builder 24](https://www.electron.build/) — 打包 & NSIS 安装包
- [sharp](https://sharp.pixelplumbing.com/) + [png-to-ico](https://www.npmjs.com/package/png-to-ico) — 图标生成

---

## 📋 Prerequisites / 前置条件

- **Node.js** ≥ 18.x（推荐 LTS 版本）
- **npm** ≥ 9.x
- **Windows** 10/11 x64（运行 & 打包环境）

---

## 🚀 Getting Started / 快速开始

### 1. 安装依赖 / Install dependencies

```powershell
npm install
```

> ⚠️ 首次安装时，`sharp` 需下载 native binding，网络较慢时可配置 npm 镜像：
> ```powershell
> npm config set sharp_binary_host "https://npmmirror.com/mirrors/sharp"
> npm config set sharp_libvips_binary_host "https://npmmirror.com/mirrors/sharp-libvips"
> ```

### 2. 开发运行 / Run in development

```powershell
npm start
```

首次启动后完成一次登录，此后 Cookie/Session 自动持久化，重启无需再次登录。

---

## 📦 Build / 打包

生成 Windows NSIS 安装包：

```powershell
npm run build:win
```

产物位于 `dist/` 目录（`.exe` 安装包），可直接分发。

> 该命令会先自动执行 `npm run icon` 生成 `build/icon.ico`，再由 electron-builder 完成打包。

---

## 📁 Project Structure / 项目结构

```
chatgpt-desktop/
├── main.js           # 主进程：窗口创建、Session 管理、菜单、链接拦截
├── preload.js        # 预加载脚本（contextBridge / 安全隔离）
├── build-icon.js     # 图标生成脚本（PNG → ICO）
├── assets/           # 原始图标资源（PNG）
├── build/            # 构建用图标（icon.png / icon.ico）
├── dist/             # 打包产物（gitignore，不上传）
└── package.json      # 项目配置 & 构建规则
```

---

## 🔧 常见问题 / FAQ

**Q: Google / Microsoft 登录提示"不支持该浏览器"？**  
A: 确认 `main.js` 中 `DESKTOP_UA` 未被修改，应为完整的桌面版 Chrome UA 字符串。

**Q: 如何彻底退出登录？**  
A: 菜单栏 → **应用** → **清除登录数据**，会清空 Session 并重新加载主页。

**Q: 打包时 `sharp` 报错？**  
A: 执行 `npm rebuild sharp` 或删除 `node_modules` 后重新 `npm install`。

---

## 📄 License

[MIT](LICENSE) © 2026 zansimple
