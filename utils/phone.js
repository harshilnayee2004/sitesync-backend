const normalizePhone = (value, defaultCountryCode = '+91') => {
    const raw = String(value || '').trim();
    if (!raw) return '';

    if (raw.startsWith('+')) {
        return `+${raw.slice(1).replace(/\D/g, '')}`;
    }

    const digits = raw.replace(/\D/g, '');
    if (!digits) return '';
    if (digits.length === 10) return `${defaultCountryCode}${digits}`;
    if (digits.startsWith('91') && digits.length === 12) return `+${digits}`;
    return `+${digits}`;
};

module.exports = { normalizePhone };
