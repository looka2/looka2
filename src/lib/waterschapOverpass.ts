import * as turf from "@turf/turf";
import type {
    Feature,
    FeatureCollection,
    MultiPolygon,
    Polygon,
} from "geojson";

export type WaterschapPolygon = Feature<Polygon | MultiPolygon>;

let waterschappenPromise:
    | Promise<FeatureCollection<WaterschapPolygon>>
    | undefined;

async function fetchWaterschappen(): Promise<
    FeatureCollection<WaterschapPolygon>
> {
    if (!waterschappenPromise) {
        waterschappenPromise = fetch(
            import.meta.env.BASE_URL + "/waterschappen.geojson",
        ).then(async (response) => {
            if (!response.ok) {
                throw new Error(
                    `Waterschapdata kon niet worden geladen (${response.status})`,
                );
            }

            return (await response.json()) as FeatureCollection<WaterschapPolygon>;
        });
    }

    return waterschappenPromise;
}

export async function findWaterschap(
    lat: number,
    lng: number,
): Promise<WaterschapPolygon | null> {
    const point = turf.point([lng, lat]);
    const waterschappen = await fetchWaterschappen();

    return (
        waterschappen.features.find((feature) =>
            turf.booleanPointInPolygon(point, feature),
        ) ?? null
    );
}
