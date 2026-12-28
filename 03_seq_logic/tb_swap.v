// ============================================================
// 第 3 课 testbench:亲眼看看 = 和 <= 的差别
// in_a 每拍变化:1,2,3,4
//   good 组:good_a 慢 1 拍,good_b 慢 2 拍(正确移位)
//   bad  组:bad_a 和 bad_b 同时变(数据穿过去了,错误!)
// ============================================================

`timescale 1ns/1ns

module tb_swap();

    reg        clk;
    reg  [3:0] in_a;
    wire [3:0] bad_a, bad_b;
    wire [3:0] good_a, good_b;

    swap_demo dut (
        .clk    (clk),
        .in_a   (in_a),
        .bad_a  (bad_a),
        .bad_b  (bad_b),
        .good_a (good_a),
        .good_b (good_b)
    );

    initial clk = 0;
    always #5 clk = ~clk;

    initial begin
        $dumpfile("wave.vcd");
        $dumpvars(0, tb_swap);

        $display("时间   in_a | bad_a bad_b | good_a good_b");
        $monitor("t=%0t   %0d   |   %0d     %0d   |    %0d      %0d",
                 $time, in_a, bad_a, bad_b, good_a, good_b);

        in_a = 4'd1;
        #10; in_a = 4'd2;
        #10; in_a = 4'd3;
        #10; in_a = 4'd4;
        #20;
        $finish;
    end

endmodule
