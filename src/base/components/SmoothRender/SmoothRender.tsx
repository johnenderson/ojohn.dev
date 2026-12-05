'use client';

import {
  Children,
  ReactElement,
  ReactNode,
  createElement,
  isValidElement,
} from 'react';

interface SmoothRenderPropTypes {
  children: ReactElement[];
}

interface SmoothRenderElementPropTypes {
  children: ReactElement;
}

const HTML_ATTR_MAP: Record<string, string> = {
  class: 'className',
  allowfullscreen: 'allowFullScreen',
  crossorigin: 'crossOrigin',
  tabindex: 'tabIndex',
  readonly: 'readOnly',
  maxlength: 'maxLength',
  minlength: 'minLength',
  autocomplete: 'autoComplete',
  autofocus: 'autoFocus',
  autoplay: 'autoPlay',
  enctype: 'encType',
  usemap: 'useMap',
};

const BOOLEAN_STRING_ATTRS = new Set([
  'controls',
  'autoplay',
  'muted',
  'loop',
  'allowfullscreen',
  'allowFullScreen',
  'disabled',
  'checked',
  'selected',
  'multiple',
]);

function normalizeProps(
  props: Record<string, unknown> | null | undefined,
): Record<string, unknown> {
  if (!props) return {};
  const normalized: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    const newKey = HTML_ATTR_MAP[key] ?? key;
    const newValue =
      BOOLEAN_STRING_ATTRS.has(key) && value === 'true' ? true : value;
    normalized[newKey] = newValue;
  }
  return normalized;
}

function normalizeElement(node: ReactNode): ReactNode {
  if (!isValidElement(node)) return node;
  if (typeof node.type !== 'string') return node;

  const props = (node.props ?? {}) as Record<string, unknown>;
  const normalizedProps = normalizeProps(props);

  if (props.children != null) {
    normalizedProps.children = Children.map(
      props.children as ReactNode,
      normalizeElement,
    );
  }

  return createElement(node.type as string, normalizedProps);
}

/**
 * Wraps each top-level MDX block in a <div> and normalizes raw HTML attrs.
 *
 * It used to hide every block until it scrolled into view and then fade it in
 * (0.6s + delay). Reading while scrolling meant staring at blank or half-faded
 * paragraphs, so the article body now renders immediately; the page-level
 * AnimationLayout still gives the initial entrance.
 */
const SmoothRenderElement = ({ children }: SmoothRenderElementPropTypes) => (
  // Normalize HTML attrs (class→className, allowfullscreen→allowFullScreen,
  // etc.). Heading ids are left as-is: they come from rehype-slug
  // (github-slugger) in MDXServer, the same slugger the TOC, heading anchors
  // and the section-reactions whitelist rely on. Recomputing them here
  // diverged on accents and caused hydration mismatches.
  <div>{normalizeElement(children)}</div>
);

export const SmoothRender = ({ children }: SmoothRenderPropTypes) =>
  children.map((child, id) => (
    <SmoothRenderElement key={child.key ?? id}>{child}</SmoothRenderElement>
  ));
