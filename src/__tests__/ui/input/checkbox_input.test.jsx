import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';

import CheckboxInput from 'ui/input/checkbox_input';

const defaultProps = {
  lockId: 'lock-id',
  name: 'terms',
  placeholder: 'plain placeholder',
  checked: 'false',
  isValid: true
};

const renderCheckbox = (props = {}) =>
  render(<CheckboxInput {...defaultProps} {...props} />);

describe('CheckboxInput', () => {
  it('renders the plain text placeholder when placeholderHTML is not provided', () => {
    const { container } = renderCheckbox();
    expect(container.querySelector('span').textContent).toBe('plain placeholder');
  });

  it('renders safe HTML from placeholderHTML', () => {
    const { container } = renderCheckbox({
      placeholderHTML: '<b>I agree</b> to the <a href="https://example.com/terms">terms</a>'
    });
    expect(container.querySelector('b').textContent).toBe('I agree');
    expect(container.querySelector('a').getAttribute('href')).toBe('https://example.com/terms');
  });

  it('prefers placeholderHTML over placeholder', () => {
    const { container } = renderCheckbox({ placeholderHTML: '<i>html</i>' });
    expect(container.querySelector('i').textContent).toBe('html');
    expect(container.textContent).not.toContain('plain placeholder');
  });

  it('strips event handler attributes from placeholderHTML', () => {
    const { container } = renderCheckbox({
      placeholderHTML: '<img src="x" onerror="window.__xss = true"><a href="https://example.com" onclick="window.__xss = true">link</a>'
    });
    expect(container.querySelector('img').hasAttribute('onerror')).toBe(false);
    expect(container.querySelector('a').hasAttribute('onclick')).toBe(false);
  });

  it('strips javascript: URLs from placeholderHTML', () => {
    const { container } = renderCheckbox({
      placeholderHTML: '<a href="javascript:window.__xss = true">link</a>'
    });
    expect(container.querySelector('a').hasAttribute('href')).toBe(false);
  });

  it('removes script and iframe elements from placeholderHTML', () => {
    const { container } = renderCheckbox({
      placeholderHTML: 'text<script>window.__xss = true</script><iframe src="https://example.com"></iframe>'
    });
    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('iframe')).toBeNull();
    expect(container.textContent).toContain('text');
  });

  it('calls onChange when toggled', () => {
    const onChange = jest.fn();
    renderCheckbox({ onChange });
    fireEvent.click(screen.getByRole('checkbox'));
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
