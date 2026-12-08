# core

> [Back to API index](../../DOCS.md)

Low-level primitives shared by every `@rilaptra/tui` component: escape
sequences, color helpers, normalized keyboard input, and a write shortcut.

```ts
import { ANSI, c, useInput, write, type KeyPress } from "@rilaptra/tui";
```

## ANSI

`const ANSI: Record<string, string>` — raw ANSI escape sequences for
terminal control.

| Property       | Sequence      | Description                                        |
| -------------- | ------------- | -------------------------------------------------- |
| `HIDE_CURSOR`  | `\x1B[?25l`   | Hides the terminal cursor                          |
| `SHOW_CURSOR`  | `\x1B[?25h`   | Shows the terminal cursor                          |
| `CLEAR_LINE`   | `\x1B[2K\r`   | Clears the line and returns to column 0            |
| `CLEAR_DOWN`   | `\x1B[J`      | Clears from the cursor to the bottom of the screen |
| `ALT_BUFFER`   | `\x1B[?1049h` | Switches to the alternate screen buffer            |
| `MAIN_BUFFER`  | `\x1B[?1049l` | Returns to the main screen buffer                  |
| `RESET`        | `\x1B[0m`     | Resets all text attributes                         |
| `BOLD`         | `\x1B[1m`     | Bold text                                          |
| `DIM`          | `\x1B[2m`     | Dim text                                           |
| `UNDERLINE`    | `\x1B[4m`     | Underlined text                                    |
| `GRAY`         | `\x1B[90m`    | Foreground bright black                            |
| `WHITE`        | `\x1B[37m`    | Foreground white                                   |
| `BRIGHT_WHITE` | `\x1B[97m`    | Foreground bright white                            |
| `BLACK`        | `\x1B[30m`    | Foreground black                                   |
| `BG_WHITE`     | `\x1B[47m`    | Background white                                   |
| `BG_BLUE`      | `\x1B[44m`    | Background blue                                    |
| `BG_BLACK`     | `\x1B[40m`    | Background black                                   |

```ts
write(ANSI.HIDE_CURSOR);
write("invisible cursor");
write(ANSI.SHOW_CURSOR);
```

## c

`const c: Record<string, (text: string) => string>` — string colorizers.

Every helper has the signature `(text: string) => string`, wraps the input
in the appropriate codes, and resets at the end. Base colors (`cyan`,
`green`, `red`, `yellow`) use `Bun.color()` for speed; the rest use literal
escape sequences.

| Group        | Helpers                                                                                         |
| ------------ | ----------------------------------------------------------------------------------------------- |
| Base colors  | `cyan`, `green`, `red`, `yellow`                                                                |
| Grayscale    | `gray`, `white`, `brightWhite`, `black`                                                         |
| Attributes   | `bold`, `dim`, `underline`                                                                      |
| Backgrounds  | `bgGreen`, `bgRed`, `bgWhiteBlack`, `bgBlueWhiteBold`, `bgBlackWhite`, `bgBlackCyan`, `bgBlack` |
| Combinations | `cyanBold`, `cyanDim`, `grayDim`, `boldWhite`, `yellowBold`, `greenBold`, `redBold`             |

```ts
console.log(c.cyanBold("cyan + bold"));
console.log(`${c.gray("note:")} ${c.boldWhite("important")}`);
```

Because they are plain functions, they work as callbacks:

```ts
new Select().add("Danger", "danger", { color: c.redBold });
```

## KeyPress

`interface KeyPress` — a normalized keyboard event.

| Property   | Type      | Description                                                                                                                                                                            |
| ---------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`     | `string`  | Logical key name: a character, a named key (`return`, `escape`, `up`, `down`, `left`, `right`, `space`, `tab`, `backspace`, `home`, `end`, `pageup`, `pagedown`), or a Ctrl/Alt letter |
| `ctrl`     | `boolean` | Whether Ctrl was held                                                                                                                                                                  |
| `meta`     | `boolean` | Whether Alt was held                                                                                                                                                                   |
| `sequence` | `string`  | The raw emitted sequence                                                                                                                                                               |

## useInput

```ts
function useInput(handler: (key: KeyPress) => void): () => void;
```

Subscribes to keyboard input in raw mode and decodes every keypress into a
[`KeyPress`](#keypress).

| Parameter | Type                      | Description                  |
| --------- | ------------------------- | ---------------------------- |
| `handler` | `(key: KeyPress) => void` | Called for every decoded key |

**Returns:** a cleanup function that leaves raw mode, pauses stdin, and
removes the listener. Always call it when done listening.

```ts
const cleanup = useInput((key) => {
  if (key.name === "escape") {
    cleanup();
    write(ANSI.SHOW_CURSOR);
  }
});
```

## write

```ts
const write: (str: string) => boolean;
```

Writes a string to `process.stdout` and returns the stream's flush result.

```ts
write(`${ANSI.CLEAR_LINE}rewritten`);
```
