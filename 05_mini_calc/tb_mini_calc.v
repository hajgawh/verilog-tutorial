// ============================================================
// 第 5 课 testbench:算一道题 (5 + 3 - 8 = 0),再看溢出
// 新知识点:task 带多个参数、@(...) 等待事件
// ============================================================

`timescale 1ns/1ns

module tb_mini_calc();

    reg        clk;
    reg        rst_n;
    reg  [1:0] op;
    reg  [7:0] data_in;
    wire [7:0] acc;
    wire       zero;

    mini_calc dut (
        .clk     (clk),
        .rst_n   (rst_n),
        .op      (op),
        .data_in (data_in),
        .acc     (acc),
        .zero    (zero)
    );

    initial clk = 0;
    always #5 clk = ~clk;

    // testbench 里也用同一套操作码,可读性全靠它
    localparam OP_LOAD = 2'd0;
    localparam OP_ADD  = 2'd1;
    localparam OP_SUB  = 2'd2;
    localparam OP_NOP  = 2'd3;

    // task:执行一条指令,并在下一个时钟沿后打印结果
    task exec(input [1:0] o, input [7:0] v);
    begin
        op = o; data_in = v;
        @(posedge clk); #1;   // 等这个时钟沿执行完
        $display("op=%0d data=%0d -> acc=%0d zero=%b", o, v, acc, zero);
    end
    endtask

    initial begin
        $dumpfile("wave.vcd");
        $dumpvars(0, tb_mini_calc);

        rst_n = 0; op = OP_NOP; data_in = 0;
        repeat (2) @(negedge clk);
        rst_n = 1;

        $display("--- 计算 5 + 3 - 8 ---");
        exec(OP_LOAD, 8'd5);    // acc = 5
        exec(OP_ADD,  8'd3);    // acc = 8
        exec(OP_SUB,  8'd8);    // acc = 0,注意 zero 标志!

        $display("--- 溢出演示:8 比特最大 255 ---");
        exec(OP_LOAD, 8'd200);  // acc = 200
        exec(OP_ADD,  8'd100);  // 300 装不下,绕回 300-256=44

        exec(OP_NOP,  8'd0);    // 保持
        $finish;
    end

endmodule
