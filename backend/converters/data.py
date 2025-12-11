"""Data format conversion functions."""

import io
import json
import csv
from pathlib import Path
from typing import Any

import yaml
import toml
import xmltodict


def convert_data(
    content: bytes,
    source_format: str,
    target_format: str,
    filename: str = "data"
) -> tuple[bytes, str]:
    """
    Convert data from one format to another.

    Returns: (converted_bytes, output_filename)
    """
    source = source_format.lower()
    target = target_format.lower()
    base_name = Path(filename).stem

    # Handle yml as yaml
    if source == "yml":
        source = "yaml"
    if target == "yml":
        target = "yaml"

    # Parse source data
    data = _parse_data(content, source)

    # Convert to target format
    output = _serialize_data(data, target)

    return output.encode("utf-8"), f"{base_name}.{target}"


def _parse_data(content: bytes, source: str) -> Any:
    """Parse data from source format."""
    text = content.decode("utf-8")

    if source == "json":
        return json.loads(text)

    elif source == "yaml":
        return yaml.safe_load(text)

    elif source == "toml":
        return toml.loads(text)

    elif source == "xml":
        return xmltodict.parse(text)

    elif source == "csv":
        reader = csv.DictReader(io.StringIO(text))
        return list(reader)

    raise ValueError(f"Unsupported source format: {source}")


def _serialize_data(data: Any, target: str) -> str:
    """Serialize data to target format."""
    if target == "json":
        return json.dumps(data, indent=2, ensure_ascii=False)

    elif target == "yaml":
        return yaml.dump(data, allow_unicode=True, default_flow_style=False)

    elif target == "toml":
        # TOML requires a dict at root level
        if isinstance(data, list):
            data = {"items": data}
        return toml.dumps(data)

    elif target == "xml":
        # xmltodict.unparse requires a single root element
        if isinstance(data, list):
            data = {"items": {"item": data}}
        elif isinstance(data, dict) and len(data) > 1:
            data = {"root": data}
        return xmltodict.unparse(data, pretty=True)

    elif target == "csv":
        return _to_csv(data)

    raise ValueError(f"Unsupported target format: {target}")


def _to_csv(data: Any) -> str:
    """Convert data to CSV format."""
    # Handle different data structures
    if isinstance(data, dict):
        # Check if it looks like XML-converted data
        if len(data) == 1:
            key = list(data.keys())[0]
            value = data[key]
            if isinstance(value, list):
                data = value
            elif isinstance(value, dict):
                # Check for nested list
                for k, v in value.items():
                    if isinstance(v, list):
                        data = v
                        break
                else:
                    data = [value]
        else:
            data = [data]

    if not isinstance(data, list):
        data = [data]

    if not data:
        return ""

    # Flatten nested structures if needed
    flat_data = []
    for item in data:
        if isinstance(item, dict):
            flat_data.append(_flatten_dict(item))
        else:
            flat_data.append({"value": item})

    # Get all keys
    all_keys = set()
    for item in flat_data:
        all_keys.update(item.keys())

    # Write CSV
    output = io.StringIO()
    writer = csv.DictWriter(output, fieldnames=sorted(all_keys))
    writer.writeheader()
    writer.writerows(flat_data)

    return output.getvalue()


def _flatten_dict(d: dict, parent_key: str = "", sep: str = ".") -> dict:
    """Flatten a nested dictionary."""
    items = []
    for k, v in d.items():
        new_key = f"{parent_key}{sep}{k}" if parent_key else k
        if isinstance(v, dict):
            items.extend(_flatten_dict(v, new_key, sep).items())
        elif isinstance(v, list):
            # Convert list to string
            items.append((new_key, json.dumps(v)))
        else:
            items.append((new_key, v))
    return dict(items)
