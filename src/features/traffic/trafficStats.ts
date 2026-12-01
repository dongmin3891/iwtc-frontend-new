import * as yup from 'yup';

export type AvailableTrafficStats = {
    status: 'available';
    todayVisits: number;
    lastThirtyDaysVisits: number;
    totalVisits: number | null;
    totalSince: string | null;
    checkedAt: string;
};

export type UnavailableTrafficStats = {
    status: 'unavailable';
    checkedAt: string;
};

export type PublicTrafficStats = AvailableTrafficStats | UnavailableTrafficStats;

const checkedAtSchema = yup
    .string()
    .required()
    .test('iso-date', 'checkedAt must be an ISO date', (value) => {
        if (!value) return false;

        const parsed = new Date(value);
        return Number.isFinite(parsed.getTime()) && parsed.toISOString() === value;
    });

const visitCountSchema = yup.number().integer().min(0).max(Number.MAX_SAFE_INTEGER);

const visitDateSchema = yup
    .string()
    .nullable()
    .defined()
    .test('calendar-date', 'totalSince must be a calendar date', (value) => {
        if (value === null) return true;
        if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

        const date = new Date(`${value}T00:00:00.000Z`);
        return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
    });

const availableTrafficStatsSchema: yup.ObjectSchema<AvailableTrafficStats> = yup
    .object({
        status: yup.mixed<'available'>().oneOf(['available']).required(),
        todayVisits: visitCountSchema.required(),
        lastThirtyDaysVisits: visitCountSchema.required(),
        totalVisits: visitCountSchema.nullable().defined(),
        totalSince: visitDateSchema,
        checkedAt: checkedAtSchema,
    })
    .required()
    .noUnknown()
    .test('cumulative-pair', 'Cumulative visits and start date must be available together', (value) =>
        (value.totalVisits === null) === (value.totalSince === null)
    );

const unavailableTrafficStatsSchema: yup.ObjectSchema<UnavailableTrafficStats> = yup
    .object({
        status: yup.mixed<'unavailable'>().oneOf(['unavailable']).required(),
        checkedAt: checkedAtSchema,
    })
    .required()
    .noUnknown();

export function parsePublicTrafficStats(value: unknown): PublicTrafficStats {
    if (!value || typeof value !== 'object' || !('status' in value)) {
        throw new Error('Traffic response has an invalid status');
    }

    const schema =
        value.status === 'available' ? availableTrafficStatsSchema : unavailableTrafficStatsSchema;

    return schema.validateSync(value, { abortEarly: false, strict: true });
}
