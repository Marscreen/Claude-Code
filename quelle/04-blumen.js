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
  [".c.", "czc", ".c.", ".l.", ".ld"], [".c.c.c.", "cCcCcCc", ".C.C.C.", "..lll..", "...l...", ".d.ld..", "..dl..."],
  ["...c...", "..cCc..", ".cCzCc.", "..cCc..", "...c...", "..dl...", "...ld..", "..dl..."], ["cc...cc", ".cC.Cc.", "..czc..", ".cC.Cc.", "cc.l.cc", "...l...", "..dl..."],
  ["..cc.", ".cCCc", ".cCCC", "..cC.", "...l.", "...l.", "..dl.", ".dld."], ["c.....c", "Cc.l.cC", ".l.l.l.", "..lll..", ".d.l.d.", "..dld.."],
];
const FLOWER_COLORS = [["#e0485a", "#98283e"], ["#f0ece0", "#b0a8b8"], ["#a878d8", "#6c4898"], ["#6c9ce8", "#4060a8"], ["#f0c84c", "#b07c28"], ["#f090b4", "#b0567c"], ["#f08c48", "#a8502c"], ["#8ce0d0", "#4a948c"]];
const CLUTTER = {
  tuftA: ["...j....", "j..j..l.", "jl.l.l..", ".lll.l.l", "..dlldd."],
  tuftB: ["..l...j.", "l.l..l..", ".ll.ll..", "..dldd.."],
  tuftC: ["....j....", ".j..j..j.", ".j.jl..l.", "..ljl.l..", "..lll.l..", "...dlld.."],
  tuftD: ["j.....", ".j..l.", ".l.l..", "..ld.."],
  tuftE: ["..j..j......", "..j..l..j...", "l.l.jl..l.j.", ".l.l.l.l..l.", "..llll.l.l..", "...dlldlld.."],
  fern: ["....j.....", ".j..l..j..", "..l.l.l..j", "j..lll..l.", ".l..l..l..", "..lldll...", "...ddd...."],
  fernB: ["...j..j...", ".j.l..l.j.", "..ll..ll..", "j..l..l..j", ".ll.ll.ll.", "...ldldl..", "....dd...."],
  clover: [".jj...jj.", "jljj.jljl", ".jl.jl.l.", "..l..jj..", "..d.jljj.", ".....l..."],
  leaves: ["..T.....", ".tT..U..", "....tT..", "U.......", ".T...tT."],
  leavesB: [".t....T...", "tTU..tT...", ".....U..t.", "..T....tTU", ".tT.......", "......T..."],
  twig: ["..........T.", ".T..T...TT..", "..T..TTT....", "...TTU......", "TTTU........"],
  roots: ["T...........", "UTT....TT...", "..UTTTTU.T..", ".....U....TT", "....T......U"],
  pebbles: [".qq.....", "qqQQ..q.", ".WW..qQQ", "......W."],
  pebblesB: ["...qq..", "..qqQQ.", ".q.WW..", "QQ....q"],
  pebblesC: ["q..........", "Q...qqq....", "...qqqQQ.q.", "...QQQQW.QQ", "....WWW...."],
  shrooms: ["..rr......", ".rwrR..rr.", ".rrwR.rwrR", "..ee...ee.", "..eE...eE."],
  shroomsB: ["...oo...", "..oEoO..", ".oooOOO.", "...ee.oo", "...eEooO", "...eE.e."],
  skull: ["..kkkk..", ".keeeek.", "keeeeeEk", "kkkeekEk", "kkkekkEk", ".keeeEk.", ".kekekk.", "..kkkk.."],
  skullB: ["...kkkkk..", "..keeeeek.", ".keeeeeeEk", "keekkeeeEk", "keekkeeEEk", ".keeeeEkk.", ".kekekEk..", "..kkkkkk.."],
  bone: ["ee......ee", "eEeeeeeeeE", ".eEEEEEEE.", "eE......eE"],
  ribs: ["...e..e..e....", "..eE.eE.eE.e..", ".eE.eE.eE.eE..", "eeeeeeeeeeeeee", ".EE.EE.EE.EE.E", "..eE.eE.eE.e..", "...e..e..e...."],
  puddle: ["...WWWWWW....", ".WWBBBBBBWW..", "WBBBbbBBBBBW.", ".WBBBBBBBWW..", "...WWWWWW...."],
  blood: [".....x.....", "..xRRRx..x.", ".xRrrRRRx..", "xRRrRRRRRx.", ".xxRRRRxx..", "...xxx...x."],
  gold: ["g.......", "...G..z.", ".f......", "......G.", "..z..f.."],
  watcher: ["..kkkkk..", ".kwwwwwk.", "kwwgkgwwk", "kwwgkgwwk", ".kwwwwwk.", "..kkkkk.."],
  lily: ["..jjjj...", ".jjlljj..", "jjlllljj.", "jlll..lj.", ".lldd.d..", "..dddd..."],
  lilyBloom: ["...jjj.....", ".jjllwwjj..", "jjllwzzwjj.", "jlllwwwwlj.", ".llddwwdd..", "..dddddd..."],
  reed: ["......U...", ".U...TU..j", ".T...TU..l", ".TU...l.j.", "j.l...l.l.", "l.l.j.l.l.", ".ll.l.ll..", ".ll.l.ll..", "..l.lll...", "..ldldl..."],
};
// Kleinkram je Zone. Mehrfach genannt = häufiger.
const LITTER = [
  ["tuftA", "tuftA", "tuftB", "tuftB", "tuftC", "tuftC", "tuftD", "tuftE", "tuftE", "fern", "fern", "fernB", "clover", "clover", "leaves", "leavesB", "twig", "roots", "shrooms", "shroomsB"],
  ["tuftA", "tuftB", "tuftC", "tuftD", "tuftE", "fern", "fernB", "leaves", "leavesB", "twig", "twig", "roots", "roots", "pebblesB", "shroomsB", "bone", "puddle"],
  ["tuftA", "tuftB", "tuftD", "tuftE", "fernB", "leaves", "leavesB", "leavesB", "twig", "roots", "roots", "bone", "blood", "blood", "ribs", "shrooms", "shrooms"],
  ["tuftA", "tuftB", "tuftC", "tuftD", "fern", "leaves", "twig", "roots", "roots", "gold", "gold", "gold", "bone", "watcher", "puddle", "ribs"],
];
// Fundstücke sehen am Boden nicht immer gleich aus
const GROUND_ART = {
  stick: [
    ["................", "................", "................", "................", ".kk.........kk..", "kttk.......kttk.", ".kttkkk..kkttk..", "..kttttkkttTk...", "...kkTttttTk....", ".....kkTTkk.....", ".......kkttk....", ".........kttk...", "..........kk....", "................", "................", "................"],
    ["................", "................", ".....kk.........", "....kttk........", "....kttk........", ".....kttk.......", ".....kttk..kk...", "......kttkkttk..", "......kttttTk...", ".......kttkk....", ".......kttk.....", "........kttk....", "........kTTk....", ".........kk.....", "................", "................"]],
  pebble: [
    ["................", "................", "................", "................", "................", ".......kkkk.....", ".....kkqqqqkk...", "....kqwqqqqQQk..", "...kqqqqqQQQWk..", "...kqqQQQQQWWk..", "...kQQQQQWWWk...", "....kkkkkkkk....", "................", "................", "................", "................"],
    ["................", "................", "................", "................", ".....kkk........", "....kqqqk.......", "...kqwqqQk.kkk..", "...kqqqQQkkqqQk.", "...kqQQQWkqwqQWk", "....kQWWkkqQQQWk", ".....kkkk.kQWWk.", "...........kkk..", "................", "................", "................", "................"]],
  mushroom: [
    ["................", "................", "................", "...........kkk..", "....kkk...kzZZk.", "..kkzzZkk.kZZfk.", ".kzzwzZZZk.kek..", ".kzzZZwZfk.kek..", "..kkffffkk.kek..", "....keEk..keEk..", "....keEk..keEk..", "...keeEEkkeeEk..", "....kkkkkkkkk...", "................", "................", "................"],
    ["................", "................", "................", "................", "......kk........", ".....kzZk.......", "....kzwZZk......", "....kZZZfk......", ".....kekk.kk....", ".kk..kekkkzZk...", "kzZk.kek.kZZfk..", "kZfkkkeEkkkek...", ".kekkeeEk.keEk..", ".kkk.kkkk..kk...", "................", "................"]],
};
