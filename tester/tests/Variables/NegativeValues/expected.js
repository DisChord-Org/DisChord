import './lib/consoleRuntime.js';
let a = -1;
let b = -2;
let c = 5 - -1;
let d = [-1, -2];
let e = -a;
let f = -(-a);
let g = (-2) ** 2;
let h = (-a) ** 2;
let i = 2 ** -1;
let j = -d[0];
let k = -(a + 3);
let l = { x: -1, y: -2 };
function negar(n) {
    return -n;
}
for (let n = -3; n < 0; n++) {
    console.log(negar(n));
}
