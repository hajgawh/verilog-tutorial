// ============================================================
// 练习 1 的自动判分 testbench(不用改这个文件)
// 新知识点:===(带 x 的严格比较)、自动 PASS/FAIL 统计
// ============================================================

`timescale 1ns/1ns

module tb_ex_xor();

    reg  a, b;
    wire y;
    integer errors = 0;

    ex_xor dut (.a(a), .b(b), .y(y));

    // 自检 task:灌一组输入,把 DUT 的输出和"标准答案"比较
    // 注意用 === 而不是 ==:它能检出 x(没接对线时输出是 x)
    task check(input ta, input tb_);
    begin
        a = ta; b = tb_; #10;
        if (y === (a ^ b))
            $display("PASS  a=%b b=%b -> y=%b", a, b, y);
        else begin
            $display("FAIL  a=%b b=%b -> y=%b,应为 %b", a, b, y, a ^ b);
            errors = errors + 1;
        end
    end
    endtask

    initial begin
        $display("===== 练习 1:异或门 =====");
        check(0, 0);
        check(0, 1);
        check(1, 0);
        check(1, 1);
        if (errors == 0) $display(">>> 全部通过!可以进入下一课");
        else             $display(">>> 还有 %0d 处不对,打开 ex_xor.v 继续改", errors);
        $finish;
    end

endmodule
