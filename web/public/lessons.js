window.VERILOG_COURSE = {
  "meta": {
    "title": "Verilog 入门课",
    "subtitle": "手把手版 · 交互式学习",
    "tagline": "从一根导线，到一个 CPU 的雏形",
    "description": "一门面向零基础的 Verilog 交互式入门课：读讲义、改代码、跑仿真、过练习，五课带你从一根导线走到 CPU 的雏形。"
  },
  "cheatSheetHtml": "<p>写代码时卡住了就回来查这张表。它按主题分成五组：数字写法、两种信号、三种常用块、运算符、testbench 专用语句。建议先通读一遍建立印象，不必死记；用到时能快速定位即可。配合页面下方的“三条铁律”一起使用，效果更好。</p>\n<h3>数字写法：位宽'进制 数值</h3>\n<p>格式是 <code>位宽'进制数值</code>，进制字母 <code>b</code> 表示二进制、<code>d</code> 表示十进制、<code>h</code> 表示十六进制。建议永远把位宽写全，省略位宽是新手常见的错误来源。</p>\n<pre><code class=\"language-verilog\">4'b1010      // 4 比特二进制 = 10\n8'd255       // 8 比特十进制\n8'hFF        // 8 比特十六进制\n1'bx         // 未知值(仿真里常见,意味着\"没初始化\"或\"有冲突\")</code></pre>\n<h3>两种信号：wire 与 reg</h3>\n<pre><code class=\"language-verilog\">wire         // 导线:只能被 assign 或模块输出驱动(组合逻辑)\nreg          // 寄存器:在 always / initial 块里赋值(不代表一定有触发器!)</code></pre>\n<table>\n<thead><tr><th>关键字</th><th>本质</th><th>在哪里赋值</th></tr></thead>\n<tbody>\n<tr><td><code>wire</code></td><td>导线，描述连接关系（组合逻辑）</td><td>由 <code>assign</code> 或模块输出驱动，不能出现在 <code>initial</code>/<code>always</code> 的过程赋值里</td></tr>\n<tr><td><code>reg</code></td><td>寄存器型变量，但不代表一定有触发器</td><td>在 <code>always</code> / <code>initial</code> 块里赋值</td></tr>\n</tbody>\n</table>\n<h3>三种常用块</h3>\n<pre><code class=\"language-verilog\">assign y = a &amp; b;                        // 连续赋值(组合逻辑)\nalways @(*) begin ... end                // 组合逻辑块(用 = 赋值)\nalways @(posedge clk or negedge rst_n)   // 时序逻辑块(用 &lt;= 赋值)\n    if (!rst_n) q &lt;= 0; else q &lt;= d;</code></pre>\n<h3>运算符</h3>\n<pre><code class=\"language-verilog\">&amp;  |  ^  ~          // 位运算:与 或 异或 取反\n&amp;&amp; || !             // 逻辑运算(结果是 1 比特)\n== != &lt; &gt;           // 比较\n&lt;&lt; &gt;&gt;               // 移位\n{cout, sum}         // 拼接\nd[3:0]  d[2]        // 位选</code></pre>\n<table>\n<thead><tr><th>类别</th><th>运算符</th><th>说明</th></tr></thead>\n<tbody>\n<tr><td>位运算</td><td><code>&amp;</code> <code>|</code> <code>^</code> <code>~</code></td><td>按位与、按位或、按位异或、按位取反，结果宽度与操作数相同</td></tr>\n<tr><td>逻辑运算</td><td><code>&amp;&amp;</code> <code>||</code> <code>!</code></td><td>逻辑与、逻辑或、逻辑非，结果只有 1 比特</td></tr>\n<tr><td>比较</td><td><code>==</code> <code>!=</code> <code>&lt;</code> <code>&gt;</code></td><td>相等、不等、小于、大于；严格比较可用 <code>===</code>（能检出 x）</td></tr>\n<tr><td>移位</td><td><code>&lt;&lt;</code> <code>&gt;&gt;</code></td><td>左移、右移</td></tr>\n<tr><td>拼接</td><td><code>{cout, sum}</code></td><td>把多个信号拼成更宽的总线，常用于接住加法进位</td></tr>\n<tr><td>位选</td><td><code>d[3:0]</code> <code>d[2]</code></td><td>取一段总线或其中一位</td></tr>\n</tbody>\n</table>\n<h3>testbench 专用语句（只能仿真，不能做芯片）</h3>\n<pre><code class=\"language-verilog\">#10                 // 延时 10 个时间单位\nalways #5 clk = ~clk;          // 生成时钟\n$display(\"%0d\", x);            // 打印\n$monitor(...);                 // 信号变化自动打印\n$dumpfile / $dumpvars          // 存波形\n$finish                        // 结束仿真\n@(posedge clk);                // 等一个时钟沿\nrepeat (4) @(negedge clk);     // 等 4 个下降沿\ntask ... endtask               // 可复用的激励片段</code></pre>\n<div class=\"callout info\"><strong>说明：</strong>这一组语句只用于仿真，不能综合成真实电路。真实芯片里没有“等一等”的 <code>#10</code>，也没有打印语句；写设计代码（design）时要避开它们。</div>",
  "rules": [
    {
      "title": "铁律 1",
      "text": "时序逻辑（posedge clk）里一律用 <=；组合逻辑（@(*)）和 testbench 里用 =。"
    },
    {
      "title": "铁律 2",
      "text": "组合逻辑的 case 一定写 default，if 一定补 else，否则会综合出意外的锁存器（latch）。"
    },
    {
      "title": "铁律 3",
      "text": "reg 不一定有触发器——在 @(*) 里赋值的 reg 只是根“复杂的线”；只有在 posedge clk 里赋值的才是真寄存器。"
    }
  ],
  "lessons": [
    {
      "id": "01",
      "number": 1,
      "title": "第一个电路与仿真",
      "shortTitle": "第一个电路",
      "subtitle": "与门 · testbench · 第一次仿真",
      "duration": "约 25 分钟",
      "accent": "sky",
      "concepts": [
        "module",
        "wire / reg",
        "assign",
        "$monitor"
      ],
      "summary": "从一段与门代码开始，认识硬件描述语言和 testbench，亲手跑出第一份真值表。",
      "objectives": [
        "能说出 Verilog 与软件编程的核心区别：描述并行电路，而不是按顺序执行",
        "能读懂并写出带端口和 assign 的 module",
        "能区分 wire 与 reg 在 testbench 中的用法",
        "能独立编译、运行仿真并读懂 $monitor 输出与 x 的含义"
      ],
      "sections": [
        {
          "id": "mindset",
          "title": "核心思维转变：写电路，不是写程序",
          "html": "<p>Verilog 是<strong>硬件描述语言</strong>（HDL），不是编程语言。这是整门课最重要的一次思维转变。</p>\n<p>写软件是让 CPU 按顺序执行指令：第 1 行做完再做第 2 行。写 Verilog 则是描述“哪里有线、线经过什么门”——所有电路<strong>同时</strong>工作，没有“先执行谁”的概念。脑子里要想象一块电路板，而不是一个运行的进程。</p>\n<div class=\"callout tip\"><strong>打个比方：</strong>软件像菜谱，一步一步照做；硬件像接线图，你按图把线接好，之后所有信号就一直在同时流动。</div>"
        },
        {
          "id": "module",
          "title": "module：一块芯片",
          "html": "<p>一个 <code>module ... endmodule</code> 就是一块芯片，括号里列的是它的引脚。下面是最小的与门：</p>\n<pre><code class=\"language-verilog\">module and_gate (\n    input  wire a,   // 引脚\n    input  wire b,\n    output wire y\n);\n    assign y = a &amp; b;   // 一根\"导线\":y 永远等于 a AND b\nendmodule</code></pre>\n<ul>\n<li><code>input</code>/<code>output</code> 是芯片引脚：<code>input wire a</code> 表示输入引脚 a，<code>output wire y</code> 表示输出引脚 y。</li>\n<li><code>assign</code> 是<strong>连续赋值</strong>：可以理解成“用导线把 y 接到 (a &amp; b) 上”。a 或 b 一变，y 立刻跟着变，没有任何“执行顺序”。</li>\n<li>注意每条语句结尾的分号，以及 <code>module</code> 与 <code>endmodule</code> 必须成对出现。</li>\n</ul>"
        },
        {
          "id": "testbench",
          "title": "testbench：搭一个测试台",
          "html": "<p>电路造好了要测试：给它灌输入、看输出。测试台（<code>tb_*.v</code>）只用于仿真，不会被做成芯片。它没有端口，是“世界的顶端”。</p>\n<pre><code class=\"language-verilog\">`timescale 1ns/1ps      // 仿真时间单位 1ns,精度 1ps\n\nmodule tb_and_gate();        // 没有端口,它是\"世界的顶端\"\n    reg  a, b;               // 要手动驱动的信号 -&gt; reg\n    wire y;                  // 只观察的信号     -&gt; wire\n\n    and_gate dut (.a(a), .b(b), .y(y));   // 例化:把芯片插上面包板\n\n    initial begin\n        $monitor(\"time=%0t  a=%b  b=%b  -&gt;  y=%b\",\n                 $time, a, b, y);           // 信号一变就打印\n        a = 0; b = 0;\n        #10;                 // 等 10ns(延时只存在于仿真中)\n        a = 0; b = 1;\n        #10;\n        a = 1; b = 0;\n        #10;\n        a = 1; b = 1;\n        #10;\n        $finish;\n    end\nendmodule</code></pre>\n<p>四个关键概念：</p>\n<table>\n<thead><tr><th>概念</th><th>含义</th></tr></thead>\n<tbody>\n<tr><td><code>reg</code> vs <code>wire</code></td><td>能在 <code>initial</code>/<code>always</code> 里赋值的用 reg；只被连来连去的用 wire</td></tr>\n<tr><td>例化 <code>.a(a)</code></td><td>模块引脚.接.测试台信号（左边是模块引脚名，右边是测试台里的信号名）</td></tr>\n<tr><td><code>#10</code></td><td>仿真延时，真实硬件里没有“等一等”</td></tr>\n<tr><td><code>$monitor</code>/<code>$display</code>/<code>$finish</code></td><td>仿真系统任务，示波器/打印机/关机键</td></tr>\n</tbody>\n</table>\n<div class=\"callout info\"><strong>说明：</strong><code>initial</code> 块在仿真开始时（t=0）执行一次；<code>$monitor</code> 会在括号里任何信号变化时自动打印一行。完整的 <code>tb_and_gate.v</code> 开头还有 <code>`timescale 1ns/1ps</code>，末尾用 <code>$dumpfile</code>/<code>$dumpvars</code> 把波形存进 <code>wave.vcd</code>。</div>"
        },
        {
          "id": "run",
          "title": "运行仿真：编译 → 运行",
          "html": "<p>以后每一课都是这两步：</p>\n<pre><code class=\"language-verilog\">iverilog -o sim.out and_gate.v tb_and_gate.v   # 编译\nvvp sim.out                                     # 运行</code></pre>\n<p><code>iverilog -o sim.out</code> 把设计文件和 testbench 一起编译成仿真可执行文件，<code>vvp sim.out</code> 真正运行它。输出即真值表：</p>\n<pre><code class=\"language-verilog\">time=0      a=0  b=0  -&gt;  y=0\ntime=10000  a=0  b=1  -&gt;  y=0\ntime=20000  a=1  b=0  -&gt;  y=0\ntime=30000  a=1  b=1  -&gt;  y=1</code></pre>\n<p>时间是 10000、20000、30000，是因为 <code>`timescale 1ns/1ps</code>：时间单位是 ns、精度是 ps，10ns = 10000ps。所以四行分别对应 t=0、10ns、20ns、30ns，只有 a 和 b 同时为 1 时 y 才为 1。</p>\n<div class=\"callout tip\"><strong>可选：看波形图。</strong>命令行可以安装 GTKWave：<code>brew install --cask gtkwave</code>，仿真后运行 <code>gtkwave wave.vcd</code>。在网页里则可以直接打开波形面板查看 <code>wave.vcd</code>。</div>"
        },
        {
          "id": "logic4",
          "title": "四种逻辑值：0、1、x、z",
          "html": "<p>Verilog 信号不只有 0 和 1：</p>\n<table>\n<thead><tr><th>值</th><th>含义</th><th>什么时候出现</th></tr></thead>\n<tbody>\n<tr><td><code>0</code></td><td>正常低电平</td><td>逻辑 0</td></tr>\n<tr><td><code>1</code></td><td>正常高电平</td><td>逻辑 1</td></tr>\n<tr><td><code>x</code></td><td>未知/冲突</td><td>没初始化、两根线对撞、多个驱动冲突等——仿真里看到 x 就是 bug 线索</td></tr>\n<tr><td><code>z</code></td><td>高阻（断开）</td><td>三态总线才会用到，入门阶段了解即可</td></tr>\n</tbody>\n</table>\n<p>仿真里看到 <code>x</code> 不要慌，它是在提醒你“这里没接好或没初始化”。比如练习里的占位代码输出永远是 x，就说明逻辑还没写对。</p>"
        },
        {
          "id": "exercise",
          "title": "练习：自己写一个异或门",
          "html": "<p>打开 <code>ex_xor.v</code>，把占位的一行 <code>assign y = 1'bx;</code> 改成异或逻辑，让 y 等于 a 异或 b（两个输入不同时为 1，相同时为 0）。</p>\n<p>在网页里直接编辑 <code>ex_xor.v</code> 并运行，或在终端执行：</p>\n<pre><code class=\"language-verilog\">iverilog -o ex.out ex_xor.v tb_ex_xor.v &amp;&amp; vvp ex.out</code></pre>\n<p>看到 4 行 <code>PASS</code> 即过关。判分器用 <code>===</code> 严格比较，输出是 <code>x</code> 也会被抓出来：<code>==</code> 碰到 x 时结果仍是 x，不能可靠地判错，而 <code>===</code> 能检出 x。</p>\n<div class=\"callout tip\"><strong>小提示：</strong>改完别只盯着 PASS，试着自己解释 4 组输入分别为什么得到那个输出。</div>"
        }
      ],
      "labs": [
        {
          "id": "and_gate",
          "title": "与门 and_gate",
          "subtitle": "第一份真值表",
          "descriptionHtml": "<p>先打开 <code>and_gate.v</code>，看 <code>assign y = a &amp; b;</code> 如何用一根“导线”描述与门；再打开 <code>tb_and_gate.v</code>，看 testbench 如何用 <code>reg</code> 驱动输入、用 <code>wire</code> 观察输出，并通过 <code>.a(a)</code> 把 DUT 的引脚接起来。</p>\n<p>运行后对照 4 行输出：只有 <code>a=1、b=1</code> 时 <code>y=1</code>，这就是与门的真值表；顺便留意时间为什么是 10000、20000、30000。</p>\n<p>试着把 <code>and_gate.v</code> 里的 <code>&amp;</code> 改成 <code>|</code> 或 <code>^</code>，先预测 4 行输出再运行验证，最后改回 <code>&amp;</code>。</p>",
          "files": [
            {
              "name": "and_gate.v",
              "role": "design",
              "content": "// ============================================================\n// 第 1 课:一个与门(AND gate)\n//\n// Verilog 是\"硬件描述语言\"(HDL),不是在写程序,\n// 而是在\"描述电路\"。每一行代码都对应着真实的硬件:\n// 这根线连到哪里、信号经过什么门。\n//\n// module ... endmodule 之间就是一个\"电路模块\",\n// 可以把它想象成一块芯片:括号里是它的引脚。\n// ============================================================\n\nmodule and_gate (\n    input  wire a,   // 输入引脚 a\n    input  wire b,   // 输入引脚 b\n    output wire y    // 输出引脚 y\n);\n\n    // assign = 连续赋值,可以理解成\"用导线把 y 接到 (a & b) 上\"\n    // 这根线永远生效,a 或 b 一变,y 立刻跟着变 —— 硬件是并行的!\n    assign y = a & b;\n\nendmodule\n"
            },
            {
              "name": "tb_and_gate.v",
              "role": "testbench",
              "content": "// ============================================================\n// 第 1 课:测试平台(testbench)\n//\n// 电路造好了,怎么知道它对不对?\n// 我们写一个\"测试台\"来给它灌输入、看输出。\n// testbench 本身也是 Verilog,但它只用于仿真,不会被做成芯片。\n// 文件名习惯用 tb_ 前缀(tb = testbench)。\n// ============================================================\n\n`timescale 1ns/1ps   // 仿真时间单位 1ns,精度 1ps(写 testbench 的习惯开头)\n\nmodule tb_and_gate();   // testbench 没有端口,它是\"世界的顶端\"\n\n    // ---- 信号声明 ----\n    // 想驱动被测模块的输入,用 reg(在 initial 块里赋值)\n    reg  a;\n    reg  b;\n    // 被测模块的输出,用 wire 接出来观察\n    wire y;\n\n    // ---- 例化被测模块(DUT = Device Under Test)----\n    // 就像把芯片插到面包板上,把引脚一根根接上\n    and_gate dut (\n        .a(a),   // 模块的 a 引脚 接到 测试台的 a 信号\n        .b(b),\n        .y(y)\n    );\n\n    // ---- 激励过程:按剧本给输入 ----\n    initial begin\n        // $monitor:只要括号里的信号有变化,就打印一行\n        $monitor(\"time=%0t  a=%b  b=%b  ->  y=%b\", $time, a, b, y);\n\n        a = 0; b = 0;   // 初始值\n        #10;            // 等 10ns(# 表示延时,只在仿真里存在,硬件里没有\"等一等\")\n        a = 0; b = 1;\n        #10;\n        a = 1; b = 0;\n        #10;\n        a = 1; b = 1;\n        #10;\n\n        $finish;        // 结束仿真\n    end\n\n    // ---- 顺便把波形存下来(之后可以用 GTKWave 等工具看波形图)----\n    initial begin\n        $dumpfile(\"wave.vcd\");\n        $dumpvars(0, tb_and_gate);\n    end\n\nendmodule\n"
            }
          ],
          "expectedOutput": "time=0  a=0  b=0  ->  y=0\ntime=10000  a=0  b=1  ->  y=0\ntime=20000  a=1  b=0  ->  y=0\ntime=30000  a=1  b=1  ->  y=1",
          "waveformHint": "观察 a、b 变化后 y 如何跟着变；time=30000 时 a、b 同时为 1，y 才变成 1"
        }
      ],
      "exercises": [
        {
          "id": "ex_xor",
          "title": "练习 1：异或门",
          "subtitle": "4 行 PASS 即过关",
          "taskHtml": "<p>打开 <code>ex_xor.v</code>，把占位的 <code>assign y = 1'bx;</code> 改成正确的异或逻辑：当两个输入不同时 <code>y=1</code>，相同时 <code>y=0</code>。</p>\n<p>改完后运行仿真，看到 4 行 <code>PASS</code> 即过关。</p>",
          "hintHtml": "<p>回想速查表的“运算符”一组：除了与 <code>&amp;</code>、或 <code>|</code>、取反 <code>~</code>，还有一个同族的位运算符，正好表示“两个比特不同时为 1”。直接用它一行就能写完；也可以用与/或/非展开成 <code>(a &amp; ~b) | (~a &amp; b)</code> 来验证你的理解。</p>",
          "checkInstructions": "看到 4 行 PASS（以及“>>> 全部通过”）即通过",
          "successMessage": "全部通过！异或门搞定，可以进入下一课。",
          "files": [
            {
              "name": "ex_xor.v",
              "role": "design",
              "content": "// ============================================================\n// 练习 1:自己动手写一个异或门(XOR)\n//\n// 要求:修改下面那一行 assign,让 y = a 异或 b\n// 提示:异或运算符在 README 的速查表里(和 & | 同一族)\n//\n// 运行:iverilog -o ex.out ex_xor.v tb_ex_xor.v && vvp ex.out\n// 看到 4 行 PASS 就过关!\n// ============================================================\n\nmodule ex_xor (\n    input  wire a,\n    input  wire b,\n    output wire y\n);\n\n    assign y = 1'bx;   // TODO: 把这行改成正确的异或逻辑\n    //                  // (现在输出永远是 x,所以测试会全 FAIL —— 改完再跑)\n\nendmodule\n"
            }
          ],
          "testbench": {
            "name": "tb_ex_xor.v",
            "content": "// ============================================================\n// 练习 1 的自动判分 testbench(不用改这个文件)\n// 新知识点:===(带 x 的严格比较)、自动 PASS/FAIL 统计\n// ============================================================\n\n`timescale 1ns/1ns\n\nmodule tb_ex_xor();\n\n    reg  a, b;\n    wire y;\n    integer errors = 0;\n\n    ex_xor dut (.a(a), .b(b), .y(y));\n\n    // 自检 task:灌一组输入,把 DUT 的输出和\"标准答案\"比较\n    // 注意用 === 而不是 ==:它能检出 x(没接对线时输出是 x)\n    task check(input ta, input tb_);\n    begin\n        a = ta; b = tb_; #10;\n        if (y === (a ^ b))\n            $display(\"PASS  a=%b b=%b -> y=%b\", a, b, y);\n        else begin\n            $display(\"FAIL  a=%b b=%b -> y=%b,应为 %b\", a, b, y, a ^ b);\n            errors = errors + 1;\n        end\n    end\n    endtask\n\n    initial begin\n        $display(\"===== 练习 1:异或门 =====\");\n        check(0, 0);\n        check(0, 1);\n        check(1, 0);\n        check(1, 1);\n        if (errors == 0) $display(\">>> 全部通过!可以进入下一课\");\n        else             $display(\">>> 还有 %0d 处不对,打开 ex_xor.v 继续改\", errors);\n        $finish;\n    end\n\nendmodule\n"
          },
          "solutionFiles": [
            {
              "name": "ex_xor.v",
              "content": "// ============================================================\n// 练习 1:自己动手写一个异或门(XOR)\n//\n// 要求:修改下面那一行 assign,让 y = a 异或 b\n// 提示:异或运算符在 README 的速查表里(和 & | 同一族)\n//\n// 运行:iverilog -o ex.out ex_xor.v tb_ex_xor.v && vvp ex.out\n// 看到 4 行 PASS 就过关!\n// ============================================================\n\nmodule ex_xor (\n    input  wire a,\n    input  wire b,\n    output wire y\n);\n\n    assign y = a ^ b;   // 异或:不同为 1,相同为 0\n\nendmodule\n"
            }
          ]
        }
      ],
      "challenges": [],
      "quiz": [
        {
          "id": "q1",
          "question": "在 testbench 中，用来连接被测模块输出、只做观察的信号应该声明成什么？",
          "options": [
            "reg",
            "wire",
            "integer",
            "localparam"
          ],
          "answer": 1,
          "explain": "testbench 里需要手动赋值的输入用 reg，被测模块输出只被驱动、只做观察，用 wire。wire 不能出现在 initial 的过程赋值里，而 integer 只用于循环变量等仿真用途。"
        },
        {
          "id": "q2",
          "question": "仿真输出里看到 y=x，最可能说明什么？",
          "options": [
            "y 的值是 1，只是显示格式问题",
            "电路速度太慢，还没算出来",
            "y 没有被有效驱动，或存在冲突/未初始化",
            "testbench 忘了写 #10 延时"
          ],
          "answer": 2,
          "explain": "x 表示未知或冲突：可能是没初始化、没接对线，或多个驱动打架。仿真里看到 x 就是 bug 线索。若只是没等延时，信号会是旧值 0/1 或还没更新，不会变成 x。"
        },
        {
          "id": "q3",
          "question": "关于 assign y = a & b; 的说法，哪一项正确？",
          "options": [
            "a 或 b 变化后，要等下一个时钟沿 y 才更新",
            "这条语句按顺序执行一次，之后不再生效",
            "a 和 b 同时变化时，y 会先取 a 再取 b",
            "a 或 b 任一变化，y 立即跟着变化，因为它是连续赋值"
          ],
          "answer": 3,
          "explain": "assign 是连续赋值，描述的是组合逻辑的导线连接，不依赖时钟，也没有执行顺序。a 或 b 一变，y 立刻跟着变；这正是硬件并行工作的体现。"
        }
      ]
    },
    {
      "id": "02",
      "number": 2,
      "title": "组合逻辑",
      "shortTitle": "组合逻辑",
      "subtitle": "多路选择器 · 加法器 · 拼接",
      "duration": "约 30 分钟",
      "accent": "emerald",
      "concepts": [
        "总线 [3:0]",
        "数字字面量",
        "always @(*)",
        "case",
        "拼接 {}"
      ],
      "summary": "用总线和 always 块描述多路选择器与加法器，掌握组合逻辑的两条铁律。",
      "objectives": [
        "能声明多比特总线并用位选/段选取位",
        "能正确书写带位宽的进制字面量",
        "能用 always @(*) + case/if 写出无锁存器的组合逻辑",
        "能理解 {cout, sum} 拼接如何接住加法进位"
      ],
      "sections": [
        {
          "id": "bus",
          "title": "总线与数字字面量",
          "html": "<p>信号可以不止 1 比特。把多根线打包在一起就是<strong>总线</strong>：</p>\n<pre><code class=\"language-verilog\">wire [3:0] d;     // 4 根线打包成总线,d[3] 是高位\nd[2]              // 取其中一根\nd[3:2]            // 取一段</code></pre>\n<p><code>[3:0]</code> 表示 4 比特，高位在左、低位在右：<code>d[3]</code> 是最高位，<code>d[0]</code> 是最低位。</p>\n<p>数字写法是 <code>位宽'进制数值</code>：</p>\n<pre><code class=\"language-verilog\">4'b1010    // 4 比特二进制 = 10\n8'd255     // 8 比特十进制\n8'hFF      // 8 比特十六进制</code></pre>\n<p>进制字母 <code>b</code> = 二进制、<code>d</code> = 十进制、<code>h</code> = 十六进制。省略位宽是新手常犯错误来源，建议永远写全。</p>\n<div class=\"callout warn\"><strong>常见坑：</strong>在 case 分支和比较里写清楚位宽，例如 <code>2'd0</code>、<code>4'b1010</code>；不要只写一个裸数字，否则在不同位宽的表达式里容易得到意外结果。</div>"
        },
        {
          "id": "always",
          "title": "always @(*)：组合逻辑块",
          "html": "<p><code>assign</code> 只能写一行表达式；复杂逻辑用 <code>always</code> 块，里面可以写 <code>case</code>/<code>if</code>：</p>\n<pre><code class=\"language-verilog\">always @(*) begin        // 任意输入一变就重算\n    case (sel)\n        2'd0:    y = d[0];\n        2'd1:    y = d[1];\n        default: y = 1'bx;   // 永远写 default!\n    endcase\nend</code></pre>\n<p>注意三件事：</p>\n<ol>\n<li>在 always 块里赋值的信号必须声明为 <code>reg</code>——但这只是<strong>语法要求</strong>，<code>@(*)</code> 里的 reg 综合出来仍然是组合逻辑（一堆门），不是触发器。</li>\n<li><code>case</code> 缺 <code>default</code>、<code>if</code> 缺 <code>else</code> 会综合出<strong>锁存器（latch）</strong>——组合逻辑的大坑，能避就避。</li>\n<li>它描述的不是“程序流程”，而是“门电路的连接关系”：<code>always @(*)</code> 的含义是任意输入一变，就把块内逻辑重新算一遍。</li>\n</ol>\n<div class=\"callout warn\"><strong>注意：</strong>看到 always 别急着想成“一直循环执行的程序”。在组合逻辑里，它只是“输入变了就重新算”的电路；只有 <code>posedge clk</code> 的 always 才对应触发器。</div>"
        },
        {
          "id": "concat",
          "title": "拼接运算符 {}：一行拿到和与进位",
          "html": "<p>4 比特加法器的精髓是拼接运算符 <code>{}</code>：</p>\n<pre><code class=\"language-verilog\">assign {cout, sum} = a + b + cin;</code></pre>\n<p><code>{cout, sum}</code> 把 1 比特的 <code>cout</code> 和 4 比特的 <code>sum</code> 拼成 5 比特。左边是 5 比特，Verilog 会按 5 比特来算这个加法：低 4 位落进 <code>sum</code>，第 5 位（进位）自然落进 <code>cout</code>。一行代码同时拿到和与溢出标志。</p>\n<p>例如 <code>a=15</code>、<code>b=15</code>、<code>cin=1</code> 时结果是 31（二进制 11111）：<code>sum=4'b1111</code>（15），<code>cout=1</code>。</p>\n<div class=\"callout tip\"><strong>为什么不用两个 assign？</strong>如果只写 <code>assign sum = a + b + cin;</code>，4 比特的 sum 装不下第 5 位，进位就丢了。拼接让加法的完整结果有地方落。</div>"
        },
        {
          "id": "sim",
          "title": "本课仿真输出解读",
          "html": "<p>运行 <code>tb_comb.v</code> 后，输出分两部分。先是多路选择器：</p>\n<pre><code class=\"language-verilog\">--- mux4 ---\nsel=0 d=1010 -&gt; y=0 (应=d[0]=0)\nsel=1 d=1010 -&gt; y=1 (应=d[1]=1)\nsel=2 d=1010 -&gt; y=0 (应=d[2]=0)\nsel=3 d=1010 -&gt; y=1 (应=d[3]=1)</code></pre>\n<p><code>d = 4'b1010</code>，即 <code>d[3]=1</code>、<code>d[2]=0</code>、<code>d[1]=1</code>、<code>d[0]=0</code>。sel 指哪一路，y 就输出哪一路的值：sel=1 取 d[1]=1，sel=3 取 d[3]=1，完全符合预期。</p>\n<p>接着是加法器：</p>\n<pre><code class=\"language-verilog\">--- adder4 ---\n0 + 6 + 0 = 6 (cout=0)\n1 + 5 + 1 = 7 (cout=0)\n2 + 4 + 0 = 6 (cout=0)\n3 + 3 + 1 = 7 (cout=0)\n4 + 2 + 0 = 6 (cout=0)\n5 + 1 + 1 = 7 (cout=0)\n15 + 15 + 1 = 15 (cout=1)  &lt;- sum 溢出,cout 接住了第 5 位</code></pre>\n<p>前 6 行是 testbench 里的 for 循环：<code>a=i</code>、<code>b=6-i</code>、<code>cin=i%2</code>，所以和总是 6 或 7，进位为 0。最后一行是溢出演示：15 + 15 + 1 = 31，4 比特的 sum 只装得下 31 的低 4 位 15，第 5 位让 cout=1。这就是“4 比特数运算会按 16 取模回绕”的直观例子。</p>"
        },
        {
          "id": "exercise",
          "title": "练习：补全 4 比特迷你 ALU",
          "html": "<p>打开 <code>ex_alu4.v</code>：<code>op</code> 选择运算（0=加、1=减、2=按位与、3=按位或），加法已经写好，照样子补全另外三个分支（保持 <code>default</code> 分支不变）。</p>\n<pre><code class=\"language-verilog\">iverilog -o ex.out ex_alu4.v tb_ex_alu4.v &amp;&amp; vvp ex.out</code></pre>\n<p>判分器用的是<strong>参考模型</strong>套路：testbench 用独立写法算出标准答案，再逐条和 DUT 的输出对比。这是工业界验证的基本套路——不要只盯着被测代码，要让“另一套独立算法”来当裁判。</p>\n<p>注意 testbench 里有一组 <code>a=15, b=15</code>：加法分支会得到 14（30 对 16 取模），减法分支会得到 0，这些“溢出”情况正是要重点观察的。</p>\n<div class=\"callout info\"><strong>观察点：</strong>为什么 15+15 在 4 比特 ALU 里等于 14？因为没有进位输出，高出的第 5 位被丢掉了。</div>"
        }
      ],
      "labs": [
        {
          "id": "comb_logic",
          "title": "多路选择器与加法器",
          "subtitle": "mux4 + adder4 一起仿真",
          "descriptionHtml": "<p>这个实验把两个组合逻辑模块放进同一个 testbench：<code>mux4</code> 根据 <code>sel</code> 从 <code>d[3:0]</code> 中选出 1 位，<code>adder4</code> 用 <code>{cout, sum}</code> 拼接把 4 比特加法的进位接出来。</p>\n<p>运行后先看 mux4 的 4 行输出，验证 <code>sel</code> 指到哪一位；再看 adder4 的 for 循环输出和最后一行的溢出演示（15+15+1=31，sum 只剩 15，cout=1）。</p>\n<p>试着把 <code>tb_comb.v</code> 里的 <code>d = 4'b1010</code> 改成 <code>4'b0110</code>，先预测 4 行输出再运行；也可以把最后一组加法改成 <code>a=15, b=15, cin=0</code> 观察结果。</p>",
          "files": [
            {
              "name": "mux4.v",
              "role": "design",
              "content": "// ============================================================\n// 第 2 课:4 选 1 多路选择器(MUX)\n// 新知识点:多比特总线 [3:0]、数字字面量 4'b1010、\n//          always @(*) 组合逻辑块、case 语句\n// ============================================================\n\nmodule mux4 (\n    input  wire [1:0] sel,   // 2 比特选择信号,能表示 0/1/2/3\n    input  wire [3:0] d,     // 4 路输入打包成一根总线:d[3] d[2] d[1] d[0]\n    output reg  y            // 在 always 块里赋值,必须声明成 reg\n);\n\n    // always @(*) = \"任意输入一变,就把块内逻辑重新算一遍\"\n    // 它和 assign 一样,描述的是组合逻辑(一堆门),不是程序流程!\n    always @(*) begin\n        case (sel)\n            2'd0:    y = d[0];   // 2'd0 = 2 比特、十进制 0\n            2'd1:    y = d[1];   //      (格式:位宽'进制 数值,b二进制 d十进制 h十六进制)\n            2'd2:    y = d[2];\n            2'd3:    y = d[3];\n            default: y = 1'bx;   // 养成写 default 的习惯;x 表示\"未知\"\n        endcase\n    end\n\n    // 等价写法:assign + 三目运算符(和上面硬件完全一样)\n    // assign y = (sel == 2'd0) ? d[0] :\n    //            (sel == 2'd1) ? d[1] :\n    //            (sel == 2'd2) ? d[2] : d[3];\n\nendmodule\n"
            },
            {
              "name": "adder4.v",
              "role": "design",
              "content": "// ============================================================\n// 第 2 课:4 比特加法器\n// 新知识点:总线直接做算术、{拼接} 操作符接进位\n// ============================================================\n\nmodule adder4 (\n    input  wire [3:0] a,\n    input  wire [3:0] b,\n    input  wire       cin,    // 进位输入\n    output wire [3:0] sum,\n    output wire       cout    // 进位输出(也就是溢出标志)\n);\n\n    // {cout, sum} 拼成 5 比特,正好接住 a+b+cin 的完整结果:\n    // 第 5 个比特(进位)落进 cout,低 4 位落进 sum。\n    // {} 是拼接符,Verilog 里使用频率极高。\n    assign {cout, sum} = a + b + cin;\n\nendmodule\n"
            },
            {
              "name": "tb_comb.v",
              "role": "testbench",
              "content": "// ============================================================\n// 第 2 课 testbench:同时测试 mux4 和 adder4\n// 新知识点:在一个 testbench 里例化多个模块、for 循环自动跑测试\n// ============================================================\n\n`timescale 1ns/1ns\n\nmodule tb_comb();\n\n    // ---- mux4 的信号和例化 ----\n    reg  [1:0] sel;\n    reg  [3:0] d;\n    wire       y_mux;\n\n    mux4 u_mux (\n        .sel (sel),\n        .d   (d),\n        .y   (y_mux)\n    );\n\n    // ---- adder4 的信号和例化 ----\n    reg  [3:0] a;\n    reg  [3:0] b;\n    reg        cin;\n    wire [3:0] sum;\n    wire       cout;\n\n    adder4 u_add (\n        .a    (a),\n        .b    (b),\n        .cin  (cin),\n        .sum  (sum),\n        .cout (cout)\n    );\n\n    integer i;   // 循环变量,只用于仿真\n\n    initial begin\n        $dumpfile(\"wave.vcd\");\n        $dumpvars(0, tb_comb);\n\n        // ===== 第 1 部分:MUX =====\n        // 让 d = 4'b1010,即 d[3]=1 d[2]=0 d[1]=1 d[0]=0,轮流切 sel\n        $display(\"--- mux4 ---\");\n        d = 4'b1010;\n        sel = 2'd0; #10;  $display(\"sel=%d d=%b -> y=%b (应=d[0]=0)\", sel, d, y_mux);\n        sel = 2'd1; #10;  $display(\"sel=%d d=%b -> y=%b (应=d[1]=1)\", sel, d, y_mux);\n        sel = 2'd2; #10;  $display(\"sel=%d d=%b -> y=%b (应=d[2]=0)\", sel, d, y_mux);\n        sel = 2'd3; #10;  $display(\"sel=%d d=%b -> y=%b (应=d[3]=1)\", sel, d, y_mux);\n\n        // ===== 第 2 部分:加法器,for 循环自动跑 =====\n        $display(\"--- adder4 ---\");\n        for (i = 0; i < 6; i = i + 1) begin\n            a = i;\n            b = 6 - i;\n            cin = i % 2;\n            #10;\n            $display(\"%0d + %0d + %0d = %0d (cout=%b)\", a, b, cin, sum, cout);\n        end\n\n        // 溢出演示:15 + 15 + 1 = 31,4 比特装不下\n        a = 4'd15; b = 4'd15; cin = 1'b1;\n        #10;\n        $display(\"%0d + %0d + %0d = %0d (cout=%b)  <- sum 溢出,cout 接住了第 5 位\",\n                 a, b, cin, sum, cout);\n\n        $finish;\n    end\n\nendmodule\n"
            }
          ],
          "expectedOutput": "--- mux4 ---\nsel=0 d=1010 -> y=0 (应=d[0]=0)\nsel=1 d=1010 -> y=1 (应=d[1]=1)\nsel=2 d=1010 -> y=0 (应=d[2]=0)\nsel=3 d=1010 -> y=1 (应=d[3]=1)\n--- adder4 ---\n0 + 6 + 0 = 6 (cout=0)\n1 + 5 + 1 = 7 (cout=0)\n2 + 4 + 0 = 6 (cout=0)\n3 + 3 + 1 = 7 (cout=0)\n4 + 2 + 0 = 6 (cout=0)\n5 + 1 + 1 = 7 (cout=0)\n15 + 15 + 1 = 15 (cout=1)  <- sum 溢出,cout 接住了第 5 位",
          "waveformHint": "观察 sel 变化时 y 如何切换；在最后 15+15+1 时看 sum 回到 15、cout 跳成 1"
        }
      ],
      "exercises": [
        {
          "id": "ex_alu4",
          "title": "练习 2：4 比特迷你 ALU",
          "subtitle": "12 行 PASS 即过关",
          "taskHtml": "<p>打开 <code>ex_alu4.v</code>：<code>op</code> 选择运算——0=加、1=减、2=按位与、3=按位或。加法已经写好，照样子补全其余三个分支，保留 <code>default</code> 分支。</p>\n<p>运行后看到 12 行 <code>PASS</code>（4 种 op × 3 组数据）即过关。</p>",
          "hintHtml": "<p>三个分支都是 4 比特运算，结果直接赋给 <code>result</code>：减法就是普通的算术减法；按位与、按位或使用单符号的位运算符（和速查表里的 <code>&amp;</code>、<code>|</code> 同族），不要误用逻辑运算符 <code>&amp;&amp;</code>、<code>||</code>，它们的结果只有 1 比特。</p>",
          "checkInstructions": "看到 12 行 PASS 与“>>> 全部通过”即通过",
          "successMessage": "全部通过！4 比特迷你 ALU 搞定。",
          "files": [
            {
              "name": "ex_alu4.v",
              "role": "design",
              "content": "// ============================================================\n// 练习 2:4 比特迷你 ALU(算术逻辑单元,CPU 的核心部件)\n//\n// 要求:op 选择运算 —— 0=加 1=减 2=按位与 3=按位或\n//      \"加\"已经帮你写好,照样子补全其余三个分支\n//\n// 运行:iverilog -o ex.out ex_alu4.v tb_ex_alu4.v && vvp ex.out\n// ============================================================\n\nmodule ex_alu4 (\n    input  wire [3:0] a,\n    input  wire [3:0] b,\n    input  wire [1:0] op,\n    output reg  [3:0] result\n);\n\n    always @(*) begin\n        case (op)\n            2'd0:    result = a + b;\n            2'd1:    result = 4'hx;   // TODO: 减法\n            2'd2:    result = 4'hx;   // TODO: 按位与\n            2'd3:    result = 4'hx;   // TODO: 按位或\n            default: result = 4'hx;\n        endcase\n    end\n\nendmodule\n"
            }
          ],
          "testbench": {
            "name": "tb_ex_alu4.v",
            "content": "// ============================================================\n// 练习 2 的自动判分 testbench(不用改这个文件)\n// 新知识点:参考模型(golden model)—— 测试台自己算标准答案,\n//           和 DUT 对比。这是工业界验证的基本套路。\n// ============================================================\n\n`timescale 1ns/1ns\n\nmodule tb_ex_alu4();\n\n    reg  [3:0] a, b;\n    reg  [1:0] op;\n    wire [3:0] result;\n    reg  [3:0] exp;      // 参考模型算出的期望值\n    integer errors = 0;\n    integer i;\n\n    ex_alu4 dut (.a(a), .b(b), .op(op), .result(result));\n\n    task check;\n    begin\n        #10;   // 等组合逻辑出结果\n        case (op)\n            2'd0: exp = a + b;\n            2'd1: exp = a - b;\n            2'd2: exp = a & b;\n            2'd3: exp = a | b;\n        endcase\n        if (result === exp)\n            $display(\"PASS  op=%0d  a=%0d  b=%0d  result=%0d\", op, a, b, result);\n        else begin\n            $display(\"FAIL  op=%0d  a=%0d  b=%0d: 得到 %0d,应为 %0d\",\n                     op, a, b, result, exp);\n            errors = errors + 1;\n        end\n    end\n    endtask\n\n    initial begin\n        $display(\"===== 练习 2:迷你 ALU =====\");\n        for (i = 0; i < 4; i = i + 1) begin\n            op = i;\n            a = 4'd9;  b = 4'd3;  check;\n            a = 4'd15; b = 4'd15; check;   // 这组会让加法溢出,观察结果\n            a = 4'd5;  b = 4'd12; check;\n        end\n        if (errors == 0) $display(\">>> 全部通过!可以进入下一课\");\n        else             $display(\">>> 还有 %0d 处不对,打开 ex_alu4.v 继续改\", errors);\n        $finish;\n    end\n\nendmodule\n"
          },
          "solutionFiles": [
            {
              "name": "ex_alu4.v",
              "content": "// ============================================================\n// 练习 2:4 比特迷你 ALU(算术逻辑单元,CPU 的核心部件)\n//\n// 要求:op 选择运算 —— 0=加 1=减 2=按位与 3=按位或\n//      \"加\"已经帮你写好,照样子补全其余三个分支\n//\n// 运行:iverilog -o ex.out ex_alu4.v tb_ex_alu4.v && vvp ex.out\n// ============================================================\n\nmodule ex_alu4 (\n    input  wire [3:0] a,\n    input  wire [3:0] b,\n    input  wire [1:0] op,\n    output reg  [3:0] result\n);\n\n    always @(*) begin\n        case (op)\n            2'd0:    result = a + b;\n            2'd1:    result = a - b;   // 减法\n            2'd2:    result = a & b;   // 按位与\n            2'd3:    result = a | b;   // 按位或\n            default: result = 4'hx;\n        endcase\n    end\n\nendmodule\n"
            }
          ]
        }
      ],
      "challenges": [],
      "quiz": [
        {
          "id": "q1",
          "question": "在 always @(*) 块里，case 语句缺少 default 可能导致什么后果？",
          "options": [
            "综合出锁存器（latch），行为可能不可预期",
            "编译一定报错，无法仿真",
            "电路会自动变成时序逻辑并等待时钟",
            "仿真结果永远是 x"
          ],
          "answer": 0,
          "explain": "组合逻辑必须覆盖所有分支。case 缺 default、if 缺 else 时，工具会认为“某些情况下要保持原值”，从而综合出锁存器（latch）。养成写 default 和 else 的习惯。"
        },
        {
          "id": "q2",
          "question": "要一次得到 4 比特加法器的和 sum 与进位 cout，下面哪种写法最合适？",
          "options": [
            "assign sum = a + b + cin;",
            "assign {cout, sum} = a + b + cin;",
            "assign cout = a + b + cin;",
            "assign sum = a + b + cin; assign cout = sum[4];"
          ],
          "answer": 1,
          "explain": "{cout, sum} 拼接成 5 比特，左边是 5 比特时加法按 5 比特计算，低 4 位落进 sum，第 5 位（进位）自然落进 cout。只写 assign sum = ... 会把第 5 位丢掉，而 sum[4] 越界。"
        },
        {
          "id": "q3",
          "question": "在 always @(*) 块里被赋值的信号，为什么必须声明为 reg？",
          "options": [
            "因为它一定会综合成触发器",
            "因为 reg 比 wire 速度快",
            "这只是 Verilog 语法要求，综合结果仍是组合逻辑",
            "因为 reg 只能保存 1 比特"
          ],
          "answer": 2,
          "explain": "reg 只是“能在 always/initial 里被赋值”的变量类型，不代表一定有触发器。@(*) 里的 reg 综合出来仍是一堆组合逻辑门；只有在 posedge clk 里赋值的 reg 才是真寄存器。"
        }
      ]
    },
    {
      "id": "03",
      "number": 3,
      "title": "时序逻辑（最重要的一课）",
      "shortTitle": "时序逻辑",
      "subtitle": "时钟 · 异步复位 · 阻塞 vs 非阻塞",
      "duration": "约 40 分钟",
      "accent": "amber",
      "concepts": [
        "时钟 posedge",
        "异步复位",
        "阻塞 = vs 非阻塞 <=",
        "使能保持"
      ],
      "summary": "从时钟和异步复位模板入手，用计数器与 swap_demo 彻底分清 = 和 <=。",
      "objectives": [
        "能写出带异步复位的 always @(posedge clk or negedge rst_n) 模板",
        "能解释阻塞赋值与非阻塞赋值的区别，以及为什么时序逻辑必须用 <=",
        "能读懂计数器仿真中的回绕、保持与异步复位现象",
        "能独立实现带使能/方向控制的 4 比特计数器"
      ],
      "sections": [
        {
          "id": "clock",
          "title": "时钟：数字电路的心跳",
          "html": "<p>组合逻辑“输入变，输出立刻变”；时序逻辑只在<strong>时钟沿</strong>那一刻更新状态。所有寄存器踩着同一个节拍走，这就是同步数字设计的根基。</p>\n<p>真实芯片的时钟来自晶振；仿真里我们自己造一个。下面这种写法只有 testbench 能这么写：</p>\n<pre><code class=\"language-verilog\">// 仿真里生成时钟(周期 10ns),只有 testbench 能这么写\ninitial clk = 0;\nalways #5 clk = ~clk;</code></pre>\n<p>每 5ns 翻转一次，所以周期是 10ns：上升沿出现在 5、15、25……ns，下降沿出现在 10、20、30……ns。记住这个节拍，后面看波形和输出都要靠它。</p>"
        },
        {
          "id": "template",
          "title": "时序逻辑的模板（背下来）",
          "html": "<p>下面这段模板建议背下来，以后写时序逻辑直接套：</p>\n<pre><code class=\"language-verilog\">always @(posedge clk or negedge rst_n) begin\n    if (!rst_n)\n        count &lt;= 4'd0;        // 异步复位:不等时钟,立刻清零\n    else if (en)\n        count &lt;= count + 1;   // 每个时钟沿加 1\n    // 不写 else:en=0 时保持原值(寄存器的天性)\nend</code></pre>\n<ul>\n<li><code>posedge clk</code>：时钟上升沿触发。</li>\n<li><code>negedge rst_n</code> 进敏感表，并且 <code>if (!rst_n)</code> 放在最前面：这是异步复位模板——rst_n 一拉低立刻清零，不等时钟沿。</li>\n<li>命名惯例：低有效信号加 <code>_n</code> 后缀，例如 <code>rst_n</code>。</li>\n<li>不写 <code>else</code>：条件不满足时什么都不赋值，寄存器保持原值，这正是寄存器的天性。</li>\n</ul>\n<div class=\"callout tip\"><strong>口诀：</strong>上升沿 + 异步复位 = 敏感表写 <code>posedge clk or negedge rst_n</code>，第一句写 <code>if (!rst_n)</code>，里面全部用 <code>&lt;=</code>。</div>"
        },
        {
          "id": "assign",
          "title": "= 和 <= 的区别（新手最大的坑）",
          "html": "<p>这是 Verilog 新手最大的坑，没有之一。</p>\n<ul>\n<li><code>=</code>（阻塞赋值）：立即生效，下一行读到的是<strong>新值</strong>。</li>\n<li><code>&lt;=</code>（非阻塞赋值）：块内全部读<strong>旧值</strong>，块结束时一起更新——这才是触发器的行为。</li>\n</ul>\n<p><code>swap_demo</code> 做了两组“移位”电路，意图完全一样，只差一个赋值符号：</p>\n<pre><code class=\"language-verilog\">// 错误:阻塞赋值按顺序\"立即\"生效\nalways @(posedge clk) begin\n    bad_a = in_a;\n    bad_b = bad_a;      // 想要\"旧的 bad_a\",拿到的却是刚写入的新值\nend\n\n// 正确:非阻塞赋值 = \"先全部读旧值,块结束时一起更新\"\nalways @(posedge clk) begin\n    good_a &lt;= in_a;\n    good_b &lt;= good_a;   // 拿到的是上一拍的 good_a —— 这才是触发器的行为\nend</code></pre>\n<p>真实仿真输出（节选）：</p>\n<pre><code class=\"language-verilog\">时间   in_a | bad_a bad_b | good_a good_b\nt=5    1   |   1     1   |    1      x    ← bad_b 一拍穿透(错!)\nt=15   2   |   2     2   |    2      1    ← good_b 慢两拍,正确移位\nt=25   3   |   3     3   |    3      2</code></pre>\n<p>t=5 时 in_a=1，bad_b 和 bad_a 同时变成 1，数据一拍就“穿”过去了；而 good_b 要等到 t=15 才拿到 1，比 in_a 慢两拍（经过两级寄存器）。</p>\n<div class=\"callout warn\"><strong>铁律：</strong>时序逻辑（<code>posedge clk</code>）里一律用 <code>&lt;=</code>；组合逻辑（<code>@(*)</code>）和 testbench 里用 <code>=</code>。</div>"
        },
        {
          "id": "counter",
          "title": "计数器仿真观察点",
          "html": "<p><code>tb_counter.v</code> 生成周期 10ns 的时钟，先复位、再使能计数 20 拍、暂停、中途异步复位。几个关键输出：</p>\n<pre><code class=\"language-verilog\">t=165ns  rst_n=1  en=1  count=15\nt=175ns  rst_n=1  en=1  count=0     ← 4 比特自然回绕\nt=220ns  rst_n=1  en=0  count=4     ← 使能=0 之后不再变\nt=250ns  rst_n=0  en=0  count=0     ← 异步复位立刻生效,不等时钟沿</code></pre>\n<p>逐条解释：</p>\n<ul>\n<li><strong>自然回绕</strong>：count 是 4 比特，最大 15；再加 1 变成 0，不是 16。</li>\n<li><strong>使能保持</strong>：t=220ns 时 en 变 0，之后 count 停在 4 不再变化，因为 always 块里没有 else 分支，寄存器保持原值。</li>\n<li><strong>异步复位</strong>：t=250ns 时 rst_n 拉低，count 立刻变成 0，不需要等到下一个时钟上升沿。</li>\n<li><strong>错开释放复位</strong>：testbench 故意在 #12 时释放 rst_n，错开时钟沿，更接近真实芯片的上电时序。</li>\n</ul>\n<div class=\"callout info\"><strong>观察点：</strong>注意 t=20ns 时 en=1，但 count 直到 t=25ns 的上升沿才变成 1——时序逻辑只认时钟沿。</div>"
        },
        {
          "id": "exercise",
          "title": "练习：4 比特可逆计数器",
          "html": "<p>打开 <code>ex_updown.v</code>：写一个 4 比特可逆计数器，<code>up=1</code> 时每个时钟加 1，<code>up=0</code> 时每个时钟减 1；复位部分已经写好。</p>\n<pre><code class=\"language-verilog\">iverilog -o ex.out ex_updown.v tb_ex_updown.v &amp;&amp; vvp ex.out</code></pre>\n<p>判分器在 testbench 里维护一个“期望计数器” exp，每一拍更新后和 DUT 对比。它会带你见识向上回绕（15→0）和向下回绕（0→15）。</p>\n<div class=\"callout tip\"><strong>提示：</strong>只需要在 <code>else begin ... end</code> 里补一个 <code>if (up)</code> 分支；4 比特寄存器加减 1 会自然回绕，不用手写边界判断。别忘了时序逻辑用 <code>&lt;=</code>。</div>"
        }
      ],
      "labs": [
        {
          "id": "counter4",
          "title": "带复位和使能的计数器",
          "subtitle": "时钟 · 使能 · 异步复位",
          "descriptionHtml": "<p><code>counter4</code> 在时钟上升沿计数，<code>en=1</code> 时加 1、<code>en=0</code> 时保持，<code>rst_n</code> 低电平异步清零。</p>\n<p>运行后对照输出：看 <code>count</code> 从 0 数到 15 后如何回到 0，<code>en=0</code> 时为什么停在 4 不变，以及 <code>rst_n</code> 拉低后为什么不等时钟沿就立刻归零。</p>\n<p>试着把 <code>tb_counter.v</code> 里 <code>en=1</code> 持续的时间 <code>#200</code> 改成 <code>#50</code>，先预测 <code>count</code> 会停在哪一个值，再运行验证。</p>",
          "files": [
            {
              "name": "counter4.v",
              "role": "design",
              "content": "// ============================================================\n// 第 3 课:带复位和使能的 4 比特计数器\n// 新知识点:always @(posedge clk) 时序逻辑、异步复位、非阻塞赋值 <=\n// ============================================================\n\nmodule counter4 (\n    input  wire       clk,    // 时钟:整个电路的\"心跳\"\n    input  wire       rst_n,  // 复位,低电平有效(命名后缀 _n 表示低有效)\n    input  wire       en,     // 使能:en=1 才计数,en=0 保持\n    output reg  [3:0] count\n);\n\n    // always @(posedge clk or negedge rst_n)\n    //   = \"时钟上升沿,或者 rst_n 下降沿,执行一次\"\n    //\n    // 两条铁律(先背下来,后面解释为什么):\n    //   1. 时序逻辑里赋值一律用 <=(非阻塞)\n    //   2. if (!rst_n) 放最前面 —— 复位优先\n    always @(posedge clk or negedge rst_n) begin\n        if (!rst_n)\n            count <= 4'd0;         // 异步复位:不等时钟,立刻清零\n        else if (en)\n            count <= count + 1;    // 每个时钟沿加 1;4 比特数到 15 会绕回 0\n        // 没有 else:en=0 时什么都不写 = 保持原值(这正是寄存器的天性)\n    end\n\nendmodule\n"
            },
            {
              "name": "tb_counter.v",
              "role": "testbench",
              "content": "// ============================================================\n// 第 3 课 testbench:生成时钟,观察计数器\n// 新知识点:always #5 clk = ~clk 时钟生成(仿真专用)\n// ============================================================\n\n`timescale 1ns/1ns\n\nmodule tb_counter();\n\n    reg  clk;\n    reg  rst_n;\n    reg  en;\n    wire [3:0] count;\n\n    counter4 dut (\n        .clk   (clk),\n        .rst_n (rst_n),\n        .en    (en),\n        .count (count)\n    );\n\n    // 生成时钟:每 5ns 翻转一次 -> 周期 10ns\n    // 真实芯片的时钟来自晶振;仿真里我们自己造一个\n    initial clk = 0;\n    always #5 clk = ~clk;\n\n    initial begin\n        $dumpfile(\"wave.vcd\");\n        $dumpvars(0, tb_counter);\n        $monitor(\"t=%0tns  rst_n=%b  en=%b  count=%0d\", $time, rst_n, en, count);\n\n        // 剧本:复位 -> 计数 20 拍(看溢出绕回)-> 暂停 -> 中途复位\n        rst_n = 0; en = 0;\n        #12;                    // 故意错开时钟沿再释放复位,更接近真实芯片\n        rst_n = 1;\n        #8;\n        en = 1;                 // 开始计数,跑 200ns = 20 个周期\n        #200;                   // 4 比特数到 15 会绕回 0,注意观察\n        en = 0;                 // 暂停:count 应该保持不变\n        #30;\n        rst_n = 0;              // 中途异步复位:不等时钟沿,立刻清零\n        #10;\n        $finish;\n    end\n\nendmodule\n"
            }
          ],
          "expectedOutput": "t=0ns  rst_n=0  en=0  count=0\nt=12ns  rst_n=1  en=0  count=0\nt=20ns  rst_n=1  en=1  count=0\nt=25ns  rst_n=1  en=1  count=1\nt=35ns  rst_n=1  en=1  count=2\nt=45ns  rst_n=1  en=1  count=3\nt=55ns  rst_n=1  en=1  count=4\nt=65ns  rst_n=1  en=1  count=5\nt=75ns  rst_n=1  en=1  count=6\nt=85ns  rst_n=1  en=1  count=7\nt=95ns  rst_n=1  en=1  count=8\nt=105ns  rst_n=1  en=1  count=9\nt=115ns  rst_n=1  en=1  count=10\nt=125ns  rst_n=1  en=1  count=11\nt=135ns  rst_n=1  en=1  count=12\nt=145ns  rst_n=1  en=1  count=13\nt=155ns  rst_n=1  en=1  count=14\nt=165ns  rst_n=1  en=1  count=15\nt=175ns  rst_n=1  en=1  count=0\nt=185ns  rst_n=1  en=1  count=1\nt=195ns  rst_n=1  en=1  count=2\nt=205ns  rst_n=1  en=1  count=3\nt=215ns  rst_n=1  en=1  count=4\nt=220ns  rst_n=1  en=0  count=4\nt=250ns  rst_n=0  en=0  count=0",
          "waveformHint": "观察 clk 上升沿处 count 的跳变、en 变低后的平台，以及 rst_n 下降沿处 count 立即清零"
        },
        {
          "id": "swap_demo",
          "title": "阻塞赋值 vs 非阻塞赋值",
          "subtitle": "一字之差：一拍穿透 vs 两拍移位",
          "descriptionHtml": "<p><code>swap_demo</code> 用两组寄存器做同一个“移位”：<code>bad</code> 组在时序逻辑里用了阻塞赋值 <code>=</code>，<code>good</code> 组用了非阻塞赋值 <code>&lt;=</code>。</p>\n<p>运行后逐行看输出：<code>bad_b</code> 总是和 <code>bad_a</code> 同时变化，数据一拍就穿过去；<code>good_b</code> 总比 <code>good_a</code> 慢一拍（比 <code>in_a</code> 慢两拍），这才是两级寄存器的正确行为。</p>\n<p>试着只把 bad 组的第二行 <code>bad_b = bad_a;</code> 改成 <code>bad_b &lt;= bad_a;</code>，再运行看 bad_b 是否也变成慢两拍。</p>",
          "files": [
            {
              "name": "swap_demo.v",
              "role": "design",
              "content": "// ============================================================\n// 第 3 课重头戏:阻塞赋值(=) vs 非阻塞赋值(<=)\n// Verilog 新手最大的坑,没有之一。跑一遍 tb_swap 你就懂了。\n//\n// 场景:想做一个\"移位\"—— 每个时钟,a 装进新值,b 拿到 a 的旧值\n//   正确行为:good_b 比 in_a 慢两拍(经过两级寄存器)\n//   错误行为:bad_b 和 bad_a 一拍就同时变了(数据\"穿\"过去了)\n// ============================================================\n\nmodule swap_demo (\n    input  wire       clk,\n    input  wire [3:0] in_a,\n    output reg  [3:0] bad_a,    // 错误示范:在时序逻辑里用 =\n    output reg  [3:0] bad_b,\n    output reg  [3:0] good_a,   // 正确示范:用 <=\n    output reg  [3:0] good_b\n);\n\n    // 错误:阻塞赋值按顺序\"立即\"生效。\n    // 执行到第二行时,bad_a 已经是新值了,所以 bad_b 直接拿到新值。\n    always @(posedge clk) begin\n        bad_a = in_a;\n        bad_b = bad_a;      // 想要\"旧的 bad_a\",拿到的却是刚写入的新值\n    end\n\n    // 正确:非阻塞赋值 = \"先全部读旧值,块结束时一起更新\"。\n    // 两行读到的都是上一个时钟的值,交换/移位都没问题。\n    always @(posedge clk) begin\n        good_a <= in_a;\n        good_b <= good_a;   // 拿到的是上一拍的 good_a —— 这才是触发器的行为\n    end\n\n    // 记忆口诀:\n    //   时序逻辑(posedge clk)用 <=,组合逻辑(@(*))和 testbench 用 =\n\nendmodule\n"
            },
            {
              "name": "tb_swap.v",
              "role": "testbench",
              "content": "// ============================================================\n// 第 3 课 testbench:亲眼看看 = 和 <= 的差别\n// in_a 每拍变化:1,2,3,4\n//   good 组:good_a 慢 1 拍,good_b 慢 2 拍(正确移位)\n//   bad  组:bad_a 和 bad_b 同时变(数据穿过去了,错误!)\n// ============================================================\n\n`timescale 1ns/1ns\n\nmodule tb_swap();\n\n    reg        clk;\n    reg  [3:0] in_a;\n    wire [3:0] bad_a, bad_b;\n    wire [3:0] good_a, good_b;\n\n    swap_demo dut (\n        .clk    (clk),\n        .in_a   (in_a),\n        .bad_a  (bad_a),\n        .bad_b  (bad_b),\n        .good_a (good_a),\n        .good_b (good_b)\n    );\n\n    initial clk = 0;\n    always #5 clk = ~clk;\n\n    initial begin\n        $dumpfile(\"wave.vcd\");\n        $dumpvars(0, tb_swap);\n\n        $display(\"时间   in_a | bad_a bad_b | good_a good_b\");\n        $monitor(\"t=%0t   %0d   |   %0d     %0d   |    %0d      %0d\",\n                 $time, in_a, bad_a, bad_b, good_a, good_b);\n\n        in_a = 4'd1;\n        #10; in_a = 4'd2;\n        #10; in_a = 4'd3;\n        #10; in_a = 4'd4;\n        #20;\n        $finish;\n    end\n\nendmodule\n"
            }
          ],
          "expectedOutput": "时间   in_a | bad_a bad_b | good_a good_b\nt=0   1   |   x     x   |    x      x\nt=5   1   |   1     1   |    1      x\nt=10   2   |   1     1   |    1      x\nt=15   2   |   2     2   |    2      1\nt=20   3   |   2     2   |    2      1\nt=25   3   |   3     3   |    3      2\nt=30   4   |   3     3   |    3      2\nt=35   4   |   4     4   |    4      3\nt=45   4   |   4     4   |    4      4",
          "waveformHint": "对照波形看 bad_a/bad_b 一拍穿透，而 good_a/good_b 慢两拍：good_b 总比 good_a 再晚一拍，这才是真正的两级寄存器。"
        }
      ],
      "exercises": [
        {
          "id": "ex_updown",
          "title": "练习 3：4 比特可逆计数器",
          "subtitle": "32 拍 PASS 即过关",
          "taskHtml": "<p>打开 <code>ex_updown.v</code>：实现一个带异步复位的 4 比特可逆计数器，<code>up=1</code> 时每个时钟加 1，<code>up=0</code> 时每个时钟减 1。复位部分已经写好，补全计数逻辑即可。</p>\n<p>运行后看到 <code>PASS</code> 不断输出并出现“&gt;&gt;&gt; 全部通过”即过关。</p>",
          "hintHtml": "<p>只需要修改 <code>else begin ... end</code> 里的占位赋值：按 <code>up</code> 分两种情况，分别写加 1 和减 1。记住第 3 课铁律第 1 条——时序逻辑里一律用非阻塞赋值；4 比特寄存器加减会自然回绕，不用手写边界判断。</p>",
          "checkInstructions": "看到 32 拍 PASS 与“>>> 全部通过”即通过",
          "successMessage": "全部通过！可逆计数器搞定，时序逻辑毕业。",
          "files": [
            {
              "name": "ex_updown.v",
              "role": "design",
              "content": "// ============================================================\n// 练习 3:4 比特可逆计数器\n//\n// 要求:up=1 时每个时钟加 1,up=0 时每个时钟减 1;带异步复位\n//      复位部分已经写好,补全计数逻辑\n//\n// 运行:iverilog -o ex.out ex_updown.v tb_ex_updown.v && vvp ex.out\n// ============================================================\n\nmodule ex_updown (\n    input  wire       clk,\n    input  wire       rst_n,\n    input  wire       up,\n    output reg  [3:0] count\n);\n\n    always @(posedge clk or negedge rst_n) begin\n        if (!rst_n)\n            count <= 4'd0;\n        else begin\n            // TODO: up=1 时 count 加 1,up=0 时 count 减 1\n            // 提示:一个 if/else 两条赋值;想想第 3 课铁律第 1 条\n            count <= count;   // 占位:原地不动,改掉它\n        end\n    end\n\nendmodule\n"
            }
          ],
          "testbench": {
            "name": "tb_ex_updown.v",
            "content": "// ============================================================\n// 练习 3 的自动判分 testbench(不用改这个文件)\n// 时序电路的自检套路:tb 里也维护一个\"期望计数器\",逐拍对比\n// ============================================================\n\n`timescale 1ns/1ns\n\nmodule tb_ex_updown();\n\n    reg        clk, rst_n, up;\n    wire [3:0] count;\n    reg  [3:0] exp;         // 参考模型:tb 自己算应该的计数\n    integer errors = 0;\n\n    ex_updown dut (.clk(clk), .rst_n(rst_n), .up(up), .count(count));\n\n    initial clk = 0;\n    always #5 clk = ~clk;\n\n    // 打一拍:设方向 -> 等时钟沿 -> 更新期望值 -> 对比\n    task step(input dir);\n    begin\n        up = dir;\n        @(posedge clk); #1;\n        exp = exp + (dir ? 1 : -1);   // 4 比特寄存器,加减自然回绕\n        if (count === exp)\n            $display(\"PASS  up=%b  count=%0d\", dir, count);\n        else begin\n            $display(\"FAIL  up=%b  count=%0d,应为 %0d\", dir, count, exp);\n            errors = errors + 1;\n        end\n    end\n    endtask\n\n    initial begin\n        $display(\"===== 练习 3:可逆计数器 =====\");\n        rst_n = 0; up = 1; exp = 0;\n        repeat (2) @(negedge clk);\n        rst_n = 1;\n\n        repeat (5)  step(1'b1);   // 上数 5 下:0 -> 5\n        repeat (3)  step(1'b0);   // 下数 3 下:5 -> 2\n        repeat (4)  step(1'b0);   // 继续下数:2 -> 14,观察向下回绕\n        repeat (20) step(1'b1);   // 一路向上,观察 15 -> 0 回绕\n\n        if (errors == 0) $display(\">>> 全部通过!可以进入下一课\");\n        else             $display(\">>> 还有 %0d 处不对,打开 ex_updown.v 继续改\", errors);\n        $finish;\n    end\n\nendmodule\n"
          },
          "solutionFiles": [
            {
              "name": "ex_updown.v",
              "content": "// ============================================================\n// 练习 3:4 比特可逆计数器\n//\n// 要求:up=1 时每个时钟加 1,up=0 时每个时钟减 1;带异步复位\n//      复位部分已经写好,补全计数逻辑\n//\n// 运行:iverilog -o ex.out ex_updown.v tb_ex_updown.v && vvp ex.out\n// ============================================================\n\nmodule ex_updown (\n    input  wire       clk,\n    input  wire       rst_n,\n    input  wire       up,\n    output reg  [3:0] count\n);\n\n    always @(posedge clk or negedge rst_n) begin\n        if (!rst_n)\n            count <= 4'd0;\n        else begin\n            if (up)\n                count <= count + 1;\n            else\n                count <= count - 1;\n        end\n    end\n\nendmodule\n"
            }
          ]
        }
      ],
      "challenges": [],
      "quiz": [
        {
          "id": "q1",
          "question": "在时序逻辑 always @(posedge clk) 中，应该使用哪种赋值？",
          "options": [
            "阻塞赋值 =",
            "非阻塞赋值 <=",
            "只能用 assign",
            "两种都一样，随便用"
          ],
          "answer": 1,
          "explain": "非阻塞赋值会在块内先读全部旧值，块结束时再一起更新，这才符合触发器“同一时钟沿一起采样、一起输出”的行为。用 = 会立即生效，容易让数据一拍穿透或产生仿真竞争。"
        },
        {
          "id": "q2",
          "question": "关于异步复位，下列说法正确的是？",
          "options": [
            "rst_n 下降沿立即清零，不需要等时钟",
            "必须等下一个时钟上升沿才生效",
            "只要 rst_n 为低电平，输出在每个时钟沿清零",
            "异步复位只能用于组合逻辑"
          ],
          "answer": 0,
          "explain": "敏感表里有 negedge rst_n，且 if (!rst_n) 放在最前面，所以 rst_n 一拉低就立刻清零，不等时钟沿。这正是 counter4 里 t=250ns 的现象。"
        },
        {
          "id": "q3",
          "question": "计数器 count 为 4 比特，en=1 时每个时钟沿加 1，从 15 再加 1 会变成？",
          "options": [
            "16",
            "15（保持不变）",
            "x（未知）",
            "0（4 比特溢出回绕）"
          ],
          "answer": 3,
          "explain": "4 比特只能表示 0~15，16 的高位被丢掉，结果自然回绕成 0。同样地，0 再减 1 会回绕成 15。"
        }
      ]
    },
    {
      "id": "04",
      "number": 4,
      "title": "有限状态机（FSM）",
      "shortTitle": "状态机",
      "subtitle": "101 序列检测 · 两段式 · Moore/Mealy",
      "duration": "约 40 分钟",
      "accent": "violet",
      "concepts": [
        "两段式 FSM",
        "localparam",
        "状态转移表",
        "Moore / Mealy",
        "task"
      ],
      "summary": "以检测 101 的序列检测器为例，掌握两段式状态机、重叠匹配和 task 激励写法。",
      "objectives": [
        "能解释状态机为什么需要“状态寄存器 + 组合逻辑”分离",
        "能先列状态转移表再写出两段式 FSM",
        "能区分 Moore 与 Mealy 输出，并理解重叠匹配的回退规则",
        "能用 task 和跨层次引用调试状态机"
      ],
      "sections": [
        {
          "id": "why",
          "title": "为什么需要状态机",
          "html": "<p>计数器只会数数；真实电路需要“记得自己走到哪一步了”：CPU 的控制器、总线仲裁、通信协议解析……全都是状态机。</p>\n<p><strong>状态机 = 有限个状态 + 每个时钟根据输入决定跳去哪。</strong>本课用一个“检测串行比特流中的 101”的电路来学它：每个时钟进来 1 个比特 <code>din</code>，一旦最近三个比特凑成 101，就让 <code>found=1</code> 一拍。</p>"
        },
        {
          "id": "twostage",
          "title": "两段式写法（行业标准模板）",
          "html": "<p>两段式写法把“状态存在哪里”和“状态怎么跳”彻底分开：</p>\n<pre><code class=\"language-verilog\">// 1. 状态用 localparam 起名,永不写魔法数字\nlocalparam S_IDLE = 2'd0, S_1 = 2'd1, S_10 = 2'd2, S_101 = 2'd3;\nreg [1:0] state, next_state;\n\n// 2. 状态寄存器:整个 FSM 唯一的时序逻辑\nalways @(posedge clk or negedge rst_n) begin\n    if (!rst_n) state &lt;= S_IDLE;\n    else        state &lt;= next_state;\nend\n\n// 3. 下一状态 + 输出:纯组合逻辑\nalways @(*) begin\n    case (state)\n        S_10: next_state = din ? S_101 : S_IDLE;\n        ...\n    endcase\n    found = (state == S_101);   // Moore 输出:只看当前状态\nend</code></pre>\n<p>关键理解：<strong>状态存在触发器里（state），跳转规则是组合逻辑（next_state）</strong>。两者分离，是 FSM 不写出 bug 的关键。</p>\n<p>用 <code>localparam</code> 给状态起名，代码里永远不要出现魔法数字（例如直接写 <code>2'd3</code>）。</p>"
        },
        {
          "id": "table",
          "title": "先列状态转移表：以 101 检测器为例",
          "html": "<p>写状态机前先把状态转移表列出来，事半功倍。本课 “101” 检测器的完整表（Moore 机，允许重叠匹配）：</p>\n<table>\n<thead><tr><th>当前状态</th><th>din=0</th><th>din=1</th><th>含义</th></tr></thead>\n<tbody>\n<tr><td><code>S_IDLE</code></td><td><code>S_IDLE</code></td><td><code>S_1</code></td><td>还没匹配到任何前缀</td></tr>\n<tr><td><code>S_1</code></td><td><code>S_10</code></td><td><code>S_1</code></td><td>已收到 “1”；再收到 1 仍是 “1”</td></tr>\n<tr><td><code>S_10</code></td><td><code>S_IDLE</code></td><td><code>S_101</code></td><td>已收到 “10”；收到 0 后无可用后缀</td></tr>\n<tr><td><code>S_101</code></td><td><code>S_10</code></td><td><code>S_1</code></td><td>命中后末尾可复用，回到最长前缀状态</td></tr>\n</tbody>\n</table>\n<p>读表方法：从当前状态出发，看新来的 <code>din</code> 是 0 还是 1，落到哪一格就是下一状态。比如在 <code>S_10</code> 时再收到 1，就凑成了 101，转到 <code>S_101</code>。</p>"
        },
        {
          "id": "moore",
          "title": "Moore vs Mealy 与重叠匹配",
          "html": "<p><strong>Moore 型</strong>：输出只看当前状态（本课用这种，稳、好调）。<strong>Mealy 型</strong>：输出看状态 + 输入（快一拍，但更容易踩毛刺的坑）。本课的 <code>found = (state == S_101)</code> 就是 Moore 输出：只要状态停在 S_101，输出就是 1。</p>\n<p>本课 testbench 发送的输入流是 <code>11010110</code>：</p>\n<pre><code class=\"language-verilog\">比特序号:  1 2 3 4 5 6 7 8\n比特流:    1 1 0 1 0 1 1 0\n              └─[1 0 1]─┘          第 2~4 比特 = 101\n                    └─[1 0 1]─┘    第 4~6 比特 = 101(重叠命中!)</code></pre>\n<p>第 2~4 比特是 101，第 4~6 比特又是 101——第 4 个比特身兼两职。状态转移时“匹配失败后回到能续上的最长前缀状态”就是处理这件事：</p>\n<ul>\n<li>命中 <code>S_101</code> 后，如果下一个比特是 0，末尾的 “10” 仍然是有效前缀，所以回到 <code>S_10</code>，而不是 <code>S_IDLE</code>；</li>\n<li>如果下一个比特是 1，末尾的 “1” 仍然有效，所以回到 <code>S_1</code>。</li>\n</ul>\n<p>本课仿真里的 <code>cycle 4</code> 和 <code>cycle 6</code> 各命中一次（<code>found=1</code>），这就是重叠匹配。</p>"
        },
        {
          "id": "task",
          "title": "testbench 新工具：task 与跨层次引用",
          "html": "<p>testbench 里用 <code>task</code> 封装可复用的激励片段：</p>\n<pre><code class=\"language-verilog\">task send_bit(input b);\nbegin\n    @(negedge clk) din = b;   // 下降沿改数据,上升沿稳定采样\nend\nendtask</code></pre>\n<p><code>@(negedge clk)</code> = 等一个下降沿。激励在下降沿变化、时钟在上升沿采样，是数字验证的标准姿势（保证采样时数据稳定）。</p>\n<p>另一个调试技巧是<strong>跨层次引用</strong>：<code>dut.state</code> 让 testbench 直接偷看 DUT 内部信号。它只能在仿真里用，但调试时非常好用。tb_seq_detect 每个时钟沿打印一次状态机内部情况，输出如下：</p>\n<pre><code class=\"language-verilog\">cycle 1: din=1  state=1  found=0\ncycle 2: din=1  state=1  found=0\ncycle 3: din=0  state=2  found=0\ncycle 4: din=1  state=3  found=1\ncycle 5: din=0  state=2  found=0\ncycle 6: din=1  state=3  found=1\ncycle 7: din=1  state=1  found=0\ncycle 8: din=0  state=2  found=0</code></pre>\n<p>对照状态编码：state=1 是 <code>S_1</code>，2 是 <code>S_10</code>，3 是 <code>S_101</code>。第 4 拍和第 6 拍 found=1，正好对应两次重叠的 101；第 7 拍收到 1 后回到 <code>S_1</code>，第 8 拍收到 0 转到 <code>S_10</code>，仍然保留着可续的前缀。</p>"
        },
        {
          "id": "exercise",
          "title": "练习：检测 110 的状态机",
          "html": "<p>打开 <code>ex_detect110.v</code>：模仿 <code>seq_detect</code> 的结构，写一个检测串行比特流中 “110” 的 Moore 状态机。状态已经定义好（<code>S_IDLE</code>、<code>S_1</code>、<code>S_11</code>、<code>S_110</code>），状态寄存器也写好了，你只需要补全组合逻辑块：每个状态想清楚 din=0 和 din=1 各去哪里，以及哪个状态该让 <code>found=1</code>。</p>\n<pre><code class=\"language-verilog\">iverilog -o ex.out ex_detect110.v tb_ex_detect110.v &amp;&amp; vvp ex.out</code></pre>\n<p>判分器用“滑动窗口”参考模型：它根本不管你的状态机怎么实现，只看最近 3 个比特是不是 110——这就是“黑盒验证”的思想。你的实现只要输出序列对，就能全部 PASS。</p>\n<div class=\"callout tip\"><strong>提示：</strong>先列状态转移表再写代码；注意 “110110” 这种重叠输入，命中 <code>S_110</code> 之后下一位如果又是 1，应该回到哪个状态才能继续接上？</div>"
        }
      ],
      "labs": [
        {
          "id": "seq_detect",
          "title": "101 序列检测器",
          "subtitle": "两段式 Moore 状态机",
          "descriptionHtml": "<p><code>seq_detect</code> 把状态机拆成两块：状态寄存器只在时钟沿更新 <code>state</code>，组合逻辑根据 <code>state</code> 和 <code>din</code> 算出 <code>next_state</code> 与 <code>found</code>。</p>\n<p>运行后对照 8 行输出，看输入流 <code>1 1 0 1 0 1 1 0</code> 如何让状态在 0/1/2/3 之间跳转，并在 cycle 4 和 cycle 6 各命中一次（重叠匹配）。</p>\n<p>试着把 <code>S_101</code> 的 <code>din=0</code> 分支从 <code>S_10</code> 改成 <code>S_IDLE</code>，再运行看第 6 拍还能不能命中，体会“回到最长可用前缀”的意义。</p>",
          "files": [
            {
              "name": "seq_detect.v",
              "role": "design",
              "content": "// ============================================================\n// 第 4 课:有限状态机(FSM)—— 检测串行比特流中的 \"101\"\n// 新知识点:状态机两段式写法、localparam 状态命名\n//\n// 状态机是数字设计的\"大脑\":CPU 的控制器、总线仲裁、\n// 通信协议……全都是状态机。这一课是最接近实战的一课。\n//\n// 状态图(Moore 机,允许重叠匹配):\n//   主路径:  S_IDLE --1--> S_1 --0--> S_10 --1--> S_101 (found=1)\n//\n//   当前状态   din=0      din=1\n//   --------   -----      -----\n//   S_IDLE     S_IDLE     S_1\n//   S_1        S_10       S_1\n//   S_10       S_IDLE     S_101\n//   S_101      S_10       S_1     <- 重叠:匹配成功后末尾可以复用\n//\n//   found 是 Moore 输出:只由当前状态决定,found = (state == S_101)\n// ============================================================\n\nmodule seq_detect (\n    input  wire clk,\n    input  wire rst_n,\n    input  wire din,      // 每个时钟进来 1 个比特\n    output reg  found     // 检测到 \"101\" 的那一拍输出 1\n);\n\n    // 用 localparam 给状态起名,永远不要直接写魔法数字\n    localparam S_IDLE = 2'd0;   // 什么前缀都没匹配上\n    localparam S_1    = 2'd1;   // 已收到 \"1\"\n    localparam S_10   = 2'd2;   // 已收到 \"10\"\n    localparam S_101  = 2'd3;   // 已收到 \"101\"(输出 found=1)\n\n    reg [1:0] state;        // 当前状态(存在触发器里)\n    reg [1:0] next_state;   // 下一状态(组合逻辑算出来)\n\n    // 第 1 块:状态寄存器 —— 整个 FSM 里唯一的时序逻辑\n    always @(posedge clk or negedge rst_n) begin\n        if (!rst_n)\n            state <= S_IDLE;\n        else\n            state <= next_state;\n    end\n\n    // 第 2 块:根据\"当前状态 + 输入\"算\"下一状态 + 输出\" —— 纯组合逻辑\n    always @(*) begin\n        case (state)\n            S_IDLE: next_state = din ? S_1   : S_IDLE;\n            S_1:    next_state = din ? S_1   : S_10;\n            S_10:   next_state = din ? S_101 : S_IDLE;\n            // 匹配成功后允许重叠:\"101\" 的末尾可以当下一组的开始\n            S_101:  next_state = din ? S_1   : S_10;\n            default: next_state = S_IDLE;\n        endcase\n\n        // Moore 输出:只由当前状态决定\n        found = (state == S_101);\n    end\n\nendmodule\n"
            },
            {
              "name": "tb_seq_detect.v",
              "role": "testbench",
              "content": "// ============================================================\n// 第 4 课 testbench:发送比特流 1 1 0 1 0 1 1 0\n// 预期:第 4 个比特和第 6 个比特后各报一次 found=1\n//   比特序号:  1 2 3 4 5 6 7 8\n//   比特流:    1 1 0 1 0 1 1 0\n//                └─[1 0 1]─┘          第 2~4 比特 = 101\n//                      └─[1 0 1]─┘    第 4~6 比特 = 101(重叠命中!)\n// 新知识点:task(可复用的激励片段)、跨层次探针 dut.state\n// ============================================================\n\n`timescale 1ns/1ns\n\nmodule tb_seq_detect();\n\n    reg  clk;\n    reg  rst_n;\n    reg  din;\n    wire found;\n\n    seq_detect dut (\n        .clk   (clk),\n        .rst_n (rst_n),\n        .din   (din),\n        .found (found)\n    );\n\n    initial clk = 0;\n    always #5 clk = ~clk;\n\n    // task = 可以反复调用的激励片段,类似函数,但可以带延时\n    // 在时钟下降沿改 din,保证上升沿采样时数据稳定(实战标准做法)\n    task send_bit(input b);\n    begin\n        @(negedge clk) din = b;\n    end\n    endtask\n\n    // 每个时钟沿打印一次状态机的内部情况\n    // dut.state 这种\"跨层次引用\"只能在仿真里用,但调试时非常好用\n    // 复位期间不打印;从第 1 个数据比特开始计数,打印的 cycle 就是比特序号\n    reg monitor_on = 0;\n    integer cycle = 0;\n    always @(posedge clk) begin\n        if (monitor_on) begin\n            cycle = cycle + 1;\n            #1;   // 等状态寄存器更新完再打印\n            $display(\"cycle %0d: din=%b  state=%0d  found=%b\",\n                     cycle, din, dut.state, found);\n        end\n    end\n\n    initial begin\n        $dumpfile(\"wave.vcd\");\n        $dumpvars(0, tb_seq_detect);\n\n        rst_n = 0; din = 0;\n        repeat (2) @(negedge clk);\n        rst_n = 1;\n\n        // 第一个比特直接跟在复位释放之后,其余比特由 send_bit 在下降沿送出\n        din = 1;\n        monitor_on = 1;\n        send_bit(1); send_bit(0); send_bit(1);\n        send_bit(0); send_bit(1); send_bit(1); send_bit(0);\n\n        @(negedge clk);   // 等第 8 个比特的采样结果打印完就结束\n        $finish;\n    end\n\nendmodule\n"
            }
          ],
          "expectedOutput": "cycle 1: din=1  state=1  found=0\ncycle 2: din=1  state=1  found=0\ncycle 3: din=0  state=2  found=0\ncycle 4: din=1  state=3  found=1\ncycle 5: din=0  state=2  found=0\ncycle 6: din=1  state=3  found=1\ncycle 7: din=1  state=1  found=0\ncycle 8: din=0  state=2  found=0",
          "waveformHint": "跟踪 state 的跳变：cycle 4 和 cycle 6 时 state 进入 S_101(3)，found 随之拉高；注意 din 只在时钟下降沿改变。"
        }
      ],
      "exercises": [
        {
          "id": "ex_detect110",
          "title": "练习 4：检测 110 的状态机",
          "subtitle": "14 拍全部 PASS 即过关",
          "taskHtml": "<p>打开 <code>ex_detect110.v</code>：模仿 <code>seq_detect</code> 的结构，补全组合逻辑块，实现检测串行比特流中 <code>110</code> 的 Moore 状态机。</p>\n<p>状态已经定义好：<code>S_IDLE</code>（没匹配到前缀）、<code>S_1</code>（已收到 1）、<code>S_11</code>（已收到 11）、<code>S_110</code>（已收到 110，此时应输出 <code>found=1</code>）。每个状态想清楚 <code>din=0</code> 和 <code>din=1</code> 各去哪里，匹配失败后回到能续上的最长前缀状态，注意允许重叠匹配。</p>",
          "hintHtml": "<p>先把 4 个状态 × 2 种输入的状态转移表列在纸上：收到 1 时能续成什么前缀？收到 0 时会不会正好凑成 110？再检查命中 <code>S_110</code> 之后，下一个比特来临时应该回到哪个状态，才能处理 <code>110110</code> 这种重叠输入。</p>\n<p>输出是 Moore 型：想想哪个状态代表已经完整收到 110，<code>found</code> 就只在那个状态为 1；别忘了 <code>case</code> 的 <code>default</code> 和组合逻辑里的阻塞赋值。</p>",
          "checkInstructions": "看到 14 拍全部 PASS 与“>>> 全部通过”即通过",
          "successMessage": "全部通过！状态机毕业。",
          "files": [
            {
              "name": "ex_detect110.v",
              "role": "design",
              "content": "// ============================================================\n// 练习 4:状态机检测串行比特流中的 \"110\"(Moore 机)\n//\n// 要求:模仿第 4 课 seq_detect.v 的结构,补全组合逻辑块\n//      状态已经定义好,状态寄存器也写好了\n//      提示:每个状态想清楚 \"din=1 去哪、din=0 去哪\"\n//           以及哪个状态该让 found=1\n//\n// 运行:iverilog -o ex.out ex_detect110.v tb_ex_detect110.v && vvp ex.out\n// ============================================================\n\nmodule ex_detect110 (\n    input  wire clk,\n    input  wire rst_n,\n    input  wire din,\n    output reg  found\n);\n\n    localparam S_IDLE = 2'd0;   // 没匹配到任何前缀\n    localparam S_1    = 2'd1;   // 已收到 \"1\"\n    localparam S_11   = 2'd2;   // 已收到 \"11\"\n    localparam S_110  = 2'd3;   // 已收到 \"110\"(该让 found=1 了)\n\n    reg [1:0] state, next_state;\n\n    // 状态寄存器(时序部分,已写好,不用动)\n    always @(posedge clk or negedge rst_n) begin\n        if (!rst_n) state <= S_IDLE;\n        else        state <= next_state;\n    end\n\n    // TODO: 补全这个组合逻辑块(下一状态 + 输出)\n    always @(*) begin\n        next_state = state;   // 占位:原地不动,改掉它\n        found = 1'b0;         // 占位:永远不报警,改掉它\n    end\n\nendmodule\n"
            }
          ],
          "testbench": {
            "name": "tb_ex_detect110.v",
            "content": "// ============================================================\n// 练习 4 的自动判分 testbench(不用改这个文件)\n// 参考模型用\"滑动窗口\":根本不管你的状态机怎么实现,\n// 只看最近 3 个比特是不是 110 —— 这就是\"黑盒验证\"的思想\n// ============================================================\n\n`timescale 1ns/1ns\n\nmodule tb_ex_detect110();\n\n    reg  clk, rst_n, din;\n    wire found;\n    reg  [2:0] window;        // 最近 3 个比特\n    reg        exp_found;\n    integer errors = 0;\n    integer cycle  = 0;\n\n    ex_detect110 dut (\n        .clk(clk), .rst_n(rst_n), .din(din), .found(found)\n    );\n\n    initial clk = 0;\n    always #5 clk = ~clk;\n\n    task send(input b);\n    begin\n        @(negedge clk) din = b;\n        @(posedge clk); #1;\n        cycle  = cycle + 1;\n        window = {window[1:0], b};          // 窗口滑入新比特\n        exp_found = (window == 3'b110);     // Moore:命中那一拍输出 1\n        if (found === exp_found)\n            $display(\"PASS  第%0d拍 din=%b  窗口=%b  found=%b\",\n                     cycle, b, window, found);\n        else begin\n            $display(\"FAIL  第%0d拍 din=%b: found=%b,应为 %b\",\n                     cycle, b, found, exp_found);\n            errors = errors + 1;\n        end\n    end\n    endtask\n\n    initial begin\n        $display(\"===== 练习 4:检测 110 =====\");\n        rst_n = 0; din = 0; window = 3'b000;\n        repeat (2) @(negedge clk);\n        rst_n = 1;\n\n        send(1); send(1); send(0);   // 第 3 拍应命中\n        send(1); send(1); send(0);   // 第 6 拍应命中\n        send(1); send(1); send(0);   // 第 9 拍应命中\n        send(1); send(0);            // 不应命中(\"10\" 不是 \"110\")\n        send(1); send(1); send(0);   // 第 14 拍应命中\n\n        if (errors == 0) $display(\">>> 全部通过!状态机毕业\");\n        else             $display(\">>> 还有 %0d 处不对,打开 ex_detect110.v 继续改\", errors);\n        $finish;\n    end\n\nendmodule\n"
          },
          "solutionFiles": [
            {
              "name": "ex_detect110.v",
              "content": "// ============================================================\n// 练习 4:状态机检测串行比特流中的 \"110\"(Moore 机)\n//\n// 要求:模仿第 4 课 seq_detect.v 的结构,补全组合逻辑块\n//      状态已经定义好,状态寄存器也写好了\n//      提示:每个状态想清楚 \"din=1 去哪、din=0 去哪\"\n//           以及哪个状态该让 found=1\n//\n// 运行:iverilog -o ex.out ex_detect110.v tb_ex_detect110.v && vvp ex.out\n// ============================================================\n\nmodule ex_detect110 (\n    input  wire clk,\n    input  wire rst_n,\n    input  wire din,\n    output reg  found\n);\n\n    localparam S_IDLE = 2'd0;   // 没匹配到任何前缀\n    localparam S_1    = 2'd1;   // 已收到 \"1\"\n    localparam S_11   = 2'd2;   // 已收到 \"11\"\n    localparam S_110  = 2'd3;   // 已收到 \"110\"(该让 found=1 了)\n\n    reg [1:0] state, next_state;\n\n    // 状态寄存器(时序部分,已写好,不用动)\n    always @(posedge clk or negedge rst_n) begin\n        if (!rst_n) state <= S_IDLE;\n        else        state <= next_state;\n    end\n\n    // 组合逻辑块:下一状态 + 输出\n    always @(*) begin\n        case (state)\n            S_IDLE: next_state = din ? S_1   : S_IDLE;\n            S_1:    next_state = din ? S_11  : S_IDLE;\n            S_11:   next_state = din ? S_11  : S_110;\n            S_110:  next_state = din ? S_1   : S_IDLE;\n            default: next_state = S_IDLE;\n        endcase\n        found = (state == S_110);\n    end\n\nendmodule\n"
            }
          ]
        }
      ],
      "challenges": [],
      "quiz": [
        {
          "id": "q1",
          "question": "Moore 型状态机的输出取决于什么？",
          "options": [
            "只取决于当前状态",
            "当前状态和当前输入",
            "只取决于时钟频率",
            "上一个时钟沿的输入"
          ],
          "answer": 0,
          "explain": "Moore 输出只看当前状态（本课的 found = (state == S_101)），比较稳、好调试；Mealy 输出同时看状态和输入，能快一拍，但输入变化容易直接传到输出，带来毛刺风险。"
        },
        {
          "id": "q2",
          "question": "在检测 101 的 Moore 状态机中，S_101 收到 din=0 后应转到哪个状态（允许重叠匹配）？",
          "options": [
            "S_IDLE",
            "S_1",
            "S_10",
            "S_101"
          ],
          "answer": 2,
          "explain": "已经收到 101 后再来 0，序列末尾是 “10”，它正好是目标串 “101” 的前缀，所以回到 S_10 可以继续等下一个 1。若回到 S_IDLE 就会错过重叠匹配，比如 10101 中的第二次命中。"
        },
        {
          "id": "q3",
          "question": "两段式状态机中，状态寄存器（state）和下一状态逻辑（next_state）分别属于什么？",
          "options": [
            "两者都是时序逻辑",
            "状态寄存器是组合逻辑，next_state 是时序逻辑",
            "两者都是纯组合逻辑，不需要时钟",
            "状态寄存器是时序逻辑，next_state 是组合逻辑"
          ],
          "answer": 3,
          "explain": "state 存在触发器里，只在 posedge clk（或异步复位）时更新，是整个 FSM 唯一的时序部分；next_state 由当前 state 和 din 经组合逻辑算出。两者分离是 FSM 不写出 bug 的关键。"
        }
      ]
    },
    {
      "id": "05",
      "number": 5,
      "title": "综合小项目：迷你计算器",
      "shortTitle": "迷你计算器",
      "subtitle": "把五课串起来 · 一个 CPU 的雏形",
      "duration": "约 35 分钟",
      "accent": "rose",
      "concepts": [
        "指令译码",
        "累加寄存器",
        "标志位",
        "task 激励",
        "CPU 雏形"
      ],
      "summary": "把总线、case、时序寄存器和标志位拼成一个迷你累加计算器，看看 CPU 的雏形长什么样。",
      "objectives": [
        "能把总线、case、时序逻辑和标志位组合成一个完整小模块",
        "能读懂 mini_calc 的指令执行流程与 zero 标志的时序关系",
        "能解释 8 比特加法的溢出回绕现象",
        "能独立完成给 mini_calc 增加指令或标志的扩展挑战"
      ],
      "sections": [
        {
          "id": "combine",
          "title": "把前五课串起来",
          "html": "<p>这一课没有新语法，任务是把前四课全部串起来。<code>mini_calc</code> 是一个迷你累加计算器：每个时钟沿执行一条“指令”，根据 2 比特 <code>op</code> 对 8 比特 <code>acc</code> 做操作。</p>\n<table>\n<thead><tr><th>部件</th><th>用的知识</th></tr></thead>\n<tbody>\n<tr><td><code>op</code>/<code>data_in</code> 总线</td><td>第 2 课：多比特信号、<code>localparam</code></td></tr>\n<tr><td><code>case (op)</code> 选操作</td><td>第 2 课：组合逻辑思想</td></tr>\n<tr><td><code>acc</code> 累加寄存器</td><td>第 3 课：<code>posedge clk</code> + 非阻塞赋值</td></tr>\n<tr><td><code>zero</code> 标志位</td><td>第 1~2 课：<code>assign</code> 连续赋值</td></tr>\n<tr><td><code>task exec()</code> 逐条执行“指令”</td><td>第 4 课：<code>task</code> 激励</td></tr>\n</tbody>\n</table>\n<p>四个操作码：<code>OP_LOAD</code>（装入）、<code>OP_ADD</code>（加）、<code>OP_SUB</code>（减）、<code>OP_NOP</code>（什么都不做）。时序块里用 <code>case (op)</code> 决定 <code>acc</code> 的下一拍；<code>zero</code> 是纯组合逻辑，只要 <code>acc</code> 等于 0 就输出 1。</p>"
        },
        {
          "id": "cpu",
          "title": "为什么它是 CPU 的雏形",
          "html": "<p>别看 mini_calc 只有几十行，它已经具备了 CPU 的几个核心部件：</p>\n<table>\n<thead><tr><th>mini_calc 里的部件</th><th>对应 CPU 的部件</th><th>作用</th></tr></thead>\n<tbody>\n<tr><td><code>op</code> + <code>case (op)</code></td><td>指令译码</td><td>根据操作码决定执行哪种运算</td></tr>\n<tr><td><code>acc + data_in</code> 的加减</td><td>ALU（算术逻辑单元）</td><td>做算术/逻辑运算</td></tr>\n<tr><td><code>acc</code></td><td>寄存器</td><td>保存中间结果</td></tr>\n<tr><td><code>zero</code></td><td>标志位</td><td>条件跳转的依据</td></tr>\n</tbody>\n</table>\n<p>真实 CPU 无非是把 2 比特 <code>op</code> 扩成几十条指令、把 1 个 <code>acc</code> 扩成 32 个寄存器、再加上取指/访存。<strong>原理你已经全见过了。</strong></p>\n<div class=\"callout tip\"><strong>想深一步：</strong>如果把 <code>acc</code> 换成一组寄存器、给 <code>op</code> 加上“跳转”指令，并让 <code>zero</code> 决定要不要跳，你就在往 CPU 的控制流上走了。</div>"
        },
        {
          "id": "sim",
          "title": "仿真输出解读",
          "html": "<p>运行 <code>tb_mini_calc.v</code>，输出如下：</p>\n<pre><code class=\"language-verilog\">--- 计算 5 + 3 - 8 ---\nop=0 data=5 -&gt; acc=5 zero=0\nop=1 data=3 -&gt; acc=8 zero=0\nop=2 data=8 -&gt; acc=0 zero=1\n--- 溢出演示:8 比特最大 255 ---\nop=0 data=200 -&gt; acc=200 zero=0\nop=1 data=100 -&gt; acc=44 zero=0\nop=3 data=0 -&gt; acc=44 zero=0</code></pre>\n<p>逐行看：</p>\n<ul>\n<li><code>LOAD 5</code>：acc 从 0 变成 5，zero=0。</li>\n<li><code>ADD 3</code>：acc=8，zero=0。</li>\n<li><code>SUB 8</code>：acc=0，<strong>zero 立刻被拉起为 1</strong>——因为 <code>assign zero = (acc == 8'd0)</code> 是组合逻辑，acc 一变它马上跟着变。</li>\n<li><code>LOAD 200</code> 后 <code>ADD 100</code>：200+100=300，8 比特最大只能表示 255，300 对 256 取模得 44，所以 acc=44、zero=0。</li>\n<li><code>NOP</code>：<code>default: acc &lt;= acc;</code> 让 acc 保持 44 不变。</li>\n</ul>\n<div class=\"callout info\"><strong>观察点：</strong>zero 不是寄存器，它没有时钟沿；acc 一变，zero 在同一个仿真时刻（经过组合逻辑延迟后）就变了。这正是第 1 课 <code>assign</code> 连续赋值的性质。</div>"
        },
        {
          "id": "challenge",
          "title": "自由发挥（没有标准答案）",
          "html": "<p>这一课没有自动判分的 <code>ex_*.v</code>，下面三个挑战就是你的练习，没有标准答案：</p>\n<ol>\n<li><strong>给 mini_calc 加一条 <code>OP_AND</code>（按位与）指令。</strong>2 比特 <code>op</code> 的 4 个编码已经用满，先想想怎么腾位置（例如把 <code>op</code> 扩成 3 比特，或复用/替换现有编码），再改 <code>case</code> 和 testbench。</li>\n<li><strong>加一个 <code>carry</code> 输出标志：加法溢出时置 1。</strong>提示：用第 2 课的拼接技巧和更宽的位宽；在 always 里算 <code>{carry, acc} &lt;= ...</code> 需要再想清楚一点——carry 是只在加法那一拍有效，还是要保持？减法/LOAD/NOP 时它应该是什么？动手试试。</li>\n<li><strong>去读真实 CPU 的 ALU。</strong>打开 <code>../riscv_cpu_tutorial/rtl/alu.v</code>（这是本地项目里相对 <code>verilog_tutorial</code> 目录的路径，网页无法直接打开，请在编辑器或终端里查看），对照 mini_calc 看它的操作码、加减/逻辑/移位是怎么用组合逻辑实现的。</li>\n</ol>"
        },
        {
          "id": "next",
          "title": "继续进阶的方向",
          "html": "<p>学完这五课，你已经走过了从门电路到 CPU 雏形的完整路径。接下来可以：</p>\n<ul>\n<li><strong>刷题巩固：</strong>HDLBits 在线刷题，从门电路一路刷到 CPU，强烈建议配合本课程刷。</li>\n<li><strong>状态机实战：</strong>用状态机做 UART 串口收发，把第 4 课的两段式模板用熟。</li>\n<li><strong>回到 RISC-V CPU 项目：</strong>打开 <code>../riscv_cpu_tutorial/rtl/alu.v</code> 对照阅读，并按它的 <code>docs/08</code> 路线实现完整 CPU。</li>\n<li><strong>参考书籍：</strong>《Verilog 数字系统设计教程》（夏宇闻）。</li>\n</ul>\n<p>回头看第一课的 <code>assign y = a &amp; b;</code>，你会发现它和 CPU 里的 ALU 用的是同一套思维：用代码描述电路，让信号同时流动。</p>"
        }
      ],
      "labs": [
        {
          "id": "mini_calc",
          "title": "迷你累加计算器",
          "subtitle": "指令译码 + 累加器 + 标志位",
          "descriptionHtml": "<p><code>mini_calc</code> 每个时钟沿根据 <code>op</code> 执行一条指令：LOAD 装入、ADD 加、SUB 减、NOP 保持；<code>acc</code> 是 8 比特累加寄存器，<code>zero</code> 是组合输出的零标志。</p>\n<p>运行后逐行核对 5+3-8=0 时 <code>zero</code> 如何被拉起，以及 200+100 为什么得到 44（8 比特溢出回绕）。</p>\n<p>试着修改 <code>tb_mini_calc.v</code> 的指令序列，例如算 <code>100-200</code> 或连续 ADD 到溢出，观察 <code>acc</code> 和 <code>zero</code> 的变化。</p>",
          "files": [
            {
              "name": "mini_calc.v",
              "role": "design",
              "content": "// ============================================================\n// 第 5 课(综合):迷你累加计算器\n// 把前几课全部串起来:总线、case、时序逻辑、标志位\n//\n// 功能:每个时钟执行一条\"指令\"\n//   OP_LOAD: acc <- data_in\n//   OP_ADD : acc <- acc + data_in\n//   OP_SUB : acc <- acc - data_in\n//   OP_NOP : 什么都不做\n//\n// 别小看它 —— 这就是一个 CPU 的雏形:\n// acc 是寄存器,加减法是 ALU,op 是指令译码。\n// 学完这课,你就可以去看 riscv_cpu_tutorial/rtl/alu.v 了。\n// ============================================================\n\nmodule mini_calc (\n    input  wire       clk,\n    input  wire       rst_n,\n    input  wire [1:0] op,        // 操作码\n    input  wire [7:0] data_in,   // 操作数\n    output reg  [7:0] acc,       // 累加器(结果寄存器)\n    output wire       zero       // 结果为 0 时输出 1(标志位)\n);\n\n    // 操作码定义:和 FSM 一样,用 localparam 代替魔法数字\n    localparam OP_LOAD = 2'd0;\n    localparam OP_ADD  = 2'd1;\n    localparam OP_SUB  = 2'd2;\n    localparam OP_NOP  = 2'd3;\n\n    // 时序逻辑:每个时钟沿根据 op 更新 acc\n    always @(posedge clk or negedge rst_n) begin\n        if (!rst_n)\n            acc <= 8'd0;\n        else begin\n            case (op)\n                OP_LOAD: acc <= data_in;\n                OP_ADD:  acc <= acc + data_in;\n                OP_SUB:  acc <= acc - data_in;\n                default: acc <= acc;    // NOP:保持\n            endcase\n        end\n    end\n\n    // 标志位是纯组合逻辑:acc 一变,zero 立刻跟着变\n    assign zero = (acc == 8'd0);\n\nendmodule\n"
            },
            {
              "name": "tb_mini_calc.v",
              "role": "testbench",
              "content": "// ============================================================\n// 第 5 课 testbench:算一道题 (5 + 3 - 8 = 0),再看溢出\n// 新知识点:task 带多个参数、@(...) 等待事件\n// ============================================================\n\n`timescale 1ns/1ns\n\nmodule tb_mini_calc();\n\n    reg        clk;\n    reg        rst_n;\n    reg  [1:0] op;\n    reg  [7:0] data_in;\n    wire [7:0] acc;\n    wire       zero;\n\n    mini_calc dut (\n        .clk     (clk),\n        .rst_n   (rst_n),\n        .op      (op),\n        .data_in (data_in),\n        .acc     (acc),\n        .zero    (zero)\n    );\n\n    initial clk = 0;\n    always #5 clk = ~clk;\n\n    // testbench 里也用同一套操作码,可读性全靠它\n    localparam OP_LOAD = 2'd0;\n    localparam OP_ADD  = 2'd1;\n    localparam OP_SUB  = 2'd2;\n    localparam OP_NOP  = 2'd3;\n\n    // task:执行一条指令,并在下一个时钟沿后打印结果\n    task exec(input [1:0] o, input [7:0] v);\n    begin\n        op = o; data_in = v;\n        @(posedge clk); #1;   // 等这个时钟沿执行完\n        $display(\"op=%0d data=%0d -> acc=%0d zero=%b\", o, v, acc, zero);\n    end\n    endtask\n\n    initial begin\n        $dumpfile(\"wave.vcd\");\n        $dumpvars(0, tb_mini_calc);\n\n        rst_n = 0; op = OP_NOP; data_in = 0;\n        repeat (2) @(negedge clk);\n        rst_n = 1;\n\n        $display(\"--- 计算 5 + 3 - 8 ---\");\n        exec(OP_LOAD, 8'd5);    // acc = 5\n        exec(OP_ADD,  8'd3);    // acc = 8\n        exec(OP_SUB,  8'd8);    // acc = 0,注意 zero 标志!\n\n        $display(\"--- 溢出演示:8 比特最大 255 ---\");\n        exec(OP_LOAD, 8'd200);  // acc = 200\n        exec(OP_ADD,  8'd100);  // 300 装不下,绕回 300-256=44\n\n        exec(OP_NOP,  8'd0);    // 保持\n        $finish;\n    end\n\nendmodule\n"
            }
          ],
          "expectedOutput": "--- 计算 5 + 3 - 8 ---\nop=0 data=5 -> acc=5 zero=0\nop=1 data=3 -> acc=8 zero=0\nop=2 data=8 -> acc=0 zero=1\n--- 溢出演示:8 比特最大 255 ---\nop=0 data=200 -> acc=200 zero=0\nop=1 data=100 -> acc=44 zero=0\nop=3 data=0 -> acc=44 zero=0",
          "waveformHint": "观察每个时钟上升沿 acc 的变化：5 → 8 → 0 时 zero 立刻拉高；200 + 100 绕回 44。"
        }
      ],
      "exercises": [],
      "challenges": [
        {
          "title": "挑战 1：增加 OP_AND 指令",
          "html": "<p>给 <code>mini_calc</code> 增加一条 <code>OP_AND</code>（按位与）指令。</p>\n<p>提示：2 比特 <code>op</code> 的 4 个编码已经用满（LOAD/ADD/SUB/NOP），先想想怎么给新指令腾出位置（例如把 <code>op</code> 扩成 3 比特，或合并/替换某个编码），再在 <code>case</code> 里补分支，并同步修改 <code>tb_mini_calc.v</code> 的 <code>localparam</code> 和测试序列。改完自己写几组测试向量验证。</p>"
        },
        {
          "title": "挑战 2：增加 carry 进位标志",
          "html": "<p>给 <code>mini_calc</code> 增加一个 <code>carry</code> 输出标志：加法溢出时置 1（例如 8 比特 200+100=300 时，<code>acc=44</code> 且 <code>carry=1</code>）。</p>\n<p>提示：用第 2 课的拼接技巧和更宽的位宽，在 always 里算 <code>{carry, acc} &lt;= ...</code> 需要再想清楚一点。先问自己：carry 是只在加法那一拍有效，还是需要寄存器保持？减法、LOAD、NOP 时 carry 应该是什么？没有唯一的标准答案，想清楚再动手。</p>"
        },
        {
          "title": "挑战 3：读懂真实 CPU 的 ALU",
          "html": "<p>打开 <code>../riscv_cpu_tutorial/rtl/alu.v</code>（这是本地项目里相对 <code>verilog_tutorial</code> 目录的路径，网页无法直接打开，请在编辑器或终端里查看），对照 <code>mini_calc</code> 看真实 CPU 的 ALU。</p>\n<p>观察点：它有哪些操作码？加减、逻辑、移位如何用组合逻辑实现？和 <code>mini_calc</code> 有什么相同与不同？能读懂它，就说明前五课的知识真正连起来了。</p>"
        }
      ],
      "quiz": [
        {
          "id": "q1",
          "question": "mini_calc 中 zero 标志是用 assign zero = (acc == 8'd0); 实现的，它的特点是？",
          "options": [
            "只在时钟上升沿更新",
            "每个时钟沿自动翻转",
            "acc 一变，zero 立刻跟着变",
            "只有在复位时才有效"
          ],
          "answer": 2,
          "explain": "assign 是连续赋值，描述组合逻辑。acc 是寄存器，只在时钟沿更新；但 zero 会一直盯着 acc，acc 一变它立刻跟着变，不需要等时钟沿。"
        },
        {
          "id": "q2",
          "question": "8 比特的 acc 从 200 执行 ADD 100 后得到 44，原因是什么？",
          "options": [
            "加法器坏了，结果随机",
            "200+100=300 超出 8 比特范围，截断后为 300-256=44",
            "zero 标志把它清零了",
            "因为 data_in 只有 8 比特，所以只加了低 4 位"
          ],
          "answer": 1,
          "explain": "8 比特只能表示 0~255，300 对 256 取模得 44，高位被丢掉。若想检测溢出，需要额外保留进位，例如用第 2 课的拼接技巧把结果扩到 9 比特。"
        },
        {
          "id": "q3",
          "question": "在 mini_calc 的时序 always 块里，default: acc <= acc; 的作用是？",
          "options": [
            "NOP 或未定义操作码时保持 acc 不变",
            "让 acc 自增",
            "复位 acc 为 0",
            "产生锁存器"
          ],
          "answer": 0,
          "explain": "这是时序 always 块，default 分支让 NOP（op=3）时 acc 保持原值，同时覆盖所有操作码、避免意外分支。因为是时钟触发的寄存器赋值，不会产生组合逻辑锁存器。"
        }
      ]
    }
  ]
};
