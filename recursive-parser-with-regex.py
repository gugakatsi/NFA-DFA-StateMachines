import re

TOKENS = [
    ('SYMBOL', r'[a-zA-Z0-9]'),  # Alphanumeric symbols
    ('UNION', r'\|'),            # |
    ('STAR', r'\*'),             # *
    ('QUESTION', r'\?'),         # ?
    ('DOT', r'\.'),              # .
    ('LPAREN', r'\('),           # (
    ('RPAREN', r'\)'),           # )
]

def tokenize(regex):
    tokens = []
    i = 0
    while i < len(regex):
        for token_type, pattern in TOKENS:
            match = re.match(pattern, regex[i:])
            if match:
                tokens.append((token_type, match.group(0)))
                i += len(match.group(0))
                break
        else:
            raise ValueError(f"Unexpected character: {regex[i]}")
    return tokens

print("Tokenized", tokenize("a*(b|c)"))

class SymbolNode:
    def __init__(self, symbol):
        self.symbol = symbol

    def __repr__(self):
        return f'Symbol({self.symbol})'

class ConcatNode:
    def __init__(self, left, right):
        self.left = left
        self.right = right

    def __repr__(self):
        return f'Concat({self.left}, {self.right})'

class UnionNode:
    def __init__(self, left, right):
        self.left = left
        self.right = right

    def __repr__(self):
        return f'Union({self.left}, {self.right})'
    
class StarNode:
    def __init__(self, node):
        self.node = node

    def __repr__(self):
        return f'Star({self.node})'

class QuestionNode:
    def __init__(self, node):
        self.node = node

    def __repr__(self):
        return f'Question({self.node})'
    
class DotNode:
    def __init__(self):
        pass

    def __repr__(self):
        return 'Dot()'

# Parser
class RegexParser:
    def __init__(self, tokens):
        self.tokens = tokens
        self.pos = 0
    
    def parse(self):
        return self.parse_union()
    
    def parse_union(self):
        node = self.parse_concat()
        while self.match('UNION'):
            right = self.parse_concat()
            node = UnionNode(node, right)
        return node

    def parse_concat(self):
        node = self.parse_atom()
        while self.pos < len(self.tokens) and self.tokens[self.pos][0] in {'SYMBOL', 'LPAREN', 'DOT'}:
            right = self.parse_atom()
            node = ConcatNode(node, right)
        return node

    def parse_atom(self):
        node = self.parse_factor()
        while self.match('STAR') or self.match('QUESTION'):
            if self.tokens[self.pos - 1][0] == 'STAR':
                node = StarNode(node)
            elif self.tokens[self.pos - 1][0] == 'QUESTION':
                node = QuestionNode(node)
        return node

    def parse_factor(self):
        if self.match('SYMBOL'):
            return SymbolNode(self.tokens[self.pos - 1][1])
        elif self.match('DOT'):
            return DotNode()
        elif self.match('LPAREN'):
            node = self.parse_union()
            if not self.match('RPAREN'):
                raise ValueError("Mismatched parentheses")
            return node
        else:
            raise ValueError(f"Unexpected token: {self.tokens[self.pos]}")

    def match(self, token_type):
        if self.pos < len(self.tokens) and self.tokens[self.pos][0] == token_type:
            print("Match at ", self.pos)
            self.pos += 1
            return True
        return False

def parse_regex_to_ast(regex):
    tokens = tokenize(regex)
    parser = RegexParser(tokens)
    ast = parser.parse()
    return ast

regex = "a*(ba|cd)"
ast = parse_regex_to_ast(regex)
print("AST", ast)