# DeepSeek 费率指示器

[Русский](README.md) · [English](README.en.md) · **简体中文** · [日本語](README.ja.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português](README.pt.md)

> **由 AI 生成。** 本插件的代码、测试、文档、翻译和图形均由人工智能完全生成。

`@local/deepseek-tariff-indicator` 是 DeepSeek Harness 的插件。它直接在聊天输入框的模型选择器中显示 DeepSeek API 的当前费率——**PEAK** 或 **OFF-PEAK**，并每秒更新距离下次费率切换的倒计时。

仓库：[mpu3275/deepseek-tariff-indicator](https://github.com/mpu3275/deepseek-tariff-indicator)。

- 指示器仅对 DeepSeek 官方路由（`deepseek-account` 和 `deepseek-official`）显示；第三方模型和转售商不会显示。
- 处于 **PEAK** 时，徽标、圆点和文字变为红色。**OFF-PEAK** 使用主题中的绿色。
- 将鼠标悬停可查看按本地时区显示的具体切换时间及下一个费率。
- 所有计算都在浏览器中依据系统时钟完成。插件不发起网络请求，不读取对话，也不发送任何数据。

## 截图

### OFF-PEAK

![所选模型旁的绿色 OFF-PEAK 徽标和倒计时](docs/screenshots/off-peak.png)

### PEAK

![所选模型旁的红色 PEAK 徽标和倒计时](docs/screenshots/peak.png)

截图取自运行中的 DeepSeek Harness。第二张截图中的 PEAK 状态是通过在 DevTools
中临时调整时钟复现的；徽标及其样式是真实的。

## 语言

费率提示和插件管理器中显示的插件说明已翻译为 DeepSeek Harness 的内置语言
`ru`、`en`、`zh`、`ja`、`es`、`fr`、`de` 和 `pt`——俄语、英语、简体中文、
日语、西班牙语、法语、德语和葡萄牙语。说明和标题位于 `locale/*.json`，界面
文本位于 `client.js`。缺少翻译时使用英语。本 README 也已翻译为全部八种语言。

## 费率时段

插件遵循 [DeepSeek 官方定价页面](https://api-docs.deepseek.com/quick_start/pricing/)：

- **PEAK**——工作日 UTC 01:00–04:00 和 06:00–10:00，中国法定节假日除外。
- **OFF-PEAK**——其余所有时间，包括周末以及中国法定节假日的全天。

时间边界以 UTC 计算，因此结果不受用户时区影响。2026 和 2027 年中国法定节假日
日历依据中国政府官方通知内置：

- [2026 年](https://www.gov.cn/zhengce/zhengceku/202511/content_7047091.htm)；
- [2027 年](https://www.gov.cn/zhengce/content/202611/content_7085101.htm)。

调休上班的周末不会变成 PEAK：DeepSeek 明确说明周末的所有时段均为 OFF-PEAK。
对于 2026–2027 以外的年份，仅应用工作日规则；下一份安排公布后需要补充日历。
当日历未覆盖当前年份或下次切换所在年份时，悬停提示会明确警告不应用节假日例外。

## 指示器的显示位置

插件嵌入模型选择器内的标准槽位 `conversation.input.model.label`。它不会在下拉
列表及其各行中重复出现：那里仍显示普通模型名称。如果工具栏空间不足，
DeepSeek Harness 会像处理标准选择器一样把模型名称折叠为图标。

示例：

- `PEAK · 03:25:18`——红色徽标；
- `OFF-PEAK · 11:56:03`——绿色徽标；
- 周末的倒计时可能超过一天，例如 `OFF-PEAK · 63:00:00`。

## 安装

从 [GitHub Releases](https://github.com/mpu3275/deepseek-tariff-indicator/releases/latest)
下载 `.tgz` 压缩包，并把它的直接链接粘贴到 **Plugins → Add plugin**。DSH 会用
内置的包管理器安装插件，无需 Git 和 npm。

本地开发时，`deepseek-tariff-indicator` 目录是一个本地包。请通过
**Plugins → Add plugin** 选择此目录安装，或者使用 `plugin_manager` 的
`install_bundle` 动作并传入该目录的绝对路径。此包没有依赖项。

安装后，如果界面没有自动更新，请刷新 DeepSeek Harness 窗口。插件不需要配置。
禁用或移除插件后，徽标、其样式、计时器和词典都会被移除。

## 测试

测试使用内置的 Node.js 运行：

```text
node --test tests/*.test.mjs
```

测试涵盖高峰时段边界、周末、2026–2027 年节假日、倒计时、格式化、提供商识别、
八种语言的翻译、元数据、截图和槽位注册。
