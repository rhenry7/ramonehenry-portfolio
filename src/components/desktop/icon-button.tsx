"use client";

import { useRef } from "react";
import { Icon, type IconName } from "./icons";

/**
 * A desktop / folder icon. With a mouse: click selects, double-click opens.
 * Touch taps and the Enter key open right away. With `href`, it's a link that
 * opens in a new tab.
 */
export function IconButton({
  icon,
  label,
  hint,
  selected,
  onSelect,
  onOpen,
  href,
  wide = false,
  openOnClick = false,
}: {
  icon: IconName;
  label: string;
  hint?: string;
  selected: boolean;
  onSelect: () => void;
  onOpen?: () => void;
  href?: string;
  wide?: boolean;
  /** Open with a single click (no double-click needed). */
  openOnClick?: boolean;
}) {
  const pointer = useRef<string>("mouse");
  const className = `icon ${wide ? "w-[100px]" : ""}`;
  const body = (
    <>
      <Icon name={icon} size={37} />
      <span className={`icon-label ${selected ? "" : "line-clamp-3"}`}>{label}</span>
    </>
  );

  if (href) {
    return (
      <a
        className={className}
        href={href}
        target="_blank"
        rel="noopener"
        title={hint}
        data-selected={selected}
        draggable={false}
        onPointerDown={onSelect}
      >
        {body}
      </a>
    );
  }

  return (
    <button
      type="button"
      className={className}
      title={hint}
      data-selected={selected}
      onPointerDown={(e) => {
        pointer.current = e.pointerType;
      }}
      onClick={(e) => {
        // detail 0 = keyboard; touch has no double-click; a second click on a
        // selected icon is the double-click.
        if (openOnClick || e.detail === 0 || pointer.current !== "mouse" || selected || e.detail > 1) onOpen?.();
        else onSelect();
      }}
    >
      {body}
    </button>
  );
}
