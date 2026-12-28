// ============================================================
// 第 3 课重头戏:阻塞赋值(=) vs 非阻塞赋值(<=)
// Verilog 新手最大的坑,没有之一。跑一遍 tb_swap 你就懂了。
//
// 场景:想做一个"移位"—— 每个时钟,a 装进新值,b 拿到 a 的旧值
//   正确行为:good_b 比 in_a 慢两拍(经过两级寄存器)
//   错误行为:bad_b 和 bad_a 一拍就同时变了(数据"穿"过去了)
// ============================================================

module swap_demo (
    input  wire       clk,
    input  wire [3:0] in_a,
    output reg  [3:0] bad_a,    // 错误示范:在时序逻辑里用 =
    output reg  [3:0] bad_b,
    output reg  [3:0] good_a,   // 正确示范:用 <=
    output reg  [3:0] good_b
);

    // 错误:阻塞赋值按顺序"立即"生效。
    // 执行到第二行时,bad_a 已经是新值了,所以 bad_b 直接拿到新值。
    always @(posedge clk) begin
        bad_a = in_a;
        bad_b = bad_a;      // 想要"旧的 bad_a",拿到的却是刚写入的新值
    end

    // 正确:非阻塞赋值 = "先全部读旧值,块结束时一起更新"。
    // 两行读到的都是上一个时钟的值,交换/移位都没问题。
    always @(posedge clk) begin
        good_a <= in_a;
        good_b <= good_a;   // 拿到的是上一拍的 good_a —— 这才是触发器的行为
    end

    // 记忆口诀:
    //   时序逻辑(posedge clk)用 <=,组合逻辑(@(*))和 testbench 用 =

endmodule
