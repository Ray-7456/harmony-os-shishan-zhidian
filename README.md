# ![山顶插旗的像素表情](assets/summit.svg) Harmony OS 屎山之巅

**鸿蒙开发避坑指南 · 给用 AI 写鸿蒙应用的人，也给实际动手的 Agent。** 中文 · Stage / ArkTS / ArkUI · v0.2.0 · 2026-12-16 · [MIT](LICENSE)

拼音还在候选栏里，文件为什么多了一个 `n`？在 B 目录里构建，手机上怎么还是 A？一个标签明明透明了，怎么还能点？这里把本地优先笔记应用开发中遇到的问题拆成可以自己验证的小实验。

[工程与语言](references/arkts.md) · [构建](references/deveco.md) · [设备](references/device.md) · [悬浮导航](references/dock.md) · [键盘与窗口](references/window.md) · [编辑器](references/editor.md) · [文件](references/storage.md) · [AI 外发](references/data.md) · [性能](references/performance.md) · [复验](references/evidence.md)

## ![小虫](assets/bug.svg) 先试一个问题

> 新建乙，键入“白塔”，重开后发现甲的末段也在乙里。要不要每次切篇都销毁编辑器？

先把同一次操作的四份证据排成一行。假设得到下面这组**合成记录**。

| 目标文档 | 放行输入前的原生内容 | 首次待写快照 | 冷开文件 |
| --- | --- | --- | --- |
| 乙，空 | 甲的末段 | 甲的末段＋白塔 | 甲的末段＋白塔 |
| 乙，空 | 空 | 白塔 | 甲的末段＋白塔 |

第一行应检查清空结果和旧回调。第二行先查写入的目标、模式与迟到任务。对第二行反复重建编辑器会浪费时间。[看完整对照](references/editor.md) · [检查保存路径](references/storage.md)

## ![手册](assets/book.svg) 怎么用

1. **直接阅读**。打开 [按症状导航](SKILL.md)，选择最接近的现象。正在起步可按 [看懂工程](references/arkts.md) → [确认构建](references/deveco.md) → [验证设备](references/device.md) 顺序读。
2. **作为 Skill**。[下载打包版](https://github.com/Ray-7456/harmony-os-shishan-zhidian/releases/latest)，解压后保留整个 `harmonyos-deveco-field-guide` 目录，让 `SKILL.md` 与 `references/` 同级。GitHub 下载的仓库目录名与技能名不同，安装时将副本命名为 `harmonyos-deveco-field-guide`。按宿主支持的技能目录安装，例如项目内 `.agents/skills/harmonyos-deveco-field-guide/SKILL.md`。先备份同名旧版，避免两版混用。打开新会话，检查技能列表并要求它说出选中的参考文件。宿主若不支持发现，直接提供入口和对应章节。移除所复制的独立目录即可卸载。
3. **离线实验**。安装 Skill 无需 Node。想看故障对照时，在本目录用 Node.js 22 运行 `node examples/lab.mjs`。它只操作内存中的虚构样本，无 npm 依赖、无网络、无设备访问。[实验与验收](references/evidence.md)

### 两条可以直接试的请求

```text
用 $harmonyos-deveco-field-guide 检查这个鸿蒙项目。先只读，告诉我实际
构建入口、产品和 SDK。找出首条错误属于哪一步，列出一个能推翻你判断的观察。
```

```text
用 $harmonyos-deveco-field-guide 排查中文候选落盘。允许修改当前工程和跑
宿主测试，不操作设备。先做失败对照，说明哪些步骤还需要真实输入法。
```

## ![对勾](assets/pass.svg) 本版范围

v0.1.1 的导航、切篇、AI、构建与证据五篇已重写。新增 ArkTS、窗口、文件、设备和性能专题，以及可运行的离线对照。案例主要取自目标与兼容 SDK 均为 26.0.0 的 Stage 工程，个别历史记录另标范围。无需原项目、记忆插件、账号或私有文档。文内“历史”只描述过去的局部记录，发布本指南没有重跑应用构建或真机验收。

这是独立社区资料。许可覆盖本仓库中作者有权授权的内容。链接指向的第三方材料保留各自权利。欢迎按[案例模板与评测题](references/evidence.md)提交脱敏复现，尤其欢迎能推翻现有解释的反例。
