// BLUMEN UND KLEINKRAM AM BODEN
// "c" und "C" sind die Blütenfarben, sie werden für jede Farbe neu eingesetzt.
const FLOWERS = [
  [".c.c.", "cczcc", ".C.C.", "..l..", ".dl..", "..ld."],
  ["c.c.c", "ccccC", ".ccC.", "..l..", "d.l.d", ".dld."],
  ["..ll.", ".l..l", ".l.cc", "cc.CC", "CCl..", "..l..", ".dld."],
  ["..c..", ".cC..", "..cc.", ".Cc..", "..cC.", "..l..", ".dl.."],
  [".ccc.", "ccccC", "cCkCC", ".CCC.", "..l..", "..ld.", ".dl.."],
  ["c..c.", "l.zl.", ".cl.c", ".lCll", "..l.l", ".dld."],
  ["..ccc..", ".cCcCc.", "cczkzcc", ".cCkCc.", "..ccc..", "...l...", ".d.l...", "..dl.d.", "...ld..", "...l..."],
  ["c..c..c", "cc.c.cc", ".ccccC.", "..cCC..", "...l...", "...l.d.", ".d.ld..", "..dl...", "...l..."],
  ["..c...", ".cC...", "..lcc.", ".cCcC.", "ccl...", "cClcc.", "..lcC.", ".ccl..", ".cCl..", "..dld.", ".dlld."],
];
const FLOWER_COLORS = [["#e0485a", "#98283e"], ["#f0ece0", "#b0a8b8"], ["#a878d8", "#6c4898"], ["#6c9ce8", "#4060a8"], ["#f0c84c", "#b07c28"], ["#f090b4", "#b0567c"]];
const CLUTTER = {
  tuftA: ["...j....", "j..j..l.", "jl.l.l..", ".lll.l.l", "..dlldd."],
  tuftB: ["..l...j.", "l.l..l..", ".ll.ll..", "..dldd.."],
  fern: ["....j.....", ".j..l..j..", "..l.l.l..j", "j..lll..l.", ".l..l..l..", "..lldll...", "...ddd...."],
  leaves: ["..T.....", ".tT..U..", "....tT..", "U.......", ".T...tT."],
  pebbles: [".qq.....", "qqQQ..q.", ".WW..qQQ", "......W."],
  skull: ["..kkkk..", ".keeeek.", "keeeeeEk", "kkkeekEk", "kkkekkEk", ".keeeEk.", ".kekekk.", "..kkkk.."],
};
