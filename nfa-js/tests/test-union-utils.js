const unionToCharArray = (unionGroup) => {
    // Remove the surrounding parentheses and any trailing quantifiers like +, *, or ?
    const cleanedGroup = unionGroup.replace(/^\((.*)\)[+*?]?$/, '$1');
    
    // Split the cleaned string by the pipe character to get the individual characters
    return cleanedGroup.split('|');
};

module.exports = {
    unionToCharArray,
};
