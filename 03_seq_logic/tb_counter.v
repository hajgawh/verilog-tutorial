// ============================================================
// 第 3 课 testbench:生成时钟,观察计数器
// 新知识点:always #5 clk = ~clk 时钟生成(仿真专用)
// ============================================================

`timescale 1ns/1ns

module tb_counter();

    reg  clk;
    reg  rst_n;
    reg  en;
    wire [3:0] count;

    counter4 dut (
        .clk   (clk),
        .rst_n (rst_n),
        .en    (en),
        .count (count)
    );

    // 生成时钟:每 5ns 翻转一次 -> 周期 10ns
    // 真实芯片的时钟来自晶振;仿真里我们自己造一个
    initial clk = 0;
    always #5 clk = ~clk;

    initial begin
        $dumpfile("wave.vcd");
        $dumpvars(0, tb_counter);
        $monitor("t=%0tns  rst_n=%b  en=%b  count=%0d", $time, rst_n, en, count);

        // 剧本:复位 -> 计数 20 拍(看溢出绕回)-> 暂停 -> 中途复位
        rst_n = 0; en = 0;
        #12;                    // 故意错开时钟沿再释放复位,更接近真实芯片
        rst_n = 1;
        #8;
        en = 1;                 // 开始计数,跑 200ns = 20 个周期
        #200;                   // 4 比特数到 15 会绕回 0,注意观察
        en = 0;                 // 暂停:count 应该保持不变
        #30;
        rst_n = 0;              // 中途异步复位:不等时钟沿,立刻清零
        #10;
        $finish;
    end

endmodule
