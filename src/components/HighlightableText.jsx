import React from 'react';
import { useQuiz } from '../context/QuizContext';

export default function HighlightableText({ text, contextId, className, style }) {
    const { state, dispatch } = useQuiz();
    const highlights = state.highlights[contextId] || [];
    const isActive = state.isHighlighterActive;

    const handleSelection = () => {
        if (!isActive) return;

        // Small delay to ensure selection is populated on touch devices
        setTimeout(() => {
            const selection = window.getSelection();
            if (!selection.rangeCount) return;

            const range = selection.getRangeAt(0);
            const selectedText = selection.toString();

            if (selectedText.length === 0) return;

            // Simple check: is selection completely outside?
            const container = document.getElementById(`highlight-container-${contextId}`);
            if (!container) return;

            // Check if either start or end is within our container
            // (Strict check: commonAncestorContainer must be inside or equal to container)
            if (!container.contains(range.commonAncestorContainer)) return;

            const getOffset = (node, offset) => {
                let foundStart = false;
                let foundEnd = false;
                let charCount = 0;
                let startPos = -1;
                let endPos = -1;

                const walk = (el) => {
                    if (foundStart && foundEnd) return;

                    if (el.nodeType === 3) { // Text node
                        const len = el.textContent.length;

                        // Note: A single text node could be both start and end
                        if (el === range.startContainer) {
                            startPos = charCount + range.startOffset;
                            foundStart = true;
                        }
                        if (el === range.endContainer) {
                            endPos = charCount + range.endOffset;
                            foundEnd = true;
                        }

                        charCount += len;
                    } else {
                        el.childNodes.forEach(walk);
                    }
                };

                walk(container);
                return { start: startPos, end: endPos };
            };

            const { start, end } = getOffset(range.startContainer, range.startOffset);

            if (start !== -1 && end !== -1 && end > start) {
                dispatch({
                    type: 'ADD_HIGHLIGHT',
                    payload: { contextId, start, end }
                });
                // Clear selection to give feedback
                selection.removeAllRanges();
            }
        }, 10);
    };

    // Rendering logic: merge highlights and split text
    // 1. Sort highlights by start.
    // 2. Flatten overlapping highlights? (MVP: just use simple layering or assume user doesn't overlap much)
    // Let's just flatten for cleaner rendering.
    // A simple way is to create an array of indices [0 ... text.length] with highlight status.
    // But text can be long. 

    // Better: split text into segments.
    // Points of interest: 0, text.length, and every start/end of highlights.

    // Safety check for undefined or null text
    if (!text) {
        return <span className={className} style={style} />;
    }

    const points = new Set([0, text.length]);
    highlights.forEach(h => {
        points.add(Math.max(0, h.start));
        points.add(Math.min(text.length, h.end));
    });
    const sortedPoints = Array.from(points).sort((a, b) => a - b);

    const segments = [];
    for (let i = 0; i < sortedPoints.length - 1; i++) {
        const from = sortedPoints[i];
        const to = sortedPoints[i + 1];
        const segmentText = text.substring(from, to);

        // Check if this segment is highlighted
        const isHighlighted = highlights.some(h => Math.max(0, h.start) <= from && Math.min(text.length, h.end) >= to);

        segments.push({
            text: segmentText,
            isHighlighted
        });
    }

    return (
        <span
            id={`highlight-container-${contextId}`}
            className={className}
            style={{
                ...style,
                cursor: isActive ? 'text' : 'inherit',
                userSelect: isActive ? 'text' : 'inherit',
                WebkitUserSelect: isActive ? 'text' : 'inherit'
            }}
            onMouseUp={handleSelection}
            onTouchEnd={handleSelection}
        >
            {segments.map((seg, idx) => (
                <span key={idx} style={{ backgroundColor: seg.isHighlighted ? 'yellow' : 'transparent' }}>
                    {seg.text}
                </span>
            ))}
        </span>
    );
}
