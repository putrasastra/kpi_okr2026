import { $generateHtmlFromNodes } from "@lexical/html";
import { AutoLinkNode, LinkNode, TOGGLE_LINK_COMMAND } from "@lexical/link";
import { ListItemNode, ListNode } from "@lexical/list";
import { AutoLinkPlugin } from "@lexical/react/LexicalAutoLinkPlugin";
import { CheckListPlugin } from "@lexical/react/LexicalCheckListPlugin";
import { LexicalComposer } from "@lexical/react/LexicalComposer";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { ContentEditable } from "@lexical/react/LexicalContentEditable";
import { LexicalErrorBoundary } from "@lexical/react/LexicalErrorBoundary";
import { HistoryPlugin } from "@lexical/react/LexicalHistoryPlugin";
import { LinkPlugin } from "@lexical/react/LexicalLinkPlugin";
import { ListPlugin } from "@lexical/react/LexicalListPlugin";
import { OnChangePlugin } from "@lexical/react/LexicalOnChangePlugin";
import { RichTextPlugin } from "@lexical/react/LexicalRichTextPlugin";
import { $patchStyleText } from "@lexical/selection";

import {
  $createParagraphNode,
  $getRoot,
  $getSelection,
  $isRangeSelection,
  FORMAT_ELEMENT_COMMAND,
  FORMAT_TEXT_COMMAND,
  ParagraphNode,
  REDO_COMMAND,
  TextNode,
  UNDO_COMMAND,
} from "lexical";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  FaAlignCenter,
  FaAlignJustify,
  FaAlignLeft,
  FaAlignRight,
} from "react-icons/fa";
import { HiColorSwatch } from "react-icons/hi";
import lexicalTheme from "./lexical-theme";

interface LexicalEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  onEnter?: () => void; // Add this line
}

function Placeholder({ placeholder }: { placeholder?: string }) {
  return (
    <div className="pointer-events-none absolute top-2 left-3 text-gray-400 select-none">
      {placeholder}
    </div>
  );
}

function Toolbar() {
  const [editor] = useLexicalComposerContext();
  const [canUndo, setCanUndo] = useState(true);
  const [canRedo, setCanRedo] = useState(true);
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isUnderline, setIsUnderline] = useState(false);
  const [fontSize, setFontSize] = useState("15");
  const [fontFamily, setFontFamily] = useState("Arial");
  const [align, setAlign] = useState("left");
  const [color, setColor] = useState("#000000");
  const [bgColor, setBgColor] = useState("#ffffff");

  useEffect(() => {
    return editor.registerUpdateListener(({ editorState }) => {
      editorState.read(() => {
        const selection = $getSelection();
        if ($isRangeSelection(selection)) {
          setIsBold(selection.hasFormat("bold"));
          setIsItalic(selection.hasFormat("italic"));
          setIsUnderline(selection.hasFormat("underline"));
        }
      });
    });
  }, [editor]);

  const handleFontSizeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const size = e.target.value;
    setFontSize(size);
    editor.update(() => {
      const selection = $getSelection();
      if ($isRangeSelection(selection)) {
        $patchStyleText(selection, { fontSize: `${size}px` });
      }
    });
  };

  const handleFontFamilyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const family = e.target.value;
    setFontFamily(family);
    editor.update(() => {
      const selection = $getSelection();
      if ($isRangeSelection(selection)) {
        $patchStyleText(selection, { fontFamily: family });
      }
    });
  };

  const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const color = e.target.value;
    setColor(color);
    editor.update(() => {
      const selection = $getSelection();
      if ($isRangeSelection(selection)) {
        $patchStyleText(selection, { color });
      }
    });
  };

  const handleBgColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const bgColor = e.target.value;
    setBgColor(bgColor);
    editor.update(() => {
      const selection = $getSelection();
      if ($isRangeSelection(selection)) {
        $patchStyleText(selection, { backgroundColor: bgColor });
      }
    });
  };

  const handleAlign = (alignType: string) => {
    setAlign(alignType);
    editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, alignType as any);
  };

  const handleInsertLink = () => {
    const url = prompt("Enter URL:");
    if (url) {
      editor.dispatchCommand(TOGGLE_LINK_COMMAND, url);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-t-lg border-b bg-gray-50 px-3 py-2 shadow-sm dark:border-gray-700 dark:bg-gray-900">
      {/* Undo/Redo */}
      <button
        type="button"
        className="rounded-lg p-2 transition hover:bg-gray-200 focus:bg-gray-200 disabled:opacity-50 dark:hover:bg-gray-700 dark:focus:bg-gray-700"
        onClick={() => editor.dispatchCommand(UNDO_COMMAND, undefined)}
        disabled={!canUndo}
        title="Undo"
        aria-label="Undo"
      >
        <span className="material-icons">undo</span>
      </button>
      <button
        type="button"
        className="rounded-lg p-2 transition hover:bg-gray-200 focus:bg-gray-200 disabled:opacity-50 dark:hover:bg-gray-700 dark:focus:bg-gray-700"
        onClick={() => editor.dispatchCommand(REDO_COMMAND, undefined)}
        disabled={!canRedo}
        title="Redo"
        aria-label="Redo"
      >
        <span className="material-icons">redo</span>
      </button>
      <span className="mx-2 h-6 w-px bg-gray-200 dark:bg-gray-700" />
      {/* Font Family */}
      {/* <span className="font-medium text-gray-500 dark:text-gray-300">T</span>
      <select
        className="rounded-lg border border-gray-300 bg-white px-2 py-1 text-sm text-gray-700 shadow-sm focus:border-blue-400 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
        value={fontFamily}
        onChange={handleFontFamilyChange}
        aria-label="Font Family"
      >
        <option value="Arial">Arial</option>
        <option value="Times New Roman">Times New Roman</option>
        <option value="Courier New">Courier New</option>
        <option value="Verdana">Verdana</option>
      </select> */}
      {/* Font Size */}
      {/* <select
        className="mx-2 rounded-lg border border-gray-300 bg-white px-2 py-1 text-sm text-gray-700 shadow-sm focus:border-blue-400 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
        value={fontSize}
        onChange={handleFontSizeChange}
        aria-label="Font Size"
      >
        {[11, 12, 13, 14, 15, 16, 18, 20, 24, 28, 32].map((size) => (
          <option key={size} value={size}>
            {size}
          </option>
        ))}
      </select> */}
      {/* <span className="mx-2 h-6 w-px bg-gray-200 dark:bg-gray-700" /> */}
      {/* Bold/Italic/Underline */}
      <button
        type="button"
        className={`rounded-lg p-2 transition hover:bg-gray-200 focus:bg-gray-200 dark:hover:bg-gray-700 dark:focus:bg-gray-700 ${isBold ? "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200" : "text-gray-700 dark:text-gray-200"}`}
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "bold")}
        title="Bold"
        aria-label="Bold"
      >
        <b>B</b>
      </button>
      <button
        type="button"
        className={`rounded-lg p-2 transition hover:bg-gray-200 focus:bg-gray-200 dark:hover:bg-gray-700 dark:focus:bg-gray-700 ${isItalic ? "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200" : "text-gray-700 dark:text-gray-200"}`}
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "italic")}
        title="Italic"
        aria-label="Italic"
      >
        <i>I</i>
      </button>
      <button
        type="button"
        className={`rounded-lg p-2 transition hover:bg-gray-200 focus:bg-gray-200 dark:hover:bg-gray-700 dark:focus:bg-gray-700 ${isUnderline ? "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200" : "text-gray-700 dark:text-gray-200"}`}
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "underline")}
        title="Underline"
        aria-label="Underline"
      >
        <u>U</u>
      </button>
      {/* Link */}
      <button
        type="button"
        className="rounded-lg p-2 text-gray-700 transition hover:bg-gray-200 focus:bg-gray-200 dark:text-gray-200 dark:hover:bg-gray-700 dark:focus:bg-gray-700"
        onClick={handleInsertLink}
        title="Insert Link"
        aria-label="Insert Link"
      >
        <span className="material-icons">link</span>
      </button>
      {/* Color Pickers */}
      <label className="ml-2 flex items-center gap-1" title="Text Color">
        <span className="material-icons text-base text-gray-500 dark:text-gray-300">
          <HiColorSwatch />
        </span>
        <input
          type="color"
          value={color}
          onChange={handleColorChange}
          aria-label="Text Color"
          className="h-6 w-6 cursor-pointer rounded border-none bg-transparent p-0 shadow-sm"
        />
      </label>
      {/* <label className="ml-2 flex items-center gap-1" title="Background Color">
        <span className="material-icons text-base text-gray-500 dark:text-gray-300">
          <HiColorSwatch />
        </span>
        <input
          type="color"
          value={bgColor}
          onChange={handleBgColorChange}
          aria-label="Background Color"
          className="h-6 w-6 cursor-pointer rounded border-none bg-transparent p-0 shadow-sm"
        />
      </label> */}
      <span className="mx-2 h-6 w-px bg-gray-200 dark:bg-gray-700" />
      {/* Alignment */}
      <div className="flex items-center gap-1">
        <button
          type="button"
          className={`rounded-lg p-2 transition hover:bg-gray-200 focus:bg-gray-200 dark:hover:bg-gray-700 dark:focus:bg-gray-700 ${align === "left" ? "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200" : "text-gray-700 dark:text-gray-200"}`}
          onClick={() => handleAlign("left")}
          title="Align Left"
          aria-label="Align Left"
        >
          <FaAlignLeft />
        </button>
        <button
          type="button"
          className={`rounded-lg p-2 transition hover:bg-gray-200 focus:bg-gray-200 dark:hover:bg-gray-700 dark:focus:bg-gray-700 ${align === "center" ? "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200" : "text-gray-700 dark:text-gray-200"}`}
          onClick={() => handleAlign("center")}
          title="Align Center"
          aria-label="Align Center"
        >
          <FaAlignCenter />
        </button>
        <button
          type="button"
          className={`rounded-lg p-2 transition hover:bg-gray-200 focus:bg-gray-200 dark:hover:bg-gray-700 dark:focus:bg-gray-700 ${align === "right" ? "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200" : "text-gray-700 dark:text-gray-200"}`}
          onClick={() => handleAlign("right")}
          title="Align Right"
          aria-label="Align Right"
        >
          <FaAlignRight />
        </button>
        <button
          type="button"
          className={`rounded-lg p-2 transition hover:bg-gray-200 focus:bg-gray-200 dark:hover:bg-gray-700 dark:focus:bg-gray-700 ${align === "justify" ? "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200" : "text-gray-700 dark:text-gray-200"}`}
          onClick={() => handleAlign("justify")}
          title="Justify"
          aria-label="Justify"
        >
          <FaAlignJustify />
        </button>
      </div>
      {/* List Buttons */}
      {/* <button
        type="button"
        onClick={() =>
          editor.dispatchCommand(INSERT_UNORDERED_LIST_COMMAND, undefined)
        }
        title="Bullet List"
      >
        • List
      </button>
      <button
        type="button"
        onClick={() =>
          editor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND, undefined)
        }
        title="Numbered List"
      >
        1. List
      </button>
      <button
        type="button"
        onClick={() =>
          editor.dispatchCommand(INSERT_CHECK_LIST_COMMAND, undefined)
        }
        title="Checklist"
      >
        ☑️ Checklist
      </button> */}
    </div>
  );
}

function LexicalEditorInner({
  value,
  onChange,
  placeholder = "",
  disabled = false,
  className = "",
  onEnter,
}: LexicalEditorProps) {
  const [editor] = useLexicalComposerContext();
  const initialValueRef = useRef(value);

  const handleChange = useCallback(
    (editorState: any) => {
      editorState.read(() => {
        // Use $generateHtmlFromNodes to preserve formatting and line breaks
        const htmlString = $generateHtmlFromNodes(editor, null);
        onChange(htmlString);
      });
    },
    [onChange, editor],
  );

  // Update editor content when value prop changes
  useEffect(() => {
    if (editor && value === "") {
      editor.update(() => {
        const root = $getRoot();
        root.clear();
        const paragraph = $createParagraphNode();
        root.append(paragraph);
      });
    }
  }, [editor, value]);

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      // Ctrl+Enter or Cmd+Enter: send message
      event.preventDefault();
      if (onEnter) onEnter();
    }
    // All other Enter: allow default (insert new line)
  };

  return (
    <div
      className={
        `relative rounded-b-lg border border-t-0 bg-white p-0 shadow-md dark:bg-gray-800 ${className}` +
        (disabled ? " opacity-60" : "")
      }
    >
      <RichTextPlugin
        contentEditable={
          <ContentEditable
            className="min-h-[40px] w-full resize-none rounded-b-lg bg-transparent px-3 py-2 text-gray-900 focus:outline-none dark:text-white"
            spellCheck={true}
            aria-disabled={disabled}
            onKeyDown={handleKeyDown}
          />
        }
        placeholder={<Placeholder placeholder={placeholder} />}
        ErrorBoundary={LexicalErrorBoundary}
      />
      <HistoryPlugin />
      <OnChangePlugin onChange={handleChange} />
    </div>
  );
}

export default function LexicalEditor(props: LexicalEditorProps) {
  const initialConfig = {
    namespace: "TicketEditor",
    theme: lexicalTheme,
    onError(error: Error) {
      throw error;
    },
    editable: !props.disabled,
    nodes: [
      LinkNode,
      AutoLinkNode,
      TextNode,
      ListNode,
      ListItemNode,
      ParagraphNode,
    ],
  };

  // Simple URL matcher
  const URL_MATCHER = (text: string) => {
    const regex = /https?:\/\/[^\s]+/g;
    const match = regex.exec(text);
    if (match) {
      return {
        index: match.index,
        length: match[0].length,
        text: match[0],
        url: match[0],
        type: "url",
      };
    }
    return null;
  };

  return (
    <LexicalComposer initialConfig={initialConfig}>
      <div className="editor-container">
        <Toolbar />
        <div className="editor-inner">
          <LexicalEditorInner {...props} />
        </div>
        <LinkPlugin />
        <AutoLinkPlugin matchers={[URL_MATCHER]} />
        <ListPlugin />
        <CheckListPlugin />
      </div>
    </LexicalComposer>
  );
}
