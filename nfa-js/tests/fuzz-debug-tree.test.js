// მიზნები
// - Debug-tree-ის ბექის გატესტვა
// - მარტივ დონეზე რომ სწორად მუშაობს
// - უფრო წრფივი ტესტები

// ახლანდელი სისუსტეები
// - სად არის უგზაობა სად არა ვერ არკვევ
// - პატენტები ცუდად არ მიწებებული
// - სახელები საშინლად არის 
// - დონეებიც არ არის კარგად განაწილებული
// - მუტაცია 1 ხეზე
// - გადაბმა

// რა გვჭირდება ახლია
// 1. როგორც გვინდა ეგეთი ხე მოვხაზოთ და მაგის მიხედვით
// 2. ოპერაციები
// 3. ვიზუალიაზიციისთვის ფლოუ

// როგორ გავტესტოთ #1
// 1. მარტივი პატერნებიდან -> ოდნავ გრძელ პატერნებამდე და შიგნით 3ივე ოპერატორს ძირითდას მოვაქცევთ
// 2. თვითოუელ პატერნზე გავტესტოთ -> სწორად/ქმნის ll-ს -> შევამოწმოთ ბოლოები ხელით თუ სწორია 
//      -> იტერაცია მთელ ლისტს რომ ცუდი ვალუები არ იყოს -> შევამოწმოთ პატერნები თუ სწორად არის მიწეპებული

// როგორ გავტესტოთ #2
// 1. 
const { Tree, TreeNode } = require('../debug/ds');
const { Tokenizer } = require('../nfa-js-tokenizer');
const { Parser } = require('../nfa-js-parser');

const tokenizer = new Tokenizer();
const parser = new Parser();

describe('TreeDebug: simple pattern combinations to test LL and its nodes', () => {
    it('a: creates correct LL and Pattern ids', () => {
        const tokens = tokenizer.tokenize('a');
        const ast = parser.parse(tokens);

        const nfa = ast.nfa;
        nfa.setDebugTree(true);
        const res = nfa.execute(['ab'], [ ast.nfa.initialState ]);

        expect(nfa.linkedList).toStrictEqual(
            new Tree(
                new TreeNode({
                    isRoot: true,
                    pattern: 'a',
                    depth: 0,
                    left: undefined,
                    right: undefined,
                    out: [ 'b' ],
                    mappedOut: [ ['ab', 'b']],
                })
            )
        )
    }),

    it('abc: creates correct LL and Patterns ids', () => {
        const tokens = tokenizer.tokenize('abc');
        const ast = parser.parse(tokens);

        const nfa = ast.nfa;
        nfa.setDebugTree(true);
        const res = nfa.execute(['abcd'], [ ast.nfa.initialState ]);
        expect(nfa.linkedList).toStrictEqual(
            new Tree(
                new TreeNode({
                    isRoot: true,
                    pattern: 'abcd',
                    depth: 4,
                    left: undefined,
                    right: new TreeNode({
                        isRoot: false,
                        pattern: 'ab',
                        depth: 2,
                        left: undefined,
                        right: new TreeNode({
                            isRoot: false,
                            pattern: 'c',
                            depth: 3,
                            left: undefined,
                            right: undefined,
                            out: [ 'd' ],
                            mappedOut: [ [ 'cd', 'd' ] ],
                        }),
                        out: [ 'cd' ],
                        mappedOut: [], // idea [abcd, cd]
                    }),
                    out: [],
                    mappedOut: [],
                })
            )
        )
    }),

    it('.*(a|b)+: correct LL and Pattern ids', () => {
        const tokens = tokenizer.tokenize('.*(a|b)+');
        const ast = parser.parse(tokens);

        const nfa = ast.nfa;
        nfa.setDebugTree(true);
        const res = nfa.execute(['someabuzj'], [ ast.nfa.initialState ]);
        expect(nfa.linkedList).toStrictEqual(
            new Tree(
                new TreeNode({
                    isRoot: true,
                    pattern: '.*(a|b)+',
                    depth: 0,
                    left: undefined,
                    right: new TreeNode({
                        isRoot: false,
                        pattern: '.*',
                        depth: 2,
                        left: undefined,
                        right: new TreeNode({
                            isRoot: false,
                            pattern: '(a|b)+',
                            depth: 5,
                            left: undefined,
                            right: undefined,
                            out: [ 'buzj', 'uzj' ], // ['abuzj', 'buzj' ], [ 'buzj', 'uzj' ]
                            mappedOut: [ 
                                ['', null], 
                                ['someabuzj', null], 
                                ['omeabuzj', null],
                                ['meabuzj', null],
                                ['eabuzj', null],
                                ['abuzj', 'buzj'],
                                ['buzj', 'uzj'],
                                ['uzj', null],
                                ['zj', null],
                                ['j', null]
                            ],
                        }),
                        out: [ '', 'someabuzj', 'omeabuzj', 'meabuzj', 'eabuzj', 'abuzj', 'buzj', 'uzj', 'zj', 'j' ],
                        mappedOut: [],
                    }),
                    out: [],
                    mappedOut: [],
                })
            )
        )        
    }),

    it('', () => {

    })
});
