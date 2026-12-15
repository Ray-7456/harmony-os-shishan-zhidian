# DevEco 与 Hvigor，先证明构建了哪一份

## B1　IDE 可用，命令行失败

**历史**　Windows 工程包装脚本曾需要显式定位 SDK、将配套 JBR 的 bin 放进本次进程的 PATH，并用 IDE 自带 Node 执行 Hvigor。主机验证却需要支持另外一组参数的 Node。不要把这组版本写成其他工程的全局依赖。

先固定工作树、产品、模块和构建类型，取失败进程环境及第一条有效错误。下面是 PowerShell 7 只读片段。返回空只表示当前 shell 未解析到命令。路径仅供本机比对。

```powershell
Get-Command java,node,hvigorw,ohpm,hdc -All -ErrorAction SilentlyContinue |
  Select-Object Name, Source
foreach ($key in 'DEVECO_SDK_HOME','JAVA_HOME') {
  $value = [Environment]::GetEnvironmentVariable($key)
  [pscustomobject]@{ Name = $key; Value = $value
    Exists = [bool]($value -and (Test-Path -LiteralPath $value -PathType Container)) }
}
```

| 第一条线索 | 继续查 | 能让你改变方向的结果 |
| --- | --- | --- |
| `Invalid value of 'DEVECO_SDK_HOME'` | 取实际启动进程看到的目录，核对 SDK 根层级、所需平台组件和 IDE 选择 | 目录可访问但没有所需组件时，修正 SDK 选择。不要只反复设置同一路径 |
| `spawn java ENOENT` | 查启动者的工作目录是否存在、PATH 能否解析对应 Java、包装脚本有无覆盖环境 | IDE 可启动 Java 不能证明脚本子进程也能。只设 JAVA_HOME 后仍报错就查真实执行路径 |
| `00303312` | 查 IDE 自定义 `idea.properties`、环境指定 SDK 及 `hvigor-config.json5` 固定的 Hvigor 和插件版本是否配套 | 目录存在仍可能版本不匹配。按[官方配置错误码](https://developer.huawei.com/consumer/cn/doc/harmonyos-guides/ide-hvigor-errorcode-00303-1)定位 |
| 找不到包或导入 | 区分 SDK kit、工程模块和 ohpm 依赖，核对对应 product、锁文件与安装日志 | 找得到包却缺导出，先核对实际版本。不要用 npm 随意补同名包 |
| 编译完成后签名失败 | 核对构建类型、活动签名配置引用、包名匹配与证书状态 | 不把签名失败归为 ArkTS 错。严禁把私钥、密码、完整配置贴进 issue |

一次只调整一个经核实的会话变量或入口，在隔离终端重试原任务。若首错移到编译或签名阶段，只说明上一个阻塞解除了。关闭临时终端即可撤销会话变量。清全局缓存、删锁文件、升级全套工具都会改变对照条件。

## B2　在 B 跑命令，拿到 A 的产物

**源码观察**　有的 Bash 包装脚本按自身文件位置算工程根。终端在 B，调用 A 下的脚本，目标仍可能是 A。两棵树甚至可以有相同 HEAD。

在 Git Bash 中把 `SCRIPT` 设成已知入口的路径，用下列只读片段比较。它不会执行脚本。分别指向 A、B 做对照。

```bash
(
  set -eu
  : "${SCRIPT:?请先指定入口脚本}"
  test -f "$SCRIPT"
  script_dir="$(cd -- "$(dirname -- "$SCRIPT")" && pwd -P)"
  for dir in "$PWD" "$script_dir"; do
    printf '%s\n' "$dir"
    if ! git -C "$dir" rev-parse --show-toplevel; then
      echo "无法定位仓库，检查共享工具目录或访问权限" >&2
      continue
    fi
    if ! git -C "$dir" rev-parse --verify HEAD; then
      echo "无法解析 HEAD，检查是否有首次提交或引用异常" >&2
    fi
    git --no-optional-locks -C "$dir" status --short
  done
)
```

脚本在公共工具目录时可能不属于仓库。上面只能定位目录，文件符号链接、二次调用、IDE 任务中的工作目录和显式工程参数还要逐层追踪。**判定目标看最终构建进程使用的工程**。公共脚本明确接受 B 并在 B 输出时，两条路径不同也可能正确。

拿一张空表记录本次运行。对不上时先停在设备安装之前。

| 检出 | 实际入口 | 构建选择 | 产物 | 安装后 |
| --- | --- | --- | --- | --- |
| 根目录别名、HEAD、局部差异 | IDE 任务或脚本、最终 cwd | 产品、模块、模式、SDK | 本次输出路径、包类型、签名状态、版本、必要时摘要 | 目标别名、安装回执、启动标志 |

从本次构建日志和输出元数据定位 HAP，避免取全盘最新文件或假定一律位于 default。只有需要核对传递前后文件一致性时才比较摘要。摘要本身推不出来源提交。修正入口后重建，用合成测试包验证新标志。历史包留作对照，不覆盖正式安装。

## B3　断言全绿，磁盘却持续增长

**历史**　容量测试曾在临时目录留下数百 MiB 的合成样本。受控失败与正常退出做过清理验证，强制终止仍可能有残留。

- **只读定位**　先找样本创建点和导出路径，区分本轮合成文件、保留证据、构建缓存和模拟器磁盘。按本轮目录统计前后文件数与字节数，盘符余量还受其他进程影响。
- **改动**　每次运行独占临时子目录。先在别处留必要的脱敏证据，关闭文件句柄，用 finally 清理已确认属于本次的样本。清理异常单独报告，保留原测试错误。
- **反例**　并行运行两份小样本，其中一份在写后主动失败，另一份必须读到自己的完整输入。中途强停后先列出残留、核实归属。不要按名字批量清空系统 Temp 或陌生工作树。
