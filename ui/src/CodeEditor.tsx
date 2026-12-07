import { useRef, useState } from "react";
import { indentUnit } from "@codemirror/language";
import { python } from "@codemirror/lang-python";
import CodeMirror from "@uiw/react-codemirror";
import { Button } from "@/components/ui/button";

type SaveStatus = "Saved" | "Unsaved" | "Saving" | "Failed";

type CodeEditorProps = {
  initialValue: string;
  onSave: (value: string) => void | Promise<void>;
};

const extensions = [
  python(),
  indentUnit.of("    "),
];
const basicSetup = { lineNumbers: true, indentOnInput: true };

export default function CodeEditor({ initialValue, onSave }: CodeEditorProps) {
  const [value, setValue] = useState(initialValue);
  const [status, setStatus] = useState<SaveStatus>("Saved");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const currentValue = useRef(initialValue);

  function handleChange(nextValue: string) {
    currentValue.current = nextValue;
    setValue(nextValue);
    setErrorMessage(null);
    setStatus((currentStatus) =>
      currentStatus === "Saving" ? "Saving" : "Unsaved",
    );
  }

  async function handleSave() {
    const valueToSave = currentValue.current;
    setStatus("Saving");
    setErrorMessage(null);

    try {
      await onSave(valueToSave);
      setStatus(
        currentValue.current === valueToSave ? "Saved" : "Unsaved",
      );
    } catch (error) {
      setStatus("Failed");
      setErrorMessage(
        error instanceof Error
          ? `Save failed: ${error.message}`
          : "Save failed. Your draft is still here.",
      );
    }
  }

  return (
    <section className="python-editor" aria-label="Python editor">
      <span className="python-editor-label">Python script</span>
      <div className="python-editor-controls">
        <p role="status" aria-live="polite">
          {status}
        </p>
        <Button
          type="button"
          onClick={handleSave}
          disabled={status === "Saving"}
        >
          Save
        </Button>
      </div>
      {errorMessage && <p role="alert">{errorMessage}</p>}
      <CodeMirror
        aria-label="Python script"
        value={value}
        onChange={handleChange}
        extensions={extensions}
        basicSetup={basicSetup}
        theme="dark"
        indentWithTab
        onCreateEditor={(view) =>
          view.contentDOM.setAttribute("aria-label", "Python script")
        }
        height="300px"
      />
    </section>
  );
}
