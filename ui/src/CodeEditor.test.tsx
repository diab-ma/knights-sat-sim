import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import CodeEditor from "./CodeEditor";

const codeMirrorMock = vi.hoisted(() => ({
  props: undefined as
    | {
        extensions: unknown[];
        basicSetup: { lineNumbers: boolean; indentOnInput: boolean };
        indentWithTab: boolean;
      }
    | undefined,
}));

vi.mock("@uiw/react-codemirror", () => ({
  default: ({
    value,
    onChange,
    extensions,
    basicSetup,
    indentWithTab,
    "aria-label": ariaLabel,
  }: {
    value: string;
    onChange: (value: string) => void;
    extensions: unknown[];
    basicSetup: { lineNumbers: boolean; indentOnInput: boolean };
    indentWithTab: boolean;
    "aria-label": string;
  }) => {
    codeMirrorMock.props = { extensions, basicSetup, indentWithTab };
    return (
      <textarea
        aria-label={ariaLabel}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    );
  },
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  codeMirrorMock.props = undefined;
});

describe("CodeEditor", () => {
  it("configures Python, line numbers and indentation", () => {
    render(<CodeEditor initialValue="print('hi')" onSave={vi.fn()} />);

    expect(codeMirrorMock.props?.extensions).toHaveLength(2);
    expect(codeMirrorMock.props?.basicSetup).toEqual({
      lineNumbers: true,
      indentOnInput: true,
    });
    expect(codeMirrorMock.props?.indentWithTab).toBe(true);
  });

  it("saves the current draft and reports the confirmed state", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    render(<CodeEditor initialValue="print('hi')" onSave={onSave} />);

    fireEvent.change(screen.getByRole("textbox", { name: "Python script" }), {
      target: { value: "print('saved')" },
    });
    expect(screen.getByRole("status")).toHaveTextContent("Unsaved");

    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByRole("status")).toHaveTextContent("Saved");
    expect(onSave).toHaveBeenCalledWith("print('saved')");
  });

  it("keeps the draft and reports a failed save", async () => {
    const onSave = vi.fn().mockRejectedValue(new Error("offline"));
    render(<CodeEditor initialValue="print('hi')" onSave={onSave} />);
    const editor = screen.getByRole("textbox", { name: "Python script" });

    fireEvent.change(editor, { target: { value: "print('draft')" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByRole("status")).toHaveTextContent("Failed");
    expect(screen.getByRole("alert")).toHaveTextContent("offline");
    expect(editor).toHaveValue("print('draft')");
  });

  it("remains unsaved if the draft changes while saving", async () => {
    let finishSave: (() => void) | undefined;
    const onSave = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          finishSave = resolve;
        }),
    );
    render(<CodeEditor initialValue="print('hi')" onSave={onSave} />);
    const editor = screen.getByRole("textbox", { name: "Python script" });

    fireEvent.change(editor, { target: { value: "print('first')" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(screen.getByRole("status")).toHaveTextContent("Saving");
    fireEvent.change(editor, { target: { value: "print('newer')" } });
    finishSave?.();

    expect(await screen.findByRole("status")).toHaveTextContent("Unsaved");
    expect(onSave).toHaveBeenCalledWith("print('first')");
    expect(editor).toHaveValue("print('newer')");
  });
});
