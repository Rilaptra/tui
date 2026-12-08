# TextPrompt

> [Back to API index](../../DOCS.md)

An interactive single-line text input with validation, password masking,
full cursor navigation, and placeholder text.

```ts
import { TextPrompt } from "@rilaptra/tui";

const apiKey = await new TextPrompt({
  title: "API key:",
  placeholder: "sk-...",
  password: true,
}).run();
```

## Keyboard shortcuts

| Key                               | Action                           |
| --------------------------------- | -------------------------------- |
| Printable keys                    | Insert at the cursor             |
| `Left` / `Right` / `Home` / `End` | Move the cursor                  |
| `Backspace` / `Delete`            | Delete before / after the cursor |
| `Enter`                           | Validate and submit              |
| `Ctrl+C`                          | Exit the process                 |

## constructor

```ts
new TextPrompt(config: TextPromptConfig)
```

### TextPromptConfig

| Property       | Type                                           | Required | Default | Description                                                        |
| -------------- | ---------------------------------------------- | -------- | ------- | ------------------------------------------------------------------ |
| `title`        | `string`                                       | ✔        | —       | The label displayed before the input                               |
| `placeholder`  | `string`                                       | ✖        | —       | Text shown while the input is empty                                |
| `initialValue` | `string`                                       | ✖        | `""`    | Pre-filled value                                                   |
| `validate`     | `(value) => string \| boolean \| Promise<...>` | ✖        | —       | Validation callback; `true` passes, a string is shown as the error |
| `password`     | `boolean`                                      | ✖        | `false` | Masks input characters with `*`                                    |

## Methods

### run()

```ts
run(): Promise<string>
```

Starts the prompt and waits for a valid submission. When `validate` is
configured, submission retries until validation passes; error messages
render on the line below the input.

**Returns:** the submitted string.

## Example

Async validation (e.g. checking a name against a server):

```ts
import { TextPrompt } from "@rilaptra/tui";

const username = await new TextPrompt({
  title: "Username:",
  validate: async (value) => {
    const taken = await fetch(`/api/users/${value}`).then(
      (r) => r.status === 200,
    );
    return !taken || "That username is already taken";
  },
}).run();
```
