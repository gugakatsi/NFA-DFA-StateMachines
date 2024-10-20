const { test } = require('../index');
const { Parser } = require('../nfa-js-parser');
const { Tokenizer } = require('../nfa-js-tokenizer'); // Assuming you have a tokenizer
const {
     NFA_NODES_CONFIG, 
     Symbol, 
     Concat, 
     Union, 
     Star, 
     Question, 
     Plus, 
     Escape, 
     Group, 
     Dot 
} = require('../nfa-js-nodes'); // Your node classes

const numberPattern = '^(\\+|\\-)?((0|1|2|3|4|5|6|7|8|9)+(\\.(0|1|2|3|4|5|6|7|8|9)*)?|\\.(0|1|2|3|4|5|6|7|8|9)+)((e|E)(\\+|\\-)?(0|1|2|3|4|5|6|7|8|9)+)?$';

const hexPattern = '^x((0|1|2|3|4|5|6|7|8|9|a|b|c|d|e|f)(0|1|2|3|4|5|6|7|8|9|a|b|c|d|e|f)(0|1|2|3|4|5|6|7|8|9|a|b|c|d|e|f)|(0|1|2|3|4|5|6|7|8|9|a|b|c|d|e|f)(0|1|2|3|4|5|6|7|8|9|a|b|c|d|e|f)(0|1|2|3|4|5|6|7|8|9|a|b|c|d|e|f)(0|1|2|3|4|5|6|7|8|9|a|b|c|d|e|f)(0|1|2|3|4|5|6|7|8|9|a|b|c|d|e|f)(0|1|2|3|4|5|6|7|8|9|a|b|c|d|e|f))$';

const hexValidCases = [
    '#000000',
    'xFFF',
    'xabc',
    'x0f0f0f',
    'xa1b2c3',
    'x123456'
];

const hexInvalidCases = [
    'fff',
    'xff',
    'x1234',
    'x1234567',
    'xabcd',
    'xABC'
];

const emailPattern = '^((a|b|c|d|e|f|g|h|i|j|k|l|m|n|o|p|q|r|s|t|u|v|w|x|y|z)+)\\.((a|b|c|d|e|f|g|h|i|j|k|l|m|n|o|p|q|r|s|t|u|v|w|x|y|z)+)@(gmail|yahoo|outlook)\\.(com|net)$';

// Valid test cases
const validEmails = [
    "aaa@gmail.com",
    "john.doe@gmail.com",
    "alice.smith@yahoo.net",
    "bob.jones@outlook.com",
    "charlie.brown@gmail.com",
    "samantha.wilson@yahoo.net"
];

// Invalid test cases
const invalidEmails = [
    "john.doe@gmail",        // Missing top-level domain
    "alice.smith@outlook",  // Missing top-level domain
    "bob.jones@outlook.c",   // Invalid top-level domain
    "charlie.brown@gmail.c", // Invalid top-level domain
    "@yahoo.com",            // Missing local part
    "samantha.wilson@.net",  // Missing domain part before top-level domain
    "john.doe@invalid.com",  // Invalid domain
    "jane.doe@gmail.net@another.com" // Extra '@' in email
];

const urlPattern = '^(http|https)\\:\\/\\/(www\\.)?((a|b|c|d|e|f|g|h|i|j|k|l|m|n|o|p|q|r|s|t|u|v|w|x|y|z|0|1|2|3|4|5|6|7|8|9)+)\\.(com|org|net)$';

// Valid test cases
const validURLs = [
    "http://www.a.com",
    "https://www.b.org",
    "http://c.net",
    "https://www.z123.com",
    "http://x9.com"
];

// Invalid test cases
const invalidURLs = [
    "ftp://www.a.com",             // Invalid scheme
    "http://www.a",                 // Missing top-level domain
    "https://b.",                   // Invalid domain
    "http://www.12345.org",         // Valid but doesn't match only letters/numbers before '.'
    "https://www.-abc.com",        // Invalid character in domain
    "http://a.com",                 // Valid but does not include 'www.'
    "https:/www.a.com",             // Missing one '/' after 'https:'
    "http://www.a.co.uk",           // Extra top-level domain
    "https://www.a.xyz",            // Invalid top-level domain
    "https://abc@xyz.com"           // Invalid format with '@'
];

const ipv4Pattern = '^((0|1|2|3|4|5|6|7|8|9)|(1|2)(0|1|2|3|4|5|6|7|8|9){0,2}|(2|2)(0|1|2|3|4|5|6|7|8|9)|25(0|1|2|3|4|5))\\.' + 
'((0|1|2|3|4|5|6|7|8|9)|(1|2)(0|1|2|3|4|5|6|7|8|9){0,2}|(2|2)(0|1|2|3|4|5|6|7|8|9)|25(0|1|2|3|4|5))\\.' + 
'((0|1|2|3|4|5|6|7|8|9)|(1|2)(0|1|2|3|4|5|6|7|8|9){0,2}|(2|2)(0|1|2|3|4|5|6|7|8|9)|25(0|1|2|3|4|5))\\.' + 
'((0|1|2|3|4|5|6|7|8|9)|(1|2)(0|1|2|3|4|5|6|7|8|9){0,2}|(2|2)(0|1|2|3|4|5|6|7|8|9)|25(0|1|2|3|4|5))$';

// Valid test cases
const validIPs = [
    "192.168.1.1",
    "0.0.0.0",
    "255.255.255.255",
    "127.0.0.1",
    "10.0.0.1",
    "172.16.254.1"
];

// Invalid test cases
const invalidIPs = [
    "256.100.50.25",    // First octet out of range
    "192.168.1.256",    // Last octet out of range
    "192.168.1.-1",     // Negative number
    "192.168.01.1",     // Leading zero in octet
    "192.168.1",        // Missing one octet
    "192.168.1.1.1",    // Extra octet
    "192.168.1.1.",      // Trailing dot
    "abc.def.ghi.jkl",   // Non-numeric characters
    "192.168.1.1a",      // Invalid character in last octet
    "192.168.1.01"       // Leading zero in the last octet
];


const isAlphaNumericPattern = '^(a|b|c|d|e|f|g|h|i|j|k|l|m|n|o|p|q|r|s|t|u|v|w|x|y|z|A|B|C|D|E|F|G|H|I|J|K|L|M|N|O|P|Q|R|S|T|U|V|W|X|Y|Z|0|1|2|3|4|5|6|7|8|9)+$';

const htmlTagPattern = '<(/)?((A|B|C|D|E|F|G|H|I|J|K|L|M|N|O|P|Q|R|S|T|U|V|W|X|Y|Z|a|b|c|d|e|f|g|h|i|j|k|l|m|n|o|p|q|r|s|t|u|v|w|x|y|z|0|1|2|3|4|5|6|7|8|9|\s)*)>|<.+[^A-Za-z0-9\s]>';

const runCases = (cases, pattern) => {
    let failed = 0;
    const failedArr = [];
    const notFailedArr = [];
    cases.forEach((str, i) => {
        let match = test(pattern, str);
        failed += match ? 0 : 1;
        if (!match) failedArr.push(str);
        if (match) notFailedArr.push(str);
    })
    console.log('Valid cases Failed', failed, 'from', cases.length, 'failed', failedArr, 'not-failed', notFailedArr);
};

// runCases(validEmails, emailPattern);

module.exports = {
    numberPattern,
    hexPattern,
    urlPattern,
    emailPattern,
    ipv4Pattern,
    isAlphaNumericPattern
}