// components/ui/animations.tsx

'use client';

import { motion, Variants } from 'framer-motion';
import { ReactNode } from 'react';

// Fades in from the bottom when scrolled into view
export function FadeIn({ children, delay = 0, className = "" }: { children: ReactNode, delay?: number, className?: string }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.7, delay, ease: "easeOut" }}
            className={className}
        >
            {children}
        </motion.div>
    );
}

// Typewriter effect for text
export function TypewriterText({ text, className = "" }: { text: string, className?: string }) {
    // Split text into words, then characters, to handle spaces properly
    const words = text.split(" ");

    // Explicitly type the variants using Framer Motion's 'Variants' type
    const container: Variants = {
        hidden: { opacity: 0 },
        visible: (i: number = 1) => ({
            opacity: 1,
            transition: { staggerChildren: 0.05, delayChildren: 0.04 * i },
        }),
    };

    const child: Variants = {
        visible: {
            opacity: 1,
            y: 0,
            transition: { type: "spring", damping: 12, stiffness: 100 },
        },
        hidden: {
            opacity: 0,
            y: 20,
            transition: { type: "spring", damping: 12, stiffness: 100 },
        },
    };

    return (
        <motion.div
            style={{ overflow: "hidden", display: "flex", flexWrap: "wrap", justifyContent: "center" }}
            variants={container}
            initial="hidden"
            animate="visible"
            className={className}
        >
            {words.map((word, wordIndex) => (
                <span key={wordIndex} style={{ display: "inline-block", marginRight: "0.25em" }}>
                    {Array.from(word).map((letter, letterIndex) => (
                        <motion.span variants={child} key={letterIndex} style={{ display: "inline-block" }}>
                            {letter}
                        </motion.span>
                    ))}
                </span>
            ))}
        </motion.div>
    );
}