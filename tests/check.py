"""Check documentation and synthetic fixture integrity only."""
import json
import re
from pathlib import Path

from jsonschema import Draft202012Validator

root = Path(__file__).resolve().parents[1]


def read(path):
    return (root / path).read_text(encoding="utf-8")


def check(condition, message):
    if not condition:
        raise ValueError(message)


links = 0
for page in root.rglob("*.md"):
    # Third-party manuals and generated reports have independent link policies.
    if page.relative_to(root).parts[0] in {"node_modules", "out", ".venv"}:
        continue
    for ref in re.findall(r"\]\(([^)]+)\)", read(page)):
        target = (page.parent / ref).resolve()
        check(target.is_relative_to(root) and target.is_file(), ref)
        links += 1

schema = json.loads(read("tests/example.schema.json"))
Draft202012Validator.check_schema(schema)
data = json.loads(read("examples/observatory.json"))
Draft202012Validator(schema).validate(data)
events = data["events"]
nodes = [*data["entities"], *data["stores"], *(e["id"] for e in events)]
check(len(nodes) == len(set(nodes)), "fixture IDs")
for key, (source, target, term) in data["flows"].items():
    check(source in nodes and target in nodes and term in data["terms"], key)
for event in events:
    check(set(event["flows"]) <= data["flows"].keys(), event["id"])
    if "trigger" in event:
        check(event["trigger"] in event["flows"], event["id"])

cases = json.loads(read("tests/scenarios.json"))
rows = [line.split(" | ") for line in
        read("specs/001-domain-model/requirements.md").splitlines()
        if line.startswith("DFD-")]
check(len(rows) == len(cases) == 16, "coverage")
check(len({c["case"] for c in cases}) == len(cases), "duplicate case")
for i, (row, case) in enumerate(zip(rows, cases), 1):
    check(row[0] == f"DFD-{i:02}" and row[3] in {"F", "P", "H"}, row)
    check([row[0], *row[4:]] == [case[k] for k in
          ("requirement", "given", "when", "expect", "case")], row)
    check(case["mutation"] and re.fullmatch("[A-Z_]+", case["response"]), row)
print(f"OK: {links} links, schema, fixture references, {len(cases)} scenario pairs")
