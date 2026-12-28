import React, { createContext, useContext, useRef } from 'react';

const StudioEditContext = createContext({
  isEditable: false,
  isEditing: false,
  selectedElement: null,
  selectElement: () => {},
  clearSelection: () => {},
  updateField: null,
  updateTextStyle: null,
  stylesMap: {},
  animationsMap: {},
});

export function StudioEditProvider({
  isEditable = false,
  selectedElement = null,
  onSelectElement = () => {},
  onClearSelection = () => {},
  updateField = null,
  updateTextStyle = null,
  stylesMap = {},
  animationsMap = {},
  children,
}) {
  return (
    <StudioEditContext.Provider
      value={{
        isEditable,
        isEditing: isEditable,
        selectedElement,
        selectElement: onSelectElement,
        clearSelection: onClearSelection,
        updateField,
        updateTextStyle,
        stylesMap: stylesMap || {},
        animationsMap: animationsMap || {},
      }}
    >
      {children}
    </StudioEditContext.Provider>
  );
}

export function useStudioEdit() {
  return useContext(StudioEditContext);
}

const FONT_FAMILY_STYLE_MAP = {
  serif: "'Playfair Display', Georgia, 'Times New Roman', serif",
  sans: "'Manrope', system-ui, -apple-system, sans-serif",
  handwritten: "'Caveat', 'Dancing Script', cursive",
  mono: "ui-monospace, SFMono-Regular, Menlo, monospace",
};

const FONT_SIZE_SCALE_MAP = {
  sm: '0.82em',
  md: undefined,
  lg: '1.2em',
  xl: '1.42em',
};

const LETTER_SPACING_STYLE_MAP = {
  default: undefined,
  tight: '-0.025em',
  normal: '0em',
  wide: '0.06em',
  wider: '0.14em',
};

const LINE_HEIGHT_STYLE_MAP = {
  default: undefined,
  tight: '1.15',
  normal: '1.45',
  relaxed: '1.7',
  loose: '2.0',
};

const SHADOW_STYLE_MAP = {
  none: undefined,
  soft: '0 2px 10px rgba(0,0,0,0.2)',
  glow: '0 0 18px rgba(217,108,131,0.5)',
};

/**
 * EditableText
 * Renders plain semantic text in published/demo mode, and becomes click-to-edit
 * with subtle hover/selected indicators in Studio edit mode.
 * Applies formatting as inline CSS styles so user overrides always beat
 * template Tailwind classes consistently in preview and published gifts.
 */
export function EditableText({
  fieldKey,
  label,
  as: Tag = 'p',
  multiline = false,
  className = '',
  style = {},
  children,
}) {
  const { isEditable, selectedElement, selectElement, clearSelection, updateField, updateTextStyle, stylesMap } = useStudioEdit();
  const initialTextRef = useRef('');
  const savedStyle = stylesMap?.[fieldKey] || {};

  const decorations = [];
  if (savedStyle.underline) decorations.push('underline');
  if (savedStyle.strikethrough) decorations.push('line-through');

  const mergedStyle = {
    ...style,
    ...(savedStyle.font && FONT_FAMILY_STYLE_MAP[savedStyle.font]
      ? { fontFamily: FONT_FAMILY_STYLE_MAP[savedStyle.font] }
      : {}),
    ...(savedStyle.size && FONT_SIZE_SCALE_MAP[savedStyle.size]
      ? { fontSize: FONT_SIZE_SCALE_MAP[savedStyle.size] }
      : {}),
    ...(savedStyle.align ? { textAlign: savedStyle.align } : {}),
    ...(savedStyle.bold === true
      ? { fontWeight: 700 }
      : savedStyle.bold === false
      ? { fontWeight: 400 }
      : {}),
    ...(savedStyle.italic === true
      ? { fontStyle: 'italic' }
      : savedStyle.italic === false
      ? { fontStyle: 'normal' }
      : {}),
    ...(decorations.length > 0
      ? { textDecoration: decorations.join(' ') }
      : {}),
    ...(savedStyle.letterSpacing && LETTER_SPACING_STYLE_MAP[savedStyle.letterSpacing]
      ? { letterSpacing: LETTER_SPACING_STYLE_MAP[savedStyle.letterSpacing] }
      : {}),
    ...(savedStyle.lineHeight && LINE_HEIGHT_STYLE_MAP[savedStyle.lineHeight]
      ? { lineHeight: LINE_HEIGHT_STYLE_MAP[savedStyle.lineHeight] }
      : {}),
    ...(savedStyle.color ? { color: savedStyle.color } : {}),
    ...(savedStyle.highlight
      ? { backgroundColor: savedStyle.highlight, borderRadius: '4px', padding: '0 4px' }
      : {}),
    ...(typeof savedStyle.opacity === 'number' && savedStyle.opacity < 1
      ? { opacity: savedStyle.opacity }
      : {}),
    ...(savedStyle.shadow && SHADOW_STYLE_MAP[savedStyle.shadow]
      ? { textShadow: SHADOW_STYLE_MAP[savedStyle.shadow] }
      : {}),
  };

  if (!isEditable) {
    return (
      <Tag className={className} style={mergedStyle}>
        {children}
      </Tag>
    );
  }

  const isSelected = selectedElement?.type === 'text' && selectedElement?.key === fieldKey;
  const canInlineEdit = typeof updateField === 'function' && Boolean(fieldKey);

  const handleSelect = (e) => {
    e.stopPropagation();
    selectElement({
      type: 'text',
      key: fieldKey,
      label: label || fieldKey,
      multiline,
    });
  };

  const handleFocus = (e) => {
    initialTextRef.current = e.currentTarget.innerText.replace(/\r/g, '');
    selectElement({
      type: 'text',
      key: fieldKey,
      label: label || fieldKey,
      multiline,
    });
  };

  const handleBlur = (e) => {
    if (!canInlineEdit) return;
    const nextText = e.currentTarget.innerText.replace(/\r/g, '');
    if (nextText !== initialTextRef.current) {
      updateField(fieldKey, nextText);
      initialTextRef.current = nextText;
    }
  };

  const handleKeyDown = (e) => {
    if (canInlineEdit) {
      if (!multiline && e.key === 'Enter') {
        e.preventDefault();
        e.currentTarget.blur();
      } else if (e.key === 'Escape') {
        e.currentTarget.innerText = initialTextRef.current;
        e.currentTarget.blur();
      }
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleSelect(e);
    }
  };

  return (
    <span className="relative inline-block max-w-full">
      {isSelected && typeof updateTextStyle === 'function' && (
        <span
          role="toolbar"
          aria-label="Text formatting toolbar"
          onClick={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.preventDefault()}
          className="absolute -top-11 left-0 z-50 inline-flex items-center gap-0.5 px-1.5 py-1 rounded-xl bg-[#18151C] text-[#FBF4E9] border border-[#F2CA50]/45 shadow-2xl whitespace-nowrap max-w-[calc(100vw-2rem)] overflow-x-auto"
          style={{ fontFamily: "'Manrope', system-ui, sans-serif", fontSize: '11px', fontStyle: 'normal', fontWeight: 500, letterSpacing: 0, textDecoration: 'none', lineHeight: 1 }}
        >
          <button
            type="button"
            aria-pressed={Boolean(savedStyle.bold)}
            onClick={() => updateTextStyle(fieldKey, { bold: !savedStyle.bold })}
            className={`px-2 py-1 rounded-md font-bold transition ${savedStyle.bold ? 'bg-[#F2CA50] text-[#18151C]' : 'hover:bg-white/10'}`}
            title="Bold"
          >
            B
          </button>
          <button
            type="button"
            aria-pressed={Boolean(savedStyle.italic)}
            onClick={() => updateTextStyle(fieldKey, { italic: !savedStyle.italic })}
            className={`px-2 py-1 rounded-md italic transition ${savedStyle.italic ? 'bg-[#F2CA50] text-[#18151C]' : 'hover:bg-white/10'}`}
            title="Italic"
          >
            I
          </button>
          <button
            type="button"
            aria-pressed={Boolean(savedStyle.underline)}
            onClick={() => updateTextStyle(fieldKey, { underline: !savedStyle.underline })}
            className={`px-2 py-1 rounded-md underline transition ${savedStyle.underline ? 'bg-[#F2CA50] text-[#18151C]' : 'hover:bg-white/10'}`}
            title="Underline"
          >
            U
          </button>
          <span className="w-px h-4 bg-white/15 mx-0.5" />
          <label className="px-1.5 py-0.5 rounded-md hover:bg-white/10 cursor-pointer flex items-center gap-1" title="Text color">
            <span className="text-[10px]">A</span>
            <input
              type="color"
              aria-label="Quick text color"
              value={savedStyle.color || '#FBF4E9'}
              onChange={(e) => updateTextStyle(fieldKey, { color: e.target.value })}
              className="w-3.5 h-3.5 rounded-full border-0 p-0 bg-transparent cursor-pointer"
            />
          </label>
          <select
            aria-label="Quick font"
            value={savedStyle.font || 'default'}
            onChange={(e) => updateTextStyle(fieldKey, { font: e.target.value })}
            className="bg-transparent text-[#FBF4E9] text-[11px] px-1 py-0.5 rounded-md border border-white/15 outline-none cursor-pointer"
          >
            <option value="default" className="text-black">Auto</option>
            <option value="serif" className="text-black">Serif</option>
            <option value="sans" className="text-black">Sans</option>
            <option value="handwritten" className="text-black">Script</option>
            <option value="mono" className="text-black">Mono</option>
          </select>
          <span className="w-px h-4 bg-white/15 mx-0.5" />
          <button
            type="button"
            onClick={() => {
              const order = ['sm', 'md', 'lg', 'xl'];
              const idx = Math.max(0, order.indexOf(savedStyle.size || 'md'));
              updateTextStyle(fieldKey, { size: order[Math.max(0, idx - 1)] });
            }}
            className="px-1.5 py-1 rounded-md text-[10px] hover:bg-white/10"
            title="Decrease size"
            aria-label="Decrease text size"
          >
            A-
          </button>
          <button
            type="button"
            onClick={() => {
              const order = ['sm', 'md', 'lg', 'xl'];
              const idx = Math.max(0, order.indexOf(savedStyle.size || 'md'));
              updateTextStyle(fieldKey, { size: order[Math.min(order.length - 1, idx + 1)] });
            }}
            className="px-1.5 py-1 rounded-md text-[11px] font-semibold hover:bg-white/10"
            title="Increase size"
            aria-label="Increase text size"
          >
            A+
          </button>
          <span className="w-px h-4 bg-white/15 mx-0.5" />
          <button
            type="button"
            onClick={() => {
              const order = ['left', 'center', 'right'];
              const idx = order.indexOf(savedStyle.align || 'left');
              updateTextStyle(fieldKey, { align: order[(idx + 1) % order.length] });
            }}
            className="px-1.5 py-1 rounded-md text-[10px] uppercase hover:bg-white/10"
            title="Cycle text alignment"
            aria-label={`Text alignment: ${savedStyle.align || 'left'}. Click to change.`}
          >
            {(savedStyle.align || 'left')[0].toUpperCase()}
          </button>
          <button
            type="button"
            onClick={() => clearSelection?.()}
            className="ml-0.5 px-1.5 py-1 rounded-md text-[#F2CA50] hover:bg-white/10"
            title="Done editing"
            aria-label="Done editing text"
          >
            ✓
          </button>
        </span>
      )}
      <Tag
        contentEditable={canInlineEdit}
        suppressContentEditableWarning={canInlineEdit}
        role={canInlineEdit ? 'textbox' : 'button'}
        aria-label={label || fieldKey}
        aria-multiline={canInlineEdit && multiline ? true : undefined}
        tabIndex={0}
        onClick={handleSelect}
        onFocus={canInlineEdit ? handleFocus : undefined}
        onBlur={canInlineEdit ? handleBlur : undefined}
        onKeyDown={handleKeyDown}
        title={canInlineEdit ? `Click to type inline or format ${label || fieldKey}` : `Click to edit ${label || fieldKey}`}
        className={`${className} relative rounded-md transition-all duration-150 ${
          canInlineEdit ? 'cursor-text outline-none' : 'cursor-pointer'
        } ${
          isSelected
            ? 'ring-2 ring-[#D96C83] ring-offset-2 bg-[#D96C83]/5'
            : 'hover:outline hover:outline-1 hover:outline-dashed hover:outline-[#D96C83]/65 hover:outline-offset-2'
        }`.trim()}
        style={mergedStyle}
      >
        {children}
      </Tag>
    </span>
  );
}

/**
 * EditableImage
 * Wraps an image or empty photo slot so clicking it opens the contextual image panel.
 * Supports both legacy array `index` and stable unique `slotId`.
 */
export function EditableImage({
  index = 0,
  slotId = null,
  label = 'Photo',
  className = '',
  children,
}) {
  const { isEditable, selectedElement, selectElement } = useStudioEdit();

  if (!isEditable) {
    return <div className={className}>{children}</div>;
  }

  const isSelected =
    selectedElement?.type === 'image' &&
    (slotId ? selectedElement?.slotId === slotId : selectedElement?.index === index);

  const handleSelectImage = (e) => {
    e.stopPropagation();
    selectElement({
      type: 'image',
      index,
      ...(slotId ? { slotId } : {}),
      label: slotId ? label : `${label} #${index + 1}`,
    });
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleSelectImage}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleSelectImage(e);
        }
      }}
      title="Click to upload, replace, or crop photo"
      className={`${className} group relative cursor-pointer transition-all duration-150 ${
        isSelected
          ? 'ring-2 ring-[#D96C83] ring-offset-2'
          : 'hover:ring-2 hover:ring-[#D96C83]/50'
      }`}
    >
      {children}
      <div
        className={`pointer-events-none absolute inset-0 flex items-center justify-center bg-black/30 transition-opacity rounded-inherit ${
          isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
        }`}
      >
        <span className="px-3 py-1.5 rounded-full bg-white/95 text-[#25221F] text-[11px] font-semibold shadow-sm">
          {isSelected ? 'Editing Photo' : 'Edit Photo'}
        </span>
      </div>
    </div>
  );
}

/**
 * EditableSection
 * Wraps a list/timeline/open-when section so clicking it opens its contextual editor.
 */
export function EditableSection({
  fieldKey,
  label,
  className = '',
  children,
}) {
  const { isEditable, selectedElement, selectElement } = useStudioEdit();

  if (!isEditable) {
    return <div className={className}>{children}</div>;
  }

  const isSelected = selectedElement?.type === 'section' && selectedElement?.key === fieldKey;

  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        selectElement({
          type: 'section',
          key: fieldKey,
          label: label || fieldKey,
        });
      }}
      className={`${className} relative cursor-pointer rounded-2xl transition-all duration-150 ${
        isSelected
          ? 'ring-2 ring-[#D96C83] ring-offset-2'
          : 'hover:outline hover:outline-2 hover:outline-dashed hover:outline-[#D96C83]/45 hover:outline-offset-4'
      }`}
    >
      {children}
    </div>
  );
}

export default StudioEditContext;
