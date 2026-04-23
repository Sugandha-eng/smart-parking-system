/**
 * ============================================================
 * Smart Parking - Advanced Billing Engine
 * ============================================================
 *
 * PRICING RULES:
 * ─────────────────────────────────────────────────────────────
 * 1. BASE RATE (Standard hours: 10pm - 8am)
 *    - First hour:   ₹20
 *    - After that:   ₹10 per hour (capped per hour)
 *
 * 2. PEAK HOUR SURCHARGE (Applied per peak hour)
 *    - Morning peak: 8:00 AM - 11:00 AM  → 1.5x rate
 *    - Evening peak: 5:00 PM - 9:00 PM   → 1.5x rate
 *    - Example: ₹10 base → ₹15 during peak
 *
 * 3. OVERTIME PENALTY
 *    - Grace period: 30 minutes after booking end time
 *    - Penalty rate: 2x the standard hourly rate (₹20/hr)
 *    - Applied to every hour (or part thereof) of overtime
 * ─────────────────────────────────────────────────────────────
 */

const RATES = {
    FIRST_HOUR: 20,       // INR
    STANDARD_PER_HOUR: 10, // INR per subsequent hour
    PEAK_MULTIPLIER: 1.5,
    OVERTIME_RATE: 20,    // INR per hour (2x the standard rate)
    GRACE_PERIOD_MINS: 30
};

const PEAK_HOURS = [
    { start: 8, end: 11 },   // 8:00 AM – 11:00 AM
    { start: 17, end: 21 }   // 5:00 PM – 9:00 PM
];

/**
 * Checks if a given hour of the day falls within peak hours.
 * @param {number} hour - Integer hour in 24-hr format (0-23)
 * @returns {boolean}
 */
const isPeakHour = (hour) => {
    return PEAK_HOURS.some(({ start, end }) => hour >= start && hour < end);
};

/**
 * Breaks a time range into individual 1-hour slots and computes the cost
 * for each, applying the base rate or the peak multiplier as appropriate.
 *
 * @param {Date} startTime
 * @param {Date} endTime
 * @param {boolean} isFirstSegment - Whether the base "first hour = ₹20" rule applies
 * @returns {Object} { charge, hoursCount }
 */
const computeSegmentCharge = (startTime, endTime, isFirstSegment) => {
    const diffMs = endTime - startTime;
    const totalHours = Math.ceil(diffMs / (1000 * 60 * 60));
    let charge = 0;
    let isFirst = isFirstSegment;

    for (let i = 0; i < totalHours; i++) {
        // Get the hour of the day for this time slice
        const sliceStart = new Date(startTime.getTime() + i * 60 * 60 * 1000);
        const hourOfDay = sliceStart.getHours();

        let baseRate = isFirst ? RATES.FIRST_HOUR : RATES.STANDARD_PER_HOUR;
        isFirst = false; // Only the very first hour gets the special rate

        // Apply peak hour multiplier if applicable
        const multiplier = isPeakHour(hourOfDay) ? RATES.PEAK_MULTIPLIER : 1;
        charge += baseRate * multiplier;
    }

    return { charge, hoursCount: totalHours };
};

/**
 * Main billing function. Calculates the total parking fee.
 *
 * @param {Date} entryTime    - Actual physical entry time (from EntryExitLogs)
 * @param {Date} exitTime     - Actual physical exit time
 * @param {Date} bookingEnd   - Originally booked end time
 * @returns {Object} Full breakdown of the bill
 */
const calculateParkingFee = (entryTime, exitTime, bookingEnd) => {
    const breakdown = [];
    let totalAmount = 0;

    // ── STEP 1: Determine the "normal" session end ──────────────────────────
    // The normal session is up to the booked end time (or exit if exited early)
    const normalSessionEnd = exitTime <= bookingEnd ? exitTime : bookingEnd;

    // ── STEP 2: Calculate normal session charge ─────────────────────────────
    if (normalSessionEnd > entryTime) {
        const { charge, hoursCount } = computeSegmentCharge(entryTime, normalSessionEnd, true);
        breakdown.push({
            type: 'Normal Session',
            hours: hoursCount,
            charge: parseFloat(charge.toFixed(2))
        });
        totalAmount += charge;
    }

    // ── STEP 3: Calculate overtime penalty ─────────────────────────────────
    // Overtime starts after the grace period past the booked end time
    if (exitTime > bookingEnd) {
        const overtimeMs = exitTime - bookingEnd;
        const graceMs = RATES.GRACE_PERIOD_MINS * 60 * 1000;

        if (overtimeMs > graceMs) {
            // Chargeable overtime is after the grace period
            const chargeableOvertimeStart = new Date(bookingEnd.getTime() + graceMs);
            const overtimeHours = Math.ceil((exitTime - chargeableOvertimeStart) / (1000 * 60 * 60));
            const overtimeCharge = overtimeHours * RATES.OVERTIME_RATE;

            breakdown.push({
                type: `Overtime Penalty (after ${RATES.GRACE_PERIOD_MINS}-min grace)`,
                hours: overtimeHours,
                ratePerHour: RATES.OVERTIME_RATE,
                charge: parseFloat(overtimeCharge.toFixed(2))
            });
            totalAmount += overtimeCharge;
        } else {
            breakdown.push({
                type: 'Within Grace Period',
                hours: 0,
                charge: 0
            });
        }
    }

    return {
        totalAmount: parseFloat(totalAmount.toFixed(2)),
        breakdown,
        rates: {
            base: `₹${RATES.FIRST_HOUR} (1st hr), ₹${RATES.STANDARD_PER_HOUR}/hr after`,
            peakSurcharge: `${((RATES.PEAK_MULTIPLIER - 1) * 100)}% extra during peak hours`,
            overtimePenalty: `₹${RATES.OVERTIME_RATE}/hr after ${RATES.GRACE_PERIOD_MINS}-min grace`
        }
    };
};

module.exports = { calculateParkingFee, isPeakHour, RATES, PEAK_HOURS };
