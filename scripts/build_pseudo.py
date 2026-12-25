"""Runs every program for real, records its output and a variable trace, and writes three code styles."""
import ast, sys, json, io, contextlib
P = [ # id, topic, difficulty, style, wrong options, logic note, source
('vars',1,'text',['5 8','8 8','13 5'],'A value is copied at the moment of assignment. Changing a later does not change b.','a = 5\nb = a\na = 8\nprint(a, b)'),
('vars',1,'text',['7 3','3 3','10 7'],'This is the classic swap without a third variable.','x = 3\ny = 7\nx = x + y\ny = x - y\nx = x - y\nprint(y, x)'),
('vars',1,'java',['9','27','12'],'Multiplication is done before addition. Brackets would change this.','a = 3\nb = 4\nc = 2\nr = a + b * c\nprint(r)'),
('operators',1,'text',['3 2','2 3','3.4 2'],'Integer division drops the fraction. MOD gives the remainder.','a = 17\nb = 5\nq = a // b\nm = a % b\nq = q + 1\nprint(q, m)'),
('operators',2,'text',['12','345','0'],'n MOD 10 takes the last digit. n DIV 10 removes it.','n = 345\ns = 0\ns = s + n % 10\nn = n // 10\ns = s + n % 10\nprint(s)'),
('operators',2,'java',['Yes','Error','No Yes'],'AND needs both sides true. b > 10 is false, so the whole condition is false.','a = 12\nb = 7\nif a > 10 and b > 10:\n    print("Yes")\nelse:\n    print("No")'),
('operators',2,'text',['A','C','A B'],'NOT flips the result. OR needs only one true side.','x = 4\ny = 9\nif not (x < y) and y > 5:\n    print("A")\nelif x == 4 or y == 4:\n    print("B")\nelse:\n    print("C")'),
('conditions',1,'text',['Pass','Fail','Pass Merit'],'Only the first true branch runs. The rest are skipped.','marks = 72\nif marks >= 75:\n    print("Distinction")\nelif marks >= 60:\n    print("Merit")\nelif marks >= 40:\n    print("Pass")\nelse:\n    print("Fail")'),
('conditions',2,'java',['20','15','25'],'Both IF blocks are separate, so the second one checks the new value of x.','x = 10\nif x < 15:\n    x = x + 10\nif x > 15:\n    x = x + 10\nprint(x)'),
('conditions',2,'text',['1','3','2 3'],'Follow the indentation. The inner ELSE belongs to the inner IF.','a = 8\nb = 3\nif a > 5:\n    if b > 5:\n        r = 1\n    else:\n        r = 2\nelse:\n    r = 3\nprint(r)'),
('for_loops',1,'text',['10','21','6'],'The loop adds 1 to 5. The variable s holds the running total.','s = 0\nfor i in range(1, 6):\n    s = s + i\nprint(s)'),
('for_loops',1,'python',['5','6','20'],'range(1, 10, 2) gives 1, 3, 5, 7, 9. The end value is not included.','c = 0\nfor i in range(1, 10, 2):\n    c = c + i\nprint(c)'),
('for_loops',2,'text',['120','24','16'],'Start a product at 1, not 0.','p = 1\nfor i in range(2, 6):\n    if i % 2 == 0:\n        p = p * i\nprint(p)'),
('for_loops',2,'java',['3','5','7'],'Only multiples of 3 or 5 are counted. 15 is counted once.','c = 0\nfor i in range(1, 16):\n    if i % 3 == 0 or i % 5 == 0:\n        c = c + 1\nprint(c)'),
('while_loops',1,'text',['3','5','16'],'The loop stops as soon as the condition is false. Check the condition before each pass.','n = 1\nc = 0\nwhile n < 16:\n    n = n * 2\n    c = c + 1\nprint(c)'),
('while_loops',2,'text',['10','154','6'],'s × 10 + last digit builds the number backwards. So this reverses 451.','n = 451\ns = 0\nwhile n > 0:\n    s = s * 10 + n % 10\n    n = n // 10\nprint(s)'),
('while_loops',2,'java',['12','4','2'],'This is Euclid\'s method for the HCF.','a = 48\nb = 18\nwhile b != 0:\n    t = a % b\n    a = b\n    b = t\nprint(a)'),
('while_loops',3,'text',['5','6','8'],'Halve even numbers. For odd numbers, triple and add 1. BREAK stops the loop after 7 passes, just before n reaches 1.','n = 6\nc = 0\nwhile n != 1:\n    if n % 2 == 0:\n        n = n // 2\n    else:\n        n = 3 * n + 1\n    c = c + 1\n    if c == 7:\n        break\nprint(n)'),
('nested_loops',2,'text',['9','12','3'],'The inner limit depends on i, so the counts are 1 + 2 + 3.','c = 0\nfor i in range(1, 4):\n    for j in range(1, i + 1):\n        c = c + 1\nprint(c)'),
('nested_loops',2,'java',['18','9','27'],'Add i × j over the whole 3 × 2 grid.','s = 0\nfor i in range(1, 4):\n    for j in range(1, 3):\n        s = s + i * j\nprint(s)'),
('nested_loops',3,'text',['6','4','2'],'Count only the pairs where i and j are different and the sum is even.','c = 0\nfor i in range(1, 5):\n    for j in range(i + 1, 5):\n        if (i + j) % 2 == 0:\n            c = c + 1\nprint(c)'),
('break_continue',1,'text',['15','6','21'],'BREAK leaves the loop at once, so 4 and later values are never added.','s = 0\nfor i in range(1, 7):\n    if i == 5:\n        break\n    s = s + i\nprint(s)'),
('break_continue',2,'java',['15','9','12'],'CONTINUE skips only the rest of the current pass.','s = 0\nfor i in range(1, 6):\n    if i == 3:\n        continue\n    s = s + i\nprint(s)'),
('break_continue',3,'text',['5','6','4'],'BREAK leaves only the inner loop. The outer loop goes on.','c = 0\nfor i in range(1, 4):\n    for j in range(1, 4):\n        if j == i:\n            break\n        c = c + 1\nprint(c)'),
('arrays',1,'text',['4','9','1'],'Keep the best value seen so far and update it when you find a bigger one.','a = [4, 9, 2, 7]\nm = a[0]\nfor i in range(1, 4):\n    if a[i] > m:\n        m = a[i]\nprint(m + 1)'),
('arrays',2,'java',['5 4 3 2 1','1 2 3 2 1','5 4 3 4 5'],'After the middle, the left side has already changed. So the later copies bring the new values back.','a = [1, 2, 3, 4, 5]\nfor i in range(0, 5):\n    a[i] = a[4 - i]\nprint(a[0], a[1], a[2], a[3], a[4])'),
('arrays',2,'text',['14','20','6'],'Only items at even index positions (0, 2, 4) are added.','a = [3, 5, 2, 8, 6]\ns = 0\nfor i in range(0, 5):\n    if i % 2 == 0:\n        s = s + a[i]\nprint(s)'),
('arrays',3,'text',['2 1 3','3 2 1','1 2 3'],'Two names can point to the same array. Changing it through b also changes a.','a = [1, 2, 3]\nb = a\nb[0] = 9\na[2] = b[0] + a[1]\nprint(a[0], b[1], b[2])'),
('strings',1,'python',['lace','plac','ace'],'Slicing stops just before the end index. Index starts at 0.','s = "placement"\nt = s[1:4]\nprint(t)'),
('strings',2,'text',['ana','banana','bnn'],'Each new letter is put in front, which reverses the text.','s = "abn"\nr = ""\nfor ch in s:\n    r = ch + r\nprint(r)'),
('strings',2,'python',['4','2','5'],'Count the letters that are a, e or i. The letters u and o are not in the list being checked.','s = "education"\nc = 0\nfor ch in s:\n    if ch in "aei":\n        c = c + 1\nprint(c)'),
('functions',1,'text',['6','8','12'],'The function gets a copy of the value. The original x stays 4.','def twice(n):\n    n = n * 2\n    return n\nx = 4\ny = twice(x)\nprint(x + y - 2)'),
('functions',2,'java',['25','49','20'],'Work from the inside out: the inner call finishes first.','def sq(n):\n    return n * n\ndef add(a, b):\n    return a + b\nr = add(sq(3), sq(4))\nprint(sq(add(1, 2)) + r)'),
('recursion',2,'text',['24','15','5'],'Each call waits for the smaller call. The base case returns 1.','def f(n):\n    if n <= 1:\n        return 1\n    return n * f(n - 1)\nr = f(5)\nprint(r)'),
('recursion',2,'java',['10','4','15'],'f(n) = n + f(n − 2), and it stops at zero or below.','def f(n):\n    if n <= 0:\n        return 0\n    return n + f(n - 2)\nr = f(6)\nprint(r)'),
('recursion',3,'text',['5','13','7'],'Each call makes two more calls. This is the Fibonacci pattern.','def f(n):\n    if n < 2:\n        return n\n    return f(n - 1) + f(n - 2)\nr = f(6)\nprint(r)'),
('sorting',2,'text',['2 5 8 1','1 2 5 8','5 2 1 8'],'One pass of bubble sort moves the largest item to the end. The rest may still be unsorted.','a = [5, 8, 2, 1]\nfor i in range(0, 3):\n    if a[i] > a[i + 1]:\n        t = a[i]\n        a[i] = a[i + 1]\n        a[i + 1] = t\nprint(a[0], a[1], a[2], a[3])'),
('sorting',3,'java',['6','3','5'],'The number of swaps in bubble sort equals the number of pairs in the wrong order.','a = [4, 3, 1, 2]\nc = 0\nfor i in range(0, 3):\n    for j in range(0, 3 - i):\n        if a[j] > a[j + 1]:\n            t = a[j]\n            a[j] = a[j + 1]\n            a[j + 1] = t\n            c = c + 1\nprint(c - 1)'),
('searching',2,'text',['2','4','7'],'Binary search checks the middle and drops half each time.','a = [3, 6, 9, 12, 15, 18, 21]\nx = 18\nlo = 0\nhi = 6\nc = 0\nwhile lo <= hi:\n    mid = (lo + hi) // 2\n    c = c + 1\n    if a[mid] == x:\n        break\n    if a[mid] < x:\n        lo = mid + 1\n    else:\n        hi = mid - 1\nprint(c + mid)'),
('stack_queue',2,'python',['2 9','5 9','9 2'],'A stack removes the item added last: last in, first out.','s = []\ns.append(5)\ns.append(2)\nx = s.pop()\ns.append(9)\ny = s.pop()\nz = s.pop()\nprint(y, z)'),
('stack_queue',2,'python',['3 2','1 3','2 1'],'A queue removes the item added first: first in, first out.','q = [1, 2, 3]\nx = q.pop(0)\nq.append(x + 3)\ny = q.pop(0)\nprint(y, q[0])'),
('complexity',2,'text',['5','8','32'],'Halving each time gives about log n steps. This is why binary search is fast.','n = 64\nc = 0\nwhile n > 1:\n    n = n // 2\n    c = c + 1\nprint(c)'),
('complexity',3,'java',['16','20','8'],'The outer loop runs 4 times. The inner loop doubles j, so it runs 3 times each.','c = 0\nfor i in range(0, 4):\n    j = 1\n    while j < 8:\n        j = j * 2\n        c = c + 1\nprint(c)'),
('debugging',2,'text',['10','24','Error'],'This code was meant to find 1×2×3×4 = 24. The bug is the start value: p should be 1, because anything times 0 is 0.','p = 0\nfor i in range(1, 5):\n    p = p * i\nprint(p)'),
('debugging',2,'python',['15','14','6'],'It was meant to add 1 to 5, but range(1, 5) stops at 4. The fix is range(1, 6). Off-by-one errors are the most common loop bug.','s = 0\nfor i in range(1, 5):\n    s = s + i\nprint(s)'),
('debugging',3,'text',['-3','-9','5'],'It was meant to find the largest number, but m starts at 0 and all items are negative. The fix is to start with m = a[0].','a = [-5, -3, -9]\nm = 0\nfor i in range(0, 3):\n    if a[i] > m:\n        m = a[i]\nprint(m)'),
('vars', 2, 'text', ['6 4', '10 4', '4 6'], 'Each line uses the newest values. The old x is gone after line 3.', 'x = 4\ny = 6\nx = x + y\ny = x - y\nprint(x, y)'),
('vars', 2, 'java', ['20', '30', '15'], 'The value of b is fixed when the line runs. Changing a later does not update b.', 'a = 5\nb = a * 4\na = 10\nc = b + a\nprint(c)'),
('operators', 2, 'java', ['14', '20', '11'], 'Whole-number division happens first and drops the fraction: 7 / 2 = 3.', 'a = 7\nb = 2\nc = 5\nr = a // b * b + c + 3\nprint(r - a % b + 1)'),
('operators', 3, 'text', ['5', '12', '7'], 'Take out each digit with MOD and DIV. The middle digit is (n DIV 10) MOD 10.', 'n = 527\na = n % 10\nb = n // 10 % 10\nc = n // 100\nprint(a * b - c)'),
('conditions', 1, 'text', ['Small', 'Big', 'Medium Big'], 'The checks run from top to bottom, and only the first true one is used.', 'n = 50\nif n < 10:\n    print("Small")\nelif n < 100:\n    print("Medium")\nelif n < 1000:\n    print("Big")'),
('conditions', 2, 'java', ['1', '7', '2'], 'Three separate IF blocks are all checked. This is different from ELSE IF.', 'x = 15\ns = 0\nif x > 5:\n    s = s + 1\nif x > 10:\n    s = s + 2\nif x > 20:\n    s = s + 4\nprint(s)'),
('conditions', 2, 'text', ['Leap', 'Error', 'Leap Not leap'], 'A century year must divide by 400. 1900 does not, so it is not a leap year.', 'y = 1900\nif y % 400 == 0 or (y % 4 == 0 and y % 100 != 0):\n    print("Leap")\nelse:\n    print("Not leap")'),
('conditions', 2, 'java', ['9', '4', '21'], 'm ends as the largest of the three numbers. Then the difference from a is printed.', 'a = 9\nb = 21\nc = 14\nm = a\nif b > m:\n    m = b\nif c > m:\n    m = c\nprint(m - a)'),
('conditions', 3, 'text', ['1', '2', '4'], 'NOT applies only to the bracket after it. Work out each bracket first.', 'a = 3\nb = 8\nc = 5\nif not (a > b) and (b < c or a < c):\n    if a + c == b:\n        r = 3\n    else:\n        r = 2\nelse:\n    r = 1\nprint(r)'),
('conditions', 3, 'text', ['3', '2', '0'], 'An order of conditions that starts with the widest one hides the later ones. 80 also passes marks > 40, so the first branch runs.', 'marks = 80\nif marks > 40:\n    g = 1\nelif marks > 60:\n    g = 2\nelif marks > 75:\n    g = 3\nelse:\n    g = 0\nprint(g)'),
('for_loops', 2, 'text', ['30', '14', '55'], 'The loop adds squares only for odd values of i.', 's = 0\nfor i in range(1, 6):\n    if i % 2 == 1:\n        s = s + i * i\nprint(s)'),
('for_loops', 3, 'java', ['8', '5', '21'], 'Each pass adds the last two numbers. This builds the Fibonacci series.', 'a = 0\nb = 1\nfor i in range(1, 7):\n    c = a + b\n    a = b\n    b = c\nprint(b)'),
('while_loops', 2, 'text', ['3', '5', '2'], 'Count how many times you can divide by 2 before an odd number is left.', 'n = 48\nc = 0\nwhile n % 2 == 0:\n    n = n // 2\n    c = c + 1\nprint(c)'),
('nested_loops', 3, 'text', ['9', '6', '12'], 'The inner loop starts from i, so it runs 4, 3, 2 and 1 times.', 'c = 0\nfor i in range(1, 5):\n    for j in range(i, 5):\n        c = c + 1\nprint(c)'),
('arrays', 2, 'text', ['7', '9', '2'], 'Two variables follow the largest and the second largest value.', 'a = [7, 2, 9, 4, 8]\nx = 0\ny = 0\nfor i in range(0, 5):\n    if a[i] > x:\n        y = x\n        x = a[i]\n    elif a[i] > y:\n        y = a[i]\nprint(y)'),
('arrays', 3, 'text', ['3 6 10 15', '1 2 3 4', '1 3 5 7'], 'Each item becomes itself plus the changed item before it. This gives running totals.', 'a = [1, 2, 3, 4]\nfor i in range(1, 4):\n    a[i] = a[i] + a[i - 1]\nprint(a[0], a[1], a[2], a[3])'),
('arrays', 2, 'java', ['2', '4', '5'], 'The code counts how often the value appears.', 'a = [4, 7, 4, 1, 4, 7]\nc = 0\nfor i in range(0, 6):\n    if a[i] == a[0]:\n        c = c + 1\nprint(c)'),
('arrays', 3, 'text', ['20 10 30', '30 20 10', '10 20 30'], 'The last item is saved first. Then everything moves one place to the right.', 'a = [10, 20, 30]\nt = a[2]\na[2] = a[1]\na[1] = a[0]\na[0] = t\nprint(a[0], a[1], a[2])'),
('functions', 2, 'text', ['25', '10', '12'], 'Work from the inside out. The inner call finishes first, and its result goes into the outer call.', 'def f(x):\n    return x + 2\ndef g(x):\n    return x * x\nprint(g(f(3)) - f(g(2)))'),
('functions', 2, 'java', ['10', '20', '5'], 'The function gets a copy of x. Changing n inside does not change x outside.', 'def change(n):\n    n = n + 10\n    return n\nx = 5\ny = change(x)\nprint(x + y)'),
('functions', 2, 'text', ['22', '6', '1'], 'RETURN ends the function at once. Lines after it do not run.', 'def f(n):\n    if n > 5:\n        return 1\n    n = n * 2\n    return n\nprint(f(8) + f(3))'),
('recursion', 2, 'text', ['10', '24', '5'], 'Each call waits for the smaller one: 4 + 3 + 2 + 1, with 0 at the end.', 'def s(n):\n    if n == 0:\n        return 0\n    return n + s(n - 1)\nprint(s(4) * 2)'),
('recursion', 3, 'java', ['5', '3', '12'], 'Each call handles the last digit and passes on the rest. The result is the sum of the digits.', 'def d(n):\n    if n < 10:\n        return n\n    return n % 10 + d(n // 10)\nprint(d(4075))'),
('recursion', 3, 'text', ['16', '10', '64'], 'The power is halved in each step, so only a few calls are needed.', 'def p(b, e):\n    if e == 0:\n        return 1\n    h = p(b, e // 2)\n    if e % 2 == 0:\n        return h * h\n    return h * h * b\nprint(p(2, 5))'),
('searching', 2, 'text', ['3', '1', '4'], 'Each pass removes half of the list. Count how many times the middle is checked.', 'a = [3, 8, 12, 17, 25, 31, 40]\nlo = 0\nhi = 6\nc = 0\nf = 0\nwhile lo <= hi and f == 0:\n    m = (lo + hi) // 2\n    c = c + 1\n    if a[m] == 31:\n        f = 1\n    elif a[m] < 31:\n        lo = m + 1\n    else:\n        hi = m - 1\nprint(c)'),
('sorting', 2, 'text', ['3', '5', '2'], 'Every swap fixes one pair in the wrong order. So the number of swaps equals the number of such pairs.', 'a = [4, 3, 1, 2]\nc = 0\nfor i in range(0, 4):\n    for j in range(0, 3):\n        if a[j] > a[j + 1]:\n            t = a[j]\n            a[j] = a[j + 1]\n            a[j + 1] = t\n            c = c + 1\nprint(c)'),
('debugging', 2, 'text', ['120', '24', '1'], 'This code should give 5! = 120, but it starts the product at 0. Anything times 0 is 0.', 'p = 0\nfor i in range(1, 6):\n    p = p * i\nprint(p)'),
('debugging', 2, 'java', ['15', '20', '5'], 'This code should add 1 to 5, but the loop stops one step early. This is called an off-by-one error.', 's = 0\nfor i in range(1, 5):\n    s = s + i\nprint(s)'),
]
BOP={ast.Add:'+',ast.Sub:'-',ast.Mult:'*'}
CMP={'text':{ast.Gt:'>',ast.Lt:'<',ast.GtE:'>=',ast.LtE:'<=',ast.Eq:'=',ast.NotEq:'<>'},'java':{ast.Gt:'>',ast.Lt:'<',ast.GtE:'>=',ast.LtE:'<=',ast.Eq:'==',ast.NotEq:'!='}}
class T:
    def __init__(s,k): s.k=k; s.o=[]; s.seen=set()
    def e(s,n,top=True):
        J=s.k=='java'
        if isinstance(n,ast.Constant): return json.dumps(n.value) if isinstance(n.value,str) else str(n.value)
        if isinstance(n,ast.UnaryOp):
            if isinstance(n.op,ast.Not): return ('!(' if J else 'NOT (')+s.e(n.operand)+')'
            return '-'+s.e(n.operand)
        if isinstance(n,ast.Name): return n.id
        if isinstance(n,ast.BinOp):
            op=BOP.get(type(n.op)) or {ast.Mod:'%' if J else 'MOD',ast.FloorDiv:'/' if J else 'DIV'}[type(n.op)]
            pr=lambda x:1 if isinstance(x.op,(ast.Add,ast.Sub)) else 2
            f=lambda x:'('+s.e(x)+')' if isinstance(x,ast.BinOp) and pr(x)<pr(n) else s.e(x)
            return f'{f(n.left)} {op} {f(n.right)}'
        if isinstance(n,ast.Compare): return f'{s.e(n.left)} {CMP[s.k][type(n.ops[0])]} {s.e(n.comparators[0])}'
        if isinstance(n,ast.BoolOp):
            w={'java':('&&','||'),'text':('AND','OR')}[s.k][isinstance(n.op,ast.Or)]
            return f' {w} '.join(s.e(v) for v in n.values)
        if isinstance(n,ast.Subscript): return f'{s.e(n.value)}[{s.e(n.slice)}]'
        if isinstance(n,ast.List): return ('{' if J else '[')+', '.join(map(s.e,n.elts))+('}' if J else ']')
        if isinstance(n,ast.Call): return f'{n.func.id}({", ".join(map(s.e,n.args))})'
        raise Exception(ast.dump(n))
    def w(s,d,t): s.o.append('    '*d+t)
    def b(s,B,d=0):
        for n in B: s.s(n,d)
    def s(s,n,d):
        J=s.k=='java'
        if isinstance(n,ast.Assign):
            v=s.e(n.targets[0]); x=s.e(n.value)
            if J and v not in s.seen and '[' not in v:
                s.seen.add(v); v=('int[] ' if isinstance(n.value,ast.List) else 'int ')+v
            s.w(d,f'{v} = {x};' if J else f'SET {v} = {x}')
        elif isinstance(n,ast.Expr):
            a=n.value.args
            s.w(d,(f'System.out.println({(" + "+chr(34)+" "+chr(34)+" + ").join(map(s.e,a))});') if J else 'PRINT '+', '.join(map(s.e,a)))
        elif isinstance(n,ast.If):
            c=s.e(n.test); s.w(d,f'if ({c}) {{' if J else f'IF {c} THEN'); s.b(n.body,d+1); o=n.orelse
            while len(o)==1 and isinstance(o[0],ast.If):
                c=s.e(o[0].test); s.w(d,f'}} else if ({c}) {{' if J else f'ELSE IF {c} THEN'); s.b(o[0].body,d+1); o=o[0].orelse
            if o: s.w(d,'} else {' if J else 'ELSE'); s.b(o,d+1)
            s.w(d,'}' if J else 'END IF')
        elif isinstance(n,ast.While):
            c=s.e(n.test); s.w(d,f'while ({c}) {{' if J else f'WHILE {c} DO'); s.b(n.body,d+1); s.w(d,'}' if J else 'END WHILE')
        elif isinstance(n,ast.For):
            v=n.target.id
            if isinstance(n.iter,ast.Call):
                a=n.iter.args; lo,hi=s.e(a[0]),a[1]
                if J: s.w(d,f'for (int {v} = {lo}; {v} < {s.e(hi)}; {v}++) {{')
                else:
                    if isinstance(hi,ast.Constant): h=str(hi.value-1)
                    elif isinstance(hi,ast.BinOp) and isinstance(hi.op,ast.Add) and getattr(hi.right,'value',0)==1: h=s.e(hi.left)
                    else: h=s.e(hi)+' - 1'
                    s.w(d,f'FOR {v} FROM {lo} TO {h} DO')
            else: s.w(d,f'FOR EACH {v} IN {s.e(n.iter)} DO')
            s.b(n.body,d+1); s.w(d,'}' if J else 'END FOR')
        elif isinstance(n,ast.Break): s.w(d,'break;' if J else 'BREAK')
        elif isinstance(n,ast.Continue): s.w(d,'continue;' if J else 'CONTINUE')
        elif isinstance(n,ast.Return): s.w(d,f'return {s.e(n.value)};' if J else f'RETURN {s.e(n.value)}')
        elif isinstance(n,ast.FunctionDef):
            a=[x.arg for x in n.args.args]
            s.w(d,f'static int {n.name}({", ".join("int "+x for x in a)}) {{' if J else f'FUNCTION {n.name}({", ".join(a)})'); s.b(n.body,d+1); s.w(d,'}' if J else 'END FUNCTION')
        else: raise Exception(n)
def run(src):
    rows=[]; code=compile(src,'<p>','exec'); lines=src.split('\n'); prev={}; depth=[0]
    def fmt(v): return repr(v) if isinstance(v,(list,str)) else str(v)
    def tr(f,ev,arg):
        if f.f_code.co_filename!='<p>': return None
        if ev=='call': 
            if f.f_code.co_name!='<module>': rows.append({'s':f'call {f.f_code.co_name}({", ".join(fmt(f.f_locals[a]) for a in f.f_code.co_varnames[:f.f_code.co_argcount])})','v':{}})
            return tr
        if ev=='return' and f.f_code.co_name!='<module>': rows.append({'s':f'{f.f_code.co_name} returns {fmt(arg)}','v':{}}); return tr
        if f.f_code.co_name=='<module>':
            cur={k:fmt(v) for k,v in f.f_locals.items() if not k.startswith('__') and not callable(v)}
            ch={k:v for k,v in cur.items() if prev.get(k)!=v}
            if ch: rows.append({'s':', '.join(f'{k} = {v}' for k,v in ch.items()),'v':dict(cur)})
            prev.clear(); prev.update(cur)
        return tr
    out=io.StringIO(); g={}
    sys.settrace(tr)
    try:
        with contextlib.redirect_stdout(out): exec(code,g)
    finally: sys.settrace(None)
    return out.getvalue().strip().replace('\n',' '),rows
res=[];cnt={}
for top,d,style,wrong,note,src in P:
    out,rows=run(src); wrong=[w for w in wrong if w!=out]
    if len(wrong)<3:
        try: extra=[str(int(out)+k) for k in (1,-1,2)]
        except: extra=['Nothing is printed','Error']
        wrong+= [x for x in extra if x not in wrong][:3-len(wrong)]
    code=src.strip()
    if style!='python': t=T(style); t.b(ast.parse(src).body); code='\n'.join(t.o)
    cnt[top]=cnt.get(top,0)+1
    vs=[]
    for r in rows:
        for k in r['v']:
            if k not in vs: vs.append(k)
    res.append(dict(id=f'{top}-{cnt[top]}',c=top,d=d,style=style,code=code,a=out,w=wrong,note=note,vars=vs,trace=rows[:26],more=max(0,len(rows)-26)))
json.dump(res,open('src/data/pseudo.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(res)); [print(r['id'],'|',r['a'],'|',r['w']) for r in res]
print(res[25]['code']); print(res[17]['code']); print(res[33]['code'])
