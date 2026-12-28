// ============================================================
// 第 4 课 testbench:发送比特流 1 1 0 1 0 1 1 0
// 预期:第 4 个比特和第 6 个比特后各报一次 found=1
//   比特序号:  1 2 3 4 5 6 7 8
//   比特流:    1 1 0 1 0 1 1 0
//                └─[1 0 1]─┘          第 2~4 比特 = 101
//                      └─[1 0 1]─┘    第 4~6 比特 = 101(重叠命中!)
// 新知识点:task(可复用的激励片段)、跨层次探针 dut.state
// ============================================================

`timescale 1ns/1ns

module tb_seq_detect();

    reg  clk;
    reg  rst_n;
    reg  din;
    wire found;

    seq_detect dut (
        .clk   (clk),
        .rst_n (rst_n),
        .din   (din),
        .found (found)
    );

    initial clk = 0;
    always #5 clk = ~clk;

    // task = 可以反复调用的激励片段,类似函数,但可以带延时
    // 在时钟下降沿改 din,保证上升沿采样时数据稳定(实战标准做法)
    task send_bit(input b);
    begin
        @(negedge clk) din = b;
    end
    endtask

    // 每个时钟沿打印一次状态机的内部情况
    // dut.state 这种"跨层次引用"只能在仿真里用,但调试时非常好用
    // 复位期间不打印;从第 1 个数据比特开始计数,打印的 cycle 就是比特序号
    reg monitor_on = 0;
    integer cycle = 0;
    always @(posedge clk) begin
        if (monitor_on) begin
            cycle = cycle + 1;
            #1;   // 等状态寄存器更新完再打印
            $display("cycle %0d: din=%b  state=%0d  found=%b",
                     cycle, din, dut.state, found);
        end
    end

    initial begin
        $dumpfile("wave.vcd");
        $dumpvars(0, tb_seq_detect);

        rst_n = 0; din = 0;
        repeat (2) @(negedge clk);
        rst_n = 1;

        // 第一个比特直接跟在复位释放之后,其余比特由 send_bit 在下降沿送出
        din = 1;
        monitor_on = 1;
        send_bit(1); send_bit(0); send_bit(1);
        send_bit(0); send_bit(1); send_bit(1); send_bit(0);

        @(negedge clk);   // 等第 8 个比特的采样结果打印完就结束
        $finish;
    end

endmodule
