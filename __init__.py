
class AnyType(str):
    """
    Wildcard ComfyUI socket type.
    Allows connections from any output type.
    """

    def __ne__(self, other):
        return False


ANY_TYPE = AnyType("*")


class DynamicStringInputs(dict):
    """
    Dynamically accepts any_1 through any_10
    as optional inputs of any type.
    """

    @staticmethod
    def is_valid_key(key):
        if not isinstance(key, str) or not key.startswith("any_"):
            return False

        try:
            index = int(key[4:])
            return 1 <= index <= 10
        except ValueError:
            return False

    def __contains__(self, key):
        return self.is_valid_key(key)

    def __getitem__(self, key):
        if self.is_valid_key(key):
            return (ANY_TYPE,)

        return super().__getitem__(key)

    def get(self, key, default=None):
        if self.is_valid_key(key):
            return (ANY_TYPE,)

        return super().get(key, default)


class DynamicTextConcat:

    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "trim": ("BOOLEAN", {
                    "default": True,
                }),
                "count": ("INT", {
                    "default": 2,
                    "min": 2,
                    "max": 10,
                    "step": 1,
                }),
                "separator": ("STRING", {
                    "default": "",
                    "multiline": True,
                }),
            },
            "optional": DynamicStringInputs(),
        }

    RETURN_TYPES = ("STRING",)
    RETURN_NAMES = ("text",)

    FUNCTION = "concatenate"
    CATEGORY = "utils/text"

    def concatenate(self, trim, count, separator="", **kwargs):

        parts = []

        for i in range(1, count + 1):
            value = kwargs.get(f"any_{i}")

            # Convert input to string.
            value = "" if value is None else str(value)

            # Optionally trim whitespace.
            if trim:
                value = value.strip()

            parts.append(value)

        # Support escaped newline and tab characters.
        separator = (
            separator
            .replace("\\r\\n", "\r\n")
            .replace("\\n", "\n")
            .replace("\\r", "\r")
            .replace("\\t", "\t")
        )

        result = separator.join(parts)

        return {
            "ui": {
                "text": [result]
            },
            "result": (result,)
        }


class TextIsEmpty:

    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "text": ("STRING", {
                    "multiline": True,
                    "default": ""
                }),
            }
        }

    RETURN_TYPES = ("BOOLEAN", "STRING")
    RETURN_NAMES = ("is_empty", "text")

    FUNCTION = "check"
    CATEGORY = "utils/text"

    def check(self, text):
        return (
            not bool(text and text.strip()),
            text
        )


# ---------------------------------------------------------
# Node registration
# ---------------------------------------------------------

NODE_CLASS_MAPPINGS = {
    "DynamicTextConcat": DynamicTextConcat,
    "TextIsEmpty": TextIsEmpty,
}

NODE_DISPLAY_NAME_MAPPINGS = {
    "DynamicTextConcat": "Dynamic Text Concatenate",
    "TextIsEmpty": "Text Is Empty",
}

WEB_DIRECTORY = "./web"
