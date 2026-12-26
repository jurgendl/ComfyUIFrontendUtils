# ComfyUIFrontendUtils

Two small text utility nodes for [ComfyUI](https://github.com/comfyanonymous/ComfyUI). Both are found under **utils → text** in the *Add Node* menu.

| Node | What it does |
| --- | --- |
| [Dynamic Text Concatenate](#dynamic-text-concatenate) | Joins 2 to 10 values into one string |
| [Text Is Empty](#text-is-empty) | Tells you whether a string is empty or only whitespace |

## Installation

1. Go to the `custom_nodes` folder of your ComfyUI installation.
2. Clone this repository:

   ```bash
   git clone https://github.com/jurgendl/ComfyUIFrontendUtils.git
   ```

3. Restart ComfyUI and reload the browser page.

There are no extra Python dependencies.

## Dynamic Text Concatenate

Joins several values into one string, with an optional separator between them. The number of input sockets follows the `count` setting, and the node shows the result in a preview box.

### Inputs

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `trim` | BOOLEAN | `true` | Removes leading and trailing whitespace from each value before joining. The separator is never trimmed. |
| `count` | INT (2–10) | `2` | Number of `any_N` input sockets. |
| `separator` | STRING | empty | Text placed between the values. |
| `any_1` … `any_10` | any | — | The values to join, in numerical order. Optional. |

### Outputs

| Name | Type | Description |
| --- | --- | --- |
| `text` | STRING | The joined result. |

### Separator

You can type a real line break in the `separator` field, or use these escape sequences:

| You type | You get |
| --- | --- |
| `\n` | New line |
| `\r` | Carriage return |
| `\r\n` | Windows line ending |
| `\t` | Tab |

Keep in mind that `trim` does not affect the separator, so `, ` (comma and space) keeps its space.

### Behaviour

- Inputs accept any type. Values that are not strings are converted to their text representation.
- An unconnected input counts as an empty string. It is **not** skipped, so its separator still appears.
- Lowering `count` removes the highest-numbered sockets, **including any connections to them**.
- The preview box is filled after the node has run. As with other ComfyUI nodes, it only runs when its output leads to an output node (for example a preview or save node).

### Example

| Setting | Value |
| --- | --- |
| `trim` | `true` |
| `count` | `3` |
| `separator` | `, ` |
| `any_1` | `"a castle "` |
| `any_2` | `"at sunset"` |
| `any_3` | `"oil painting"` |

Result:

```text
a castle, at sunset, oil painting
```

If `any_2` were left unconnected, the result would be `a castle, , oil painting`.

## Text Is Empty

Checks whether a string has any visible content, and passes the string on unchanged. Use it to drive a switch or other conditional node, for instance to fall back to a default prompt.

### Inputs

| Name | Type | Description |
| --- | --- | --- |
| `text` | STRING | The string to check. It must be connected from another node; there is no text field to type in. |

### Outputs

| Name | Type | Description |
| --- | --- | --- |
| `is_empty` | BOOLEAN | `true` if the text is empty or contains only whitespace. |
| `text` | STRING | The original input, untrimmed. |

### Examples

| Input | `is_empty` |
| --- | --- |
| `""` | `true` |
| `"   "` | `true` |
| `"\n\t"` (line break and tab) | `true` |
| `"hello"` | `false` |
| `"  hello  "` | `false` |
