const isAlphaNumeric = (char) => {
    const code = char.charCodeAt(0);
    return (
        (code >= 48 && code <= 57) ||  // '0' to '9'
        (code >= 65 && code <= 90) ||  // 'A' to 'Z'
        (code >= 97 && code <= 122)    // 'a' to 'z'
    );
}

const isLetter = (str) => {
    return str.length === 1 && str.match(/[a-z]/i);
}

module.exports = {
    isAlphaNumeric,
    isLetter
}