// ============================================================
// 第 2 课:4 比特加法器
// 新知识点:总线直接做算术、{拼接} 操作符接进位
// ============================================================

module adder4 (
    input  wire [3:0] a,
    input  wire [3:0] b,
    input  wire       cin,    // 进位输入
    output wire [3:0] sum,
    output wire       cout    // 进位输出(也就是溢出标志)
);

    // {cout, sum} 拼成 5 比特,正好接住 a+b+cin 的完整结果:
    // 第 5 个比特(进位)落进 cout,低 4 位落进 sum。
    // {} 是拼接符,Verilog 里使用频率极高。
    assign {cout, sum} = a + b + cin;

endmodule
