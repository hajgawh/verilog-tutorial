// ============================================================
// 第 5 课(综合):迷你累加计算器
// 把前几课全部串起来:总线、case、时序逻辑、标志位
//
// 功能:每个时钟执行一条"指令"
//   OP_LOAD: acc <- data_in
//   OP_ADD : acc <- acc + data_in
//   OP_SUB : acc <- acc - data_in
//   OP_NOP : 什么都不做
//
// 别小看它 —— 这就是一个 CPU 的雏形:
// acc 是寄存器,加减法是 ALU,op 是指令译码。
// 学完这课,你就可以去看 riscv_cpu_tutorial/rtl/alu.v 了。
// ============================================================

module mini_calc (
    input  wire       clk,
    input  wire       rst_n,
    input  wire [1:0] op,        // 操作码
    input  wire [7:0] data_in,   // 操作数
    output reg  [7:0] acc,       // 累加器(结果寄存器)
    output wire       zero       // 结果为 0 时输出 1(标志位)
);

    // 操作码定义:和 FSM 一样,用 localparam 代替魔法数字
    localparam OP_LOAD = 2'd0;
    localparam OP_ADD  = 2'd1;
    localparam OP_SUB  = 2'd2;
    localparam OP_NOP  = 2'd3;

    // 时序逻辑:每个时钟沿根据 op 更新 acc
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n)
            acc <= 8'd0;
        else begin
            case (op)
                OP_LOAD: acc <= data_in;
                OP_ADD:  acc <= acc + data_in;
                OP_SUB:  acc <= acc - data_in;
                default: acc <= acc;    // NOP:保持
            endcase
        end
    end

    // 标志位是纯组合逻辑:acc 一变,zero 立刻跟着变
    assign zero = (acc == 8'd0);

endmodule
