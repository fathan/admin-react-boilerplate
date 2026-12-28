import { useState } from "react";
import { act, fireEvent, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { FeatureCollection } from "geojson";
import { afterEach, describe, expect, it, vi } from "vitest";

import BaseLeafletCircle from "@/components/shared/atoms/BaseLeafletCircle";
import BaseLeafletMarker from "@/components/shared/atoms/BaseLeafletMarker";
import BaseLeafletPolygon from "@/components/shared/atoms/BaseLeafletPolygon";
import UILeafletGeoJson from "@/components/shared/molecules/UILeafletGeoJson";
import UILeafletLayerControl from "@/components/shared/molecules/UILeafletLayerControl";
import UILeafletUserLocation from "@/components/shared/molecules/UILeafletUserLocation";
import { MAP_TILES } from "@/config/mapTiles";
import { renderWithProviders } from "@/test/test-utils";
import { getGeoJsonBounds, type MapPosition } from "@/utils/leaflet.utils";
import AppLeafletMap from ".";

const MONAS: MapPosition = [-6.1754, 106.8272];

const ZONES: FeatureCollection = {
  type: "FeatureCollection",
  features: [
    { type: "Feature", properties: { name: "Gudang" }, geometry: { type: "Point", coordinates: [106.8, -6.2] } },
    {
      type: "Feature",
      properties: { name: "Zona A" },
      geometry: { type: "Polygon", coordinates: [[[106.7, -6.3], [106.9, -6.3], [106.9, -6.1], [106.7, -6.3]]] },
    },
  ],
};

/** jsdom tidak punya ukuran elemen, sehingga Leaflet tidak bisa menghitung posisi area. */
const mockMapSize = () => {
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(600);
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(400);
};

afterEach(() => vi.restoreAllMocks());

describe("AppLeafletMap", () => {
  it("zooms with its buttons and returns to the start", async () => {
    const user = userEvent.setup();
    renderWithProviders(<AppLeafletMap label="Peta toko" zoom={18} />);
    expect(screen.getByRole("region", { name: "Peta toko" })).toBeInTheDocument();
    const reset = screen.getByRole("button", { name: "Kembalikan posisi peta" });
    expect(reset).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Perbesar peta" }));
    expect(screen.getByRole("button", { name: "Perbesar peta" })).toBeDisabled();

    await user.click(reset);
    expect(screen.getByRole("button", { name: "Perbesar peta" })).toBeEnabled();
    expect(reset).toBeDisabled();
  });

  it("rejects its parts outside a map", () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(() => renderWithProviders(<BaseLeafletMarker position={MONAS} label="Monas" />)).toThrow("AppLeafletMap");
  });

  it("cleans up when it is removed", () => {
    const { unmount } = renderWithProviders(
      <AppLeafletMap label="Peta">
        <BaseLeafletMarker position={MONAS} label="Monas" popup="Halo" isPopupOpen />
        <BaseLeafletCircle center={MONAS} radius={100} label="Area" popup="Area" />
      </AppLeafletMap>
    );
    expect(() => unmount()).not.toThrow();
  });
});

describe("BaseLeafletMarker", () => {
  const Draggable = () => {
    const [position, setPosition] = useState(MONAS);
    return (
      <AppLeafletMap label="Peta" center={MONAS}>
        <BaseLeafletMarker position={position} label="Kurir" isDraggable onMove={setPosition} popup={position.join(" ")} />
      </AppLeafletMap>
    );
  };

  it("opens its popup with the keyboard and moves with the arrow keys", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Draggable />);
    const marker = screen.getByRole("button", { name: "Kurir" });

    act(() => marker.focus());
    await user.keyboard("{Enter}");
    expect(screen.getByText(MONAS.join(" "))).toBeInTheDocument();

    await user.keyboard("{ArrowUp}");
    const [latitude, longitude] = screen.getByText(/^-6\.\d+ 106\.\d+$/).textContent!.split(" ").map(Number);
    expect(latitude).toBeGreaterThan(MONAS[0]);
    expect(longitude).toBeCloseTo(MONAS[1], 2);
  });

  it("is only an image when there is nothing to do with it", () => {
    renderWithProviders(
      <AppLeafletMap label="Peta">
        <BaseLeafletMarker position={MONAS} label="Monas" icon={<b>M</b>} />
      </AppLeafletMap>
    );

    const marker = screen.getByRole("img", { name: "Monas" });
    expect(marker).toHaveTextContent("M");
    expect(marker).not.toHaveAttribute("tabindex");
  });
});

describe("shapes", () => {
  it("open their popup and report clicks", async () => {
    mockMapSize();
    const user = userEvent.setup();
    const onClick = vi.fn();
    renderWithProviders(
      <AppLeafletMap label="Peta" center={MONAS}>
        <BaseLeafletCircle center={MONAS} radius={500} label="Jangkauan" popup="Radius 500 meter" />
        <BaseLeafletPolygon positions={[[-6.1, 106.8], [-6.2, 106.8], [-6.2, 106.9]]} label="Zona" onClick={onClick} />
      </AppLeafletMap>
    );

    act(() => screen.getByRole("button", { name: "Jangkauan" }).focus());
    await user.keyboard("{Enter}");
    expect(screen.getByText("Radius 500 meter")).toBeInTheDocument();

    act(() => screen.getByRole("button", { name: "Zona" }).focus());
    await user.keyboard(" ");
    expect(onClick).toHaveBeenCalledOnce();
  });
});

describe("UILeafletGeoJson", () => {
  it("shows the popup of the chosen feature", async () => {
    mockMapSize();
    const user = userEvent.setup();
    const onSelect = vi.fn();
    renderWithProviders(
      <AppLeafletMap label="Peta" bounds={getGeoJsonBounds(ZONES)}>
        <UILeafletGeoJson
          data={ZONES}
          getLabel={(feature) => feature.properties?.["name"]}
          renderPopup={(feature) => `Detail ${feature.properties?.["name"]}`}
          onSelect={onSelect}
        />
      </AppLeafletMap>
    );

    for (const name of ["Zona A", "Gudang"]) {
      act(() => screen.getByRole("button", { name }).focus());
      await user.keyboard("{Enter}");
      expect(screen.getByText(`Detail ${name}`)).toBeInTheDocument();
    }
    expect(onSelect).toHaveBeenCalledTimes(2);
  });

  it("measures the area of its data, in latitude and longitude order", () => {
    expect(getGeoJsonBounds(ZONES)).toEqual([[-6.3, 106.7], [-6.1, 106.9]]);
    expect(getGeoJsonBounds({ type: "FeatureCollection", features: [] } as FeatureCollection)).toBeUndefined();
  });
});

describe("UILeafletUserLocation", () => {
  const mockLocation = (getCurrentPosition: Geolocation["getCurrentPosition"]) =>
    vi.stubGlobal("navigator", Object.assign(Object.create(navigator), { geolocation: { getCurrentPosition } }));

  afterEach(() => vi.unstubAllGlobals());

  it("shows where the user is", () => {
    mockLocation((onSuccess) => onSuccess({ coords: { latitude: -6.9, longitude: 107.6, accuracy: 25 } } as GeolocationPosition));
    const onLocate = vi.fn();
    renderWithProviders(
      <AppLeafletMap label="Peta">
        <UILeafletUserLocation onLocate={onLocate} />
      </AppLeafletMap>
    );
    expect(screen.queryByRole("img", { name: "Lokasi Anda" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Tampilkan lokasi saya" }));

    expect(screen.getByRole("img", { name: "Lokasi Anda" })).toBeInTheDocument();
    expect(onLocate).toHaveBeenCalledWith({ position: [-6.9, 107.6], accuracy: 25 });
  });

  it("explains a refused permission", () => {
    mockLocation((_, onError) => onError?.({ code: 1 } as GeolocationPositionError));
    renderWithProviders(
      <AppLeafletMap label="Peta">
        <UILeafletUserLocation />
      </AppLeafletMap>
    );

    fireEvent.click(screen.getByRole("button", { name: "Tampilkan lokasi saya" }));

    expect(screen.getByText(/Izin lokasi ditolak/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tampilkan lokasi saya" })).toBeEnabled();
  });
});

describe("UILeafletLayerControl", () => {
  it("switches the base map and toggles its content", async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <AppLeafletMap label="Peta" tile={false}>
        <UILeafletLayerControl
          baseLayers={[
            { id: "a", label: "Jalan", tile: MAP_TILES.street },
            { id: "b", label: "Topografi", tile: MAP_TILES.topographic },
          ]}
          overlays={[
            { id: "x", label: "Cabang", content: <BaseLeafletMarker position={MONAS} label="Cabang Monas" /> },
            { id: "y", label: "Gudang", isVisible: false, content: <BaseLeafletMarker position={MONAS} label="Gudang 1" /> },
          ]}
        />
      </AppLeafletMap>
    );

    await user.click(screen.getByRole("button", { name: "Pilih layer peta" }));
    expect(screen.queryByText("OpenTopoMap")).not.toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: "Topografi" }));
    expect(screen.getByText("OpenTopoMap")).toBeInTheDocument();

    await user.click(screen.getByRole("checkbox", { name: "Cabang" }));
    await user.click(screen.getByRole("checkbox", { name: "Gudang" }));
    expect(screen.queryByRole("img", { name: "Cabang Monas" })).not.toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Gudang 1" })).toBeInTheDocument();
  });
});
