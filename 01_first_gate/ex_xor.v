// ============================================================
// 练习 1:自己动手写一个异或门(XOR)
//
// 要求:修改下面那一行 assign,让 y = a 异或 b
// 提示:异或运算符在 README 的速查表里(和 & | 同一族)
//
// 运行:iverilog -o ex.out ex_xor.v tb_ex_xor.v && vvp ex.out
// 看到 4 行 PASS 就过关!
// ============================================================

module ex_xor (
    input  wire a,
    input  wire b,
    output wire y
);

    assign y = 1'bx;   // TODO: 把这行改成正确的异或逻辑
    //                  // (现在输出永远是 x,所以测试会全 FAIL —— 改完再跑)

endmodule
