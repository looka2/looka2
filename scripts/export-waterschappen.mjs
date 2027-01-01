import { writeFile } from "node:fs/promises";

import osmtogeojson from "osmtogeojson";

const query = `
[out:json][timeout:60];
area["ISO3166-1"="NL"][admin_level=2]->.nl;
(relation["designation"="waterschap"](area.nl););
out geom qt;
`;

const response = await fetch(
    `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`,
    {
        headers: {
            Accept: "application/json",
            "User-Agent": "JetLagHideAndSeek-waterschap-export",
        },
    },
);

if (!response.ok) {
    throw new Error(`Overpass request failed (${response.status})`);
}

const osmData = await response.json();
const geojson = osmtogeojson(osmData);

await writeFile(
    new URL("../public/waterschappen.geojson", import.meta.url),
    JSON.stringify(geojson),
);

console.log(`Exported ${geojson.features.length} waterschappen.`);
