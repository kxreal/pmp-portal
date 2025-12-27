const fs = require('fs');
const path = require('path');

const questionsPath = path.join(__dirname, '../src/data/questions.json');
const questions = require(questionsPath);

console.log(`Total questions before cleaning: ${questions.length}`);

const cleanedQuestions = questions.filter(q => {
    // Check for valid text, options, and correctAnswer
    if (!q.text) return false;
    if (!q.options || q.options.length === 0) return false;
    if (!q.correctAnswer) return false;
    return true;
});

console.log(`Total questions after cleaning: ${cleanedQuestions.length}`);
console.log(`Removed: ${questions.length - cleanedQuestions.length}`);

fs.writeFileSync(questionsPath, JSON.stringify(cleanedQuestions, null, 2));
console.log('Successfully updated questions.json');
