import type { TFunction } from 'i18next';

const STATUS_LABEL_KEYS: Record<string, string> = {
  open: 'adminVendorLiveChat.filterOpen',
  in_progress: 'adminVendorLiveChat.filterInProgress',
  resolved: 'adminVendorLiveChat.filterResolved',
  closed: 'adminVendorLiveChat.filterClosed',
};

export function normalizeSupportChatStatus(status: string | undefined | null): string {
  const raw = (status || '').trim().toLowerCase();
  if (raw === 'in progress') return 'in_progress';
  return raw.replace(/\s+/g, '_');
}

/** Localized badge label for vendor support chat session status (ignores English API `status_label`). */
export function getAdminVendorLiveChatStatusLabel(
  status: string | undefined | null,
  t: TFunction
): string {
  const normalized = normalizeSupportChatStatus(status);
  const labelKey = STATUS_LABEL_KEYS[normalized];
  if (labelKey) return t(labelKey);
  const trimmed = (status || '').trim();
  if (trimmed) return trimmed;
  return t('adminVendorLiveChat.filterOpen');
}