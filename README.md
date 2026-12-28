# Verilog 入门课(手把手版)

配套对话讲解使用。每一课都是一个可以编译运行的文件夹,先跑通、再读懂、最后动手改。

## 交互式网页版(推荐)

**在线预览**:<https://hajgawh.github.io/verilog-tutorial/> (GitHub Pages 静态版:讲义、代码编辑、自测题与学习进度可用;仿真运行、自动判分与 VCD 波形需要克隆仓库后本地运行 `node server.js`)。

项目自带一个可以交互学习的网页版:在线阅读讲义、修改并运行代码、自动判分、查看 VCD 波形、做自测题,学习进度自动保存在浏览器里。

```bash
cd web
node server.js --open     # 启动并自动打开浏览器
```

默认地址 `http://127.0.0.1:4173`;如果端口被占用会自动顺延到 4174、4175……。需要 Node.js >= 18 和本机已安装的 Icarus Verilog;详细说明与自测见 [web/README.md](web/README.md)。不想用网页时,下面的命令行方式仍然完全可用。

## 环境

```bash
# 已装好的工具:Icarus Verilog(仿真器)
iverilog -V    # 查看版本

# 每课的标准流程:编译 -> 运行
cd 01_first_gate
iverilog -o sim.out and_gate.v tb_and_gate.v
vvp sim.out
```

想看波形图:网页版的实验台内置了波形查看器;命令行方式可 `brew install --cask gtkwave`,仿真后运行 `gtkwave wave.vcd`。

## 课程地图

| 课 | 文件夹 | 内容 | 核心概念 |
|----|--------|------|----------|
| 1 | `01_first_gate/` | 与门 + 第一个 testbench | module、端口、wire/reg、assign、$monitor | [讲义](docs/01_第一个电路.md) |
| 2 | `02_comb_logic/` | 多路选择器 + 加法器 | 总线 `[3:0]`、字面量 `4'b1010`、always @(*)、case、拼接 `{}` | [讲义](docs/02_组合逻辑.md) |
| 3 | `03_seq_logic/` | 计数器 + 赋值方式对比 | 时钟、always @(posedge clk)、异步复位、阻塞 `=` vs 非阻塞 `<=` | [讲义](docs/03_时序逻辑.md) |
| 4 | `04_fsm/` | "101" 序列检测器 | 有限状态机、两段式写法、localparam、task | [讲义](docs/04_状态机.md) |
| 5 | `05_mini_calc/` | 迷你累加计算器(综合) | 全部知识串起来:一个 CPU 的雏形 | [讲义](docs/05_综合小项目.md) |

建议的学习节奏:读讲义的对应小节 -> 跑通示例仿真 -> 做练习拿全 PASS -> 下一课。

> 第 5 课是综合项目,没有 `ex_*.v` 自动判分练习;讲义末尾的"自由发挥"就是它的练习。

## 课后练习(自动判分)

每课目录里有一对 `ex_*.v` + `tb_ex_*.v`:

- `ex_*.v` 是**你的作业**:里面有 TODO 和占位代码,打开它,把 TODO 改掉
- `tb_ex_*.v` 是**判卷老师**:不用改,它会自动对比标准答案,打印 PASS/FAIL

```bash
# 单课练习(以练习 1 为例)
cd 01_first_gate
iverilog -o ex.out ex_xor.v tb_ex_xor.v && vvp ex.out

# 一键跑全部练习(在 verilog_tutorial 目录下)
bash check_all.sh
```

技巧:testbench 里的"参考模型"(golden model)用独立的写法算标准答案再对比,
这是工业界验证的基本套路;`===` 能检出 `x`(没接好的信号),`==` 不能。

## 语法速查表

```verilog
// ---- 数字写法:位宽'进制 数值 ----
4'b1010      // 4 比特二进制 = 10
8'd255       // 8 比特十进制
8'hFF        // 8 比特十六进制
1'bx         // 未知值(仿真里常见,意味着"没初始化"或"有冲突")

// ---- 两种信号 ----
wire         // 导线:只能被 assign 或模块输出驱动(组合逻辑)
reg          // 寄存器:在 always / initial 块里赋值(不代表一定有触发器!)

// ---- 三种常用块 ----
assign y = a & b;                        // 连续赋值(组合逻辑)
always @(*) begin ... end                // 组合逻辑块(用 = 赋值)
always @(posedge clk or negedge rst_n)   // 时序逻辑块(用 <= 赋值)
    if (!rst_n) q <= 0; else q <= d;

// ---- 运算符 ----
&  |  ^  ~          // 位运算:与 或 异或 取反
&& || !             // 逻辑运算(结果是 1 比特)
== != < >           // 比较
<< >>               // 移位
{cout, sum}         // 拼接
d[3:0]  d[2]        // 位选

// ---- testbench 专用(只能仿真,不能做芯片)----
#10                 // 延时 10 个时间单位
always #5 clk = ~clk;          // 生成时钟
$display("%0d", x);            // 打印
$monitor(...);                 // 信号变化自动打印
$dumpfile / $dumpvars          // 存波形
$finish                        // 结束仿真
@(posedge clk);                // 等一个时钟沿
repeat (4) @(negedge clk);     // 等 4 个下降沿
task ... endtask               // 可复用的激励片段
```

## 三条铁律(背下来能避开 90% 的坑)

1. 时序逻辑(`posedge clk`)里一律用 `<=`;组合逻辑(`@(*)`)和 testbench 里用 `=`。
2. 组合逻辑的 `case` 一定写 `default`,`if` 一定补 `else`,否则会综合出意外的锁存器(latch)。
3. `reg` 不一定有触发器——在 `@(*)` 里赋值的 reg 只是根"复杂的线";只有在 `posedge clk` 里赋值的才是真寄存器。

## 学完之后

- 回头看 `../riscv_cpu_tutorial/rtl/alu.v` —— 你会发现自己已经能读懂了
- 进阶:状态机做 UART 串口收发、RAM/ROM 建模、然后回到 RISC-V CPU 项目

## 推荐资料

- [HDLBits](https://hdlbits.01xz.net/):在线刷题,从门电路到 CPU,强烈建议配合本课程刷
- 参考书籍:《Verilog 数字系统设计教程》(夏宇闻)
