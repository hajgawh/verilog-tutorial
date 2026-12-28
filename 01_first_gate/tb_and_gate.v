// ============================================================
// 第 1 课:测试平台(testbench)
//
// 电路造好了,怎么知道它对不对?
// 我们写一个"测试台"来给它灌输入、看输出。
// testbench 本身也是 Verilog,但它只用于仿真,不会被做成芯片。
// 文件名习惯用 tb_ 前缀(tb = testbench)。
// ============================================================

`timescale 1ns/1ps   // 仿真时间单位 1ns,精度 1ps(写 testbench 的习惯开头)

module tb_and_gate();   // testbench 没有端口,它是"世界的顶端"

    // ---- 信号声明 ----
    // 想驱动被测模块的输入,用 reg(在 initial 块里赋值)
    reg  a;
    reg  b;
    // 被测模块的输出,用 wire 接出来观察
    wire y;

    // ---- 例化被测模块(DUT = Device Under Test)----
    // 就像把芯片插到面包板上,把引脚一根根接上
    and_gate dut (
        .a(a),   // 模块的 a 引脚 接到 测试台的 a 信号
        .b(b),
        .y(y)
    );

    // ---- 激励过程:按剧本给输入 ----
    initial begin
        // $monitor:只要括号里的信号有变化,就打印一行
        $monitor("time=%0t  a=%b  b=%b  ->  y=%b", $time, a, b, y);

        a = 0; b = 0;   // 初始值
        #10;            // 等 10ns(# 表示延时,只在仿真里存在,硬件里没有"等一等")
        a = 0; b = 1;
        #10;
        a = 1; b = 0;
        #10;
        a = 1; b = 1;
        #10;

        $finish;        // 结束仿真
    end

    // ---- 顺便把波形存下来(之后可以用 GTKWave 等工具看波形图)----
    initial begin
        $dumpfile("wave.vcd");
        $dumpvars(0, tb_and_gate);
    end

endmodule
