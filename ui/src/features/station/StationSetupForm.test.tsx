import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import StationSetupForm, { type StationSetupValues } from "./StationSetupForm";

const initialSetup: StationSetupValues = {
  satelliteId: "KNIGHTSAT",
  passStartUtc: "2026-09-21T18:00:00Z",
  receiveFrequencyHz: 145800000,
  receiveMode: "FM",
  trackingEnabled: false,
};

describe("StationSetupForm", () => {
  it("reports a changed frequency through onChange", () => {
    const onChange = vi.fn();
    render(
      <StationSetupForm
        value={initialSetup}
        onChange={onChange}
        onCheck={vi.fn()}
      />,
    );

    fireEvent.change(
      screen.getByRole("spinbutton", { name: "Receive frequency (Hz)" }),
      { target: { value: "146000000" } },
    );

    expect(onChange).toHaveBeenCalledWith({
      ...initialSetup,
      receiveFrequencyHz: 146000000,
    });
  });
});
