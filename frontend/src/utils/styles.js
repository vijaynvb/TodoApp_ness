const BUTTON_BASE =
  'inline-block rounded-md border px-4 py-2 text-sm font-medium focus-visible:outline-2 ' +
  'focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-50';

const BUTTON_VARIANTS = {
  primary: 'border-brand bg-brand text-on-brand',
  secondary: 'border-line bg-panel text-ink',
  danger: 'border-danger bg-panel text-danger',
};

export const buttonClass = (variant = 'primary') => `${BUTTON_BASE} ${BUTTON_VARIANTS[variant]}`;

export const PANEL_CLASS = 'rounded-lg border border-line bg-panel p-4 sm:p-6';
export const CONTROL_CLASS = 'mt-1 block w-full rounded-md border border-line bg-panel px-3 py-2';
export const LINK_CLASS = 'text-brand underline';
export const HEADING_CLASS = 'text-2xl font-semibold';
