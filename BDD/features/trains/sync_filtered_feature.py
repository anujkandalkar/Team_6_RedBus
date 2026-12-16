import json
from pathlib import Path
import pandas as pd

cfg_path = Path("config.json")
config = json.loads(cfg_path.read_text(encoding="utf-8-sig"))

fetched_path = Path(config.get("output_file", "data/fetched_test_data.xlsx"))
feature_path = Path("features/filtered_run.feature")
feature_path.parent.mkdir(parents=True, exist_ok=True)

input_files = ", ".join(Path(p).name for p in config.get("input_files", []))
filter_ids = config.get("filters", {}).get("TestCaseID", [])
filter_str = ", ".join(str(x) for x in filter_ids) if filter_ids else "All"

titles = {
    "TC_01": "Search trains with valid source, destination, and journey date",
    "TC_02": "Prevent search when source and destination stations are the same",
    "TC_09": "Search trains without destination station",
}

df = pd.read_excel(fetched_path)
if filter_ids:
    df = df[df["TestCaseID"].astype(str).isin([str(x) for x in filter_ids])]

lines = [
    f"# Excel Data Source: {input_files} (Selected Cases: {filter_str})",
    "Feature: Train Search Test Scenarios",
    "",
]

for _, row in df.iterrows():
    tc_id = str(row.get("TestCaseID", "")).strip()
    from_st = str(row.get("FromStation", "")).strip() if pd.notna(row.get("FromStation")) else ""
    to_st = str(row.get("ToStation", "")).strip() if pd.notna(row.get("ToStation")) else ""
    j_date = str(row.get("JourneyDate", "")).strip() if pd.notna(row.get("JourneyDate")) else ""

    tc_tag = tc_id.lower()
    desc = titles.get(tc_id, "Train search scenario")

    lines.append(f"  @filtered_run @functional_{tc_tag}")
    lines.append(f"  Scenario: {tc_id} - {desc}")
    lines.append('    Given the RedBus website "https://www.redbus.in" is open')
    lines.append("    When the user navigates to the Trains booking section")

    if from_st:
        lines.append(f'    And the user enters "{from_st}" in the From station field')
    if to_st:
        lines.append(f'    And the user enters "{to_st}" in the To station field')
    if j_date:
        lines.append(f'    And the user selects the journey date "{j_date}"')

    lines.append("    And the user clicks on the Search button")

    if tc_id == "TC_01":
        lines.append(f'    Then available trains should be displayed for "{from_st}" to "{to_st}" on "{j_date}"')
    else:
        lines.append("    Then the search should not proceed and an error message should appear")

    lines.append("")

feature_path.write_text("\n".join(lines), encoding="utf-8")
print(f"[OK] Updated {feature_path} with {len(df)} scenarios.")