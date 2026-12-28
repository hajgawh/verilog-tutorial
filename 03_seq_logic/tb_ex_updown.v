// ============================================================
// 练习 3 的自动判分 testbench(不用改这个文件)
// 时序电路的自检套路:tb 里也维护一个"期望计数器",逐拍对比
// ============================================================

`timescale 1ns/1ns

module tb_ex_updown();

    reg        clk, rst_n, up;
    wire [3:0] count;
    reg  [3:0] exp;         // 参考模型:tb 自己算应该的计数
    integer errors = 0;

    ex_updown dut (.clk(clk), .rst_n(rst_n), .up(up), .count(count));

    initial clk = 0;
    always #5 clk = ~clk;

    // 打一拍:设方向 -> 等时钟沿 -> 更新期望值 -> 对比
    task step(input dir);
    begin
        up = dir;
        @(posedge clk); #1;
        exp = exp + (dir ? 1 : -1);   // 4 比特寄存器,加减自然回绕
        if (count === exp)
            $display("PASS  up=%b  count=%0d", dir, count);
        else begin
            $display("FAIL  up=%b  count=%0d,应为 %0d", dir, count, exp);
            errors = errors + 1;
        end
    end
    endtask

    initial begin
        $display("===== 练习 3:可逆计数器 =====");
        rst_n = 0; up = 1; exp = 0;
        repeat (2) @(negedge clk);
        rst_n = 1;

        repeat (5)  step(1'b1);   // 上数 5 下:0 -> 5
        repeat (3)  step(1'b0);   // 下数 3 下:5 -> 2
        repeat (4)  step(1'b0);   // 继续下数:2 -> 14,观察向下回绕
        repeat (20) step(1'b1);   // 一路向上,观察 15 -> 0 回绕

        if (errors == 0) $display(">>> 全部通过!可以进入下一课");
        else             $display(">>> 还有 %0d 处不对,打开 ex_updown.v 继续改", errors);
        $finish;
    end

endmodule
