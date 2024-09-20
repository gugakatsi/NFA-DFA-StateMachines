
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
        return NFA(self.Q, self.Sigma, delta_n, {self.q0}, self.F)

D0 = DFA({0, 1, 2}, {"a", "b"}, {
        (0, "a"): 0,
        (0, "b"): 1,
        (1, "a"): 2,
        (1, "b"): 1,
        (2, "a"): 2,
        (2, "b"): 2,
    }, 0, {0, 1})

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

e1 = Append(Plus(Symbol("a"), Epsilon()),
        Append(Star(Append(Symbol("a"), Symbol("b")))),        
        Plus(Symbol("b"), Epsilon())
    )

Sigma = {"a", "b", "c"}
def test(e, w):
    print(f"e={e}, w=\"{w}\" => {e.run(Sigma, w)}")

# Unit tests
"""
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
