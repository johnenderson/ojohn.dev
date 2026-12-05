'use client';

import {
  Children,
  ReactElement,
  ReactNode,
  createElement,
  isValidElement,
  useEffect,
  useState,
} from 'react';

import { useInView } from 'react-intersection-observer';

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

const SmoothRenderElement = ({ children }: SmoothRenderElementPropTypes) => {
  const [render, setRender] = useState(false);
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  useEffect(() => {
    if (inView) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setRender(true);
    }
  }, [inView]);

  // Normalize HTML attrs (class→className, allowfullscreen→allowFullScreen, etc.)
  // Don't touch className — opacity lives on the wrapper. Heading ids are
  // left as-is: they come from rehype-slug (github-slugger) in MDXServer, the
  // same slugger the TOC, heading anchors and the section-reactions whitelist
  // rely on. Recomputing them here diverged on accents and caused hydration
  // mismatches.
  const normalized = normalizeElement(children);

  return (
    <>
      <div ref={ref} style={{ minHeight: '0px', visibility: 'hidden' }} />
      <div
        className={[
          'transition-opacity ease-linear duration-[0.6s] delay-[0.124927s]',
          render ? 'opacity-100' : 'opacity-0',
        ].join(' ')}
      >
        {normalized}
      </div>
    </>
  );
};

export const SmoothRender = ({ children }: SmoothRenderPropTypes) =>
  children.map((child, id) => (
    <SmoothRenderElement key={child.key ?? id}>{child}</SmoothRenderElement>
  ));
