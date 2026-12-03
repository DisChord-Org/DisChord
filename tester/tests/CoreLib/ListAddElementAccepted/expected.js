class A {}
class B extends A {}
let a = [1];
a.push('x', true);
let u = [1];
u.push('dos', 3);
u.unshift('cero');
let m = [[1]];
m.push([], [2, 3]);
m[0].unshift(0);
let c = [];
c.push(new A(), new B());
let n = [1];
n.push(n[0], n.length, -2);
let i = [1, 2];
i.push('tres');
let v = [];
v.push(1, 'x');
function f(x, l) {
    l.push(x);
    n.unshift(x);
}
