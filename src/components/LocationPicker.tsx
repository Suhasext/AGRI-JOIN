import { useState } from 'react';
import { PLACES, label } from '../data/catalog';
import type { PlaceSelection } from '../data/types';
import { useT, type MessageKey } from '../i18n';
import { PickerField } from './Picker';
import { Icon } from './Icon';

const GPS_VALUE = '__gps__';

interface LocationPickerProps {
  label: string;
  value: PlaceSelection | null;
  onChange: (value: PlaceSelection) => void;
  error?: MessageKey;
  hint?: string;
}

/**
 * Location selection per PRD FR-02: permission is requested only when the user taps
 * "Use my current location"; the pilot-area list is always available as the manual alternative.
 */
export function LocationPicker({ label: fieldLabel, value, onChange, error, hint }: LocationPickerProps) {
  const { t, lang } = useT();
  const [status, setStatus] = useState<'idle' | 'locating' | 'denied' | 'unavailable'>('idle');

  const options: { value: string; label: string; hint?: string }[] = PLACES.map((p) => ({ value: p.id, label: label(p, lang), hint: label(p.district, lang) }));
  if (value?.source === 'gps') options.unshift({ value: GPS_VALUE, label: t('location.current') });

  const useCurrent = () => {
    if (!('geolocation' in navigator)) {
      setStatus('unavailable');
      return;
    }
    setStatus('locating');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setStatus('idle');
        onChange({
          source: 'gps',
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracyM: Math.round(pos.coords.accuracy),
          district: '',
        });
      },
      (err) => setStatus(err.code === err.PERMISSION_DENIED ? 'denied' : 'unavailable'),
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 300000 },
    );
  };

  return (
    <div className="stack" style={{ gap: 8 }}>
      <PickerField
        label={fieldLabel}
        icon="pin"
        value={value ? (value.source === 'gps' ? GPS_VALUE : (value.placeId ?? '')) : ''}
        placeholder={t('location.placeholder')}
        options={options}
        error={error}
        hint={hint ?? t('location.pilotArea')}
        onChange={(id) => {
          const place = PLACES.find((p) => p.id === id);
          if (place) onChange({ source: 'list', placeId: place.id, lat: place.lat, lng: place.lng, district: place.district.id });
        }}
      />
      <button type="button" className="btn btn--ghost" onClick={useCurrent} disabled={status === 'locating'} style={{ alignSelf: 'flex-start', paddingLeft: 0 }}>
        <Icon name="direction" size={16} />
        {status === 'locating' ? t('location.locating') : t('location.useCurrent')}
      </button>
      <div role="status" aria-live="polite">
        {status === 'denied' && <p className="form-alert form-alert--error">{t('location.denied')}</p>}
        {status === 'unavailable' && <p className="form-alert form-alert--error">{t('location.unavailable')}</p>}
        {status === 'idle' && value?.source === 'gps' && (
          <p className="field__hint">{t('location.gpsSet', { acc: value.accuracyM ?? '?' })}</p>
        )}
      </div>
    </div>
  );
}
