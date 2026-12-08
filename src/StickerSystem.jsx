import React, { useState, useEffect, useRef } from 'react';
import { resolveMediaUrl, getMonthPositionData, calculateAbsoluteYFromMonth } from './utils';

export const firstSrc = (item) => {
    if (typeof item === 'string') return item;
    if (item && item.src) return item.src;
    if (item && Array.isArray(item.sources) && item.sources.length) return firstSrc(item.sources[0]);
    return '';
};

// Gewicht eines Elements = seine ursprüngliche Breite (alte Daten ohne Breite zählen gleich viel)
const weightOf = (item, horizontal) => {
    if (typeof item === 'string') return 1;
    if (typeof item.w === 'number') return item.w;
    if (Array.isArray(item.sources)) {
        const ws = item.sources.map(s => weightOf(s, item.direction === 'horizontal'));
        return item.direction === 'horizontal' ? ws.reduce((a, b) => a + b, 0) : Math.max(...ws);
    }
    return 1;
};

export function MergedView({ sources, direction }) {
    const horizontal = direction === 'horizontal';
    const weights = sources.map(s => weightOf(s, horizontal));
    const ref = horizontal ? weights.reduce((a, b) => a + b, 0) : Math.max(...weights);
    return (
        <div style={{ display: 'flex', flexDirection: horizontal ? 'row' : 'column', alignItems: 'flex-start', width: '100%' }}>
            {sources.map((item, i) => {
                const w = `${(weights[i] / (ref || 1)) * 100}%`;
                if (typeof item === 'string' || item.src) {
                    return <img key={i} src={resolveMediaUrl(typeof item === 'string' ? item : item.src)} alt="Merged GIF Element" className="h-auto object-contain pointer-events-none drop-shadow-2xl" style={{ width: w }} />;
                }
                return <div key={i} style={{ width: w }}><MergedView sources={item.sources || []} direction={item.direction} /></div>;
            })}
        </div>
    );
}

export function CropModal({ sticker, onSave, onClose }) {
    const crop = sticker.crop || { x: 0, y: 0, w: 100, h: 100 };
    const [box, setBox] = useState(crop);
    const [dragging, setDragging] = useState(null);
    const containerRef = useRef(null);
    const dragStart = useRef(null);

    const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

    const handleMouseDown = (e, handle) => {
        e.preventDefault();
        e.stopPropagation();
        setDragging(handle);
        dragStart.current = { mouseX: e.clientX, mouseY: e.clientY, box: { ...box } };
    };

    useEffect(() => {
        if (!dragging) return;
        const onMove = (e) => {
            const rect = containerRef.current?.getBoundingClientRect();
            if (!rect || !dragStart.current) return;
            const dx = ((e.clientX - dragStart.current.mouseX) / rect.width) * 100;
            const dy = ((e.clientY - dragStart.current.mouseY) / rect.height) * 100;
            const s = dragStart.current.box;
            let { x, y, w, h } = s;
            if (dragging === 'move') {
                x = clamp(s.x + dx, 0, 100 - s.w);
                y = clamp(s.y + dy, 0, 100 - s.h);
            } else {
                if (dragging.includes('e')) w = clamp(s.w + dx, 5, 100 - s.x);
                if (dragging.includes('s')) h = clamp(s.h + dy, 5, 100 - s.y);
                if (dragging.includes('w')) {
                    const nw = clamp(s.w - dx, 5, s.x + s.w);
                    x = s.x + (s.w - nw);
                    w = nw;
                }
                if (dragging.includes('n')) {
                    const nh = clamp(s.h - dy, 5, s.y + s.h);
                    y = s.y + (s.h - nh);
                    h = nh;
                }
            }
            setBox({ x, y, w, h });
        };
        const onUp = () => setDragging(null);
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
        return () => {
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onUp);
        };
    }, [dragging]);

    const src = sticker.isMergedGroup && sticker.sources?.[0] ? firstSrc(sticker.sources[0]) : sticker.src;

    return (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-[99999999] flex items-center justify-center p-4" onClick={onClose}>
            <div className="liquid-glass-card eurovision-popup w-full max-w-3xl p-5 border border-purple-500/50 shadow-2xl space-y-4" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center border-b border-white/10 pb-3">
                    <h3 className="text-lg font-black text-white uppercase flex items-center gap-2"><span>✂️</span> Bild zuschneiden</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-white w-8 h-8 flex items-center justify-center"><i className="fas fa-times"></i></button>
                </div>

                <div ref={containerRef} className="relative w-full bg-[#0a0b10] rounded-xl overflow-hidden select-none" style={{ height: '420px' }}>
                    <img src={resolveMediaUrl(src)} alt="crop" className="absolute inset-0 w-full h-full object-contain pointer-events-none" />
                    <div className="absolute pointer-events-none" style={{ left: `${box.x}%`, top: `${box.y}%`, width: `${box.w}%`, height: `${box.h}%`, boxShadow: '0 0 0 9999px rgba(0,0,0,0.65)', border: '2px solid #a855f7' }} />
                    <div className="absolute" style={{ left: `${box.x}%`, top: `${box.y}%`, width: `${box.w}%`, height: `${box.h}%`, backgroundImage: `url(${resolveMediaUrl(src)})`, backgroundSize: `${100 / (box.w / 100)}% ${100 / (box.h / 100)}%`, backgroundPosition: `${(box.x / (100 - box.w)) * 100}% ${(box.y / (100 - box.h)) * 100}%`, backgroundRepeat: 'no-repeat', cursor: 'move' }} onMouseDown={(e) => handleMouseDown(e, 'move')}>
                        {['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'].map((h) => {
                            const pos = { nw: 'top-0 left-0 -translate-x-1/2 -translate-y-1/2 cursor-nwse-resize', n: 'top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 cursor-ns-resize', ne: 'top-0 right-0 translate-x-1/2 -translate-y-1/2 cursor-nesw-resize', e: 'top-1/2 right-0 translate-x-1/2 -translate-y-1/2 cursor-ew-resize', se: 'bottom-0 right-0 translate-x-1/2 translate-y-1/2 cursor-nwse-resize', s: 'bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 cursor-ns-resize', sw: 'bottom-0 left-0 -translate-x-1/2 translate-y-1/2 cursor-nesw-resize', w: 'top-1/2 left-0 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize' }[h];
                            return <div key={h} onMouseDown={(e) => handleMouseDown(e, h)} className={`absolute w-3 h-3 bg-purple-500 border border-white rounded-sm ${pos}`} />;
                        })}
                    </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                    <button onClick={() => setBox({ x: 0, y: 0, w: 100, h: 100 })} className="btn-pop-ghost px-4 py-2 text-xs font-bold">Zurücksetzen</button>
                    <div className="flex gap-2">
                        <button onClick={onClose} className="btn-pop-ghost px-4 py-2 text-xs font-bold">Abbrechen</button>
                        <button onClick={() => onSave(box)} className="btn-pop-purple px-5 py-2 text-xs font-bold">Übernehmen</button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export function StickerEditorPanel({ sticker, yearList, activeYear, onClose, onUpdate, onDuplicate, onDelete, onOpenCrop }) {
    const [panelPos, setPanelPos] = useState({ x: null, y: null });
    const panelDrag = useRef(null);
    const panelRef = useRef(null);

    useEffect(() => {
        if (panelPos.x === null && panelRef.current) {
            const rect = panelRef.current.getBoundingClientRect();
            setPanelPos({ x: window.innerWidth - rect.width - 12, y: 80 });
        }
    }, [panelPos.x]);

    useEffect(() => {
        if (!panelDrag.current) return;
        const onMove = (e) => {
            const dx = e.clientX - panelDrag.current.startX;
            const dy = e.clientY - panelDrag.current.startY;
            const nx = Math.max(0, Math.min(window.innerWidth - 300, panelDrag.current.origX + dx));
            const ny = Math.max(0, Math.min(window.innerHeight - 100, panelDrag.current.origY + dy));
            setPanelPos({ x: nx, y: ny });
        };
        const onUp = () => { panelDrag.current = null; };
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
        return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
    }, [panelDrag.current]);

    const handlePanelMouseDown = (e) => {
        if (e.target.tagName === 'BUTTON' || e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'IMG') return;
        const rect = panelRef.current.getBoundingClientRect();
        panelDrag.current = { startX: e.clientX, startY: e.clientY, origX: rect.left, origY: rect.top };
    };

    if (!sticker) return null;
    const visibleYears = sticker.visibleYears || null;

    return (
        <div ref={panelRef} style={{ left: panelPos.x ?? undefined, top: panelPos.y ?? undefined }} className="fixed z-[999999] w-72 liquid-glass-card border border-purple-500/50 rounded-2xl shadow-2xl overflow-hidden flex flex-col" onMouseDown={handlePanelMouseDown}>
            <div className="flex items-center justify-between p-3 border-b border-white/10 bg-black/40 cursor-grab active:cursor-grabbing select-none">
                <div className="flex items-center gap-2">
                    <span className="text-lg">🎨</span>
                    <span className="text-xs font-black uppercase text-white tracking-wider">Sticker</span>
                    <span className="text-[9px] text-gray-500 italic">(ziehen)</span>
                </div>
                <button onClick={onClose} className="text-gray-400 hover:text-white w-6 h-6 flex items-center justify-center"><i className="fas fa-times text-xs"></i></button>
            </div>

            <div className="overflow-y-auto no-scrollbar p-3 space-y-3 flex-1" style={{ maxHeight: 'calc(100vh - 140px)' }}>
                <div className="bg-black/50 rounded-xl p-2 flex items-center justify-center h-24 overflow-hidden border border-white/10">
                    {sticker.isMergedGroup && sticker.sources?.[0] ? (
                        <img src={resolveMediaUrl(firstSrc(sticker.sources[0]))} alt="preview" className="max-h-full max-w-full object-contain" />
                    ) : (
                        <img src={resolveMediaUrl(sticker.src)} alt="preview" className="max-h-full max-w-full object-contain" />
                    )}
                </div>

                <div>
                    <label className="text-[10px] text-gray-400 font-bold uppercase block mb-1">Sichtbarkeit</label>
                    <div className="flex gap-1 flex-wrap">
                        <button onClick={() => onUpdate({ visibleYears: null })} className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-all ${visibleYears === null ? 'bg-purple-600 text-white border-purple-400' : 'bg-black/40 text-gray-400 border-white/10'}`}>🌍 Global</button>
                        <button onClick={() => onUpdate({ visibleYears: [activeYear] })} className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-all ${visibleYears && visibleYears.length === 1 && visibleYears[0] === activeYear ? 'bg-emerald-600 text-white border-emerald-400' : 'bg-black/40 text-gray-400 border-white/10'}`}>📍 Lokal ({activeYear})</button>
                    </div>
                </div>

                <div>
                    <label className="text-[10px] text-gray-400 font-bold uppercase block mb-1">Größe</label>
                    <div className="flex items-center gap-2">
                        <button onClick={() => onUpdate({ width: Math.max(40, (sticker.width || 300) - 20) })} className="w-8 h-8 rounded-lg bg-black/50 border border-white/10 text-white font-bold">−</button>
                        <span className="flex-1 text-center text-xs font-bold text-white">{sticker.width || 300}px</span>
                        <button onClick={() => onUpdate({ width: (sticker.width || 300) + 20 })} className="w-8 h-8 rounded-lg bg-black/50 border border-white/10 text-white font-bold">+</button>
                    </div>
                </div>

                {sticker.isMergedGroup && (
                    <div>
                        <label className="text-[10px] text-gray-400 font-bold uppercase block mb-1">Merge-Richtung</label>
                        <div className="flex gap-1">
                            <button onClick={() => onUpdate({ direction: 'horizontal' })} className={`flex-1 text-[10px] py-1.5 rounded-lg font-bold border ${sticker.direction === 'horizontal' ? 'bg-cyan-700 text-white border-cyan-400' : 'bg-black/40 text-gray-300 border-white/10'}`}>↔ Nebeneinander</button>
                            <button onClick={() => onUpdate({ direction: 'vertical' })} className={`flex-1 text-[10px] py-1.5 rounded-lg font-bold border ${sticker.direction !== 'horizontal' ? 'bg-cyan-700 text-white border-cyan-400' : 'bg-black/40 text-gray-300 border-white/10'}`}>↕ Untereinander</button>
                        </div>
                    </div>
                )}

                <div>
                    <label className="text-[10px] text-gray-400 font-bold uppercase block mb-1">Schriftfarbe</label>
                    <div className="flex gap-1">
                        <button onClick={() => onUpdate({ textColor: '' })} className={`flex-1 text-[10px] py-1 rounded-lg font-bold border ${!sticker.textColor ? 'bg-purple-600 text-white border-purple-400' : 'bg-white/5 text-gray-300 border-white/10'}`}>Auto</button>
                        <button onClick={() => onUpdate({ textColor: 'white' })} className={`flex-1 text-[10px] py-1 rounded-lg font-bold border ${sticker.textColor === 'white' ? 'bg-white text-black border-white' : 'bg-white/5 text-gray-300 border-white/10'}`}>Weiß</button>
                        <button onClick={() => onUpdate({ textColor: 'black' })} className={`flex-1 text-[10px] py-1 rounded-lg font-bold border ${sticker.textColor === 'black' ? 'bg-black text-white border-white/60' : 'bg-white/5 text-gray-300 border-white/10'}`}>Schwarz</button>
                    </div>
                </div>

                <div>
                    <label className="text-[10px] text-gray-400 font-bold uppercase block mb-1">Ebene (Z-Index)</label>
                    <div className="flex items-center gap-2">
                        <button onClick={() => onUpdate({ zIndex: (sticker.zIndex ?? 45) - 1 })} className="flex-1 py-1.5 rounded-lg bg-black/50 border border-white/10 text-white text-[11px] font-bold">⬇ Hinten</button>
                        <span className="text-[10px] text-gray-300 font-mono">{sticker.zIndex ?? 45}</span>
                        <button onClick={() => onUpdate({ zIndex: (sticker.zIndex ?? 45) + 1 })} className="flex-1 py-1.5 rounded-lg bg-black/50 border border-white/10 text-white text-[11px] font-bold">⬆ Vorne</button>
                    </div>
                </div>

                <button onClick={onOpenCrop} className="w-full py-2 rounded-lg bg-gradient-to-r from-cyan-700 to-cyan-900 hover:from-cyan-600 hover:to-cyan-800 text-white text-xs font-bold border border-cyan-400/50">✂️ Zuschneiden</button>
                {sticker.crop && (
                    <button onClick={() => onUpdate({ crop: null })} className="w-full py-1.5 rounded-lg bg-black/40 border border-white/10 text-gray-300 text-[10px] font-bold">Crop zurücksetzen</button>
                )}

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10">
                    <button onClick={onDuplicate} className="py-2 rounded-lg bg-indigo-900/60 hover:bg-indigo-700 text-white text-[11px] font-bold">📋 Duplizieren</button>
                    <button onClick={onDelete} className="py-2 rounded-lg bg-red-900/70 hover:bg-red-700 text-white text-[11px] font-bold">🗑 Löschen</button>
                </div>

                <div className="text-[10px] text-gray-500 text-center pt-1 leading-tight">
                    Pfeiltasten = verschieben<br />
                    <span className="text-gray-600">Shift = 10px · Entf = löschen · Esc = abwählen</span>
                </div>
            </div>
        </div>
    );
}

export function DraggableSticker({ data, isDecoMode, isSelected, snapToLine, onUpdatePosition, onSelect, mergeIndex }) {
    const [pos, setPos] = useState({ x: data.x, y: data.y });
    const isDragging = useRef(false);
    const dragStart = useRef({ x: 0, y: 0 });
    const mouseDownAt = useRef(null);

    useEffect(() => {
        const recalc = () => {
            if (isDragging.current) return;
            const realY = calculateAbsoluteYFromMonth(
                data.monthIdx !== undefined ? data.monthIdx : 0,
                data.offsetY !== undefined ? data.offsetY : data.y
            );
            setPos(prev => (prev.x === data.x && prev.y === realY) ? prev : { x: data.x, y: realY });
        };
        let debounce = null;
        const recalcSoon = () => { clearTimeout(debounce); debounce = setTimeout(recalc, 80); };
        const timer = setTimeout(recalc, 300);
        // Seite lädt nach (Bilder, Schriften, Fenstergröße): Position neu berechnen
        let ro = null;
        if (typeof ResizeObserver !== 'undefined') {
            ro = new ResizeObserver(recalcSoon);
            ro.observe(document.body);
            const monthEl = document.getElementById(`month-sec-${data.monthIdx !== undefined ? data.monthIdx : 0}`);
            if (monthEl) ro.observe(monthEl);
        }
        window.addEventListener('resize', recalcSoon);
        window.addEventListener('load', recalcSoon);
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(recalcSoon).catch(() => {});
        const late = setTimeout(recalc, 1500);
        const later = setTimeout(recalc, 4000);
        return () => {
            clearTimeout(timer); clearTimeout(late); clearTimeout(later); clearTimeout(debounce);
            if (ro) ro.disconnect();
            window.removeEventListener('resize', recalcSoon);
            window.removeEventListener('load', recalcSoon);
        };
    }, [data.x, data.monthIdx, data.offsetY, data.y]);

    useEffect(() => {
        const handleMouseMove = (e) => {
            if (!isDragging.current) return;
            let rawX = e.clientX - dragStart.current.x;
            let rawY = e.clientY - dragStart.current.y;
            const maxAllowedX = (document.getElementById('mainBody')?.clientWidth || window.innerWidth) - (data.width || 300) - 10;
            if (rawX < 10) rawX = 10;
            if (rawX > maxAllowedX) rawX = maxAllowedX;
            if (snapToLine) { rawX = Math.round(rawX / 10) * 10; rawY = Math.round(rawY / 10) * 10; }
            setPos({ x: rawX, y: rawY });
        };
        const handleMouseUp = (e) => {
            if (isDragging.current) {
                isDragging.current = false;
                const moved = mouseDownAt.current && (Math.abs(e.clientX - mouseDownAt.current.x) > 3 || Math.abs(e.clientY - mouseDownAt.current.y) > 3);
                if (moved) {
                    const posData = getMonthPositionData(pos.y);
                    onUpdatePosition(data.id, pos.x, pos.y, posData.monthIdx, posData.offsetY);
                }
                mouseDownAt.current = null;
            }
        };
        if (isDecoMode) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
        }
        return () => { window.removeEventListener('mousemove', handleMouseMove); window.removeEventListener('mouseup', handleMouseUp); };
    }, [isDecoMode, pos, snapToLine, data.width, data.id, onUpdatePosition]);

    const handleMouseDown = (e) => {
        if (!isDecoMode) return;
        if (e.target.tagName === 'BUTTON' || e.target.tagName === 'INPUT') return;
        e.stopPropagation();
        if (e.button !== 0) return;
        mouseDownAt.current = { x: e.clientX, y: e.clientY };
        isDragging.current = true;
        dragStart.current = { x: e.clientX - pos.x, y: e.clientY - pos.y };
        onSelect(data.id);
    };

    useEffect(() => {
        if (!isSelected || !isDecoMode) return;
        const onKey = (e) => {
            const step = e.shiftKey ? 10 : 1;
            if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                e.preventDefault();
                let nx = pos.x, ny = pos.y;
                if (e.key === 'ArrowLeft') nx -= step;
                if (e.key === 'ArrowRight') nx += step;
                if (e.key === 'ArrowUp') ny -= step;
                if (e.key === 'ArrowDown') ny += step;
                setPos({ x: nx, y: ny });
                const posData = getMonthPositionData(ny);
                onUpdatePosition(data.id, nx, ny, posData.monthIdx, posData.offsetY);
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [isSelected, isDecoMode, pos, data.id, onUpdatePosition]);

    const cropStyle = data.crop ? {
        clipPath: `inset(${data.crop.y}% ${100 - data.crop.x - data.crop.w}% ${100 - data.crop.y - data.crop.h}% ${data.crop.x}%)`
    } : {};

    return (
        <div
            className={`free-sticker ${isSelected ? 'ring-2 ring-purple-400 shadow-[0_0_25px_rgba(168,85,247,0.6)]' : ''}`}
            style={{
                left: pos.x, top: pos.y, width: data.width,
                zIndex: data.zIndex ?? 45,
                outline: isDecoMode && isSelected ? '2px solid #a855f7' : (isDecoMode ? '1px dashed rgba(168,85,247,0.4)' : 'none'),
                borderRadius: isDecoMode ? 4 : 0
            }}
            onMouseDown={handleMouseDown}
        >
            {mergeIndex > 0 && (
                <div className="absolute -top-3 -left-3 w-7 h-7 rounded-full bg-emerald-500 text-white text-sm font-black flex items-center justify-center shadow-lg border-2 border-white pointer-events-none z-50">{mergeIndex}</div>
            )}
            <div style={cropStyle}>
                {data.isMergedGroup && Array.isArray(data.sources) ? (
                    <MergedView sources={data.sources} direction={data.direction} />
                ) : (
                    <img src={resolveMediaUrl(data.src)} className="w-full h-auto object-contain pointer-events-none drop-shadow-2xl" alt="Sticker" />
                )}
            </div>
        </div>
    );
}