# 随机塔罗抽牌网站

一个塔罗抽牌小网站，输入想问的问题，扇形铺牌，按顺序抽三张（过去/当下/结果），
含正逆位、真实牌面图标，还能调用 AI 做更深入的解读。所有随机逻辑在浏览器里用
`Math.random()` 完成，是真随机，不是提前写死的结果。

前端是纯 HTML + CSS + JS，AI 深度解读功能靠一个 Vercel Serverless Function 实现。

## 文件结构

```
tarot-site/
├── index.html          页面结构
├── style.css            样式（含神秘感背景、卡牌动画）
├── tarot-data.js        78张牌的数据、含义、图标
├── script.js             抽牌交互逻辑、AI解读请求
├── api/
│   └── interpret.js     Vercel 后台函数，调用 Claude API 做深度解读
├── vercel.json           Vercel 配置
└── README.md
```

## 本地预览（仅静态部分）

直接双击 `index.html`，能看到抽牌、动画、固定牌义，但「AI 深度解读」按钮会报错，
因为后台函数需要部署到 Vercel 才能跑起来（本地没有安全存放 API key 的地方）。

## 部署到 Vercel（免费）

### 第一步：把代码传到 GitHub

在这个 `tarot-site` 文件夹里打开终端：

```bash
git init
git add .
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/你的用户名/tarot-site.git
git push -u origin main
```

（先在 github.com 建一个空仓库，把 `你的用户名` 换成你自己的）

### 第二步：在 Vercel 导入项目

1. 打开 [vercel.com](https://vercel.com)，用 GitHub 账号登录
2. 点 "Add New" → "Project"
3. 选中你刚推上去的 `tarot-site` 仓库，点 "Import"
4. Framework Preset 保持 "Other" 不用改，其他设置也不用动，直接点 "Deploy"

等一两分钟，Vercel 会给你一个网址，形如：

```
https://tarot-site-xxxx.vercel.app
```

这一步之后，抽牌、动画这些静态功能已经能正常访问了，但 AI 解读还差最后一步。

### 第三步：配置 AI 解读功能

「获取 AI 深度解读」按钮需要一个 Anthropic API key 才能工作：

1. **申请 API key**：打开 [console.anthropic.com](https://console.anthropic.com)，注册账号，
   进 API Keys 页面创建一个 key（`sk-ant-` 开头的一串字符）。需要绑定付款方式，但按用量付费，
   一次解读大概几分钱人民币。

2. **在 Vercel 设置环境变量**：打开你这个项目在 Vercel 的页面 → Settings → Environment Variables
   - Key 填：`ANTHROPIC_API_KEY`
   - Value 填：你刚申请的那个 key
   - Environment 选 Production（也可以顺便勾 Preview / Development）
   - 保存后，去 Deployments 页面，找最近一次部署，点右边的 "..." → "Redeploy"（环境变量只有重新部署才会生效）

3. 重新部署完成后，「获取 AI 深度解读」按钮就能正常用了。

### 注意

- API key 不会暴露给访问网站的人，它只存在于 Vercel 后台，前端只是请求你自己的 `/api/interpret`，
  由这个函数在服务端去调用 Anthropic API。
- 以后想改代码，本地改完直接 `git push`，Vercel 会自动重新部署，不需要手动操作。

## 想改的地方

- **配色/神秘感背景**：改 `style.css` 里 `:root` 的颜色变量，以及 `.bg-glow` / `.bg-stars` 部分
- **牌面图标**：改 `tarot-data.js` 里每张牌的 `icon` 字段（用的是 Tabler Icons 图标库的类名）
- **牌义文字**：改 `tarot-data.js`，大阿卡纳和小阿卡纳的含义都在里面
- **AI 解读的语气和深度**：改 `api/interpret.js` 里的 `systemPrompt`
- **标题/文案**：改 `index.html` 里的文字
