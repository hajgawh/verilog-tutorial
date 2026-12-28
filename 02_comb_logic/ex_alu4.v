// ============================================================
// 练习 2:4 比特迷你 ALU(算术逻辑单元,CPU 的核心部件)
//
// 要求:op 选择运算 —— 0=加 1=减 2=按位与 3=按位或
//      "加"已经帮你写好,照样子补全其余三个分支
//
// 运行:iverilog -o ex.out ex_alu4.v tb_ex_alu4.v && vvp ex.out
// ============================================================

module ex_alu4 (
    input  wire [3:0] a,
    input  wire [3:0] b,
    input  wire [1:0] op,
    output reg  [3:0] result
);

    always @(*) begin
        case (op)
            2'd0:    result = a + b;
            2'd1:    result = 4'hx;   // TODO: 减法
            2'd2:    result = 4'hx;   // TODO: 按位与
            2'd3:    result = 4'hx;   // TODO: 按位或
            default: result = 4'hx;
        endcase
    end

endmodule
