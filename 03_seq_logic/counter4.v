// ============================================================
// 第 3 课:带复位和使能的 4 比特计数器
// 新知识点:always @(posedge clk) 时序逻辑、异步复位、非阻塞赋值 <=
// ============================================================

module counter4 (
    input  wire       clk,    // 时钟:整个电路的"心跳"
    input  wire       rst_n,  // 复位,低电平有效(命名后缀 _n 表示低有效)
    input  wire       en,     // 使能:en=1 才计数,en=0 保持
    output reg  [3:0] count
);

    // always @(posedge clk or negedge rst_n)
    //   = "时钟上升沿,或者 rst_n 下降沿,执行一次"
    //
    // 两条铁律(先背下来,后面解释为什么):
    //   1. 时序逻辑里赋值一律用 <=(非阻塞)
    //   2. if (!rst_n) 放最前面 —— 复位优先
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n)
            count <= 4'd0;         // 异步复位:不等时钟,立刻清零
        else if (en)
            count <= count + 1;    // 每个时钟沿加 1;4 比特数到 15 会绕回 0
        // 没有 else:en=0 时什么都不写 = 保持原值(这正是寄存器的天性)
    end

endmodule
