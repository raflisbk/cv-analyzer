"use client";

import {
  useRef,
  useCallback,
  useEffect,
  useState,
  type RefObject,
} from "react";
import * as Y from "yjs";
import {
  isAskPathyEvent,
  isInsideDocument,
  pagePercent,
  type RectPercent,
} from "@/components/app-workspace/ask-pathy/selection";

export interface InlineEditState {
  selectedText: string;
  selectionRect: DOMRect | null;
  rectPercent?: RectPercent;
  isVisible: boolean;
}

interface UseInlineEditResult {
  state: InlineEditState;
  handleSelectionChange: () => void;
  closePopover: () => void;
  applyRewrite: (
    editId: string,
    originalText: string,
    rewrittenText: string,
  ) => void;
}

const MIN_SELECTION_LENGTH = 2;
const SELECTION_DEBOUNCE_MS = 150;
const HIDDEN: InlineEditState = {
  selectedText: "",
  selectionRect: null,
  isVisible: false,
};

function readSelection(container?: HTMLElement | null): InlineEditState {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed) {
    return HIDDEN;
  }
  const selectedText = selection.toString().trim();
  if (
    selectedText.length < MIN_SELECTION_LENGTH ||
    !isInsideDocument(selection, container)
  ) {
    return HIDDEN;
  }
  const rect = selection.getRangeAt(0).getBoundingClientRect();
  return {
    selectedText,
    selectionRect: rect,
    rectPercent: pagePercent(selection, rect),
    isVisible: true,
  };
}

function useYInlineEdits(jobId: string) {
  const mapRef = useRef<Y.Map<unknown> | null>(null);
  useEffect(() => {
    if (!jobId) {
      return;
    }
    const doc = new Y.Doc();
    mapRef.current = doc.getMap("inline_edits");
    return () => {
      doc.destroy();
      mapRef.current = null;
    };
  }, [jobId]);
  return mapRef;
}

export function useInlineEdit(
  jobId: string,
  container?: RefObject<HTMLElement | null>,
): UseInlineEditResult {
  const inlineEditsMapRef = useYInlineEdits(jobId);
  const [state, setState] = useState<InlineEditState>(HIDDEN);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  const handleSelectionChange = useCallback(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = setTimeout(() => {
      setState(readSelection(container?.current));
    }, SELECTION_DEBOUNCE_MS);
  }, [container]);

  const closePopover = useCallback(() => {
    window.getSelection()?.removeAllRanges();
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    setState(HIDDEN);
  }, []);

  const applyRewrite = useCallback(
    (editId: string, originalText: string, rewrittenText: string) => {
      if (!inlineEditsMapRef.current) {
        return;
      }
      inlineEditsMapRef.current.set(editId, {
        editId,
        originalText,
        rewrittenText,
        appliedAt: new Date().toISOString(),
      });
      closePopover();
    },
    [closePopover, inlineEditsMapRef],
  );

  useEffect(() => {
    if (!state.isVisible) {
      return;
    }
    const handleScroll = (event: Event) => {
      if (!isAskPathyEvent(event)) {
        closePopover();
      }
    };
    window.addEventListener("scroll", handleScroll, true);
    return () => window.removeEventListener("scroll", handleScroll, true);
  }, [state.isVisible, closePopover]);

  return { state, handleSelectionChange, closePopover, applyRewrite };
}
