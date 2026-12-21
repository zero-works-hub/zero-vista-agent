# 在 ZeroVista 中复用课程

适用于能读取 ZeroVista 工作区且用户希望接入或修改已有课程的情况。先读仓库和目标模块的说明。核对当前实现，以下路径以仓库根下的 `zero-vista-main/vista-front/apps/vista-studio/` 为基准。仓库不可用时，可独立交付 HTML，注明未接入工作室。

## 查找已有能力

查 `src/library.ts` 确认课程 ID、目录和来源，再看 `src/course.ts` 的 `DocumentData`。课程设置与播放器按 `kind` 区分。

| kind | 适用内容 | 先看 |
| --- | --- | --- |
| earth | 地球运动、日期、地点和太阳高度 | `src/EarthLab.tsx`、`courses/models/` |
| geography | 地理实验、视角和分镜 | `src/GeographyLab.tsx`、`courses/geography/src/catalog.ts` |
| science | 学科模型、对比参数和观察点 | `src/ScienceLab.tsx`、`courses/models/src/science/` |
| guide | 分步图解与读图 | `src/GuideLab.tsx`、`courses/guides/catalog.ts` |

只改标题、提问或起始条件时，优先通过已有课程设置和单课导出完成。新增模型时，检查目录注册、参数范围、阶段与练习映射、二维后备画面和离线素材。不要把任意 HTML 当成可导入的 `DocumentData`。

## 保留现有导出约定

- 工作室使用 React 和 TypeScript。修改组件先核对本地版本和组件规范。沿用已有播放器与模型计算，避免在题解里写另一套公式。
- 对照 `src/export.ts`、`src/player.tsx` 和 `vite.config.ts`。仅在制作阶段读取模板与素材。导出后应保留 `third-party-notices`，完成 `STUDIO_EXPORT_DATA` 替换，图解插图、地理纹理和分镜按需内嵌。独立手写课件无需仿造这些内部标记。
- 使用当前课件的「导出 HTML」验证修改。「下载原版」不会包含刚修改的设置。测试答案和笔迹不会随课件保存。发布与上传另行处理。

## 验证范围

使用工作室指定的 Node 版本。改动源码时按模块 README 执行 `npm run lint`、`npm run build`、`npm test` 和受影响的模型测试。当前浏览器回归覆盖代表课件，新增课程还需单独验证导出文件。只制作独立课件时无需构建全部课程。
