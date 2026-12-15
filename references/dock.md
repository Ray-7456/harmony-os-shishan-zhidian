# HdsTabs 悬浮导航，分开测光感、形状、命中和选中

场景是五项底栏，中间项打开搜索浮层，关闭后仍在原页。阅读时底栏收起，留下可点的手柄。先确认导入为 `@kit.UIDesignKit` 的 HdsTabs。普通 ArkUI Tabs 有自己的属性表。

## D1　看得到模糊，拖动却没光

**文档边界**　按 API 26 资料，HdsTabs 组件和它的浮动样式起始版本不同。`barFloatingStyle` 自 6.1.0（API 23）提供，限 Stage，TV 无效果。逐个字段核对目标版本。不能仅凭 API 数字推断硬件支持或视觉表现。

1. **建立正常导航对照**。横向、底部、覆盖内容，核对 `vertical(false)`、`barPosition(BarPosition.End)`、`barOverlap(true)` 以及浮动样式。暂去掉自绘渐变、额外模糊和内层实色背板。底部预留可滚动空间，最后一行能完整露出。
2. **查类型**。浮动样式不填 `systemMaterialEffect` 时没有这层新材质。传入参数但省略 `materialType` 时默认 `NONE`。`materialLevel` 默认 `ADAPTIVE`。只调等级不能选中沉浸类型。
3. **查设备**。PC 或二合一使用这组 HDS 材质参数前，先用 `hdsMaterial.getSystemMaterialTypes()` 查询，即使准备用自适应等级。其他适用设备在手选等级前也要查。查询失败单列为未知，明确不支持时保留可用的普通栏。通用 ArkUI 的 `uiMaterial` 查询不能替代 HDS 类型查询。
4. **只改一个变量**。确认支持 `IMMERSIVE` 后，以该类型配 `ADAPTIVE` 做基准，再比较 `GENTLE`。`SMOOTH` 属于等级。固定背景、主题、触摸路径和时长。浅底看不清，再单独比较默认 `lightColor` 与有足够色差的颜色。光效变化、左右手跟随、文字可读性分开记录。

**历史与反例**　某版把通用弹层的模糊判断套到了主栏，全局等级为 SMOOTH 时主栏分支被跳过。后续主栏单独使用 IMMERSIVE 和 GENTLE，手柄仍走通用路径。核读的实现中未在主栏构造处看到二合一的 HDS 类型查询，迁移时须补查。这组参数不能证明功耗、温度或流畅度。

## D2　左右露边，底部多一条色带

用容器的可用宽度计算同一套栏宽、对应宽度档、点击区域与圆角裁切。检查侧边距有无扣两遍，胶囊半径按实际高度的一半试。避免超宽内栏配负偏移，先在前后台往返、窄宽切换后看两端接缝，再决定是否需要裁切。最后一项能点时也检查文字是否被切掉。

| 看起来相似的配置 | 判读 |
| --- | --- |
| `HdsTabs.barFloatingStyle` 内的 `gradientMask.maskHeight` | 浮动样式文档明确蒙层高度不能为 0。历史源码出现过 0，不作为推荐。保持其余配置不变，比较不传该蒙层和合法正高度 |
| `HdsTabs.barBackgroundStyle` 中的 `maskHeight` | 独立入口。按此处的文档与目标 SDK 检查，不从上行推导同一限制或保证 |
| 普通 ArkUI Tabs 的浮动样式 | 组件与字段层级不同。普通 Tabs 的示例值不能解决前两行的适用性问题 |

## D3　栏收起后还跳页，展开手柄挡住中间文字

**建议实验**　在 Stack 中叠放带文字子节点的手柄和五个可计数按钮。先只改 opacity，点两层重合的文字、图标和变换后的原区域。再只改父级命中模式。`HitTestMode.None` 仍允许后代参与测试。支持 `BLOCK_DESCENDANTS` 的 Stage 环境（API 20 起）可以让隐藏分支及其后代一起退出命中。

| 状态 | 栏分支 | 手柄分支 | 期望计数 |
| --- | --- | --- | --- |
| 收起 | 禁用整支命中与无障碍遍历 | 默认 | 点旧标签不导航，点手柄展开一次 |
| 展开 | 默认 | 禁用整支命中与无障碍遍历 | 点中间文字、图标各一次，各打开一次搜索 |

不要封共同父层。旧版本可评估条件移除隐藏分支，另验状态保存与动画。栏内拖动若触发页面收栏，记录父子触摸事件先后，限制收栏手势的起始区域。不要在全页无条件吞事件。补测读屏顺序、键盘激活、减弱动效和快速反复开关。

## D4　搜索关了，中间项却保持高亮

**历史**　API 26 二合一模拟器的窄窗中，仅在点击处理里恢复索引，宿主模拟通过，原生选择仍可能稍后提交。项目在 `onTabBarClick` 中派发打开动作，在 `onContentWillChange` 中拒绝切入虚拟内容页。程序化恢复选中时不再次派发。对应隔离包有返回原文继续输入的记录。触摸以外的激活路径需独立验证。

**验收**　从左、右两个真实页分别打开搜索，取消一次、打开结果再返回一次。每轮记录原页 ID、原生选中索引、浮层打开次数与返回焦点。选中跟随页面，不能靠额外绘制一个高亮椭圆掩盖错误。发生回归先恢复普通导航外观，保留动作与页面的分离，再逐项加回材质。

来源　[悬浮栏](https://developer.huawei.com/consumer/cn/doc/harmonyos-guides/ui-design-hds-tabs-bar-floating) · [HdsTabs 属性与 SystemMaterialParams](https://developer.huawei.com/consumer/cn/doc/harmonyos-references/ui-design-hdstabs) · [hdsMaterial](https://developer.huawei.com/consumer/cn/doc/harmonyos-references/ui-design-hdsmaterial) · [普通 Tabs](https://developer.huawei.com/consumer/cn/doc/harmonyos-references/ts-container-tabs) · [命中模式](https://developer.huawei.com/consumer/cn/doc/harmonyos-references/ts-appendix-enums) · [触摸测试](https://developer.huawei.com/consumer/cn/doc/harmonyos-references/ts-universal-attributes-hit-test-behavior)。

工坊对照　[样例仓库](https://gitcode.com/HarmonyOS_Samples/sample_in_harmonyos) 的 `features/abilitycommon/src/main/ets/view/HomeView.ets`，查 `updateTabsModifier`。留意外层条件与底部距离的来源。
