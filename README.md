# SPAN · 影像选片台

把一组照片拖进浏览器，逐张打星、并排挑片，导出带色板的 JPG 小样和 CSV 笔记。照片保存在当前浏览器，原文件保持原样。

**[下载离线版（ZIP）](https://github.com/Aobaxi/span-photo/releases/download/v1.1.0/span-photo.zip)** · [校验值与版本说明](https://github.com/Aobaxi/span-photo/releases/tag/v1.1.0)

解压到固定目录，用 Edge 或 Chrome 打开 index.html。按 1 到 5 打星，按 C 对比。换浏览器或移动文件前先导出 CSV，保留选片记录。

[手机预览](docs/mobile.jpg) · [测试脚本](verify.cjs)

![SPAN 的选片视图、RGB 直方图和底部胶片带](docs/desktop.jpg)

## 选一组片子

- 初始相册「山海之间」有 9 张 AI 桥梁样片。左上角能切换相册。导入或拖放 JPG、PNG、WebP 等浏览器可读的图片后，会切到「本地照片」。
- 用左右方向键切换，1 到 5 打星，0 清空星级。P 入选，X 淘汰，再按一次取消。标记和改标题只写入浏览器。照片文件始终保持原样。
- C 对比。默认把当前照片放在左侧 A，下一张放在右侧 B。切换缩略图会替换 A，点「交换」切换编辑对象。相近画幅可拖动分界线，差异较大的画幅会并排。右下角能切换对比方式。
- V 查看总览。F 专注看图。滚轮缩放，双击切到两倍，拖动画面查看局部。G 切构图线。I 取色。点击色块可复制单个十六进制色值。
- 导出时可选择入选照片、当前筛选、全部或单张。JPG 是带标题、星级、色板的小样，单张小样最多容纳 60 张图。CSV 包含文件名、选片笔记和评分等信息。

## 数据和边界

- 导入的副本保存在当前浏览器的 IndexedDB 中，笔记、评分和外观偏好保存在 localStorage 中。无痕窗口、清理浏览器数据、切换浏览器或移动本地 HTML 都可能导致记录不可见。重要笔记请另存 CSV。左上角的「清除导入记录」只清理此浏览器内的副本及相应记录。
- 支持常用浏览器图片格式，不解码相机 RAW。直方图基于缩小后的图像，分 128 档，纵轴使用平方根便于观察弱信号。六色板由采样像素聚类得到，色值用于选片参考。取色器读取浏览器解码后的单像素。
- 内置样片的名称和点评为演示内容。底稿由内置 ImageGen 生成，保存在 `assets/`。完整提示词见 [prompts.md](assets/prompts.md)。

## 从源码生成离线文件

下载上方离线版即可选片。克隆仓库后，在项目根目录用 Node.js 运行 `node build.cjs`，生成 `index.html`。构建无需安装 npm 依赖。样片只在 assets 目录保存一次，内嵌样片的成品由发布包提供。

## 源码

`src/page.html` 是页面骨架。`theme.css` 和 `adapt.css` 负责界面、主题与响应式布局。`model.js` 负责存储和影像分析，`view.js` 管理视图，`actions.js` 管理交互，`output.js` 生成导出结果，`icons.js` 提供图标和通用函数。构建脚本会将已有 HTML 备份到系统临时目录下的 span-backups。

## 复测

```sh
npm ci
npx playwright-core install chromium --only-shell
npm test
```

测试会先重新构建单文件，再用独立的 Chromium 环境检查桌面和手机宽度、九张样片的解码、评分恢复、对比与总览切换。桌面端还会导出 CSV 和 JPG，并验证导入样片在重载后仍能打开。测试只使用仓库内的演示图片。

## 许可与来源

自有代码采用 [MIT 许可证](LICENSE)。第三方组件沿用各自的许可。图片和演示素材不在自有代码授权范围内。

assets 中的样片底稿由 ImageGen 生成，生成说明见 [prompts.md](assets/prompts.md)。预览图与单文件程序包含这些演示素材。运行时使用浏览器内置 API。自动测试使用 Playwright Core（Apache-2.0）和独立安装的 Chromium，离线包不含浏览器。
