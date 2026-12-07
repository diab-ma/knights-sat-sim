import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type StationSetupValues = {
  satelliteId: "KNIGHTSAT" | "PRACTICE-B";
  passStartUtc: string;
  receiveFrequencyHz: number;
  receiveMode: "FM" | "AM";
  trackingEnabled: boolean;
};

type StationSetupFormProps = {
  value: StationSetupValues;
  onChange: (value: StationSetupValues) => void;
  onCheck: () => void;
};

function isSatelliteId(value: string | null): value is StationSetupValues["satelliteId"] {
  return value === "KNIGHTSAT" || value === "PRACTICE-B";
}

function isReceiveMode(value: string | null): value is StationSetupValues["receiveMode"] {
  return value === "FM" || value === "AM";
}

export default function StationSetupForm({
  value,
  onChange,
  onCheck,
}: StationSetupFormProps) {
  const update = <Key extends keyof StationSetupValues>(
    key: Key,
    nextValue: StationSetupValues[Key],
  ) => {
    onChange({ ...value, [key]: nextValue });
  };
  const frequencyMHz = Number.isFinite(value.receiveFrequencyHz)
    ? `${Number((value.receiveFrequencyHz / 1_000_000).toFixed(6))} MHz`
    : "Enter a frequency to see its MHz equivalent.";

  return (
    <form
      className="max-w-xl space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        onCheck();
      }}
    >
      <div className="space-y-2">
        <Label htmlFor="station-satellite">Satellite</Label>
        <Select
          value={value.satelliteId}
          onValueChange={(nextValue) => {
            if (isSatelliteId(nextValue)) update("satelliteId", nextValue);
          }}
        >
          <SelectTrigger
            id="station-satellite"
            aria-describedby="station-satellite-help"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="KNIGHTSAT">KNIGHTSAT</SelectItem>
            <SelectItem value="PRACTICE-B">PRACTICE-B</SelectItem>
          </SelectContent>
        </Select>
        <p id="station-satellite-help" className="text-muted-foreground">
          Select the satellite named in the pass brief.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="station-pass-start">Pass start time in UTC</Label>
        <Input
          id="station-pass-start"
          type="text"
          value={value.passStartUtc}
          onChange={(event) => update("passStartUtc", event.target.value)}
          aria-describedby="station-pass-time-help"
        />
        <p id="station-pass-time-help" className="text-muted-foreground">
          This is fictional scenario time, not the real clock.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="station-frequency">Receive frequency (Hz)</Label>
        <Input
          id="station-frequency"
          type="number"
          min="1"
          step="1"
          value={
            Number.isFinite(value.receiveFrequencyHz)
              ? value.receiveFrequencyHz
              : ""
          }
          onChange={(event) =>
            update(
              "receiveFrequencyHz",
              event.target.value === "" ? Number.NaN : Number(event.target.value),
            )
          }
          aria-describedby="station-frequency-mhz station-frequency-help"
        />
        <p id="station-frequency-mhz" className="text-muted-foreground">
          {frequencyMHz}
        </p>
        <p id="station-frequency-help" className="text-muted-foreground">
          A hertz (Hz) is one cycle per second, and a megahertz (MHz) is one
          million hertz.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="station-receive-mode">Receive mode</Label>
        <Select
          value={value.receiveMode}
          onValueChange={(nextValue) => {
            if (isReceiveMode(nextValue)) update("receiveMode", nextValue);
          }}
        >
          <SelectTrigger
            id="station-receive-mode"
            aria-describedby="station-receive-mode-help"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="FM">FM</SelectItem>
            <SelectItem value="AM">AM</SelectItem>
          </SelectContent>
        </Select>
        <p id="station-receive-mode-help" className="text-muted-foreground">
          Choose how the station receives the signal.
        </p>
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <input
            id="station-tracking"
            type="checkbox"
            checked={value.trackingEnabled}
            onChange={(event) =>
              update("trackingEnabled", event.target.checked)
            }
            aria-describedby="station-tracking-help"
            className="size-4 accent-primary"
          />
          <Label htmlFor="station-tracking">Automatic tracking</Label>
        </div>
        <p id="station-tracking-help" className="text-muted-foreground">
          Enable the simulated antenna tracking for this pass.
        </p>
      </div>

      <Button type="submit">Check setup</Button>
    </form>
  );
}
