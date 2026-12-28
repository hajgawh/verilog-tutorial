// ============================================================
// 练习 4 的自动判分 testbench(不用改这个文件)
// 参考模型用"滑动窗口":根本不管你的状态机怎么实现,
// 只看最近 3 个比特是不是 110 —— 这就是"黑盒验证"的思想
// ============================================================

`timescale 1ns/1ns

module tb_ex_detect110();

    reg  clk, rst_n, din;
    wire found;
    reg  [2:0] window;        // 最近 3 个比特
    reg        exp_found;
    integer errors = 0;
    integer cycle  = 0;

    ex_detect110 dut (
        .clk(clk), .rst_n(rst_n), .din(din), .found(found)
    );

    initial clk = 0;
    always #5 clk = ~clk;

    task send(input b);
    begin
        @(negedge clk) din = b;
        @(posedge clk); #1;
        cycle  = cycle + 1;
        window = {window[1:0], b};          // 窗口滑入新比特
        exp_found = (window == 3'b110);     // Moore:命中那一拍输出 1
        if (found === exp_found)
            $display("PASS  第%0d拍 din=%b  窗口=%b  found=%b",
                     cycle, b, window, found);
        else begin
            $display("FAIL  第%0d拍 din=%b: found=%b,应为 %b",
                     cycle, b, found, exp_found);
            errors = errors + 1;
        end
    end
    endtask

    initial begin
        $display("===== 练习 4:检测 110 =====");
        rst_n = 0; din = 0; window = 3'b000;
        repeat (2) @(negedge clk);
        rst_n = 1;

        send(1); send(1); send(0);   // 第 3 拍应命中
        send(1); send(1); send(0);   // 第 6 拍应命中
        send(1); send(1); send(0);   // 第 9 拍应命中
        send(1); send(0);            // 不应命中("10" 不是 "110")
        send(1); send(1); send(0);   // 第 14 拍应命中

        if (errors == 0) $display(">>> 全部通过!状态机毕业");
        else             $display(">>> 还有 %0d 处不对,打开 ex_detect110.v 继续改", errors);
        $finish;
    end

endmodule
