# md2ppt 源稿目录（`sources/`）

本目录用于存放待编译为 HTML PPT 的 Markdown 源稿与测试模板。

## 使用约定

1. 将任意 `.md` 源稿（或配套图片资源放在 `sources/assets/`）放入本目录。
2. 遵循 [workflows/README.md](../workflows/README.md) 的三阶段工作流完成大纲整理、编译质检与视觉验收。
3. 内置推荐风格主题：
   - **`cosmos-course`**（深空极光课程风，复刻《张哥 AI 第一课》）：`-t cosmos-course`
   - **`swiss-editorial`**（瑞士极简杂志浅色风）：`-t swiss-editorial`
4. 本目录内建两份全语法验证模板：
   - [template-showcase.md](template-showcase.md)：通用全语法验证源稿（支持任意 `-t` 一键换肤）
   - [cosmos-course-showcase.md](cosmos-course-showcase.md)：深空极光课程风全套 10 版式像素级复刻模板
5. 最新版式插槽与主题清单见 [docs/guides/theme-and-layout-spec.md](../docs/guides/theme-and-layout-spec.md)（可随时通过 `md2ppt spec` 重新导出）。
