"""
Generates a SYNTHETIC sample dataset of civic complaints for CivicAI.

IMPORTANT: This data is NOT from any municipal or government source.
Sentences are assembled from hand-written phrase lists so the project can
train and demonstrate a text classifier. Because the sentences are generated
from templates, scores measured on this data are optimistic compared with
real citizen complaints. Replace it with real, anonymised data if available.

Run:  python generate_sample_dataset.py
Output: complaints_sample.csv (columns: description, category)
"""
import csv
import random
from pathlib import Path

random.seed(42)

OPENERS = [
    "", "", "", "Please look into this. ", "Urgent request: ", "Residents of our lane complain that ",
    "For the past week ", "Since many days ", "I want to report that ", "Sir, ", "Kindly note that ",
    "Near the main market, ", "Outside my house, ", "In our colony, ", "On the main road, ",
]
CLOSERS = [
    "", "", "", " Please take action soon.", " Nobody has fixed it yet.", " It is causing a lot of trouble.",
    " Many people are affected.", " This has been going on for days.", " Request immediate attention.",
]

# Each category has several (subject/problem) phrase lists combined at random.
CATEGORIES = {
    "Road Damage": [
        ["there is a big pothole", "a deep pothole has formed", "the road is badly damaged", "the road surface has cracked",
         "a large crater has appeared", "the tar on the road has come off", "the speed breaker is broken",
         "the road has caved in", "the highway has many potholes", "the footpath pavement is broken",
         "the bridge approach road is damaged", "loose gravel and broken asphalt are on the road"],
        ["near the bus stop", "in front of the school", "on the main road", "at the junction", "in our street",
         "near the petrol pump", "close to the railway crossing", "near the hospital gate", "on the flyover ramp", ""],
        ["and two-wheelers keep skidding", "and vehicles get damaged", "and traffic is slowing down", "and it fills with rainwater",
         "and accidents are happening", "and auto drivers refuse to come", "", ""],
    ],
    "Garbage and Sanitation": [
        ["garbage has not been collected", "the garbage bin is overflowing", "waste is piled up", "rubbish is dumped openly",
         "the dustbin has not been cleaned", "the garbage truck did not come", "dead animal is lying on the road",
         "trash is burning in the open", "the public toilet is extremely dirty", "plastic waste is scattered",
         "the street is not being swept", "construction debris is dumped"],
        ["near the market", "in our lane", "beside the park", "behind the apartment", "at the street corner",
         "near the temple", "opposite the school", "in our ward", ""],
        ["and there is a terrible smell", "and flies and mosquitoes are increasing", "and stray dogs are spreading it",
         "and it may cause disease", "for over a week", "and children are falling sick", "", ""],
    ],
    "Water Supply": [
        ["there is no water supply", "the tap water is dirty", "the water pipeline has burst", "water pressure is very low",
         "the drinking water smells bad", "the water tanker has not arrived", "the main water pipe is leaking",
         "we get water only for ten minutes", "the borewell hand pump is not working", "muddy water is coming from the tap",
         "the water meter is faulty", "the overhead tank supply is cut off"],
        ["in our area", "in our building", "in the whole street", "in sector 4", "in our colony", "at our house", ""],
        ["since three days", "since morning", "for a week", "and we are buying water", "and families are suffering",
         "and the water is wasted on the road", "", ""],
    ],
    "Drainage and Sewerage": [
        ["the drain is blocked", "sewage water is overflowing", "the manhole cover is missing", "the open drain is full of waste",
         "the sewer line is choked", "dirty drain water is entering houses", "the storm water drain is clogged",
         "water is logged because the drain is blocked", "the sewage is flowing on the road", "the manhole is open",
         "the gutter is overflowing", "the drainage pipe has collapsed"],
        ["near our gate", "in the lane", "beside the road", "near the school", "in front of the shops", "in our locality", ""],
        ["and there is a foul smell", "and mosquitoes are breeding", "and it is dangerous for children",
         "after every rain", "and people can fall in", "and dirty water is stagnant", "", ""],
    ],
    "Streetlight": [
        ["the streetlight is not working", "the street lamp has been off", "the light pole is broken", "streetlights are flickering",
         "all lights in the lane are out", "the lamp post is leaning", "the street light stays on during the day",
         "the highway lights are not glowing", "the park lights have failed", "exposed wires hang from the light pole",
         "the bulb on the pole needs replacement", "the lights stay dark at night"],
        ["on our road", "near the bus stand", "at the crossing", "in our street", "outside the school", "in the park lane", ""],
        ["so it is dark at night", "and the area feels unsafe", "and accidents may happen", "for two weeks",
         "and women are afraid to walk", "since last month", "", ""],
    ],
    "Other Infrastructure": [
        ["the bus shelter is damaged", "stray dogs are roaming", "an illegal hoarding is installed", "the public park bench is broken",
         "the playground swings are broken", "the footpath is encroached by vendors", "a tree has fallen in the park",
         "the community hall roof is leaking", "there is loud noise from a construction site", "the public library is closed",
         "the traffic signal is not working", "the park gate is broken", "the signboard is missing", "the public toilet door is locked"],
        ["in our neighbourhood", "near the town hall", "at the bus terminal", "in the municipal ground", "near the market", ""],
        ["and it needs repair", "and the public is inconvenienced", "for several weeks", "and nobody responds", "", ""],
    ],
}

ROWS_PER_CATEGORY = 160


def build_sentence(parts):
    pieces = [random.choice(p) for p in parts]
    body = " ".join(x for x in pieces if x)
    opener = random.choice(OPENERS)
    closer = random.choice(CLOSERS)
    text = (opener + body).strip()
    if opener.endswith(", ") or opener.endswith("that "):
        pass
    text = text[0].upper() + text[1:] if text else text
    return text.rstrip(".") + "." + closer


def main():
    rows, seen = [], set()
    for category, parts in CATEGORIES.items():
        count = 0
        attempts = 0
        while count < ROWS_PER_CATEGORY and attempts < 5000:
            attempts += 1
            s = build_sentence(parts)
            if s in seen:
                continue
            seen.add(s)
            rows.append((s, category))
            count += 1
    random.shuffle(rows)
    out = Path(__file__).parent / "complaints_sample.csv"
    with out.open("w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["description", "category"])
        w.writerows(rows)
    print(f"Wrote {len(rows)} synthetic rows to {out}")


if __name__ == "__main__":
    main()
