# Outman

> AI 驱动的销售账号矩阵打造工具 · Web 工作台版

让你的销售员工 5 分钟拥有专业的卖货账号矩阵。

---

## 🚀 快速开始

```bash
# 1. 安装依赖
npm install
# 或者
pnpm install

# 2. 启动开发服务器
npm run dev

# 3. 浏览器打开
http://localhost:3000
```

> 💡 桌面 Web 版,建议在 **1280px 以上**分辨率浏览。

---

## 📐 完整路由

| 页面 | 路径 | 说明 |
|------|------|------|
| Landing | `/` | 产品介绍 + 体验入口 |
| 工作台 | `/dashboard` | 数据面板 + 我的人设 |
| Step 1 | `/step1` | 品类与人群选择 |
| Step 2 | `/step2` | 人设方案(核心页) |
| Step 3 | `/step3` | 竞品对标 |
| Step 4 | `/step4` | AI 选品 |
| Step 5 | `/step5` | 内容生成 + 导出 |

---

## 🎨 设计风格

**简约科技时尚** · 桌面工作台风格:

- **配色**:蓝紫渐变(`#3563ff → #8b5cf6`) + 多彩 Accent + Ink 灰阶
- **布局**:经典三栏(左侧导航 + 中间主区 + 右侧辅助)
- **字体**:Inter / SF Pro / PingFang SC 系统字体
- **质感**:玻璃模糊背景、Mesh 渐变、卡片悬浮
- **交互**:btn-press 反馈、流畅过渡、加载动效

---

## 📦 技术栈

- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS** (定制化主题)
- **lucide-react** (图标库)

---

## 🗂️ 项目结构

```
outman/
├── app/
│   ├── layout.tsx              # 根布局
│   ├── page.tsx                # Landing 首页
│   ├── globals.css             # 全局样式
│   ├── dashboard/page.tsx      # 工作台
│   ├── step1/page.tsx          # 品类选择
│   ├── step2/page.tsx          # 人设方案
│   ├── step3/page.tsx          # 竞品对标
│   ├── step4/page.tsx          # AI 选品
│   └── step5/page.tsx          # 内容生成 + 导出
├── components/
│   └── layout/
│       ├── sidebar.tsx         # 左侧导航
│       ├── top-bar.tsx         # 顶部栏
│       └── stepper.tsx         # 步骤指示器
├── lib/
│   ├── data.ts                 # 模拟数据
│   └── utils.ts                # 工具函数
├── tailwind.config.js
├── package.json
└── README.md
```

---

## 🎯 推荐演示路径

提报或自测时建议:

1. `/` → 看 Landing 整体感,点击「立即体验」
2. `/dashboard` → 看工作台数据 + 入口设计
3. `/step1` → 30 秒选完所有参数
4. `/step2` → 重点展示人设大卡 + 6 维档案 + 算法依据
5. `/step3` → 1 分钟看竞品列表
6. `/step4` → 选品 + 右侧匹配度算法
7. `/step5` → 切换 4 个平台 Tab,看内容差异 → 点完成导出

**总时长 5-8 分钟跑完完整闭环**。

---

## ⚠️ 合规设计

Outman 在所有页面都体现以下合规边界:

- ✅ 工具**只输出素材包**,不操作账号
- ✅ AI 生成内容**显著标识**
- ✅ 主页**披露「奥特莱斯导购」身份**
- ✅ 头像**不生成虚拟真人面部**
- ✅ 内容**经过合规检查**(广告法词库)

---

## 🛠️ 自定义指南

### 修改配色
编辑 `tailwind.config.js` 的 `colors` 字段。

### 修改示例数据
编辑 `lib/data.ts`,所有页面的展示数据都从这里取。

### 添加新页面
在 `app/` 下创建新文件夹和 `page.tsx`,自动生成路由。

### 修改 Logo / 品牌色
1. 修改 `components/layout/sidebar.tsx` 中的 Logo
2. 修改 `app/page.tsx` 中的顶部 Logo
3. 修改 `tailwind.config.js` 中的 `primary` 色系

---

## 📡 后续接入真实接口

当前 Demo 使用 mock 数据,正式版需要对接的接口:

1. **人设生成接口** (Step2) — POST /api/persona/generate
2. **竞品采集接口** (Step3) — POST /api/persona/competitors
3. **商城选品接口** (Step4) — POST /api/products/recommend
4. **AI 内容生成接口** (Step5) — POST /api/content/generate
5. **导出打包接口** (Step5 末尾) — GET /api/export/pack

接口详细设计见 PRD 文档第 5.2 节。

---

## 📞 反馈

Outman 产品组 · Powered by Onekey AI

仅供奥特莱斯实名导购使用 · 所有内容遵循中国法律法规与各平台社区规范
