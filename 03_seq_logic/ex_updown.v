// ============================================================
// 练习 3:4 比特可逆计数器
//
// 要求:up=1 时每个时钟加 1,up=0 时每个时钟减 1;带异步复位
//      复位部分已经写好,补全计数逻辑
//
// 运行:iverilog -o ex.out ex_updown.v tb_ex_updown.v && vvp ex.out
// ============================================================

module ex_updown (
    input  wire       clk,
    input  wire       rst_n,
    input  wire       up,
    output reg  [3:0] count
);

    always @(posedge clk or negedge rst_n) begin
        if (!rst_n)
            count <= 4'd0;
        else begin
            // TODO: up=1 时 count 加 1,up=0 时 count 减 1
            // 提示:一个 if/else 两条赋值;想想第 3 课铁律第 1 条
            count <= count;   // 占位:原地不动,改掉它
        end
    end

endmodule
