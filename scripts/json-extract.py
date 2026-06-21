import json

with open("sample.json", "r", encoding="utf-8") as f:
    data = json.load(f)

def build_schema(obj):
    if isinstance(obj, dict):
        return {k: build_schema(v) for k, v in obj.items()}

    elif isinstance(obj, list):
        if not obj:
            return []

        return [{
            "_type": "array",
            "_sample": build_schema(obj[0])
        }]

    return {
        "type": type(obj).__name__,
        "example": obj
    }

print(json.dumps(build_schema(data), indent=2))