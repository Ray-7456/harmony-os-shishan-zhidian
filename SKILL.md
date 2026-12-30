---
name: harmonyos-deveco-field-guide
description: 用于开发、排错和审查 HarmonyOS 鸿蒙 Stage 应用。按华为 UX 标准和 AppAnalyzer 版本核对布局与性能阈值。处理 ArkTSCheck、ArkUI 状态与焦点、RichEditor 中文输入与串文、HdsTabs、折叠屏和键盘、文件授权与保存、端侧 AI 数据范围、TaskPool 过期结果、DevEco Studio / Hvigor / HDC 构建和设备验证、云测结果判读和 IAP 沙盒状态核对。Use for HarmonyOS Stage app debugging and implementation. 不处理 Android、通用服务器或小艺技能发布。
---

# Harmony OS 屎山之巅 · 鸿蒙开发避坑指南

先识别用户要做的事。新功能先找同工程最小可用实现与对应官方样例，明确要保持的用户行为。排错先还原一次真实输入，定位**第一处与预期不符的状态**。审查优先给能触发的路径、影响和证据。用户只要解释时，直接解释。

## 按现象加载

只读相关章节。比如「输入后重开丢字」先比较编辑器、待写快照和持久内容，再决定看输入还是存储。

| 现象或任务 | 入口 | 第一项分流 |
| --- | --- | --- |
| 保存后再次输入挡住按钮、连退两层丢草稿 | [窗口 W13](references/window.md#w13) 与 [回填 E10](references/editor.md#e10) | 保留成功提示，模拟程序回填的同值回调 |
| 布局树可读却黑屏、恢复后快速重开退出 | [画面 H10](references/device.md#h10) 与 [阻塞 T6](references/performance.md#t6) | 对齐整屏、进程、故障与读回证据，不凭单次记录定因 |
| ArkWeb 小数触区、键盘抢焦、开合后阅读漂移 | [窗口 W9–W12](references/window.md#w9) | 区分输入归属、重排回调、CSS px 与原生 vp |
| 超长文档卡死、撤销跳末尾、链接搜到却无高亮 | [正文 E7–E9](references/editor.md#e7) 与 [性能 T5](references/performance.md#t5) | 先分开验证文件内容与可见落点 |
| 另存遇到空文件、沙盒确认重复 | [另存 F4](references/storage.md#f4) 与 [沙盒 S1](references/evidence.md#s1) | 核对授权目标、会话与请求身份 |
| 组件 key 冲突、Builder 显示旧标签 | [组件 A4–A5](references/arkts.md#a4) | 分开检查继承签名与状态依赖 |
| 开发前核对热区、底部避让、折叠布局、时延、图标或体检阈值 | [华为量化要求](references/huawei-rules.md) | 查条款、设备窗口、工具版本、量纲和比较边界 |
| 接手工程、ArkTSCheck、示例抄来编不过 | [工程与语言](references/arkts.md) | 当前产品用哪个 SDK，报错发生在哪个阶段 |
| IDE 绿、终端红、旧包、签名或磁盘增长 | [构建](references/deveco.md) | 入口实际落在哪个工程 |
| HDC 断连、装后没变化、切屏崩、录屏 | [设备](references/device.md) | 主机、连接、进程谁先失效 |
| 云测选不到设备、通过但有警告、试听无声 | [设备 H4–H6](references/device.md) | 选机组合、分项终态、真实音频输出 |
| 商家自检旧问题复发、重签包验签失败、实点桌面与命令启动不同 | [设备 H7–H9](references/device.md#h7) | 先查当前签包、报告和合入来源，再核对工具输出及实际入口 |
| 悬浮栏没光、点透、选错页 | [HDS 导航](references/dock.md) | 材质、命中、页面选择分别观察 |
| 键盘遮挡、列表掉焦、展开贴底、按钮截字 | [窗口与状态](references/window.md) | 实例重建、焦点转移还是坐标变了 |
| 搜索拒焦退出、覆盖层按钮失灵、半模态退出闪变 | [窗口 W6–W8](references/window.md#refs-interaction) | 比对原生错误表示、子控件命中及退场帧 |
| 切篇串文、拼音落盘、首字错位、附件消失、撤销错位 | [编辑器](references/editor.md) | 先看哪个事件首次携带不该写入的内容 |
| 全屏视频返回黑屏、PDF 搜索高亮随键盘消失 | [附件 E5–E6](references/editor.md#e5) | 对照播放器身份或文档坐标与重绘 |
| Picker 重开失败、只读仍写、草稿覆盖、同名链接 | [文件与保存](references/storage.md) | 权限、目标身份、版本分别比对 |
| 本地搜索、AI 外发、迟到的模型结果 | [端侧数据](references/data.md) | 哪个来源进入了哪次请求 |
| 首帧空白、异步结果倒退、TaskPool 卡顿或并发入口编不过 | [异步与性能](references/performance.md) | 分开算等待、计算与呈现 |
| IAP 价格保存与草稿、验收结论、投稿和取证 | [证据模板](references/evidence.md) | 哪条结论能由哪份记录支持 |

## 工作约定

- 先从检出、未提交修改、活动 product、模块、构建日志和设备记录取事实。缺少会改变决定的信息才询问。资料里的路径和命令只作线索。没有工程时给出合成对照和下一项观测，不虚构文件行号。
- 查接口时对照目标 SDK 的声明、对应版本官方文档与实际组件模式。标清官方约束、项目观察、尚待验证的假设。若证据矛盾，列出差异和能区分它们的最小实验。
- 只在授权范围内操作。默认用可丢弃样本、本地替身和独立测试包。安装、清数据、改全局配置、真实外发或发布须有对应授权。出现疑似错写或越权，先隔离受影响的写入或发送，保留原件和草稿。
- 有修改任务时，沿现有路径做最小变更。用原失败输入、正常对照和关键反例复验。构建、安装、实际交互、重开、性能分开报告。不能跑设备时交付可执行步骤和待测点。
- 回答先写能确认的判断和依据，再给分支操作与成功信号。修改过的内容补充回退方法、实测环境和未覆盖场景。不要把历史案例写成用户现场已查明的根因。
