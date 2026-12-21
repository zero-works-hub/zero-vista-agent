# ZeroVista Agent

用 AI 助手把一段教材、一道题或一个课堂问题，做成学生可以动手验证的 **K12 互动课件**。

本仓库提供 [`zero-vista-courseware`](skills/zero-vista-courseware/SKILL.md) 技能，适用于各学段、各学科的备课、讲题和课堂演示。默认每课生成一个独立的 HTML 文件。把文件复制到教室电脑，断网后也能用浏览器打开，无需安装 AI 助手或启动服务器。

[试用样课](#试用样课) · [安装技能](#安装技能) · [制作第一份课件](#制作第一份课件) · [三维与离线检查](#三维与离线检查)

## 试用样课

无需安装技能。点击下表中的课名，在 GitHub 文件页选择 **Download raw file**，保存为 `.html` 后双击打开。也可以[下载整个仓库](https://github.com/zero-works-hub/zero-vista-agent/archive/refs/heads/main.zip)，解压后打开 [assets](skills/zero-vista-courseware/assets/) 目录。

| 样课 | 可以这样试讲 |
| --- | --- |
| [语文 · 窗边的纸船](skills/zero-vista-courseware/assets/reading.html) | 选出描写小满动作的句子。她在等雨停，还是在等人？点「看看另一种读法」，比较两种解释各有什么依据。 |
| [数学 · 二次函数的左右平移](skills/zero-vista-courseware/assets/parabola.html) | 先猜 `y = (x − 2)²` 往哪边移，再进入「探究」，把 h 从 2 拖到 −2，观察顶点和对应点。 |
| [音乐 · 四拍小乐队](skills/zero-vista-courseware/assets/rhythm.html) | 点「留作对照」，把最后一拍从休止改成拍手，再交换两版跟拍。没有音箱时可以看亮框。 |
| [地理与数学 · 太阳高度与杆影](skills/zero-vista-courseware/assets/sun-shadow.html) | 记录 30° 时的影长，再切换到 60°。太阳高度角翻倍，影长会减半吗？这个文件是二维版，三维版可在本地构建。 |

## 安装技能

### 使用命令行

在装有 Node.js、npm 和 Git 的电脑上，进入备课项目目录，运行 [Skills CLI](https://skills.sh/docs/cli) 命令，按提示选择使用的 AI 助手。

```sh
npx skills add zero-works-hub/zero-vista-agent --skill zero-vista-courseware
```

也可以用 `-a` 指定助手。以下两条命令任选一条，按需加上 `-g` 安装到个人目录，供多个项目使用。

```sh
# Codex
npx skills add zero-works-hub/zero-vista-agent --skill zero-vista-courseware -a codex

# Claude Code
npx skills add zero-works-hub/zero-vista-agent --skill zero-vista-courseware -a claude-code
```

### 手动安装或上传

下载仓库并解压，找到 [skills/zero-vista-courseware/](skills/zero-vista-courseware/)。保留整个技能目录，里面有教学指南、样课和可选脚本。

| 使用环境 | 操作 |
| --- | --- |
| Codex 或读取 `.agents/skills/` 的助手 | 将技能目录复制到项目的 `.agents/skills/` 下，确认存在 `.agents/skills/zero-vista-courseware/SKILL.md`。 |
| Claude Code | 复制到项目的 `.claude/skills/` 下。 |
| [Claude 客户端](https://support.claude.com/en/articles/12512198-how-to-create-custom-skills) | 压缩 `zero-vista-courseware` 文件夹并上传 ZIP，保留这一层目录。 |
| [WorkBuddy](https://www.workbuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Skills-Market)、[豆包工作](https://open.doubao.com/document/doubao-developer-guide/skill-integration-guide) | 若客户端提供「上传技能」，按页面要求上传。若要求 ZIP 根目录直接包含 `SKILL.md`，选中技能文件夹内的全部内容再压缩。 |

客户端的上传入口、附件读取和脚本执行权限因版本与账号而异。仅能使用普通对话时，可复制 [SKILL.md](skills/zero-vista-courseware/SKILL.md) 的正文并附上课堂任务。此时助手无法自动读取本仓库的样课和脚本。

## 制作第一份课件

安装后，在项目中打开新对话。Codex 可以输入 `$zero-vista-courseware`，Claude Code 可以输入 `/zero-vista-courseware`，然后描述希望学生完成的任务。

> 给五年级做一个 8 分钟的英语问路活动。画一张校园地图，让学生轮流扮演新同学和向导。第一轮给句型提示，第二轮隐藏提示，允许走不同路线。教室只有一台投影电脑，请支持点选路口和重新开始，交付可断网打开的 HTML。

也可以从已有材料开始，按课堂目标提出要求。

- **改编阅读课**　“用我上传的两段史料做对读活动。让学生标出相互支持和存在分歧的句子，保留出处，最后让各组说明自己的判断。”
- **做分层练习**　“保留这道分数加法题。基础版可以拼分数条，挑战版先隐藏图形，答错时再显示提示。”
- **做三维实验**　“用 Three.js 演示正方体截面。允许旋转视角和移动切面。关闭三维显示时，仍能在二维图里观察截面形状。”

如果助手只能返回源码，请将完整 HTML 按 UTF-8 编码保存为 `.html` 文件。上课前先核对教材内容、数据和答案，再断网打开文件，试一次操作、反馈和重讲。

更多备课思路见[学段与学科活动](skills/zero-vista-courseware/references/lesson-design.md)。制作独立课件无需安装 ZeroVista Studio。

## 三维与离线检查

以下步骤供需要改编三维样课或自动检查课件的开发者使用。普通 HTML 样课可直接打开。

从仓库根目录开始，在 macOS 或 Linux 终端运行以下命令。依赖和输出放在新建的临时目录中。示例使用 Node.js 22.23.2，自动检查默认调用本机 Chrome。

```sh
SKILL="$PWD/skills/zero-vista-courseware"
WORK="$(mktemp -d)"
cd "$WORK"
npm init -y
npm install vite@8.3.8 three@0.187.0 playwright@1.66.0

node "$SKILL/scripts/build-three.mjs" \
  "$SKILL/assets/sun-shadow.html" \
  "$SKILL/assets/shadow-3d.js" \
  ./sun-shadow-3d.html

node "$SKILL/scripts/check-offline.mjs" ./sun-shadow-3d.html
echo "$WORK/sun-shadow-3d.html"
```

打开输出文件，点击「三维观察」旋转视角，确认同一角度下影长保持不变。WebGL 2 不可用时仍可使用二维剖面。构建脚本只写新文件，再次构建请换一个输出文件名。

[离线检查脚本](skills/zero-vista-courseware/scripts/check-offline.mjs)会在桌面、手机宽度和受限 iframe 中加载课件，检查外部请求、脚本错误、图片加载和横向溢出。具体操作、学科结论和教室设备表现仍需单独验证。更多实现细节见[技术选型与制作](skills/zero-vista-courseware/references/rendering.md)。

## 许可证

本项目采用 [Apache License 2.0](LICENSE)。分发课件时请保留第三方依赖所需的许可声明，并确认所用教材、图片和音视频的使用权限。
