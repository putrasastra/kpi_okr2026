import { ContentState, Editor, EditorState } from "draft-js";
import "draft-js/dist/Draft.css";
import { useEffect, useState } from "react";

type Props = {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
};

export default function DraftEditor({ value, onChange, disabled }: Props) {
  const [editorState, setEditorState] = useState(
    value
      ? EditorState.createWithContent(ContentState.createFromText(value))
      : EditorState.createEmpty(),
  );

  useEffect(() => {
    // Update editor state if value prop changes externally
    if (value !== editorState.getCurrentContent().getPlainText()) {
      setEditorState(
        value
          ? EditorState.createWithContent(ContentState.createFromText(value))
          : EditorState.createEmpty(),
      );
    }
    // eslint-disable-next-line
  }, [value]);

  const handleChange = (state: any) => {
    setEditorState(state);
    onChange(state.getCurrentContent().getPlainText());
  };

  return (
    <div className={`rounded border p-2 ${disabled ? "bg-gray-100" : ""}`}>
      <Editor
        editorState={editorState}
        onChange={handleChange}
        readOnly={disabled}
      />
    </div>
  );
}
