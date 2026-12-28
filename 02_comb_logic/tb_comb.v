// ============================================================
// 第 2 课 testbench:同时测试 mux4 和 adder4
// 新知识点:在一个 testbench 里例化多个模块、for 循环自动跑测试
// ============================================================

`timescale 1ns/1ns

module tb_comb();

    // ---- mux4 的信号和例化 ----
    reg  [1:0] sel;
    reg  [3:0] d;
    wire       y_mux;

    mux4 u_mux (
        .sel (sel),
        .d   (d),
        .y   (y_mux)
    );

    // ---- adder4 的信号和例化 ----
    reg  [3:0] a;
    reg  [3:0] b;
    reg        cin;
    wire [3:0] sum;
    wire       cout;

    adder4 u_add (
        .a    (a),
        .b    (b),
        .cin  (cin),
        .sum  (sum),
        .cout (cout)
    );

    integer i;   // 循环变量,只用于仿真

    initial begin
        $dumpfile("wave.vcd");
        $dumpvars(0, tb_comb);

        // ===== 第 1 部分:MUX =====
        // 让 d = 4'b1010,即 d[3]=1 d[2]=0 d[1]=1 d[0]=0,轮流切 sel
        $display("--- mux4 ---");
        d = 4'b1010;
        sel = 2'd0; #10;  $display("sel=%d d=%b -> y=%b (应=d[0]=0)", sel, d, y_mux);
        sel = 2'd1; #10;  $display("sel=%d d=%b -> y=%b (应=d[1]=1)", sel, d, y_mux);
        sel = 2'd2; #10;  $display("sel=%d d=%b -> y=%b (应=d[2]=0)", sel, d, y_mux);
        sel = 2'd3; #10;  $display("sel=%d d=%b -> y=%b (应=d[3]=1)", sel, d, y_mux);

        // ===== 第 2 部分:加法器,for 循环自动跑 =====
        $display("--- adder4 ---");
        for (i = 0; i < 6; i = i + 1) begin
            a = i;
            b = 6 - i;
            cin = i % 2;
            #10;
            $display("%0d + %0d + %0d = %0d (cout=%b)", a, b, cin, sum, cout);
        end

        // 溢出演示:15 + 15 + 1 = 31,4 比特装不下
        a = 4'd15; b = 4'd15; cin = 1'b1;
        #10;
        $display("%0d + %0d + %0d = %0d (cout=%b)  <- sum 溢出,cout 接住了第 5 位",
                 a, b, cin, sum, cout);

        $finish;
    end

endmodule
