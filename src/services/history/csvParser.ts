// Parses CSV piece by piece, because Apple's play history can be hundreds of
// megabytes. Quoted fields may contain commas, line breaks and doubled quotes.
export function createCsvParser(onRow: (fields: string[]) => void) {
    let rest = "";

    // Returns where the first incomplete row starts.
    function parse(text: string, isLast: boolean): number {
        let position = 0;

        while (position < text.length) {
            const rowStart = position;
            const fields: string[] = [];

            for (;;) {
                let value = "";

                if (text[position] === "\"") {
                    let start = position + 1;

                    for (;;) {
                        const quote = text.indexOf("\"", start);

                        if (quote === -1) {
                            if (isLast) throw new Error("Unclosed quote in CSV");
                            return rowStart;
                        }
                        // The next piece may begin with the second half of "".
                        if (quote + 1 === text.length && !isLast) return rowStart;

                        if (text[quote + 1] !== "\"") {
                            value += text.slice(start, quote);
                            position = quote + 1;
                            break;
                        }

                        value += text.slice(start, quote + 1);
                        start = quote + 2;
                    }
                } else {
                    const start = position;

                    while (
                        position < text.length &&
                        text[position] !== "," &&
                        text[position] !== "\n" &&
                        text[position] !== "\r"
                    ) {
                        position++;
                    }

                    value = text.slice(start, position);
                }

                if (position === text.length && !isLast) return rowStart;

                fields.push(value);

                if (text[position] === ",") {
                    position++;
                    continue;
                }

                if (text[position] === "\r") {
                    if (position + 1 === text.length && !isLast) return rowStart;
                    position++;
                }

                if (position < text.length) {
                    if (text[position] !== "\n") throw new Error("Invalid CSV");
                    position++;
                }

                break;
            }

            if (fields.length > 1 || fields[0] !== "") onRow(fields);
        }

        return position;
    }

    return {
        push(chunk: string) {
            const text = rest + chunk;
            rest = text.slice(parse(text, false));
        },
        end() {
            parse(rest, true);
            rest = "";
        },
    };
}
