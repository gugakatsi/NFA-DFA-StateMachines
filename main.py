class NFA:
    def __init__(self, Q, Sigma, delta, S, F):
        self.Q = Q # set of states
        self.Sigma = Sigma # set of symbols 
        self.delta = delta # transition relation
        self.S = S # set of initial states
        self.F = F # set of final states

    def __repr__(self):
        return f"DFA({self.Q}, \n\t{self.Sigma}, \n\t{self.delta})"
    
    def do_delta(self, q, x):
        try:
            return self.delta[(q, x)]
        except KeyError:
            return set({})

    def run(self, w):
        P = self.S
        while w != "":
            Pnew = set({})
            for q in P:
                Pnew = Pnew | self.do_delta(q, w[0])
            w = w[1:]
            P = Pnew
        return (P & self.F) != set({})
    
    def DFA(self):
        pass

    # factories
    def empty(Sigma):
        return NFA(set(), Sigma, dict(), set(), set())

    def epsilon(Sigma):
        return NFA({0}, Sigma, dict(), {0}, {0})

    def symbol(Sigma, sym):
        return NFA({0, 1}, Sigma, {(0, sym): {1}}, {0}, {1})
    
    def plus(a1, a2):
        Sigma = a1.Sigma | a2.Sigma
        Q = dunion(a1.Q, a2.Q)
        delta = dunion_delta(a1.delta, a2.delta)
        S = dunion(a1.S, a2.S)
        F = dunion(a1.F, a2.F)
        return NFA(Q, Sigma, delta, S, F)
    
    def append(a1, a2):
        pass
        # Sigma = a1.Sigma | a2.Sigma
        # Q = dunion(a1.Q, a2.Q)
        # delta = dunion_delta(a1.delta, a2.delta)
        # S = inj(False, a1.S)
        # F = inj(True, a2.F)
        # a = NFA(Q, Sigma, delta, S, F)
        # for q1 in a1.F:
        #     for q2 in a1.F:
        #         a.add_epsilon((False, q1), (True, q2))
        # return a

    def star(a1):
        a = NFA.plus(a1, NFA.epsilon(a1.Sigma))
        for q1 in a1.F:
            for q2 in a1.S:
                a.add_epsilon((False, q1), (False, q2))
        return a

class DFA:
    def __init__(self, Q, Sigma, delta, q0, F):
        self.Q = Q # set of states
        self.Sigma = Sigma # set of symbols 
        self.delta = delta # transition function as dict
        self.q0 = q0 # initial state
        self.F = F # set of final states
    
    def __repr__(self):
        return f"DFA({self.Q}, \n\t{self.Sigma}, \n\t{self.delta})"
    
    def run(self, w):
        q = self.q0
        while w != "":
            q = self.delta[(q, w[0])]
            w = w[1:]
        return q in self.F
    
    def NFA(self):
        delta_n = {qx: {qq} for qx, qq in self.delta.items()} #  
        print("DELTA_N", delta_n)
        return NFA(self.Q, self.Sigma, delta_n, {self.q0}, self.F)

D0 = DFA({0, 1, 2}, {"a", "b"}, {
        (0, "a"): 0,
        (0, "b"): 1,
        (1, "a"): 2,
        (1, "b"): 1,
        (2, "a"): 2,
        (2, "b"): 2,
    }, 0, {0, 1})

D0.NFA()

def dunion(q1, q2):
    dunion_list = []  
    q1 = list(q1)  
    q2 = list(q2)  
    
    for i in range(len(q1)):
        print(f"Index: {i}, Value: {q1[i]}")
        dunion_list.append((False, q1[i]))
    
    for j in range(len(q2)):
        print(f"Index: {j}, Value: {q2[j]}")
        dunion_list.append((True, q2[j]))
    
    print("dunion list", dunion_list)
    return dunion_list

# Test the function
dunion({0, 1, 2}, {0, 1, 2, 3})

def to_dunion_friendly(value, b):
    return (b, value)

def dunion_delta(d1, d2):
    # {
    #     (0, "0"): {0},
    #     (0, "1"): {0, 1},
    #     (1, "0"): {2},
    #     (1, "1"): {2},        
    # }

    # 1. Key is usually list (0, 1, 2 ... n)
    #    Value is set of size n
    # 2. During merging, we have to add False to each of d1 el and True to d2
    # 3. Proc example for k: (0, "0") -> ((False, 0), 0)
    # 4. Proc example for v: {0, 1} -> {(False, 0), (False, 1)}
    dunion_dict = {}
    for k, value in d1.items():
        print(f"Key: {k}, Value: {value}")
        new_k = (False, k[0], k[1])
        new_v = list(map(lambda x: (False, x), value))
        dunion_dict[new_k] = new_v
    for k1, value1 in d2.items():
        print(f"Key: {k}, Value: {value1}")
        new_k = (False, k[0], k[1])
        new_v = map(lambda x: (False, x), value)
        dunion_dict[new_k] = new_v
    print("Dict", dunion_dict)

dunion_delta({
        (0, "0"): {0},
        (0, "1"): {0, 1},
        (1, "0"): {2},
        (1, "1"): {2},        
    }, {})

N0 = NFA({0, 1, 2}, {"0", "1"}, {
        (0, "0"): {0},
        (0, "1"): {0, 1},
        (1, "0"): {2},
        (1, "1"): {2},        
    }, {0}, {2})

class RE:
    pass

    def run(self, Sigma, w):
        return self.NFA(Sigma).run(w)

class Empty(RE):
    def __repr__(self):
        return "Empty()"

class Epsilon(RE):
    def __repr__(self):
        return "Epsilon()"
    
class Symbol(RE):
    def __init__(self, sym):
        self.sym = sym

    def __repr__(self):
        return "Symbol()"
    
class Plus(RE):
    def __init__(self, left, right):
        self.left = left
        self.right = right

    def __repr__(self):
        return f"Plus({self.left}, {self.right})"
    
class Append(RE):
    def __init__(self, left, right):
        self.left = left
        self.right = right

    def __repr__(self):
        return f"Append({self.left},{self.right})"
    
class Star(RE):
    def __init__(self, re):
        self.re = re

    def __repr__(self):
        return f"Star({self.re})"

e1 = Append(
        Plus(Symbol("b"), Epsilon()),
        Append(Star(Append(Symbol("a"), Symbol("b"))), Plus(Symbol("a"), Epsilon()))      
    )

Sigma = {"a", "b", "c"}
def test(e, w):
    print(f"e={e}, w=\"{w}\" => {e.run(Sigma, w)}")

# Unit tests
"""
test(Empty(), "")
test(Epsilon(), "")
test(Epsilon(), "a")
test(Symbol("a"), "")
test(Symbol("a"), "a)
test(Plus(Epsilon(), Symbol("a")), "a")
test(Plus(Epsilon(), Symbol("a")), "")

test(e1, "")
test(e1, "a")
test(e1, "ab")
test(e1, "abb")
test(e1, "aba")
test(e1, "babab")
test(e1, "babaab")
"""

def main():
    # Your main program logic here
    DFAres = D0.run("")
    NFAres = N0.run("11")
    print("Hello, DFA!", DFAres)
    print("Hello, NFA", NFAres)

if __name__ == "__main__":
    main()
