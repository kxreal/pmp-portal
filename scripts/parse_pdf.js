import fs from 'fs';
import pdf from 'pdf-parse';

const dataBuffer = fs.readFileSync('db/PMP 1417.pdf');

pdf(dataBuffer).then(function (data) {
    // PDF text
    let text = data.text.replace(/\r\n/g, '\n'); // Normalize newlines

    // Ligature repair function
    // pdf-parse/pdf.js often extracts 'fi' and 'fl' ligatures as null bytes (\u0000) or other artifacts.
    // We will heuristically replace them.
    function cleanText(str) {
        if (!str) return str;
        return str.replace(/\u0000/g, (match, offset, string) => {
            // Check context to decide between 'fi' and 'fl'
            // We look at the surrounding word.
            // Since we are inside a replace callback, we can't easily see the whole word without some lookaround or manual scanning.
            // But we can try to guess based on common 'fl' patterns.

            // Let's grab a chunk of text around the null byte to check for 'fl' words.
            const start = Math.max(0, offset - 10);
            const end = Math.min(string.length, offset + 10);
            const context = string.substring(start, end).toLowerCase();

            // 'fl' words common in PMP context:
            // reflect, conflict, influence, flow, flexibility, inflation, fluctuate
            if (
                context.includes('re\u0000ect') ||
                context.includes('con\u0000ict') ||
                context.includes('in\u0000uence') ||
                context.includes('\u0000ow') || // flow
                context.includes('\u0000exib') || // flexibility
                context.includes('in\u0000at') || // inflation
                context.includes('\u0000uctua') // fluctuate
            ) {
                return 'fl';
            }

            // Default to 'fi' as it's much more common (identified, define, benefit, specific, etc.)
            return 'fi';
        });
    }

    text = cleanText(text);

    const questions = [];

    // Regex to split questions. 
    // Pattern: "Topic <N>Question #<M>"
    // We use a lookahead or just split and iterate.
    // Let's find all matches of the start pattern to identify chunks.
    const questionStartRegex = /Topic\s+\d+Question\s+#(\d+)/g;

    let match;
    const indices = [];
    while ((match = questionStartRegex.exec(text)) !== null) {
        indices.push({
            index: match.index,
            id: match[1]
        });
    }

    for (let i = 0; i < indices.length; i++) {
        const start = indices[i].index;
        const end = indices[i + 1] ? indices[i + 1].index : text.length;
        const content = text.substring(start, end);

        // 1. Extract Question ID
        // The content starts with "Topic XQuestion #Y"
        // Let's remove that header line(s)
        const headerMatch = content.match(/Topic\s+\d+Question\s+#\d+/);
        if (!headerMatch) continue;

        const id = indices[i].id;
        let body = content.substring(headerMatch[0].length).trim();

        // 2. Split into Question/Options and Answer/Explanation
        // Look for "Correct Answer:"
        const answerSplit = body.split(/Correct Answer:\s*/);

        if (answerSplit.length < 2) {
            console.warn(`Skipping question ${id}: Could not find 'Correct Answer:'`);
            continue;
        }

        const questionAndOptions = answerSplit[0].trim();
        const answerAndExplanation = answerSplit.slice(1).join('Correct Answer: '); // Rejoin if multiple (unlikely)

        // 3. Parse Correct Answer
        // Usually just the first letter or word after "Correct Answer:"
        // User example: "A \n [Removed] ..."
        // Updated to support multiple answers like "A, C" or "BD"
        const correctAnswerMatch = answerAndExplanation.match(/^([A-E](?:[\s,]*[A-E])*)/);
        const correctAnswer = correctAnswerMatch
            ? correctAnswerMatch[1].replace(/[\s,]/g, '').split('').sort().join('')
            : null; // Normalize to "AC" sorted

        // The rest is explanation
        const explanation = answerAndExplanation.substring(correctAnswerMatch ? correctAnswerMatch[0].length : 0).trim();

        // 4. Parse Options (A, B, C, D, E) from questionAndOptions
        // We look for the last occurrence of A., B., C., D., E.
        // This is tricky because the question text might contain "A."
        // But usually options are at the end.

        // Strategy: Find the indices of "A.", "B.", "C.", "D.", "E."
        // User example: "A. Consult..."

        const options = [];
        let questionText = questionAndOptions;

        // Regex for options start: newline + letter + dot/space
        // e.g. "\nA. ", "\nB. "
        const optionRegex = /\n([A-E])\.\s/g;
        const optionMatches = [...questionAndOptions.matchAll(optionRegex)];

        if (optionMatches.length >= 4) {
            // We found options.
            // The text before the first option is the Question Text.
            const firstOptionIndex = optionMatches[0].index;
            questionText = questionAndOptions.substring(0, firstOptionIndex).trim();

            // Now extract each option
            for (let j = 0; j < optionMatches.length; j++) {
                const optStart = optionMatches[j].index;
                const optLetter = optionMatches[j][1];

                let optEnd;
                if (j < optionMatches.length - 1) {
                    optEnd = optionMatches[j + 1].index;
                } else {
                    optEnd = questionAndOptions.length;
                }

                const optText = questionAndOptions.substring(optStart, optEnd).trim();
                options.push(optText); // e.g. "A. Consult..."
            }
        } else {
            // Fallback: maybe options don't have newlines?
            // Or maybe the regex didn't match.
            // For now, push the whole block as text if parsing fails
            console.warn(`Question ${id}: Could not parse options cleanly.`);
        }

        questions.push({
            id: parseInt(id),
            text: questionText,
            options: options,
            correctAnswer: correctAnswer,
            explanation: explanation
        });
    }

    console.log(`Extracted ${questions.length} questions.`);

    fs.writeFileSync('src/data/questions.json', JSON.stringify(questions, null, 2));
    console.log('Saved to src/data/questions.json');
});
