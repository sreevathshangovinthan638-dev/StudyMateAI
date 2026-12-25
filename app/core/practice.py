import re


def assess(mode, text):
    words = re.findall(r"\b\w+\b", text.lower())
    if mode == "Coding":
        correct = re.fullmatch(
            r"(?:o\()?log(?:2)?n\)?|logarithmic", text.lower().replace(" ", "")
        )
        return (
            ("Correct. " if correct else "Review binary search. ")
            + "O(log n) because each comparison halves the remaining interval. Try explaining the best case."
        )
    if mode == "Aptitude":
        correct = re.fullmatch(
            r"(-4%?|4%? (decrease|loss)|decrease (of )?4%?)", text.lower()
        )
        return (
            "Correct. " if correct else "Check your base price. "
        ) + "100 × 1.2 × 0.8 = 96, a 4% decrease."
    if mode == "English":
        return (
            f"{len(words)} words. "
            + (
                "Within the target range. "
                if 40 <= len(words) <= 80
                else "Aim for 40–80 words. "
            )
            + (
                "Try a shorter closing sentence."
                if len(words) > 50
                else "Add one concrete accomplishment."
            )
        )
    checks = {
        "Interview": ["situation", "task", "action", "result"],
        "Placement": ["problem", "contribution", "impact"],
        "Discussion": ["because", "however", "therefore"],
    }[mode]
    missing = [w for w in checks if w not in words]
    return "Keyword checklist. " + (
        "Clarify these points or transitions: " + ", ".join(missing)
        if missing
        else "All cues present. Try defending the most important claim with evidence."
    )
