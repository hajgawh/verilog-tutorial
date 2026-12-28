// ============================================================
// 第 4 课:有限状态机(FSM)—— 检测串行比特流中的 "101"
// 新知识点:状态机两段式写法、localparam 状态命名
//
// 状态机是数字设计的"大脑":CPU 的控制器、总线仲裁、
// 通信协议……全都是状态机。这一课是最接近实战的一课。
//
// 状态图(Moore 机,允许重叠匹配):
//   主路径:  S_IDLE --1--> S_1 --0--> S_10 --1--> S_101 (found=1)
//
//   当前状态   din=0      din=1
//   --------   -----      -----
//   S_IDLE     S_IDLE     S_1
//   S_1        S_10       S_1
//   S_10       S_IDLE     S_101
//   S_101      S_10       S_1     <- 重叠:匹配成功后末尾可以复用
//
//   found 是 Moore 输出:只由当前状态决定,found = (state == S_101)
// ============================================================

module seq_detect (
    input  wire clk,
    input  wire rst_n,
    input  wire din,      // 每个时钟进来 1 个比特
    output reg  found     // 检测到 "101" 的那一拍输出 1
);

    // 用 localparam 给状态起名,永远不要直接写魔法数字
    localparam S_IDLE = 2'd0;   // 什么前缀都没匹配上
    localparam S_1    = 2'd1;   // 已收到 "1"
    localparam S_10   = 2'd2;   // 已收到 "10"
    localparam S_101  = 2'd3;   // 已收到 "101"(输出 found=1)

    reg [1:0] state;        // 当前状态(存在触发器里)
    reg [1:0] next_state;   // 下一状态(组合逻辑算出来)

    // 第 1 块:状态寄存器 —— 整个 FSM 里唯一的时序逻辑
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n)
            state <= S_IDLE;
        else
            state <= next_state;
    end

    // 第 2 块:根据"当前状态 + 输入"算"下一状态 + 输出" —— 纯组合逻辑
    always @(*) begin
        case (state)
            S_IDLE: next_state = din ? S_1   : S_IDLE;
            S_1:    next_state = din ? S_1   : S_10;
            S_10:   next_state = din ? S_101 : S_IDLE;
            // 匹配成功后允许重叠:"101" 的末尾可以当下一组的开始
            S_101:  next_state = din ? S_1   : S_10;
            default: next_state = S_IDLE;
        endcase

        // Moore 输出:只由当前状态决定
        found = (state == S_101);
    end

endmodule
