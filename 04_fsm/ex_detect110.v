// ============================================================
// 练习 4:状态机检测串行比特流中的 "110"(Moore 机)
//
// 要求:模仿第 4 课 seq_detect.v 的结构,补全组合逻辑块
//      状态已经定义好,状态寄存器也写好了
//      提示:每个状态想清楚 "din=1 去哪、din=0 去哪"
//           以及哪个状态该让 found=1
//
// 运行:iverilog -o ex.out ex_detect110.v tb_ex_detect110.v && vvp ex.out
// ============================================================

module ex_detect110 (
    input  wire clk,
    input  wire rst_n,
    input  wire din,
    output reg  found
);

    localparam S_IDLE = 2'd0;   // 没匹配到任何前缀
    localparam S_1    = 2'd1;   // 已收到 "1"
    localparam S_11   = 2'd2;   // 已收到 "11"
    localparam S_110  = 2'd3;   // 已收到 "110"(该让 found=1 了)

    reg [1:0] state, next_state;

    // 状态寄存器(时序部分,已写好,不用动)
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n) state <= S_IDLE;
        else        state <= next_state;
    end

    // TODO: 补全这个组合逻辑块(下一状态 + 输出)
    always @(*) begin
        next_state = state;   // 占位:原地不动,改掉它
        found = 1'b0;         // 占位:永远不报警,改掉它
    end

endmodule
