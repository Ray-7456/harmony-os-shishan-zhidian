# ![山顶插旗的像素表情](assets/summit.svg) Harmony OS 屎山之巅

**给用 AI 写鸿蒙应用的人，一份可以直接交给编程助手的中文排错指南。**

拼音还没选词，文件里怎么多了一个 `n`？在 B 目录里构建，手机上怎么还是 A 的包？云测显示 100%，为什么还有机型没跑完？

这里记录了一个本地优先笔记应用在手机、平板、折叠屏和二合一设备上的开发经验。每篇从用户能看见的现象出发，给出第一处值得检查的状态、能推翻当前猜测的对照，以及修完后要再走一遍的操作。

**[下载 Skill · v0.4.0](https://github.com/Ray-7456/harmony-os-shishan-zhidian/releases/download/v0.4.0/harmonyos-deveco-field-guide-v0.4.0.zip)**　·　[下载单篇 Markdown](https://github.com/Ray-7456/harmony-os-shishan-zhidian/releases/download/v0.4.0/HarmonyOS-DevEco-Guide-v0.4.0.md)　·　[查看更新](https://github.com/Ray-7456/harmony-os-shishan-zhidian/releases/tag/v0.4.0)　·　[MIT](LICENSE)

主分支 · HarmonyOS Stage · ArkTS / ArkUI · 11 个专题 · 59 个编号场景 · 18 组离线实验

### 主分支比 v0.4.0 多了什么？

- [保存提示挤掉按钮](references/window.md#w13)和[返回两层丢失原始草稿](references/editor.md#e10)各有一组离线对照。前者要留在原页再输入，后者要在两次返回之间补一次回调。
- [布局树可读但画面全黑](references/device.md#h10)和[快速重开后主线程阻塞](references/performance.md#t6)各出现过一次。两例列出如何留证、哪些猜测还不能成立。
- [组件标签复测](references/arkts.md#a5)补充了弹层更换标题后核对右上角操作的方法。

需要以上内容请[下载主分支源码](https://github.com/Ray-7456/harmony-os-shishan-zhidian/archive/refs/heads/main.zip)。上方 v0.4.0 附件保留发布时的 55 个场景和 16 组实验。

### v0.4.0 亮点 · 新增 12 个场景和 5 组离线实验

- [首行撤销，为什么视图跳到文末？](references/editor.md#e8) 先验文件，再看哪次回传取消了光标恢复。
- [导入完成后，点开第一篇就卡住](references/performance.md#t5)。把同一份长文分别放进批量解析、冷启动和手动打开三条路径。
- [另存时已经有一个空文件](references/storage.md#f4)。用已有空文件和非空文件验证覆盖保护。
- [48 像素怎么量出了 47.993423？](references/window.md#w12) 用七个对照按钮区分网页测量误差与实际布局缩窄。

## ![小虫](assets/bug.svg) 你卡在哪一步？

| 你遇到的现象 | 先检查什么 | 去哪里看 |
| --- | --- | --- |
| 开发前要给按钮留多大热区，折叠屏宫格该按 40% 还是 50% | 对照设备、窗口、标准条款和体检工具版本 | [华为量化要求与边界样例](references/huawei-rules.md) |
| 复制了示例，TypeScript 测试能跑，ArkTSCheck 报错 | 正在构建的 product、实际导入、SDK 声明与规则名 | [工程与语言 A1–A5](references/arkts.md) |
| IDE 能编译，终端找不到 Java，换了工作树还拿到旧包 | 包装脚本从哪里算工程根，最终进程在哪里运行 | [DevEco 与 Hvigor B1–B3](references/deveco.md) |
| 自检旧问题复发、签包校验失败、云测有警告或启动画面异常 | 报告和当前候选包是否对应，实际设备执行到哪一步 | [设备、云测与自检 H1–H10](references/device.md) |
| 悬浮栏没光、隐藏后还能点、关闭搜索后选错页 | 材质类型、后代命中和页面选择分别记录 | [HdsTabs 导航 D1–D4](references/dock.md) |
| 键盘遮住输入框、列表掉焦、展开后按钮贴底或截字 | 实际窗口、焦点归属、系统避让与容器已有间距 | [窗口与键盘 W1–W13](references/window.md) |
| 正文串文、首字错位、视频回退黑屏、PDF 高亮消失 | 先区分正文写入、播放器实例切换和文档重绘 | [编辑器与附件 E1–E10](references/editor.md) |
| 选完目录能读，重启失权，或保存后文字倒退 | URI 授权、文件身份、写入顺序与独立回读 | [文件与保存 F1–F4](references/storage.md) |
| 私有内容出现在 AI 摘要里，切篇后旧回答覆盖新回答 | 派生来源、实际请求内容、接收方与结果归属 | [端侧数据 P1–P3](references/data.md) |
| 加了 TaskPool 还是卡，或 ArkTS 构建拒绝并发入口 | 编译失败先查并发入口引用，卡顿再分段计时 | [异步与性能 T1–T6](references/performance.md) |
| 想写复现报告，或分不清 IAP 价格回执与商品状态 | 哪项证据能支持哪条结论，还缺什么对照 | [复验与贡献模板](references/evidence.md) |

刚接手工程，建议从 [A1 找实际入口](references/arkts.md) 开始，接着用 [B2 对照工作树](references/deveco.md)，最后按 [H1 核实设备上的包](references/device.md)。

## 先试一个数字相同、结论不同的例子

同一次点击，离手后 90 ms 界面开始变化，1000 ms 时转场页占位符全部加载完成。报告该怎么读？

| 查哪一项 | 实测 | 对照结果 |
| --- | ---: | --- |
| AppAnalyzer 表 2 的点击响应 | 90 ms | 在 100 ms 以内 |
| 表 2 的点击完成 | 1000 ms | 超过 900 ms |
| 旧表 10、13 的点击完成 | 1000 ms | 在 1600 ms 以内 |

这组数据是合成示例。先看报告采用的工具版本、检测项和计时终点，再判断是否达标。[查版本和适用设备](references/huawei-rules.md#analyzer) · [看边界实验](examples/lab.mjs)

## 同一个症状，为什么可能要修两个地方？

> 在甲里写“红桥”，新建空白的乙，输入“白塔”。重开乙却看到了“红桥白塔”。每次切篇都得销毁编辑器吗？

先把同一轮操作的状态排在一起。下面两行使用虚构数据，最后一列之前的差异决定先查哪里。

| 乙允许输入前 | 乙首次待写快照 | 冷开乙的原件 | 优先排查 |
| --- | --- | --- | --- |
| 红桥 | 红桥白塔 | 红桥白塔 | 放行前就有旧字。查清空是否生效、旧回调是否仍能修改新实例 |
| 空 | 白塔 | 红桥白塔 | 快照正确。查写入目标、追加模式，以及旧任务是否晚于新任务落盘 |

如果原件只有“白塔”，旁阅却多了“红桥”，就沿读取缓存和文档身份继续查。试着让 Agent 找到**第一次出错的状态**，再决定要不要重建组件。

[看编辑器的失败对照](references/editor.md) · [看保存竞争的反例](references/storage.md) · [读可运行的实验源码](examples/lab.mjs)

## ![手册](assets/book.svg) 怎么装，怎么用

### 直接阅读

正式版单篇 Markdown 收录 v0.4.0 的全部 11 个专题，目录可在支持 HTML 锚点的阅读器中跳转。阅读不需要开发环境、模型密钥或原项目。单篇版供人阅读，安装 Agent 请用 ZIP。

### 作为 Agent Skill

1. 下载本页的 Skill 压缩包，解压得到 `harmonyos-deveco-field-guide` 文件夹。使用 GitHub 的 Source code 下载时，需把解压后的仓库目录改成这个技能名。
2. 把整个文件夹复制到宿主的技能目录。例如使用项目级 `.agents/skills/` 时，目录结构如下。已装旧版请先备份并整体替换，避免新旧章节混用。
3. 打开新会话，显式调用技能，让它先说出选择的参考章节。宿主不支持 Skill 时，可直接提供 [SKILL.md](SKILL.md) 和对应章节。

```text
.agents/skills/harmonyos-deveco-field-guide/
├── SKILL.md              入口与问题分流
├── agents/openai.yaml    展示信息
├── references/           按任务查询的专题
├── examples/lab.mjs      可选的离线实验
├── assets/               像素图标
├── README.md
└── LICENSE
```

安装无需执行脚本。排查真实工程时，编译、设备连接和云测仍需对应工具与授权。移除复制进去的技能目录即可卸载。

### 四条可以直接试的提示词

**第一次接手工程**

```text
用 $harmonyos-deveco-field-guide 只读检查这个鸿蒙项目。沿一次保存操作
找出实际页面、写入入口和构建产品。列出你看到的文件依据和还不能确认的环节。
```

**修一个输入问题**

```text
用 $harmonyos-deveco-field-guide 排查键盘收起后点正文，首字却落到标题。
先区分坐标、编码和焦点时序。允许改当前工程和跑宿主测试，不操作设备。
修完给我中文、表情、已有选区和输入法预编辑的回归步骤。
```

**核对折叠屏布局**

```text
用 $harmonyos-deveco-field-guide 检查这个折叠屏宫格。屏高 1000 vp，单行图片
高 450 vp。分别列出大屏设计标准和 AppAnalyzer 的适用条件、计算结果和依据。
如果设备或工具版本未知，明确还缺哪些信息。
```

**复查云测报告**

```text
用 $harmonyos-deveco-field-guide 检查这份脱敏云测结果。
按构建和机型列出已完成、警告、执行错误和未测项。
说明哪些结论能写进发布说明，不要重新提交任务。
```

## ![对勾](assets/pass.svg) 在本地跑一次故障对照

在解压的技能目录或仓库根目录，用 Node.js 22 执行以下命令。无需 npm 安装。

```bash
node examples/lab.mjs
```

主分支预期输出 **18 行 PASS**，v0.4.0 安装包输出 16 行。脚本只在内存中使用虚构数据，不联网、不访问设备、不读写用户笔记。

| 实验 | 你能观察到的差异 |
| --- | --- |
| E10、W13 | 同值回填与主动编辑、首次保存与再次编辑的区别 |
| E8、W11 | 程序回传和用户手势怎样改变光标与阅读位置 |
| W12、F4、S1 | 小数测量、空目标保护和按订单合并在途请求 |
| E1、E2、E4 | 清空被拒后继续输入，临时拼音与正式英文，以及中文和表情在 UTF-8 与 UTF-16 下的位置差异 |
| F2、T3 | 忽略旧回执仍可能留下旧文件，同一文档重新打开也能收到过期结果 |
| P1 | 同名前缀、间接来源和过期预览如何影响发送范围 |
| W4、H5 | 已有留白重复叠加，以及云测总览与单机结果不一致 |
| W6 | 数字和字符串形式的同一焦点错误，以及不能吞掉的未知异常 |
| 宫格、点击完成 | 同一组数据分别对照不同设备与不同工具版本的阈值 |

这些实验检验的是简化模型。实际输入法、渲染、文件提供方、云测平台和真机行为要另行验证。每组的适用范围见[实验说明](references/evidence.md)。

## v0.4.0 新增场景

| 专题 | 可复查的问题 |
| --- | --- |
| [组件 A4–A5](references/arkts.md#a4) | 私有成员撞名、展开后仍显示旧标签 |
| [正文 E7–E9](references/editor.md#e7) | 隐藏链接与闭符号、撤销落点、同名待办与驻留预览 |
| [窗口 W9–W12](references/window.md#w9) | 查找抢焦、工具栏预算、阅读漂移、ArkWeb 触区 |
| [文件 F4](references/storage.md#f4) · [性能 T5](references/performance.md#t5) | 另存空目标、超长正文的挂载代价 |
| [沙盒 S1](references/evidence.md#s1) | 异步查单期间退出、同笔确认和新续订的区别 |

新增实验 E8、W11、W12、F4、S1 可直接用 Node.js 22 运行。它们分别检查撤销落点、阅读漂移、小数触区、文件保护和重复请求。

[查看与 v0.3.0 的完整差异](https://github.com/Ray-7456/harmony-os-shishan-zhidian/compare/v0.3.0...v0.4.0)

<details>
<summary>回看 v0.3.0 的更新</summary>


2026-12-21 · 本版新增 1 个专题、9 个编号场景和 3 组离线实验。

- [华为量化要求](references/huawei-rules.md)区分设计标准、工具版本和项目观察，涵盖点击热区、手势、底部避让、折叠窗口、时延与图标资源。

- [商家自检严重项复发](references/device.md#h7)从报告回查当前签包、合入提交和回归用例。
- [重签包核验](references/device.md#h8)与[桌面启动对照](references/device.md#h9)分别记录输入输出参数和启动入口。
- [搜索拒焦与弹层](references/window.md#refs-interaction)、[视频与 PDF](references/editor.md#e5)、[TaskPool 构建](references/performance.md#t4)附合成输入与复测边界。

[查看与 v0.2.1 的完整差异](https://github.com/Ray-7456/harmony-os-shishan-zhidian/compare/v0.2.1...v0.3.0)

</details>

## 证据范围与贡献

案例主要来自目标与兼容 SDK 均为 26.0.0 的 Stage 工程。单个接口的起始版本、设备能力和使用限制请看对应章节。遇到其他 SDK 版本，先核对本机声明。文中的历史观察只覆盖当时记录的设备与操作，故障注入只证明指定路径存在风险。

欢迎[提交踩坑记录或勘误](https://github.com/Ray-7456/harmony-os-shishan-zhidian/issues/new?template=case.md)。请附上 SDK、设备形态、最小合成输入、操作顺序、预期、实际和复现次数。若能提供一个推翻现有解释的反例，请一并写上。

请先移除真实正文、账号、令牌、设备标识、签名材料、私有路径和原始日志。截图也要检查通知、输入法候选与最近任务。更多细节见[贡献模板与评测题](references/evidence.md)。

独立社区项目，采用 [MIT License](LICENSE)。外部文档和示例保留各自的权利。
