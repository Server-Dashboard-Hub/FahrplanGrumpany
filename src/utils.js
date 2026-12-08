import { FLAG_LIST, MONTH_NAMES } from './constants';

export const resolveMediaUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) return url;
    const cleanUrl = url.startsWith('/') ? url.slice(1) : url;
    const base = import.meta.env.BASE_URL || '/';
    return base.endsWith('/') ? `${base}${cleanUrl}` : `${base}/${cleanUrl}`;
};

export function getDriverFontClass(driverName) {
    if (driverName === "TABI") return "font-['Neucha']";
    if (driverName === "POKI") return "font-['Kulim_Park'] font-bold";
    if (driverName === "X" || driverName === "URLAUB") return "font-jost";
    return "font-sans";
}

export function getDynamicFontSize(text) {
    if (!text) return 'text-xs sm:text-sm leading-snug py-0.5';
    const len = text.length;
    if (len > 30) return 'text-[9px] leading-snug tracking-tighter py-0.5';
    if (len > 24) return 'text-[10px] leading-snug tracking-tight py-0.5';
    if (len > 18) return 'text-[11px] leading-snug tracking-tight py-0.5';
    if (len > 14) return 'text-xs leading-snug py-0.5';
    return 'text-xs sm:text-sm leading-snug py-0.5';
}

export function getCitySizeClass(cityText) {
    const len = cityText ? cityText.length : 0;
    if (len > 42) return 'text-[11px] leading-tight';
    if (len > 36) return 'text-[12px] leading-tight';
    if (len > 30) return 'text-[13px] leading-tight';
    if (len > 24) return 'text-[15px] leading-tight';
    if (len > 18) return 'text-[17px] leading-tight';
    if (len > 13) return 'text-[19px] leading-tight';
    return 'text-lg sm:text-xl leading-tight font-black';
}

export function getDynamicDoubleRouteFontSize(cityText1, cityText2) {
    const maxLen = Math.max(cityText1 ? cityText1.length : 0, cityText2 ? cityText2.length : 0);
    if (maxLen > 30) return 'text-[9px] leading-tight';
    if (maxLen > 24) return 'text-[10px] leading-tight';
    if (maxLen > 20) return 'text-[11px] leading-tight';
    if (maxLen > 16) return 'text-[12px] leading-tight';
    if (maxLen > 12) return 'text-[14px] leading-tight';
    return 'text-sm sm:text-base leading-tight font-black';
}

export function getISOWeek(date) {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
}

export function generateCalendarYear(year) {
    const months = [];
    for (let m = 0; m < 12; m++) {
        const firstDay = new Date(year, m, 1);
        const lastDay = new Date(year, m + 1, 0);

        const monthWeeks = [];
        let currDate = new Date(firstDay);
        let dayOfWeek = currDate.getDay() || 7;
        currDate.setDate(currDate.getDate() - (dayOfWeek - 1));

        while (currDate <= lastDay) {
            let kwCounter = getISOWeek(currDate);
            const weekDays = [];
            let tempDate = new Date(currDate);

            for (let d = 0; d < 7; d++) {
                const dateStr = `${String(tempDate.getDate()).padStart(2, '0')}.${String(tempDate.getMonth() + 1).padStart(2, '0')}.`;
                const isoStr = `${tempDate.getFullYear()}-${String(tempDate.getMonth() + 1).padStart(2, '0')}-${String(tempDate.getDate()).padStart(2, '0')}`;

                weekDays.push({
                    date: dateStr,
                    fullDate: isoStr,
                    dayNum: tempDate.getDate(),
                    monthIdx: tempDate.getMonth(),
                    isFrei: false,
                    freiType: "FREI",
                    startCity: "", startFlag: "", destCity: "", destFlag: "",
                    durationHours: "", durationMins: "", cargo: "", startComp: "", destComp: "",
                    customFont: "", customFontColor: "auto", dayEmoji: "", dayHeaderImage: "", dayNote: "",
                    route1Badge: "", route2Badge: "",
                    isConvoy: false,
                    convoyUrl: "", convoyRouteImg: "", convoyServer: "", convoyMeetup: "", convoyDeparture: "",
                    isDoubleRoute: false,
                    startCity2: "", startFlag2: "", destCity2: "", destFlag2: "",
                    durationHours2: "", durationMins2: "", cargo2: "", startComp2: "", destComp2: "",
                    isOtherMonth: tempDate.getMonth() !== m
                });

                tempDate.setDate(tempDate.getDate() + 1);
            }

            monthWeeks.push({
                kwNumber: kwCounter,
                driverLeft: "OFFEN",
                driverRight: "OFFEN",
                weekFont: "font-sans",
                topBanners: [],
                bottomBanners: [],
                days: weekDays
            });

            currDate.setDate(currDate.getDate() + 7);
        }

        monthWeeks.forEach(w => {
            w.days.forEach(d => {
                if (d.fullDate) {
                    const [, mm] = d.fullDate.split('-');
                    d.monthIdx = parseInt(mm, 10) - 1;
                    d.isOtherMonth = d.monthIdx !== m;
                }
            });
        });

        // Markiere Wochen, die keine echten Tage in diesem Monat haben (Geister-Wochen)
        monthWeeks.forEach(w => {
            const hasRealDay = w.days.some(d => !d.isOtherMonth);
            if (!hasRealDay) w.isGhostWeek = true;
        });

        months.push({
            monthIdx: m,
            monthName: MONTH_NAMES[m],
            monthImage: "",
            monthBgImage: "",
            weeks: monthWeeks,
            vormonatUeberstunden: "00:00:00"
        });
    }
    return months;
}

export function repairYear(yearNum, existingYearData, globalDayDataMap, globalMonthImagesMap, globalMonthBgImagesMap) {
    const freshYear = generateCalendarYear(yearNum);

    freshYear.forEach((m, mIdx) => {
        if (globalMonthImagesMap && globalMonthImagesMap.has(mIdx)) {
            m.monthImage = globalMonthImagesMap.get(mIdx);
        } else if (existingYearData && existingYearData[mIdx] && existingYearData[mIdx].monthImage) {
            m.monthImage = existingYearData[mIdx].monthImage;
        }

        if (globalMonthBgImagesMap && globalMonthBgImagesMap.has(mIdx)) {
            m.monthBgImage = globalMonthBgImagesMap.get(mIdx);
        } else if (existingYearData && existingYearData[mIdx] && existingYearData[mIdx].monthBgImage) {
            m.monthBgImage = existingYearData[mIdx].monthBgImage;
        }

        if (existingYearData && existingYearData[mIdx]) {
            if (existingYearData[mIdx].vormonatUeberstunden) {
                m.vormonatUeberstunden = existingYearData[mIdx].vormonatUeberstunden;
            }
        }

        m.weeks.forEach((w, wIdx) => {
            const existingWeek = existingYearData?.[mIdx]?.weeks?.[wIdx];
            if (existingWeek) {
                if (existingWeek.driverLeft) w.driverLeft = existingWeek.driverLeft;
                if (existingWeek.driverRight) w.driverRight = existingWeek.driverRight;
                if (existingWeek.weekFont) w.weekFont = existingWeek.weekFont;
                if (existingWeek.topBanners) w.topBanners = existingWeek.topBanners;
                if (existingWeek.bottomBanners) w.bottomBanners = existingWeek.bottomBanners;
            }

            w.days.forEach((d, dIdx) => {
                const savedDayFromMap = globalDayDataMap ? globalDayDataMap.get(d.fullDate) : null;
                const savedDayFromExisting = existingWeek?.days?.[dIdx];
                const savedDay = savedDayFromMap || savedDayFromExisting;

                if (savedDay) {
                    d.isFrei = !!savedDay.isFrei;
                    d.freiType = savedDay.freiType || "FREI";
                    d.startCity = savedDay.startCity || "";
                    d.startFlag = savedDay.startFlag || "";
                    d.destCity = savedDay.destCity || "";
                    d.destFlag = savedDay.destFlag || "";
                    d.durationHours = savedDay.durationHours || "";
                    d.durationMins = savedDay.durationMins || "";
                    d.cargo = savedDay.cargo || "";
                    d.startComp = savedDay.startComp || "";
                    d.destComp = savedDay.destComp || "";
                    d.customFont = savedDay.customFont || "";
                    d.customFontColor = savedDay.customFontColor || "auto";
                    d.dayEmoji = savedDay.dayEmoji || "";
                    d.dayHeaderImage = savedDay.dayHeaderImage || "";
                    d.dayNote = savedDay.dayNote || "";
                    d.route1Badge = savedDay.route1Badge || "";
                    d.route2Badge = savedDay.route2Badge || "";
                    d.isConvoy = !!savedDay.isConvoy;
                    d.convoyUrl = savedDay.convoyUrl || "";
                    d.convoyRouteImg = savedDay.convoyRouteImg || "";
                    d.convoyServer = savedDay.convoyServer || "";
                    d.convoyMeetup = savedDay.convoyMeetup || "";
                    d.convoyDeparture = savedDay.convoyDeparture || "";
                    d.isDoubleRoute = !!savedDay.isDoubleRoute;
                    d.startCity2 = savedDay.startCity2 || "";
                    d.startFlag2 = savedDay.startFlag2 || "";
                    d.destCity2 = savedDay.destCity2 || "";
                    d.destFlag2 = savedDay.destFlag2 || "";
                    d.durationHours2 = savedDay.durationHours2 || "";
                    d.durationMins2 = savedDay.durationMins2 || "";
                    d.cargo2 = savedDay.cargo2 || "";
                    d.startComp2 = savedDay.startComp2 || "";
                    d.destComp2 = savedDay.destComp2 || "";
                }
            });

            w.days.forEach(d => {
                if (d.fullDate) {
                    const [, mm] = d.fullDate.split('-');
                    d.monthIdx = parseInt(mm, 10) - 1;
                    d.isOtherMonth = d.monthIdx !== mIdx;
                }
            });
        });
    });

    // Markiere Wochen, die keine echten Tage in diesem Monat haben (Geister-Wochen)
    freshYear.forEach(m => {
        m.weeks.forEach(w => {
            const hasRealDay = w.days.some(d => !d.isOtherMonth);
            if (!hasRealDay) w.isGhostWeek = true;
        });
    });

    return freshYear;
}

export function parseTimeToMins(hStr, mStr) {
    const h = parseInt(hStr, 10) || 0;
    const m = parseInt(mStr, 10) || 0;
    return h * 60 + m;
}

export function parseHHMMSS2Mins(timeStr) {
    if (!timeStr) return 0;
    const isNeg = timeStr.trim().startsWith('-');
    const cleanStr = timeStr.replace('-', '').trim();
    const parts = cleanStr.split(':');
    const h = parseInt(parts[0], 10) || 0;
    const m = parseInt(parts[1], 10) || 0;
    const total = h * 60 + m;
    return isNeg ? -total : total;
}

export function formatMinsToHHMMSS(totalMins) {
    const isNeg = totalMins < 0;
    const abs = Math.abs(totalMins);
    const h = Math.floor(abs / 60);
    const m = abs % 60;
    const str = `${h}:${String(m).padStart(2, '0')}:00`;
    return isNeg ? `-${str}` : str;
}

export function parseRouteText(text, allCompanies = []) {
    const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    if (lines.length === 0) return null;

    let startFlag = "", startCity = "";
    let destFlag = "", destCity = "";
    let durationHours = "", durationMins = "";
    let cargo = "";
    let startComp = "", destComp = "";

    const extractFlagAndCity = (str) => {
        let foundFlag = "";
        let cleanCity = str;
        for (let item of FLAG_LIST) {
            if (str.includes(item.flag)) {
                foundFlag = item.flag;
                cleanCity = str.replaceAll(item.flag, '').trim();
                break;
            }
        }
        if (!foundFlag) {
            const match = str.match(/[\uD83C][\uDDE6-\uDDFF][\uD83C][\uDDE6-\uDDFF]/g);
            if (match && match.length > 0) {
                foundFlag = match[0];
                cleanCity = str.replace(/[\uD83C][\uDDE6-\uDDFF][\uD83C][\uDDE6-\uDDFF]/g, '').trim();
            }
        }
        return { flag: foundFlag, city: cleanCity };
    };

    const parsedLines = [];
    lines.forEach(line => {
        if (/^\d{1,2}\.\d{1,2}\.?$/.test(line)) return;
        if (line === "--" || line === "⮛" || line === "➔" || line === "->") return;
        parsedLines.push(line);
    });

    if (parsedLines.length > 0) {
        const res = extractFlagAndCity(parsedLines[0]);
        startFlag = res.flag;
        startCity = res.city;
    }

    if (parsedLines.length > 1) {
        const res = extractFlagAndCity(parsedLines[1]);
        destFlag = res.flag;
        destCity = res.city;
    }

    let currentIdx = 2;
    if (parsedLines[currentIdx] && (parsedLines[currentIdx].includes('⏱') || parsedLines[currentIdx].toLowerCase().includes('min') || parsedLines[currentIdx].toLowerCase().includes('std') || parsedLines[currentIdx].includes('h'))) {
        const timeStr = parsedLines[currentIdx].replace('⏱', '').trim();
        const hMatch = timeStr.match(/(\d+)\s*(h|std)/i);
        const mMatch = timeStr.match(/(\d+)\s*(m|min)/i);
        if (hMatch) durationHours = hMatch[1];
        if (mMatch) durationMins = mMatch[1];
        if (!hMatch && !mMatch) {
            const numMatch = timeStr.match(/(\d+)/);
            if (numMatch) durationMins = numMatch[1];
        }
        currentIdx++;
    }

    if (parsedLines[currentIdx]) { cargo = parsedLines[currentIdx]; currentIdx++; }

    if (parsedLines[currentIdx]) {
        const compLine = parsedLines[currentIdx];
        let matchedStart = "";
        let matchedDest = "";
        allCompanies.forEach(comp => {
            if (compLine.startsWith(comp)) matchedStart = comp;
            if (compLine.endsWith(comp)) matchedDest = comp;
        });
        if (matchedStart && matchedDest) {
            startComp = matchedStart;
            destComp = matchedDest;
        } else {
            const parts = compLine.split(/\s+/);
            if (parts.length >= 2) {
                startComp = parts[0];
                destComp = parts.slice(1).join(' ');
            } else {
                startComp = compLine;
            }
        }
    }

    return { startFlag, startCity, destFlag, destCity, durationHours, durationMins, cargo, startComp, destComp };
}

export function getMonthPositionData(pageY) {
    for (let m = 0; m < 12; m++) {
        const el = document.getElementById(`month-sec-${m}`);
        if (el) {
            const top = el.offsetTop;
            const height = el.offsetHeight;
            if (pageY >= top && pageY <= top + height) {
                return { monthIdx: m, offsetY: pageY - top };
            }
        }
    }
    const decEl = document.getElementById('month-sec-11');
    if (decEl && pageY > decEl.offsetTop + decEl.offsetHeight) {
        return { monthIdx: 11, offsetY: pageY - decEl.offsetTop };
    }
    return { monthIdx: 0, offsetY: Math.max(0, pageY - (document.getElementById('month-sec-0')?.offsetTop || 0)) };
}

export function calculateAbsoluteYFromMonth(monthIdx, offsetY) {
    const el = document.getElementById(`month-sec-${monthIdx}`);
    if (el) return el.offsetTop + offsetY;
    return offsetY;
}

export function isFridayThe13th(fullDate) {
    if (!fullDate) return false;
    const [y, m, d] = fullDate.split('-').map(Number);
    if (d !== 13) return false;
    const date = new Date(y, m - 1, d);
    return date.getDay() === 5;
}

export function isEtsAnniversary(fullDate) {
    if (!fullDate) return false;
    return fullDate.endsWith('-03-09');
}