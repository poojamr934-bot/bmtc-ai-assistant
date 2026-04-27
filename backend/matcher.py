# matcher.py
# This is the brain of the app.
# It finds the best bus route given a source and destination stop.

from fuzzywuzzy import fuzz
from routes import ROUTES

# ─────────────────────────────────────────────
# STEP 1: Find the closest matching stop name
# This handles typos and alternate spellings
# e.g. "Majestik" → "Majestic", "silk bord" → "Silk Board"
# ─────────────────────────────────────────────
def find_closest_stop(user_input, threshold=60):
    """
    Given what the user typed, find the closest
    real stop name from all our routes.
    Returns the best match or None if no good match found.
    """
    best_match = None
    best_score = 0

    # Collect all unique stop names across all routes
    all_stops = set()
    for route in ROUTES:
        for stop in route["stops"]:
            all_stops.add(stop)

    # Compare user input against every stop name
    for stop in all_stops:
        score = fuzz.ratio(user_input.lower(), stop.lower())
        partial_score = fuzz.partial_ratio(user_input.lower(), stop.lower())
        # Take the higher of the two scores
        final_score = max(score, partial_score)

        if final_score > best_score:
            best_score = final_score
            best_match = stop

    # Only return a match if it's above our confidence threshold
    if best_score >= threshold:
        return best_match, best_score
    return None, 0


# ─────────────────────────────────────────────
# STEP 2: Find all routes connecting source to destination
# ─────────────────────────────────────────────
def find_routes(source, destination):
    """
    Main function: given source and destination stop names,
    find all buses that go from source to destination.
    Returns a list of matching route results.
    """

    # First, fuzzy match both inputs to real stop names
    matched_source, source_score = find_closest_stop(source)
    matched_destination, dest_score = find_closest_stop(destination)

    # If we can't match either stop, return an error
    if not matched_source:
        return {
            "success": False,
            "error": f"Could not find stop: '{source}'. Please check the stop name.",
            "results": []
        }

    if not matched_destination:
        return {
            "success": False,
            "error": f"Could not find stop: '{destination}'. Please check the stop name.",
            "results": []
        }

    # Now search through all routes
    matching_routes = []

    for route in ROUTES:
        stops = route["stops"]

        # Check if both source and destination are in this route
        if matched_source in stops and matched_destination in stops:
            source_index = stops.index(matched_source)
            dest_index = stops.index(matched_destination)

            # Make sure the bus goes in the RIGHT direction
            # source must come before destination in the stop list
            if source_index < dest_index:
                # Get only the stops between source and destination
                journey_stops = stops[source_index: dest_index + 1]

                matching_routes.append({
                    "bus_number": route["bus_number"],
                    "route_name": route["route_name"],
                    "board_at": matched_source,
                    "alight_at": matched_destination,
                    "stops_in_journey": journey_stops,
                    "total_stops": len(journey_stops),
                    "matched_source": matched_source,
                    "matched_destination": matched_destination,
                    "source_confidence": source_score,
                    "dest_confidence": dest_score
                })

    # Sort by fewer stops = more direct route shown first
    matching_routes.sort(key=lambda x: x["total_stops"])

    if matching_routes:
        return {
            "success": True,
            "error": None,
            "results": matching_routes
        }
    else:
        return {
            "success": False,
            "error": f"No direct bus found from '{matched_source}' to '{matched_destination}'.",
            "results": [],
            "suggestion": "You may need to change buses. Feature coming soon!"
        }


# ─────────────────────────────────────────────
# Quick test — run this file directly to verify
# ─────────────────────────────────────────────
if __name__ == "__main__":
    print("Testing matcher...\n")

    # Test 1: exact stop names
    result = find_routes("BTM Layout", "Majestic")
    print("Test 1 — BTM Layout to Majestic:")
    for r in result["results"]:
        print(f"  Bus {r['bus_number']} | Stops: {' → '.join(r['stops_in_journey'])}")

    print()

    # Test 2: typo in stop name
    result = find_routes("silk bord", "Majestik")
    print("Test 2 — 'silk bord' to 'Majestik' (typos):")
    for r in result["results"]:
        print(f"  Bus {r['bus_number']} | Stops: {' → '.join(r['stops_in_journey'])}")

    print()

    # Test 3: no route exists
    result = find_routes("Whitefield", "BTM Layout")
    print("Test 3 — Whitefield to BTM Layout (no direct bus):")
    print(f"  {result['error']}")