const { test, match, exec } = require('./index');

let passed = 0;
let failed = 0;
const failedArr = []

function assertEqual(result, expected, testCaseDescription) {
    if (result === expected) {
        console.log(`${testCaseDescription}: Passed`);
        passed++;
    } else {
        console.log(`${testCaseDescription}: Failed (Expected: ${expected}, Got: ${result})`);
        failed++;
        failedArr.push(`${testCaseDescription}: Failed (Expected: ${expected}, Got: ${result})`);
    }
}

// Symbols
assertEqual(test("a", "a"), true, 'Test 1: "a" should match "a"');
assertEqual(test("b", "a"), false, 'Test 2: "b" should not match "a"');
assertEqual(test("abc", "abc"), true, 'Test 3: "abc" should match "abc"');
assertEqual(test("abc", "abx"), false, 'Test 4: "abc" should not match "abx"');

// Dot (.)
assertEqual(test("a.c", "abc"), true, 'Test 5: "a.c" should match "abc"');
assertEqual(test("a.c", "axc"), true, 'Test 6: "a.c" should match "axc"');
assertEqual(test("a.c", "ac"), false, 'Test 7: "a.c" should not match "ac"');
assertEqual(test("a.c", "abbc"), false, 'Test 8: "a.c" should not match "abbc"');

// Star (*)
assertEqual(test("ab*c", "ac"), true, 'Test 9: "ab*c" should match "ac"');
assertEqual(test("ab*c", "abc"), true, 'Test 10: "ab*c" should match "abc"');
assertEqual(test("ab*c", "abbbc"), true, 'Test 11: "ab*c" should match "abbbc"');
assertEqual(test("ab*c", "abbc"), true, 'Test 12: "ab*c" should match "abbc"');
assertEqual(test("ab*c", "abx"), false, 'Test 13: "ab*c" should not match "abx"');

// Question mark (?)
assertEqual(test("colou?r", "color"), true, 'Test 14: "colou?r" should match "color"');
assertEqual(test("colou?r", "colour"), true, 'Test 15: "colou?r" should match "colour"');
assertEqual(test("colou?r", "colouur"), false, 'Test 16: "colou?r" should not match "colouur"');
assertEqual(test("a?b", "ab"), true, 'Test 17: "a?b" should match "ab"');
assertEqual(test("a?b", "b"), true, 'Test 18: "a?b" should match "b"');

// Plus (+)
assertEqual(test("a+b", "ab"), true, 'Test 19: "a+b" should match "ab"');
assertEqual(test("a+b", "aab"), true, 'Test 20: "a+b" should match "aab"');
assertEqual(test("a+b", "b"), false, 'Test 21: "a+b" should not match "b"');
assertEqual(test("a+b", "ac"), false, 'Test 22: "a+b" should not match "ac"');
assertEqual(test("a+b", "aaab"), true, 'Test 23: "a+b" should match "aaab"');

// Union (a|b)
assertEqual(test("a|b", "a"), true, 'Test 24: "a|b" should match "a"');
assertEqual(test("a|b", "b"), true, 'Test 25: "a|b" should match "b"');
assertEqual(test("a|b", "c"), false, 'Test 26: "a|b" should not match "c"');
assertEqual(test("a|b|c", "c"), true, 'Test 27: "a|b|c" should match "c"');
assertEqual(test("a|b|c", "d"), false, 'Test 28: "a|b|c" should not match "d"');

// Groups (a(b|c))
assertEqual(test("(ab|cd)", "ab"), true, 'Test 29: "(ab|cd)" should match "ab"');
assertEqual(test("(ab|cd)", "cd"), true, 'Test 30: "(ab|cd)" should match "cd"');
assertEqual(test("(ab|cd)", "ac"), false, 'Test 31: "(ab|cd)" should not match "ac"');
assertEqual(test("(ab|cd)e", "abe"), true, 'Test 32: "(ab|cd)e" should match "abe"');
assertEqual(test("(ab|cd)e", "cde"), true, 'Test 33: "(ab|cd)e" should match "cde"');

// Anchors (^, $)
// assertEqual(test("^abc", "abc"), true, 'Test 34: "^abc" should match "abc"');
// assertEqual(test("^abc", "xabc"), false, 'Test 35: "^abc" should not match "xabc"');
// assertEqual(test("abc$", "abc"), true, 'Test 36: "abc$" should match "abc"');
// assertEqual(test("abc$", "abcd"), false, 'Test 37: "abc$" should not match "abcd"');
// assertEqual(test("^abc$", "abc"), true, 'Test 38: "^abc$" should match "abc"');

// Combined Operators
assertEqual(test("a.*b+", "a123bb"), true, 'Test 39: "a.*b+" should match "a123bb"');
assertEqual(test("a.*b+", "ab"), true, 'Test 40: "a.*b+" should match "ab"');
// assertEqual(test("^a.*b+$", "a123bb"), true, 'Test 41: "^a.*b+$" should match "a123bb"');
// assertEqual(test("^a.*b+$", "123ab"), false, 'Test 42: "^a.*b+$" should not match "123ab"');
assertEqual(test("(a|b)*c", "aac"), true, 'Test 43: "(a|b)*c" should match "aac"');
assertEqual(test("(a|b)*c", "bbc"), true, 'Test 44: "(a|b)*c" should match "bbc"');


console.log('PASSED', passed, 'FAILED', failed, '\n FAILED CASES', failedArr);