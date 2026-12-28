#!/bin/bash
# 一键自检:依次编译运行每一课的练习,汇总 PASS/FAIL
# 用法:bash check_all.sh
# 退出码:0 = 全部练习通过;1 = 还有未通过的练习;127 = 找不到 iverilog

set -u
cd "$(dirname "$0")" || exit 1

if ! command -v iverilog >/dev/null 2>&1; then
    echo "错误:找不到 iverilog,请先安装 Icarus Verilog(例如:brew install icarus-verilog)"
    exit 127
fi

TMP_DIR=$(mktemp -d)
trap 'rm -rf "$TMP_DIR"' EXIT

total=0
passed=0

run() {
    local dir="$1" files="$2" title="$3"
    total=$((total + 1))
    echo "----------------------------------------"
    echo "== $title ($dir) =="

    if ! ( cd "$dir" && iverilog -o "$TMP_DIR/ex_sim.out" $files ); then
        echo "编译失败:请检查 $dir 下的源码(上面是编译器报错)"
        return
    fi

    local out
    out=$( cd "$dir" && vvp "$TMP_DIR/ex_sim.out" )
    local rc=$?
    printf '%s\n' "$out"

    if [ $rc -eq 0 ] && printf '%s\n' "$out" | grep -q ">>> 全部通过"; then
        passed=$((passed + 1))
        echo "[$title] 通过"
    else
        echo "[$title] 未通过"
    fi
}

run 01_first_gate "ex_xor.v tb_ex_xor.v"       "练习 1:异或门"
run 02_comb_logic "ex_alu4.v tb_ex_alu4.v"     "练习 2:迷你 ALU"
run 03_seq_logic  "ex_updown.v tb_ex_updown.v" "练习 3:可逆计数器"
run 04_fsm        "ex_detect110.v tb_ex_detect110.v" "练习 4:检测 110"

echo "----------------------------------------"
echo "汇总:$passed/$total 项练习全部通过"
if [ "$passed" -eq "$total" ]; then
    exit 0
fi
exit 1
