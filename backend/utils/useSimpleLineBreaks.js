// Browsers send every line break in a form as two characters (\r\n). Turning them back into one
// keeps the length limits equal to what the writer sees.
const useSimpleLineBreaks = (text) => text.replace(/\r\n/g, "\n");

module.exports = useSimpleLineBreaks;
