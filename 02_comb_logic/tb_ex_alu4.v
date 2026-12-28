// ============================================================
// 练习 2 的自动判分 testbench(不用改这个文件)
// 新知识点:参考模型(golden model)—— 测试台自己算标准答案,
//           和 DUT 对比。这是工业界验证的基本套路。
// ============================================================

`timescale 1ns/1ns

module tb_ex_alu4();

    reg  [3:0] a, b;
    reg  [1:0] op;
    wire [3:0] result;
    reg  [3:0] exp;      // 参考模型算出的期望值
    integer errors = 0;
    integer i;

    ex_alu4 dut (.a(a), .b(b), .op(op), .result(result));

    task check;
    begin
        #10;   // 等组合逻辑出结果
        case (op)
            2'd0: exp = a + b;
            2'd1: exp = a - b;
            2'd2: exp = a & b;
            2'd3: exp = a | b;
        endcase
        if (result === exp)
            $display("PASS  op=%0d  a=%0d  b=%0d  result=%0d", op, a, b, result);
        else begin
            $display("FAIL  op=%0d  a=%0d  b=%0d: 得到 %0d,应为 %0d",
                     op, a, b, result, exp);
            errors = errors + 1;
        end
    end
    endtask

    initial begin
        $display("===== 练习 2:迷你 ALU =====");
        for (i = 0; i < 4; i = i + 1) begin
            op = i;
            a = 4'd9;  b = 4'd3;  check;
            a = 4'd15; b = 4'd15; check;   // 这组会让加法溢出,观察结果
            a = 4'd5;  b = 4'd12; check;
        end
        if (errors == 0) $display(">>> 全部通过!可以进入下一课");
        else             $display(">>> 还有 %0d 处不对,打开 ex_alu4.v 继续改", errors);
        $finish;
    end

endmodule
